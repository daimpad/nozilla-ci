/* Paket 26: Wetter, Wasser, Natur. Aufbau: EFFEKTE.md, Bauweise. Figuren: MENSCH, Natur: NATUR */
"use strict";
{
/* ---- Zeichnen ---- */
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}/>`;
const flaeche = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}"${st(w)}${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${w ? st(w) : ""}/>`;
const punkt = (x, y, r) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${INK}"/>`;
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const bei = (x, y, inhalt, w = 0, s = 1, t = s) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${s !== 1 || t !== 1 ? ` scale(${r1(s * 1000) / 1000} ${r1(t * 1000) / 1000})` : ""}">${inhalt}</g>`;
const grund = id => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
/* Ebenen von hinten nach vorn anlegen: this.name je Eintrag */
const ebenen = (o, svg, id, ...namen) => { svg.innerHTML = grund(id) + namen.map(n => `<g class="${n}"></g>`).join(""); for (const n of namen) o[n] = svg.querySelector("." + n); };
/* weiche Kurve durch Punkte (Catmull-Rom) */
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[Math.min(Math.max(i, 0), n - 1)];
  let d = "M" + ecken([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) {
    const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)];
    d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]);
  }
  return d + (zu ? "Z" : "");
}
/* Schlauch, Seil, Rohr: gleich breiter Zug mit Tintenrand */
const schlauch = (d, b, w = 5, farbe = WEISS) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(b + w)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${farbe}" stroke-width="${r1(b - w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
/* Rauch, Schaum, Staub: Kreise [x, y, r], die zu einer Wolke mit gemeinsamem Rand verschmelzen */
const schwaden = (l, w = 5, fill = WEISS) => l.filter(c => c[2] > w).map(([x, y, r]) => punkt(x, y, r + w / 2)).join("") + l.filter(c => c[2] > w).map(([x, y, r]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r - w / 2)}" fill="${fill}"/>`).join("");

/* ---- Zeit ---- */
const sanft = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
const gleit = (f, ab, n) => sanft((f - ab) / n);
const plopp = (f, ab, n = 12) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : haus(t) + 0.09 * Math.sin(Math.PI * t); };
/* fällt beschleunigt von a nach b und federt zweimal kurz nach */
function fall(f, ab, n, a, b, feder = 0.12) {
  if (f <= ab) return a;
  const t = (f - ab) / n, h = b - a;
  if (t < 1) return a + h * t * t;
  if (t < 1.5) return b - h * feder * 4 * (t - 1) * 2 * (1 - (t - 1) * 2);
  if (t < 1.8) return b - h * feder * 0.3 * 4 * ((t - 1.5) / 0.3) * (1 - (t - 1.5) / 0.3);
  return b;
}
/* Wurf von a nach b, Scheitel h über der Geraden */
const wurf = (a, b, h, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t) - 4 * h * t * (1 - t)];
/* Ausschlag, der abklingt */
const feder = (f, ab, weite, takt = 0.8, dauer = 14) => f < ab ? 0 : weite * Math.sin((f - ab) * takt) * Math.exp(-(f - ab) / dauer * 2);

/* ---- Figuren ---- */
/* Füße im ruhigen Stand, je Blickrichtung */
const fuesse = (x, y, blick, g) => MENSCH.stand(x, y, blick, g);
/* Drehbuch einer Figur. akte, der Reihe nach:
     ["geh", ab, zielX, { lauf, y, mit }]    gehen; mit(s): was dabei anders ist als beim leeren Gang (tragen)
     ["dreh", ab, blick, n]                  umdrehen, ein Fuß nach dem anderen
     ["tu", ab, haltung, n]                  Übergang in eine Haltung (Angaben von MENSCH oder Funktion von s)
     ["schritt", ab, zielX oder [x, y], n]   ein einzelner Schritt, auch hinauf oder hinab
   Gibt die Angaben für MENSCH.stelle zurück. */
function person(f, { x, y, blick = 0, g = 3, wer = "", saat = 1, strich: w = 5, takt, ...haltung }, akte) {
  let s = { x, y, blick, beine: fuesse(x, y, blick, g) }, p = haltung;
  const um = (ab, n, ziel, blick1, x1, y1 = s.y) => {        // Füße nacheinander heben und versetzen
    const t = anteil(f, ab, n), her = s.beine, b0 = s.blick, x0 = s.x, y0 = s.y;
    s = { ...s, x: mische(x0, x1, sanft(t)), y: mische(y0, y1, sanft(t)), blick: b0 + ((blick1 - b0 + 540) % 360 - 180) * sanft(t), beine: [0, 1].map(i => { const u = sanft((t - (i ? 0.42 : 0)) / 0.58), h = Math.sin(Math.PI * u) * 3.2 * g, a = her[i].fuss, b = ziel[i].fuss; return { fuss: [mische(a[0], b[0], u), mische(a[1], b[1], u) - (t < 1 ? h : 0)], winkel: t < 1 ? 14 * Math.sin(Math.PI * u) : 0 }; }) };
    s.wende = t < 1 ? [b0, blick1, sanft(t)] : null;
    if (t >= 1) s.blick = ((blick1 % 360) + 360) % 360;
  };
  for (const [art, ab, ziel, n] of akte) {
    if (f < ab) break;
    if (art === "geh") {
      const vorher = p, o = n || {}, y1 = o.y ?? s.y, th = o.blick ?? (ziel < s.x ? 270 : 90), wende = Math.abs((th - s.blick + 540) % 360 - 180) > 4 ? 8 : 0, a = { von: [s.x, s.y], bis: [ziel, y1], ab: ab + wende, g, lauf: o.lauf, takt: o.takt ?? takt, blick: th, erster: o.erster || 0 };
      if (!a.takt) delete a.takt;
      if (wende) um(ab, wende, MENSCH.gang(ab, a).beine, th, s.x);
      if (f >= ab + wende) {
        const q = MENSCH.gang(f, a), { x: gx, y: gy, beine, blick: gb, unterwegs, dauer, ...rest } = q;
        s = { x: gx, y: gy, blick: gb, beine, unterwegs, wende: null, da: ab + wende + dauer };
        p = MENSCH.misch(p, { ...haltung, ...rest }, sanft((f - ab - wende) / 8));
      }
      if (o.mit) { const m = { ...p, ...o.mit(s, f) }; m.arme = (m.arme || []).map((q, i) => q || (p.arme || [])[i]); p = ab <= 0 ? m : MENSCH.misch(vorher, m, sanft((f - ab + 1) / 7)); }
    } else if (art === "dreh") um(ab, n || 10, fuesse(s.x, s.y, ziel, g), ziel, s.x);
    else if (art === "schritt") { const [zx, zy = s.y] = [].concat(ziel); um(ab, n || 12, fuesse(zx, zy, s.blick, g), s.blick, zx, zy); }
    else p = MENSCH.misch(p, { ...haltung, ...(typeof ziel === "function" ? ziel(s, f) : ziel) }, ab <= 0 ? 1 : sanft((f - ab) / (n || 10)));
  }
  const P = { lid: MENSCH.lid(f, saat), ...p, x: s.x, y: s.y, blick: s.blick, beine: p.beine || s.beine, unterwegs: s.unterwegs, g, wer, strich: w };
  return s.wende ? MENSCH.wendet(P, ...s.wende) : P;
}
/* Beine aus Winkeln in Füße auf festen Punkten umrechnen, damit sich beides mischen lässt */
function mitFuessen(p) {
  if (!p.beine || !p.beine.some(b => Array.isArray(b.winkel))) return p;
  const g = p.g || 3, a = (p.blick || 0) * Math.PI / 180, s1 = Math.sin(a), c1 = Math.cos(a), v = s1 < -0.01 ? -1 : 1, sohle = 5.6 + 1.1 * c1 * Math.abs(c1), F = MENSCH.stelle(p).fuesse;
  return { ...p, beine: p.beine.map((b, i) => {
    if (!Array.isArray(b.winkel)) return b;
    const wk = b.fusswinkel ?? b.winkel[1] - b.winkel[0], um = (wk > 0 ? 7 : -3) * v * Math.abs(s1), w = Math.abs(s1) > 0.3 ? wk * v * Math.PI / 180 : 0, ex = -um * Math.cos(w) + sohle * Math.sin(w), ey = -um * Math.sin(w) - sohle * Math.cos(w);
    return { fuss: [F[i][0] - (um + ex) * g, F[i][1] - (sohle + ey) * g], winkel: wk };
  }) };
}
/* wie MENSCH.misch, auch zwischen Beinen aus Winkeln und Beinen mit festen Füßen */
const ueber = (p, q, t) => t <= 0 ? p : t >= 1 ? q : MENSCH.misch(mitFuessen(p), mitFuessen({ x: p.x, y: p.y, blick: p.blick, g: p.g, ...q }), t);
/* q nur dort über p legen, wo es etwas angibt, zu t Teilen */
const dazu = (p, q, t = 1) => ueber(p, { ...p, ...q }, t);
/* wie lange ein Gang dauert */
const dauer = (von, bis, g = 3, o = {}) => MENSCH.gang(0, { von, bis, g, ...o }).dauer;

/* zwei Haltungen gleicher Bauart (Arme und Beine als winkel) Zahl für Zahl mischen: Der Arm geht den Weg, den die Winkel nennen */
const zahl = (p, q, t) => t <= 0 ? p : t >= 1 ? q : typeof p === "number" && typeof q === "number" ? mische(p, q, t) : Array.isArray(p) && Array.isArray(q) ? p.map((v, i) => zahl(v, q[i], t)) : p && q && typeof p === "object" && typeof q === "object" ? Object.fromEntries([...new Set([...Object.keys(p), ...Object.keys(q)])].map(k => [k, k in p && k in q ? zahl(p[k], q[k], t) : typeof (p[k] ?? q[k]) === "number" ? mische(p[k] ?? 0, q[k] ?? 0, t) : t < 0.5 ? p[k] : q[k]])) : t < 0.5 ? p : q;

/* Wechsel zwischen zwei Abschnitten: Die Hände gehen vom letzten Ort des alten Abschnitts auf dem Weg eines Arms in die neue Haltung */
const anschluss = (alt, neu, t) => { if (t >= 1) return neu; const S = MENSCH.stelle(alt), a = neu.arme || []; return { ...neu, arme: [0, 1].map(i => ({ von: { ...((alt.arme || [])[i] || {}), winkel: undefined, von: undefined, nach: undefined, zu: [S.haende[i][0] - alt.x + neu.x, S.haende[i][1] - alt.y + neu.y] }, nach: a[i] || {}, t, ...(a[i]?.lage ? { lage: a[i].lage } : {}), ...(a[i]?.haelt ? { haelt: true } : {}) })) }; };

/* ---- Figurenbilder: SPUR[k][name][i] liegt gepackt vor (figuren.py), hier wieder als SVG ---- */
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
function setze(g, svg) { if (g.stand !== svg) { g.stand = svg; g.innerHTML = svg; } }

const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", ort(x, y, mehr));
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;

/* ---- 217 Wetter im Zimmer ---------------------------------------------- */
const p26Wetter = {
  n: 240,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p26w-r")}</defs>` + `<g class="kam">${szene("p26-zimmer", "p26w")}</g>`; this.kam = svg.querySelector(".kam");
    const M = MASS["p26-zimmer"], s = this.s = M.s, w = welt(svg), t = M.fuss.tisch1;
    this.fig = {}; for (const k of "abc") this.fig[k] = viele(svg, k);
    this.kopf = ipw(3.2, 4.0, 0, s); { const [ox, oy] = versatz(w); this.o = [ox + this.kopf[0] + 60, oy + this.kopf[1] - 130]; } this.tisch = ipw(t[0] + t[3] / 2, t[1] + t[4] / 2, 24, s);
    this.pf = neu(w, "", viele(svg, "platz0")[0]);
    this.regen = neu(w, strich("", 3, rund)).firstChild;
    this.spritz = neu(w, strich("", 3, rund)).firstChild;
    this.w = neu(w, `<g>${NATUR.wolke(0, 28, 232, { form: 0, strich: 3.5 })}</g><g>${NATUR.wolke(0, 28, 232, { form: 0, strich: 3.5, fuell: "url(#p26w-r)" })}</g>`);
  },
  zeige(f) {
    const nah = 1 + 0.42 * (weg(f, 26, 40) - weg(f, 200, 34)), [ox, oy] = this.o; this.kam.setAttribute('transform', `translate(960 540) scale(${nah.toFixed(4)}) translate(${r1(mische(-960, -ox, (nah - 1) / 0.42))} ${r1(mische(-540, -oy, (nah - 1) / 0.42))})`);
    const [kx, ky] = this.kopf, zu = weg(f, 8, 44), raus = weg(f, 200, 38), x = kx - 4 + 1300 * (1 - zu) - 1500 * raus, y = ky - 318 + 5 * Math.sin(f / 240 * PI2 * 4) - 120 * (1 - zu) - 60 * raus;
    schiebe(this.w, x, y);
    const nass = f >= 62 && f < 196; zeig(this.w.children[1], nass); zeig(this.w.children[0], !nass);
    // Tropfen fallen senkrecht aus der Wolke, jeder hat seine Spalte und seinen Takt
    let d = "", e = "";
    for (let i = 0; i < 26; i++) {
      const sp = (i * 0.618) % 1, tx = x - 96 + 192 * sp, T = 20, ph = Math.floor(zufall(i) * T), k = Math.floor((f - ph) / T), t0 = k * T + ph, t = (f - t0) / T;
      if (t0 < 62 || t0 >= 186) continue;
      const ziel = ky + (sp > 0.42 ? -58 + (sp - 0.42) * 260 : 26 - sp * 70), von = y + 28, yy = mische(von, ziel, t * t * 0.4 + t * 0.6);
      if (yy + 34 < ziel) d += `M${r1(tx)},${r1(yy)}v${r1(Math.min(30, ziel - yy))}`;
      if (t > 0.86) e += `M${r1(tx - 9)},${r1(ziel - 4)}l-8,-9M${r1(tx + 9)},${r1(ziel - 4)}l8,-9`;
    }
    this.regen.setAttribute("d", d); this.spritz.setAttribute("d", e);
    // Pfütze unter dem Platz
    const p = weg(f, 80, 100) * (1 - weg(f, 214, 24)), q = ipw(4.0, 5.0, 0, this.s);
    this.pf.innerHTML = p > 0.03 ? `<ellipse cx="${r1(q[0] - 40)}" cy="${r1(q[1] - 34)}" rx="${r1(170 * p)}" ry="${r1(80 * p)}" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>${strich(`M${r1(q[0] - 40 - 90 * p)},${r1(q[1] - 34 + 8 * p)}h${r1(60 * p)}M${r1(q[0] + 10 * p)},${r1(q[1] - 34 + 36 * p)}h${r1(44 * p)}`, 3.5)}` : "";
    const setz = (k, name) => this.fig[k].forEach((g, i) => setze(g, figur("p26-zimmer-" + k, name, i)));
    setz("b", f < 54 ? "ruht" : f < 92 ? "hoch" : f < 206 ? (f > 130 && f < 168 ? "zu" : "nass") : f < 226 ? "hoch" : "ruht");
    setz("a", f < 70 || f > 210 ? "ruht" : "schaut"); setz("c", f < 76 || f > 214 ? "ruht" : "schaut");
  }
};


/* ---- 220 Jahreszeiten im Schnelldurchlauf ------------------------------ */
/* Ast: verjüngter Zug durch Punkte, Breite von w0 bis w1; als Fläche, damit Umriss und Füllung in zwei Lagen zusammenlaufen */
function ast26(p, w0, w1, auf) {
  const n = 14, q = i => p[Math.min(Math.max(i, 0), p.length - 1)], l = [];
  for (let i = 0; i < p.length - 1; i++) for (let s = 0; s < n; s++) { const t = s / n, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; l.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  l.push(p[p.length - 1]);
  const L = [], R = [];
  l.forEach((m, i) => { const a = l[Math.max(i - 1, 0)], b = l[Math.min(i + 1, l.length - 1)], h = Math.hypot(b[0] - a[0], b[1] - a[1]), w = mische(w0, w1, i / (l.length - 1)) / 2 + auf; L.push([m[0] - (b[1] - a[1]) / h * w, m[1] + (b[0] - a[0]) / h * w]); R.push([m[0] + (b[1] - a[1]) / h * w, m[1] - (b[0] - a[0]) / h * w]); });
  return `M${ecken(L)}L${ecken(R.reverse())}Z`;
}
const blatt26 = (g, fill = WEISS, w = 3.5) => flaeche(`M${r1(-g)},0Q${r1(-g * 0.1)},${r1(-g * 0.72)} ${r1(g)},0Q${r1(-g * 0.1)},${r1(g * 0.72)} ${r1(-g)},0Z`, fill, w) + strich(`M${r1(-g)},0H${r1(g * 0.35)}`, 2.5);
const p26Jahr = {
  n: 270, varianten: { antrag: "Antrag auf dem Tisch", aushang: "Aushang an der Wand" },
  baue(svg, v) {
    const TEXTE = { aushang: ["JEMAND", "FÜR", "COMPUTER"] }; this.aushang = v === "aushang";
    const X = this.X = 760, Y = this.Y = 56, B = this.B = 1060, HH = this.HH = 520, G = this.G = 868, bx = this.bx = 1480, by = this.by = Y + HH - 42;
    ebenen(this, svg, "p26j-r", "wand", "boden", "tisch", "netz", "fig");
    const Z = [ // Äste vom Stamm aus: Punkte, Breite am Anfang und am Ende
      [[[0, 14], [-4, -80], [6, -170]], 62, 34], [[[0, -140], [-46, -210], [-120, -262], [-176, -300]], 28, 7], [[[4, -160], [22, -250], [10, -330], [26, -400]], 30, 6], [[[2, -130], [60, -196], [130, -226], [196, -286]], 27, 7],
      [[[-66, -228], [-118, -224], [-176, -214], [-222, -232]], 14, 5], [[[-96, -248], [-104, -306], [-96, -360]], 13, 5], [[[18, -270], [66, -322], [98, -372]], 14, 5], [[[12, -300], [-26, -346], [-40, -396]], 12, 5], [[[104, -216], [166, -206], [226, -222]], 13, 5], [[[134, -234], [142, -292], [168, -350]], 13, 5]].map(([p, a, b]) => [p.map(([x, y]) => [bx + x, by + y]), a, b]);
    this.holz = `<path d="${Z.map(([p, a, b]) => ast26(p, a, b, 2.5)).join("")}" fill="${INK}"/><path d="${Z.map(([p, a, b]) => ast26(p, a, b, -2.5)).join("")}" fill="${WEISS}"/>` + strich(`M${bx - 12},${by - 20}Q${bx - 16},${by - 60} ${bx - 8},${by - 96}M${bx + 10},${by - 50}Q${bx + 8},${by - 90} ${bx + 12},${by - 118}`, 3, rund);
    this.last = Z.slice(1).map(([p]) => p);
    // Laubballen an den Zweigen: Ort, Halbmesser, Zeit des Austriebs
    this.laub = [[-176, -300, 62], [-222, -232, 52], [-96, -360, 60], [-40, -396, 58], [26, -410, 60], [98, -372, 62], [168, -350, 58], [196, -286, 62], [226, -222, 50], [-120, -250, 62], [-40, -300, 66], [40, -330, 66], [110, -280, 64], [60, -230, 54], [-60, -220, 50], [140, -216, 50]].map(([x, y, r], i) => ({ x: bx + x, y: by + y, r, i, ab: 6 + 26 * zufall(i * 3 + 1), z: zufall(i * 7 + 2) }));
    this.fliegt = this.laub.flatMap(b => [0, 1, 2].map(k => ({ x: b.x + b.r * 0.9 * (zufall(b.i * 5 + k) - 0.5) * 2, y: b.y + b.r * 0.6 * (zufall(b.i * 9 + k) - 0.5), ab: 134 + 40 * b.z + 7 * k, s: zufall(b.i + k * 40), w: zufall(b.i * 2 + k * 13) * 360 })));
    this.boden.innerHTML = NATUR.platte(40, 1880, G, { tiefe: 78, dicke: 20 });
    // Tisch leicht von oben, darauf der Antrag mit leerem Feld und der Stempel, der wartet
    const T = this.T = 706, p = (u, v) => [1010 - 18 * v + u * (300 + 36 * v), T - 34 + 58 * v];
    this.tisch.innerHTML = [[700, 16], [1690, 16]].map(([x, b]) => viereck(x, T + 40, 26, G - T - 40)).join("") + vieleck([[690, T - 48], [1726, T - 48], [1770, T + 32], [646, T + 32]]) + viereck(646, T + 32, 1124, 22)
      + vieleck([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], PAPIER) + strich([[0.08, 0.5, 0.2], [0.08, 0.56, 0.42], [0.08, 0.46, 0.64], [0.08, 0.52, 0.84]].map(([a, b, v]) => "M" + ecken([p(a, v)]) + "L" + ecken([p(b, v)])).join(""), 3.5) + `<polygon points="${ecken([p(0.68, 0.24), p(0.92, 0.24), p(0.93, 0.84), p(0.68, 0.84)])}" fill="${WEISS}"${st(3.5)} stroke-dasharray="11 8"/>`
      + bei(1520, T - 2, viereck(-50, -16, 100, 32) + vieleck([[-18, -16], [18, -16], [13, -60], [-13, -60]]) + kreis(0, -76, 23));
    // Mit Aushang: statt des Tisches hängt neben dem Fenster ein Zettel mit zehn Abschnitten zum Abreißen, keiner fehlt
    if (this.aushang) {
      this.tisch.innerHTML = bei(588, 96, viereck(-104, 0, 208, 250) + TEXTE.aushang.map((t, i) => `<text x="0" y="${66 + 42 * i}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="34">${t}</text>`).join("") + strich("M-70,184H70M-70,208H40", 4) + punkt(0, 18, 8));
      this.streifen = neu(this.tisch, "<g></g>").firstChild || this.tisch.lastElementChild;
    }
    this.feld = `<clipPath id="p26j-f"><rect x="${X}" y="${Y}" width="${B}" height="${HH}"/></clipPath>`;
  },
  zeige(f) {
    const { X, Y, B, HH, G, bx, by, T } = this, Q = 62, q = Math.min(Math.floor(f / Q), 3), u = Math.min((f - q * Q) / (q === 3 ? 84 : Q), 1);
    // Sonne geht je Jahreszeit links neben dem Baum auf und unter, im Sommer hoch, im Winter flach
    const hoch = [300, 392, 280, 190][q], v = q === 3 ? Math.min(u, 0.42) : u, sx = X + 96 + 330 * v, sy = Y + HH + 40 - (hoch + 40) * Math.sin(Math.PI * v);
    const sonne = kreis(sx, sy, 40) + strich([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI2 / 8 + f * 0.012; return `M${r1(sx + 56 * Math.cos(a))},${r1(sy + 56 * Math.sin(a))}L${r1(sx + 76 * Math.cos(a))},${r1(sy + 76 * Math.sin(a))}`; }).join(""), 5, rund);
    // Laub: treibt aus, wird dicht, färbt sich, fällt
    const ballen = [], welk = [];
    for (const b of this.laub) { const g = plopp(f, b.ab, 18) * (0.72 + 0.28 * gleit(f, 56 + 14 * b.z, 24)) * (1 - gleit(f, 140 + 34 * b.z, 26)); if (g > 0.12) for (let k = 0; k < 6; k++) { const a = k * PI2 / 6 + b.i, c = [b.x + 0.52 * b.r * g * Math.cos(a), b.y + 0.46 * b.r * g * Math.sin(a), b.r * g * (0.5 + 0.1 * zufall(b.i * 6 + k))]; ballen.push(c); } }
    const herbst = f >= 118, t = gleit(f, 112, 18);
    let laub = "";
    if (ballen.length) {
      laub = schwaden(ballen, 5);
      if (t > 0) laub += `<g clip-path="url(#p26j-h)">${ballen.map(c => `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(Math.max(c[2] - 2.5, 0))}" fill="url(#p26j-r)"/>`).join("")}</g><clipPath id="p26j-h"><rect x="${X}" y="${r1(by - 480)}" width="${B}" height="${r1(420 * t)}"/></clipPath>`;
      laub += strich(this.laub.map(b => { const g = plopp(f, b.ab, 18) * (1 - gleit(f, 136 + 34 * b.z, 14)); return g < 0.9 ? "" : `M${r1(b.x - 20)},${r1(b.y + 4)}q9,14 20,2q11,12 20,-2`; }).join(""), 3, rund);
    }
    // Blüten im Frühling: je fünf Blütenblätter
    if (f > 24 && f < 84) laub += this.laub.map(b => [0, 1].map(k => { const g = plopp(f, 26 + 18 * b.z + 5 * k, 10) * (1 - gleit(f, 62 + 12 * b.z, 10)); return g < 0.1 ? "" : bei(b.x + (k ? 24 : -20), b.y + (k ? -22 : 14), [0, 1, 2, 3, 4].map(i => `<ellipse cx="0" cy="-10" rx="6.5" ry="9.5" fill="${WEISS}"${st(2.5)} transform="rotate(${i * 72})"/>`).join(""), b.i * 30, g); }).join("")).join("");
    for (const b of this.fliegt) { const e = (f - b.ab) / 34; if (e <= 0 || f > 196 + 10 * b.s && e >= 1) continue; const d = Math.min(e, 1), z = by + 12 + 26 * b.s; laub += bei(b.x + 40 * Math.sin(d * 7 + b.w) * Math.min(d * 3, 1) * (1 - d * 0.5) + 60 * d * (b.s - 0.3), mische(b.y, z, d * (0.55 + 0.45 * d)), blatt26(17, "url(#p26j-r)", 3.5), b.w + 200 * d); }
    // Winter: Schnee legt sich auf Boden und Äste
    const s = gleit(f, 190, 40);
    const hang = (h, w = 5) => flaeche(`M${X - 20},${r1(by + 14 - h)}Q${X + 260},${r1(by - 26 - h * 1.3)} ${X + 560},${r1(by + 4 - h * 0.7)}T${X + B + 20},${r1(by - 4 - h)}V${Y + HH + 40}H${X - 20}Z`, WEISS, w);
    const kappe = s < 0.1 ? "" : this.last.map(p => { const d = `M${ecken(p.slice(1).map(([x, y]) => [x, y - 6 - 5 * s]))}`.replace(/ /g, "L"); return schlauch(kurve(p.slice(1).map(([x, y]) => [x, y - 5 - 6 * s])), 19 * s, 3.5); }).join("");
    let flocken = "";
    if (f > 180) for (let i = 0; i < 44; i++) { const e = (f - 180 - 0.6 * i) / 46; if (e < 0) continue; const y = Y - 14 + (e % 1) * (HH - 30), x = X + (zufall(i + Math.floor(e) * 50) * B + 20 * Math.sin(e * 5 + i)); flocken += kreis(x, y, 4 + 3 * zufall(i + 7), WEISS, 2.5); }
    const schneehaufen = s > 0.1 ? flaeche(`M${bx - 74 * s - 10},${by + 16}Q${bx - 40},${r1(by - 24 * s)} ${bx - 4},${r1(by - 6 * s)}T${bx + 90 * s},${by + 16}`, WEISS, 5) : "";
    this.wand.innerHTML = this.feld + viereck(X - 30, Y - 30, B + 60, HH + 60) + viereck(X, Y, B, HH, PAPIER, 0) + `<g clip-path="url(#p26j-f)">${sonne}${hang(0)}${this.holz}${laub}${kappe}${s > 0.05 ? hang(26 * s) + schneehaufen : ""}${flocken}</g>` + viereck(X, Y, B, HH, "none") + viereck(X + B * 0.42 - 11, Y, 22, HH) + viereck(X - 56, Y + HH + 28, B + 112, 24);
    // Spinnennetz zwischen Antrag und Stempel, Faden für Faden
    const n = [gleit(f, 128, 20), gleit(f, 146, 20), gleit(f, 164, 20), gleit(f, 182, 16)], fd = (a, b, h, t) => t <= 0 ? "" : `M${ecken([a])}Q${ecken([[mische(a[0], (a[0] + b[0]) / 2, t), mische(a[1], (a[1] + b[1]) / 2 + h, t)]])} ${ecken([[mische(a[0], b[0], t), mische(a[1], b[1], t) + h * 0]])}`;
    this.netz.innerHTML = strich(fd([1500, T - 74], [1322, T - 32], 14, n[0]) + fd([1506, T - 40], [1330, T - 6], 10, n[1]) + fd([1474, T + 4], [1338, T + 16], 5, n[1]) + fd([1452, T - 52], [1446, T + 4], 4, n[2]) + fd([1408, T - 38], [1404, T + 8], 4, n[2]) + fd([1364, T - 30], [1366, T + 11], 3, n[3]), 2.5, rund);
    if (this.aushang) {
      // Die Abschnitte rollen sich mit den Monaten ein, eine Spinne hat Zeit genug
      this.streifen.innerHTML = Array.from({ length: 10 }, (_, i) => { const x = 484 + i * 20.8, r_ = gleit(f, 70 + 12 * ((i * 7) % 10), 40) * (0.35 + 0.65 * zufall(i + 3)), l = 84 - 40 * r_, weht = 2 * Math.sin(f * 0.1 + i); return vieleck([[x, 346], [x + 20.8, 346], [x + 20.8 + weht, 346 + l], [x + weht, 346 + l]], WEISS, 3.5) + (r_ > 0.2 ? `<ellipse cx="${r1(x + 10.4 + weht)}" cy="${r1(346 + l)}" rx="10.4" ry="${r1(3 + 7 * r_)}" fill="${WEISS}"${st(3.5)}/>` : strich(`M${r1(x + 10.4)},362v44`, 3)); }).join("");
      const g_ = [gleit(f, 128, 20), gleit(f, 146, 20), gleit(f, 164, 20), gleit(f, 182, 16)];
      this.netz.innerHTML = strich(fd([692, 100], [730, 60], 3, g_[0]) + fd([692, 150], [730, 86], 6, g_[0]) + fd([692, 220], [730, 130], 8, g_[1]) + fd([700, 94], [712, 184], 4, g_[2]) + fd([714, 80], [724, 146], 4, g_[2]) + fd([692, 100], [730, 130], 6, g_[3]), 2.5, rund);
    }
    // Person: steht, wird ungeduldig, stützt das Kinn, sackt zusammen; Haar und Bart wachsen durch
    const g = 4.5, x = 330, unten = { arme: [{ winkel: [6, 10] }, { winkel: [6, 10] }] };
    const p = person(f, { x, y: G, blick: 45, g, saat: 6, seh: [0.3, 0], mund: "laecheln", ...unten }, [["tu", 46, { mund: "ruhig", arme: [{ winkel: [-26, 74], hand: "faust" }, { winkel: [-22, 70], hand: "faust" }] }, 14], ["tu", 104, { mund: "gerade", lehne: 3, kruemme: 5, kopf: { neig: 6 }, arme: [{ winkel: [-26, 74], hand: "faust" }, { winkel: [6, 10] }] }, 16],
      ["tu", 168, { mund: "ruhig", brauen: "keine", lehne: 7, kruemme: 17, huefte: [0, 1.2], kopf: { neig: 13, dy: 1 }, arme: [{ winkel: [10, 6] }, { winkel: [10, 6] }] }, 30]]);
    const S = MENSCH.stelle(p), [kx, ky] = S.kopf, w = S.kopfwinkel || 0, R = 15.5 * g, lang = 4 + 40 * gleit(f, 30, 60) + 60 * gleit(f, 96, 60) + 90 * gleit(f, 160, 70), haar = 6 + 40 * gleit(f, 40, 80) + 74 * gleit(f, 120, 110), weh = 3 * Math.sin(f * 0.09);
    // Haar hinter dem Kopf, Scheitel davor; Bart von Schläfe zu Schläfe, unten in Strähnen
    const hh = flaeche(`M${r1(-R * 0.2)},${r1(-R * 1.1)}Q${r1(-R * 1.25)},${r1(-R * 1.05)} ${r1(-R * 1.14)},0Q${r1(-R * 1.2)},${r1(haar * 0.6)} ${r1(-R * 1.12 + weh)},${r1(haar)}l16,-12l8,20l14,-16l12,18l12,-20L${r1(R * 0.2)},0Z`);
    const schopf = flaeche(`M${r1(-R * 1.1)},${r1(R * 0.12)}Q${r1(-R * 1.24)},${r1(-R * 1.02)} ${r1(-R * 0.1)},${r1(-R * 1.17)}Q${r1(R * 0.62)},${r1(-R * 1.16)} ${r1(R * 0.8)},${r1(-R * 0.6)}Q${r1(R * 0.36)},${r1(-R * 0.86)} ${r1(R * 0.02)},${r1(-R * 0.68)}Q${r1(-R * 0.52)},${r1(-R * 0.6)} ${r1(-R * 0.62)},${r1(-R * 0.12)}Z`) + strich(`M${r1(-R * 0.86)},${r1(-R * 0.3)}Q${r1(-R * 0.76)},${r1(-R * 0.82)} ${r1(-R * 0.14)},${r1(-R * 0.94)}`, 3, rund);
    // Der Bart hängt vom Kinn senkrecht, auch wenn der Kopf sich neigt
    const bl = R * 0.98 + lang, rad = w * Math.PI / 180, P = (x, y) => { const q = rad * (1 - sanft((y - R * 0.55) / (R * 0.9))), tx = x + (y > R ? weh : 0); return r1(tx * Math.cos(q) - y * Math.sin(q)) + "," + r1(tx * Math.sin(q) + y * Math.cos(q)); }, dx = Math.sin(rad) * -R * 0.5;
    const U = (x, y) => P(x * R + dx, y), O = (x, y) => P(x * R, y * R);
    const bart = lang < 9 ? "" : flaeche(`M${O(-0.62, 0.1)}Q${O(-0.2, 0.34)} ${O(0.02, 0.26)}Q${O(0.34, 0.1)} ${O(0.62, 0.26)}Q${O(0.84, 0.3)} ${O(0.97, 0.02)}Q${O(1.02, 0.5 + lang / R * 0.12)} ${U(0.66, bl * 0.84)}L${U(0.48, bl * 0.79)}L${U(0.28, bl)}L${U(0.1, bl * 0.85)}L${U(-0.1, bl * 0.93)}L${U(-0.26, bl * 0.76)}Q${O(-0.66, 0.5 + lang / R * 0.1)} ${O(-0.62, 0.1)}Z`)
      + strich(`M${O(0.18, 0.5)}Q${O(0.34, 0.56)} ${O(0.5, 0.5)}`, 4, rund) + (lang > 40 ? strich(`M${O(0.1, 0.9)}Q${U(0.02, bl * 0.6)} ${U(0.04, bl * 0.7)}M${O(0.46, 0.86)}Q${U(0.48, bl * 0.6)} ${U(0.4, bl * 0.68)}`, 3, rund) : "");
    this.fig.innerHTML = MENSCH.zeichne({ ...p, hinten: bei(kx, ky, hh, w), vorn: bei(kx, ky, bart) + bei(kx, ky, schopf, w) });
  }
};

/* ---- 221 Vulkan im Posteingang ----------------------------------------- */
/* Briefumschlag, frei im Raum gedreht, Mitte (0, 0) */
function brief(a, b, g = 1, w = 5) {
  const p = (x, y) => [g * (x * Math.cos(a) - y * Math.sin(a) * Math.cos(b)), g * (x * Math.sin(a) + y * Math.cos(a) * Math.cos(b)) * 0.85];
  return vieleck([p(-54, -36), p(54, -36), p(54, 36), p(-54, 36)], WEISS, w) + strich("M" + ecken([p(-54, -36), p(0, 8), p(54, -36)]).replace(/ /g, "L"), w * 0.8);
}
const p26Vulkan = {
  n: 240,
  mensch(f) {
    const g = 3.5, ruht = { arme: [{ winkel: [6, 8] }, { winkel: [6, 8] }], mund: "ruhig", augen: "punkt" };
    return person(f, { x: 0, y: 0, blick: 315, g, saat: 3, ...ruht }, [["tu", 30, { augen: "gross", brauen: "hoch", mund: "staunen", lehne: -7, arme: [{ winkel: [40, 95] }, { winkel: [34, 90] }] }, 8], ["tu", 104, { augen: "zu", brauen: "sorge", mund: "welle", kruemme: 8, vor: 0.2, kopf: { neig: 6, dy: 1.5 }, arme: [{ zu: [-15 * g, -92 * g], lage: "hinten", hand: "offen" }, { zu: [10 * g, -94 * g], lage: "vorn", hand: "offen" }] }, 12]]);
  },
  baue(svg) {
    const s = this.s = 6.2, P = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = grundflaeche("p26v-r") + `<g transform="translate(860 425)"><g class="tisch">${kasten(-0.9, -1.1, -7, 4.3, 5.2, 7, s, "url(#p26v-r)", PAPIER, WEISS, 5)}</g><g class="liegt"></g><g class="korb"></g><g class="rauch"></g><g class="flug"></g><g class="fig"></g></g>`;
    for (const k of ["liegt", "korb", "rauch", "flug", "fig"]) this[k] = svg.querySelector("." + k);
    // Ablagekorb: hinten Wände, darin der Kegel aus Briefen, vorn Wände mit Griffmulde
    const A = 2.1, B = 1.9, HK = 15, wand = (a, b, f) => vieleck([P(...a, 0), P(...b, 0), P(...b, HK), P(...a, HK)], f, 6);
    let kegel = "";
    for (let e = 0; e < 7; e++) for (let i = 0; i < 9 - e; i++) { const q = i / (9 - e) * PI2 + e * 0.8, r = (0.66 - e * 0.095), m = P(A / 2 + r * Math.cos(q), B / 2 + r * Math.sin(q), 5 + e * 5.6); kegel += `<g data-t="${r1(m[1] + e * 60)}" transform="${ort(m[0], m[1])}">${brief(q + 0.6 + zufall(i + e * 9), 0.95 - 0.5 * zufall(i * 3 + e), 0.92, 5)}</g>`; }
    this.korb.innerHTML = wand([0, 0], [A, 0], "url(#p26v-r)") + wand([0, 0], [0, B], WEISS) + `<g class="kegel">${kegel}</g>` + `<ellipse class="schlund" cx="${r1(P(A / 2, B / 2, 0)[0])}" cy="${r1(P(A / 2, B / 2, 45)[1])}" rx="44" ry="20" fill="${INK}"/>` + wand([0, B], [A, B], "url(#p26v-r)") + wand([A, 0], [A, B], WEISS) + (() => { const a = P(A, B * 0.34, HK), b = P(A, B * 0.66, HK), c = P(A, B * 0.62, HK - 5), d = P(A, B * 0.38, HK - 5); return vieleck([a, b, c, d], PAPIER, 5); })();
    this.kegel = this.korb.querySelector(".kegel"); [...this.kegel.children].sort((a, b) => a.dataset.t - b.dataset.t).forEach(x => this.kegel.append(x));
    this.mund = [P(A / 2, B / 2, 0)[0], P(A / 2, B / 2, 45)[1]];
    // Flugbahnen: Ziel auf dem Tisch oder daneben, eine auf dem Kopf der Person
    const ziele = [[3.0, 0.3], [0.4, 3.4], [2.9, 2.6], [1.9, 3.5], [-0.4, 2.6], [2.6, -0.5], [2.6, 3.7], [3.1, 1.4], [0.9, 2.9], [3.3, 3.3], [-0.5, 3.6], [3.2, -0.7], [1.4, 3.1], [2.8, 0.9]];
    this.fx = [430, 262];
    this.b = ziele.map(([r, l], i) => ({ ab: 62 + i * 6.4, n: 30 + 8 * zufall(i), z: P(r, l, 1), h: 300 + 130 * zufall(i + 4), a: zufall(i + 20) * PI2, da: (zufall(i + 30) - 0.5) * 9 }));
    this.b.push({ ab: 128, n: 40, z: [this.fx[0] - 4, this.fx[1] - 352], h: 190, a: 0.1, da: 6, kopf: 1 });
    for (let i = 0; i < 5; i++) this.b.push({ ab: 70 + i * 13, n: 40, z: [(i % 2 ? 1 : -1) * (900 + 120 * i), 700], h: 420, a: i, da: 7, weg: 1 });
    this.fig.setAttribute("transform", ort(...this.fx));
  },
  zeige(f) {
    // Grollen wächst, beim Ausbruch stößt der Korb nach jedem Brief zurück
    const g = f < 150 ? Math.min(f / 60, 1) * (f < 62 ? (f % 30 < 18 ? 1 : 0.15) : 0.8) : Math.max(1 - (f - 150) / 24, 0);
    schiebe(this.korb, 3.4 * g * Math.sin(f * 2.1), 2.6 * g * Math.sin(f * 1.7 + 1));
    schiebe(this.kegel, 0, f >= 62 && f < 158 ? -5 * Math.abs(Math.sin(f * 0.49)) : 0);
    // Rauch in Ballen, die aufsteigen, wachsen und zergehen
    const l = []; const [mx, my] = this.mund;
    for (let i = 0; i < 24; i++) for (let k = 0; k < 3; k++) { const ab = 8 + i * 9 + 3 * k, t = (f - ab) / 52; if (t <= 0 || t >= 1) continue; const q = zufall(i * 7 + k), v = zufall(i * 5 + k * 11); l.push([mx + 46 * t * Math.sin(t * 4 + i * 2) + (70 * t + 14) * (q - 0.45) * 2 + 40 * t, my - 8 - (250 + 90 * v) * t, (17 + 30 * v * (0.4 + t) + 12 * t) * Math.min(1, t * 6, (1 - t) * 3) * (f < 62 ? 0.75 : 1)]); }
    this.rauch.innerHTML = schwaden(l, 5) + l.filter(c => c[2] > 26).filter((c, i) => i % 3 === 0).map(([x, y, r]) => strich(`M${r1(x - r * 0.6)},${r1(y + r * 0.05)}A${r1(r * 0.6)},${r1(r * 0.6)} 0 0 1 ${r1(x - r * 0.05)},${r1(y - r * 0.6)}`, 3, rund)).join("");
    let liegt = "", flug = "", kopf = "";
    for (const b of this.b) {
      if (f < b.ab) continue; const t = Math.min((f - b.ab) / b.n, 1), x = mische(mx, b.z[0], t), y = mische(my - 10, b.z[1], t) - 4 * b.h * t * (1 - t);
      if (t >= 1 && b.weg) continue;
      const s = `<g transform="${ort(x, y)}">${brief(b.a + b.da * (1 - t), t < 1 ? 0.95 + 6 * (1 - t) : (b.kopf ? 1.1 : 0.95), mische(0.6, 0.92, Math.min(t * 3, 1)), 5)}</g>`;
      if (t < 1) flug += s; else if (b.kopf) kopf = s; else liegt += s;
    }
    this.liegt.innerHTML = liegt; this.flug.innerHTML = flug + kopf;
    const p = this.mensch(f);
    this.fig.innerHTML = MENSCH.zeichne(p) + (kopf ? "" : "");
  }
};


/* ---- 222 Eisberg ------------------------------------------------------- */
/* einzelnes Ding der Bibliothek, Fuß bei (x, y), Höhe h */
function ding26(eltern, name, raster, x, y, h) {
  const g = neu(eltern, `<g>${TEILE[name].replaceAll("server-raster", raster)}</g>`), b = g.firstChild.getBBox(), q = h / Math.max(b.width, b.height);
  g.firstChild.setAttribute("transform", `scale(${q.toFixed(3)}) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height)})`);
  schiebe(g, x, y); return g;
}
const p26Eisberg = {
  n: 234, varianten: { schraenke: "Server und Aktenschränke", fabrik: "Bergwerk, Fabrik und Frachtschiff" },
  baue(svg, v) {
    this.fabrik = v === "fabrik";
    svg.innerHTML = `<defs>${RASTER("p26e-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g class="see"></g><g class="w"><g class="eis"></g><g class="dinge"></g></g><g class="wolken"></g><g class="linie"></g>`;
    for (const k of ["see", "w", "eis", "dinge", "wolken", "linie"]) this[k] = svg.querySelector("." + k);
    // eingefroren: was den kleinen Auftritt oben trägt. Jedes Kabel steckt mit beiden Enden in einer Buchse
    if (this.fabrik) { this.werk(); return; }
    for (const [n, x, y, h] of [["p26-regal", -690, 1090, 450], ["p26-karteikasten", 690, 1060, 320], ["p26-schrank", 520, 1600, 400], ["akten", 280, 1700, 190], ["p26-tresor", -490, 1610, 370], ["telefon", 400, 800, 270]]) ding26(this.dinge, n, "p26e-r", x, y, h);
    const S = this.S = [[-270, 1090], [0, 1130], [270, 1090], [0, 1640]], vorn = (i, u, v) => [S[i][0] + u, S[i][1] - u / 2 - v], oben = i => [S[i][0], S[i][1] - 418 + 58];
    neu(this.dinge, S.map(s => bei(...s, this.schrank())).join(""));
    const stecker = ([x, y], hoch) => viereck(x - 9, hoch ? y - 30 : y - 4, 18, 34, WEISS, 5), kabel = (a, b, tief, bOben) => { const A = [a[0], a[1] + 30], B = [b[0], b[1] + (bOben ? -30 : 30)]; return [`M${ecken([A])}C${ecken([[A[0], A[1] + tief], bOben ? [B[0], B[1] - tief * 0.9] : [B[0], B[1] + tief], B])}`, stecker(a) + stecker(b, bOben)]; };
    const z = [kabel(vorn(0, 84, 34), vorn(1, 34, 34), 110), kabel(vorn(1, 84, 34), vorn(2, 34, 34), 110), kabel(vorn(0, 34, 34), [-474, 1286], 150, 1), kabel(vorn(2, 84, 34), [752, 1006], 170), kabel(vorn(1, 59, 34), oben(3), 60, 1), kabel(vorn(3, 34, 34), [-430, 1500], 150), kabel(vorn(3, 84, 34), [522, 1562], 190), kabel([428, 700], oben(2), 40, 1)];
    neu(this.dinge, strich(z.map(k => k[0]).join(""), 9, rund) + z.map(k => k[1]).join(""));
    // Mauseloch unten im Aktenschrank; wer darin wohnt, schaut heraus
    this.lampen = neu(this.dinge, "<g></g>"); this.maus = neu(this.dinge, "<g></g>");
  },
  /* Zweite Fassung: Was in jedem Gerät steckt, liegt groß im Eis: Förderturm, Fabrik, Frachtschiff */
  werk() {
    const D = 8, F = 5, hell = (d, w = F) => strich(d, w, rund).replaceAll(INK, WEISS);
    const rad = (x, y, r) => kreis(x, y, r, WEISS, D) + strich([0, 1, 2, 3].map(i => { const a = i * Math.PI / 4; return `M${r1(x - r * Math.cos(a))},${r1(y - r * Math.sin(a))}L${r1(x + r * Math.cos(a))},${r1(y + r * Math.sin(a))}`; }).join(""), F) + kreis(x, y, 10, INK, 0);
    // Bergwerk: Turm mit zwei Seilscheiben, Halle, Schacht, Lore
    const turm = strich("M-60,0L-34,-400H34L60,0M-52,-120L42,-230M52,-120L-42,-230M-42,-230L34,-330M42,-230L-34,-330M-52,-120L58,-20M52,-120L-58,-20M-52,-120H52M-42,-230H42M-36,-330H36", D) + strich("M34,-380L270,-150M34,-330L240,-100", D) + viereck(-60, -420, 120, 24, INK, D) + rad(0, -462, 52) + strich("M-52,-462V-10M50,-448L262,-220", F);
    const mine = strich("M-240,0H420", D) + vieleck([[190, 0], [190, -200], [300, -262], [410, -200], [410, 0]], WEISS, D) + viereck(262, -120, 76, 120, INK, D) + viereck(212, -180, 40, 40, PAPIER, F) + viereck(348, -180, 40, 40, PAPIER, F) + turm + bei(-160, -14, vieleck([[-62, -72], [62, -72], [44, 0], [-44, 0]], INK, D) + kreis(-26, 6, 14, WEISS, D) + kreis(26, 6, 14, WEISS, D) + vieleck([[-54, -72], [-30, -104], [-4, -88], [22, -110], [52, -72]], "url(#p26e-r)", D));
    // Fabrik: Sheddach, drei Schlote, Tor
    const fab = [[-250, 330], [-180, 390], [-110, 300]].map(([x, h]) => vieleck([[x - 24, -150], [x - 18, -h], [x + 18, -h], [x + 24, -150]], WEISS, D) + viereck(x - 19, -h + 26, 38, 26, INK, F)).join("") + vieleck([[-300, 0], [-300, -170], [-40, -170], ...[0, 1, 2].flatMap(i => [[-40 + 120 * i, -270], [80 + 120 * i, -170]]), [320, 0]], WEISS, D) + [0, 1, 2].map(i => vieleck([[-30 + 120 * i, -180], [-30 + 120 * i, -240], [42 + 120 * i, -180]], PAPIER, F)).join("") + [-270, -200, -130].map(x => viereck(x, -130, 44, 50, PAPIER, F)).join("") + viereck(0, -110, 110, 110, INK, D) + hell("M10,-82H100M10,-54H100M10,-26H100") + viereck(160, -110, 60, 50, PAPIER, F) + viereck(240, -110, 60, 50, PAPIER, F) + strich("M-340,0H360", D);
    // Frachtschiff: schwarzer Rumpf, Container, Brücke
    const kiste = (x, y, k) => viereck(x, y - 62, 118, 62, ["url(#p26e-r)", WEISS, PAPIER][k % 3], D) + strich([1, 2, 3, 4].map(i => `M${x + i * 23.6},${y - 52}v42`).join(""), F);
    let last = ""; [[4, 0], [4, 1], [3, 2]].forEach(([n, l]) => { for (let i = 0; i < n; i++) last += kiste(-250 + i * 122 + (l === 2 ? 0 : 0), -128 - 64 * l, i * 2 + l); });
    const schiff = last + viereck(-410, -300, 120, 172, WEISS, D) + viereck(-424, -340, 148, 44, INK, D) + hell("M-404,-318H-296", 10) + viereck(-376, -400, 44, 60, WEISS, D) + viereck(-376, -388, 44, 16, INK, F) + kreis(-372, -246, 13, PAPIER, F) + kreis(-330, -246, 13, PAPIER, F) + kreis(-372, -190, 13, PAPIER, F) + kreis(-330, -190, 13, PAPIER, F) + flaeche("M-450,-128H330L420,-170Q400,-40 330,0H-390Q-440,-50 -450,-128Z", INK, D) + hell("M-436,-96H372", 7) + hell("M330,-120V-84M330,-84q-22,4 -26,-16M330,-84q22,4 26,-16", 6);
    neu(this.dinge, bei(-500, 1130, mine, 0, 1.12) + bei(560, 1160, fab, 0, 1.14) + bei(-30, 1760, schiff, -4, 1.16));
    this.dampf = neu(this.dinge, "<g></g>"); this.koepfe = 1;
  },
  /* Serverschrank, schwarz mit weißen Kanten: vordere untere Ecke bei 0/0, Vorderseite rechts */
  schrank() {
    const q = 118, h = 300, V = (u, v) => [u, -u / 2 - v], feld = (u, v, b, k) => vieleck([V(u, v), V(u + b, v), V(u + b, v + k), V(u, v + k)], INK, 3.5).replaceAll(`stroke="${INK}"`, `stroke="${WEISS}"`);
    return vieleck([[0, 0], [q, -q / 2], [q, -q / 2 - h], [0, -q - h], [-q, -q / 2 - h], [-q, -q / 2]], INK, 5) + strich(`M${-q + 5},${-q / 2 - h + 1}L0,${-h}L${q - 5},${-q / 2 - h + 1}M0,${-h}V-6`, 3.5).replaceAll(INK, WEISS) + [80, 152, 224].map(v => feld(18, v, 82, 50) + strich(`M${ecken([V(54, v + 25)])}L${ecken([V(88, v + 25)])}`, 3.5).replaceAll(INK, WEISS)).join("") + strich([90, 120, 150, 180].map(v => `M-96,${-48 - v}L-24,${-12 - v}`).join(""), 3).replaceAll(INK, WEISS);
  },
  /* Maus im Loch: kommt mit u von 0 bis 1 hervor */
  mausImLoch(f, u) {
    const lid = f % 70 > 64 ? 1 : 0, nase = 1.6 * Math.sin(f * 0.9), x = mische(70, 0, u);
    return `${flaeche("M-38,19V-40Q-38,-84 0,-103Q38,-122 38,-78V-19Z", INK, 5)}<clipPath id="p26e-l"><path d="M-160,80V-160H38V-19L-38,19V80Z"/></clipPath><g clip-path="url(#p26e-l)">${bei(x - 22, -14, `${kreis(-4, -44, 17, WEISS, 4)}${kreis(26, -46, 17, WEISS, 4)}${flaeche("M42,-22Q40,12 8,14Q-24,14 -44,2Q-28,-34 6,-40Q38,-42 42,-22Z", WEISS, 4)}${lid ? strich("M-10,-14q6,5 12,0", 4, rund) : kreis(-3, -15, 5, INK, 0)}${kreis(-43, 1 + nase * 0.5, 6, INK, 0)}${strich(`M-26,4L-58,${r1(-8 + nase)}M-26,8L-56,${r1(14 + nase)}`, 3, rund)}`)}</g>`;
  },
  zeige(f) {
    // Kamera: erst nah an der Spitze, dann hinab, zuletzt so weit zurück, dass beides im Bild ist
    const a = sanft((f - 40) / 84), b = sanft((f - 140) / 46), z = mische(mische(1.75, 1.0, a), 0.39, b), cy = mische(mische(-110, 1240, a), 712, b), ort = (x, y) => [960 + x * z, 470 + (y - cy) * z];
    this.w.setAttribute("transform", `translate(960 470) scale(${z.toFixed(4)}) translate(0 ${r1(-cy)})`);
    const see = { oben: ort(0, 14)[1], welle: 5 + 5 * z, laenge: 120 + 110 * z, tempo: 1 };
    this.see.innerHTML = see.oben < H + 40 ? NATUR.wasser("p26e-w", f, { ...see, strich: 5 }) : "";
    // Eis in Bildstärke: Umriss 5, Kanten 3
    const w = 5 / z, w3 = 3 / z;
    const berg = [[-190, 14], [-150, -70], [-96, -96], [-60, -190], [70, -196], [104, -120], [168, -88], [214, 14], [520, 220], [720, 520], [1060, 800], [1130, 1230], [860, 1640], [420, 1900], [90, 2120], [-330, 2010], [-640, 1700], [-1010, 1420], [-1180, 1010], [-1010, 620], [-610, 380], [-420, 120]];
    const g = 1.62, winkt = f < 10 ? 0 : 1, sw = 16 * Math.sin((f - 10) * 0.34), p = { x: 4, y: -178, g, wer: this.fabrik ? "schirmmuetze" : "bommel", blick: 0, lid: MENSCH.lid(f, 4), strich: w * mische(0.95, 0.6, b), beine: fuesse(4, -178, 0, g), mund: "froh", augen: f > 14 ? "froh" : "punkt", kopf: { neig: winkt * 3 * Math.sin((f - 10) * 0.17) } };
    const u = gleit(f, 6, 12), arme = [{ winkel: [8, 10] }, { winkel: [mische(8, 128, u), mische(10, 34 + sw, u)], hand: "offen" }];
    this.eis.innerHTML = vieleck(berg, WEISS, w) + strich("M-60,-190L-20,-96L-46,14M-20,-96L104,-120M-96,-96L-20,-96M-190,14L-300,330L-610,380M-300,330L-60,470L214,14M-60,470L520,220M-60,470L-300,330M-46,14L-60,470M-1010,620L-760,760M1060,800L820,900L720,520M-1010,1420L-800,1330M-330,2010L-240,1840L-640,1700M-240,1840L90,2120M-240,1840L160,1800L420,1900M160,1800L90,2120M860,1640L800,1500", w3) + MENSCH.zeichne({ ...p, arme });
    if (!this.fabrik) this.lampen.innerHTML = this.S.map(([x, y], i) => [80, 152, 224].map((v, j) => zufall(Math.floor((f + i * 7 + j * 11) / 16) * 5 + i * 13 + j * 3) > 0.4 ? bei(x + 34, y - 17 - v - 25, kreis(0, 0, 7, WEISS, 0)) : "").join("")).join("");
    if (!this.fabrik) this.maus.innerHTML = bei(588, 1532, this.mausImLoch(f, gleit(f, 112, 12) - gleit(f, 134, 6) + gleit(f, 146, 14)));
    // Wasserlinie auch vor dem Eis, damit die Spitze im Wasser steckt
    let d = ""; const l = ort(-200, 0)[0], r = ort(226, 0)[0]; for (let x = Math.floor(l / 15) * 15; x <= r + 15; x += 15) d += `${d ? "L" : "M"}${x},${r1(NATUR.wellenhoehe(f, x + 5, see))}`;
    this.linie.innerHTML = see.oben > -20 ? strich(d, 5, rund) : "";
    // zwei runde Wolken über der Spitze
    const wo = (x, y, b, form) => { const [px, py] = [960 + x * mische(1, 0.72, b1) + f * 0.12, mische(y + (470 - cy * z - 500) * 0.8, y * 0.45 + 24, b1)]; return NATUR.wolke(px, py, b * mische(1, 0.62, b1), { form }); }, b1 = b;
    this.wolken.innerHTML = cy < 760 || f > 158 ? wo(-640, 250, 330, 0) + wo(610, 190, 250, 1) : "";
  }
};

/* ---- 260 Bohnenranke --------------------------------------------------- */
const p26Ranke = {
  n: 256,
  baue(svg) {
    ebenen(this, svg, "p26b-r", "himmel", "boden", "haus", "ranke", "dach", "topf", "fig");
    const G = this.G = 868, L = this.L = 500, R = this.R = 1500, D = this.D = 372;
    this.boden.innerHTML = NATUR.platte(40, 1880, G, { tiefe: 78, dicke: 20 });
    // Haus im Schnitt, alle Umrisse 5, innen 3
    this.haus.innerHTML = flaeche(`M${L},${G}V${D}L1000,${D - 270}L${R},${D}V${G}Z`) + viereck(L - 12, D - 10, 24, G - D + 10) + viereck(R - 12, D - 10, 24, G - D + 10)
      + viereck(1238, 500, 170, 170, PAPIER) + strich("M1323,500V670M1238,585H1408", 3.5) + viereck(1224, 670, 198, 16);
    this.topf.innerHTML = bei(1000, G - 6, vieleck([[-66, -84], [66, -84], [48, 0], [-48, 0]]) + viereck(-76, -108, 152, 28));
    // Verlauf der Ranke: windet sich nach oben aus dem Bild
    this.p = []; for (let i = 0; i <= 90; i++) { const u = i / 90; this.p.push([1000 + (12 + 58 * Math.min(u * 3, 1)) * Math.sin(u * 15.5), G - 100 - u * 900]); }
    this.l = [0]; this.p.slice(1).forEach((q, i) => this.l.push(this.l[i] + Math.hypot(q[0] - this.p[i][0], q[1] - this.p[i][1])));
    this.b = []; for (let i = 0; i < 17; i++) this.b.push({ i: 5 + i * 5, s: i % 2 ? 1 : -1, g: 0.74 + 0.3 * zufall(i) });
    this.durch = this.p.findIndex(q => q[1] < D - 250); this.ab = 0; while (this.wuchs(this.ab) * this.l[90] <= this.l[this.durch] && this.ab < this.n) this.ab++;
  },
  wuchs: f => 0.05 * gleit(f, 22, 18) + 0.95 * sanft((f - 44) / 108),
  // Blatt der Ranke: eine Karte mit Zeilen, der Umriss bleibt in jeder Größe gleich stark
  karte: (g, fill) => viereck(0, -34 * g, 104 * g, 68 * g, fill) + (g > 0.3 ? strich(`M${r1(16 * g)},${r1(-14 * g)}H${r1(70 * g)}M${r1(16 * g)},${r1(4 * g)}H${r1(88 * g)}M${r1(16 * g)},${r1(20 * g)}H${r1(58 * g)}`, 3) : ""),
  zeige(f) {
    const { G, L, R, D } = this, n = 90, u = this.wuchs(f), TAG = 160;
    // Nacht: Mond und Sterne; am Morgen kommt die Sonne hinter der Platte hervor
    let h = "";
    if (f < TAG) { const m = f / TAG, x = 130 + 210 * m, y = 420 - 260 * Math.sin(Math.PI * (0.15 + 0.7 * m)), aus = gleit(f, TAG - 14, 14); h = flaeche(`M${r1(x + 18)},${r1(y - 52 - 240 * aus)}a56,56 0 1 0 0,104a66,66 0 0 1 0,-104Z`); for (let i = 0; i < 18; i++) { const sx = i < 9 ? 60 + 370 * zufall(i + 2) : 1560 + 320 * zufall(i + 2), sy = 50 + 560 * zufall(i + 60), g = 11 * (1 - gleit(f, TAG - 24 + i % 9 * 1.5, 8)); if (Math.hypot(sx - x, sy - y) < 110 || g < 1) continue; h += strich(`M${r1(sx - g)},${r1(sy)}h${r1(2 * g)}M${r1(sx)},${r1(sy - g)}v${r1(2 * g)}`, 3.5, rund); } }
    const t = gleit(f, TAG - 6, 44); if (t > 0) { const x = 240, y = G + 60 - 620 * t; h += `<clipPath id="p26b-so"><rect x="0" y="0" width="${W}" height="${G - 20}"/></clipPath><g clip-path="url(#p26b-so)">` + kreis(x, y, 58) + strich([...Array(10).keys()].map(i => { const a = i * PI2 / 10 + f * 0.01; return `M${r1(x + 80 * Math.cos(a))},${r1(y + 80 * Math.sin(a))}L${r1(x + 108 * Math.cos(a))},${r1(y + 108 * Math.sin(a))}`; }).join(""), 5, rund) + "</g>"; }
    this.himmel.innerHTML = h;
    // Ranke bis zur Spitze
    const La = u * this.l[n]; let k = 0; while (k < n && this.l[k + 1] <= La) k++;
    const spitze = k < n ? [0, 1].map(i => mische(this.p[k][i], this.p[k + 1][i], (La - this.l[k]) / (this.l[k + 1] - this.l[k]))) : this.p[n], pts = [...this.p.slice(0, k + 1), spitze], dick = 12 + 16 * Math.min(u * 1.6, 1);
    let blaetter = "";
    for (const b of this.b) {
      const auf = La > this.l[b.i] ? Math.min((La - this.l[b.i]) / 150, 1) : 0; if (auf <= 0) continue;
      const [x, y] = this.p[b.i], g = b.g * (haus(auf) + 0.08 * Math.sin(Math.PI * auf)), wi = (b.s > 0 ? -22 : 202) + 4 * Math.sin(f * 0.1 + b.i);
      blaetter += bei(x + b.s * dick * 0.35, y, strich(`M0,0H${r1(36 * g)}`, 5) + bei(32 * g, 0, this.karte(g, WEISS), 0, 1, b.s < 0 ? -1 : 1), wi);
    }
    this.ranke.innerHTML = u > 0.002 ? schlauch(kurve(pts), dick) : "";
    // Dach: reißt auf, wenn die Spitze ankommt, Ziegel fliegen
    const da = f >= this.ab - 3, seite = s => { const a = [1000 + s * 540, D + 24], b = da ? [1000 + s * 74, D - 228] : [1000, D - 270]; return vieleck([a, [b[0], b[1]], [b[0], b[1] + 26], [a[0] - s * 40, a[1] + 8]]); };
    let dach = da ? seite(-1) + seite(1) : vieleck([[460, D + 24], [1000, D - 272], [1540, D + 24], [1500, D + 32], [1000, D - 242], [500, D + 32]]);
    if (da) { dach += strich(`M926,${D - 228}l12,-14l4,18l10,-8M1074,${D - 228}l-12,-14l-4,18l-10,-8`, 5, rund); for (let i = 0; i < 9; i++) { const e = (f - this.ab + 3) / 30, s = i % 2 ? 1 : -1, x = 1000 + s * (30 + 34 * i) * e * 1.7 + s * 26, y = D - 250 - 520 * e * (0.6 + 0.5 * zufall(i)) + 640 * e * e; if (y < H + 40) dach += bei(x, y, viereck(-22, -13, 44, 26), s * 300 * e + i * 30); } }
    this.dach.innerHTML = dach + blaetter;
    // grüne Karte im Topf: der eine Datensatz, aus dem alles wächst
    const wackel = 3 * Math.sin((f - 14) * 0.9) * (f > 14 && f < 44 ? 1 : 0);
    this.fig.innerHTML = bei(952, G - 136, `<g>${this.karte(1, GRUEN)}</g>`, wackel) + this.topf.innerHTML;
    // Person schläft auf dem Hocker, der Kopf sinkt; am Morgen steht sie auf, staunt und zeigt hinauf
    const g = 3.9, X = 640, S = [X, G - 74], WACH = 168, atem = Math.sin(f / 26 * Math.PI), sitzt = { x: X, y: G, blick: 90, g, wer: "dutt", sitz: S, beine: fuesse(X + 11 * g, G, 90, g), augen: f < WACH - 4 ? "zu" : "gross", brauen: f < WACH - 4 ? "keine" : "hoch", mund: f < WACH - 4 ? "klein" : "staunen", kruemme: 11 + 1.5 * atem, lehne: 4, kopf: { neig: 20 + 3 * atem }, arme: [{ zu: [X + 12 * g, G - 74 - 9 * g] }, { zu: [X + 14 * g, G - 74 - 8 * g] }] };
    const wach = gleit(f, WACH - 8, 12), auf = gleit(f, WACH + 8, 14), oben = gleit(f, WACH + 26, 12), H0 = MENSCH.stelle(sitzt).huefte, sx = X + 11 * g;
    const sitz2 = { ...sitzt, kruemme: mische(sitzt.kruemme, 0, wach), lehne: mische(4, -6, wach), kopf: { neig: mische(20 + 3 * atem, -20, wach) }, seh: [0.2, -0.9 * wach] };
    const steht = { x: sx, y: G, blick: 90, g, wer: "dutt", beine: fuesse(sx, G, 90, g), augen: "gross", brauen: "hoch", mund: "froh", lehne: -5, kopf: { neig: -20 }, seh: [0.2, -0.9], lid: MENSCH.lid(f, 3), arme: [{ von: { winkel: [8, 12] }, nach: { winkel: [138, 8], hand: "zeigen" }, t: oben }, { winkel: [8, 14] }] };
    const vor = Math.sin(Math.PI * auf), p = auf <= 0 ? sitz2 : MENSCH.misch({ ...sitz2, sitz: undefined, x: sx, huefte: [(X - sx) / g, 29.7 - (G - H0[1]) / g], beine: sitzt.beine }, { ...steht, beine: auf < 1 ? sitzt.beine : steht.beine }, auf);
    const hocker = viereck(X - 52, G - 74, 104, 16) + viereck(X - 42, G - 58, 14, 58) + viereck(X + 28, G - 58, 14, 58);
    this.fig.innerHTML = hocker + this.fig.innerHTML + MENSCH.zeichne({ ...p, lehne: (p.lehne || 0) + 16 * vor });
    if (f < WACH - 10) this.fig.innerHTML += [0, 1, 2].map(i => { const e = ((f + i * 20) % 60) / 60, s = 9 + 12 * e; return e > 0.95 || e < 0.05 ? "" : strich(`M${r1(X - 60 - 44 * e - s)},${r1(G - 330 - 90 * e - s)}h${r1(2 * s)}l${r1(-2 * s)},${r1(2 * s)}h${r1(2 * s)}`, 4); }).join("");
  }
};

/* ---- 271 Tauchgang ----------------------------------------------------- */
/* Aufschrift des Ordners in der zweiten Fassung, altes Datum im Fund in der dritten */
const p26TEXTE = { ordner: "VERSCHIEDENES", datum: "1998" };
const p26Tauchgang = {
  n: 400, varianten: { akte: "holt eine Akte", ordner: "holt einen Ordner mit Aufschrift, darin steckt der Vertrag", laptop: "ein Laptop mit Lampe schwimmt mit, am Ende tauchen beide auf und das alte Datum wird gestrichen" },
  baue(svg, v) {
    this.ordner = v === "ordner"; this.wer = this.ordner ? "schirm" : "brille";
    // Welt: Schubladenwand 1920 breit und 2700 hoch, oben links eine Empore mit Schreibtisch
    const B = 192, HB = 132; this.z = [7 * B, 15 * HB];              // die gesuchte Schublade
    let wand = "", griffe = ""; for (let j = -1; j < 21; j++) for (let i = 0; i < 10; i++) { const x = i * B, y = j * HB; wand += `M${x + 8},${y + 8}h${B - 16}v${HB - 16}h${16 - B}Z`; griffe += `M${x + 62},${y + 40}h${B - 124}v26h${124 - B}ZM${x + 78},${y + 90}h${B - 156}`; }
    svg.innerHTML = grund("p26t-r") + `<g class="mo"></g><g class="w"><rect y="-140" width="1920" height="2920" fill="${WEISS}"/>${strich(wand, 3.5)}${strich(griffe, 3)}<g class="fach"></g>
      <g class="empore">${viereck(-20, -200, 800, 960, PAPIER)}${viereck(-20, 740, 820, 40)}${viereck(90, 110, 210, 210)}${strich("M195,110V320M90,215H300", 3.5)}${viereck(74, 320, 242, 16)}
        ${viereck(100, 582, 22, 158)}${viereck(368, 582, 22, 158)}${viereck(80, 560, 330, 22)}</g><g class="treibt"></g><g class="see"></g><g class="blasen"></g><g class="fig"></g></g>`;
    for (const k of ["mo", "w", "fach", "treibt", "see", "blasen", "fig"]) this[k] = svg.querySelector("." + k);
    this.akte = document.createElementNS(NS, "g"); if (this.ordner) this.w.insertBefore(this.akte, this.fig);
    this.laptop = v === "laptop"; for (const k of ["lap", "vorn"]) this[k] = document.createElementNS(NS, "g"); if (this.laptop) { this.w.insertBefore(this.lap, this.fig); this.w.append(this.vorn); }
    this.treibt.innerHTML = `<g>${viereck(-60, -78, 120, 74)}${strich("M-36,-54h50M-36,-36h70", 3.5)}${vieleck([[-76, -4], [76, -4], [66, 8], [-66, 8]])}</g><g>${viereck(-15, -34, 30, 34)}${strich("M15,-27h13v18h-13")}</g>`;
    if (this.laptop) { this.treibt.firstElementChild.style.display = "none"; const raum = this.w.querySelector(".empore rect"); raum.setAttribute("y", -1400); raum.setAttribute("height", 2160); }
  },
  zeige(f) {
    const g = 3.8, C = 46 * g, AB = 92, AN = 200, B = 192, HB = 132, [zx, zy] = this.z, X0 = 610, Y0 = 744;
    // Wasser steigt bis über den Kopf, dann stößt sich die Person ab und taucht: im Bogen von der Empore, steil hinab, unten wieder waagerecht zur Schublade
    const wasser = f < 14 ? 1150 : mische(1150, -110, sanft((f - 14) / 62)), t = sanft((f - AB) / (AN - AB)), A = [X0, Y0 - C], E = [zx - 74, zy + 60];
    const P = u => { const q = 1 - u; return [0, 1].map(k => q * q * q * A[k] + 3 * q * q * u * [1130, 330][k] + 3 * q * u * u * [930, 1720][k] + u * u * u * E[k]); };
    // Dritte Fassung: Nach dem Fund steigt die Person zur Oberfläche, die Kamera kommt mit
    const lap = this.laptop, AUF = 250, OBEN = 316, steigt = lap ? sanft((f - AUF) / (OBEN - AUF)) : 0, LUFT = [1150, wasser + 6];
    let p = P(t); if (steigt > 0) p = [mische(E[0], LUFT[0], sanft(steigt)), mische(E[1], LUFT[1], steigt) - (f > OBEN - 6 ? 26 * Math.exp(-(f - OBEN + 6) / 12) * Math.sin((f - OBEN + 6) * 0.3) : 0)];
    const v0 = P(Math.max(t - 0.02, 0)), v1 = P(Math.min(t + 0.02, 1)), rich = Math.atan2(v1[1] - v0[1], v1[0] - v0[0]) * 180 / Math.PI, cam = steigt > 0 ? mische(zy - 500, -640, sanft((f - AUF - 4) / (OBEN - AUF))) : Math.max(0, mische(0, zy - 500, sanft((f - AB - 14) / 92)));
    const nah = lap ? 0.32 * gleit(f, 322, 30) : 0; this.w.setAttribute("transform", ort(-1230 * nah, -cam * (1 + nah) - 440 * nah, nah ? ` scale(${r1((1 + nah) * 1000) / 1000})` : ""));
    // Dinge auf dem Tisch schwimmen auf, sobald das Wasser sie erreicht
    const heb = Math.min(Math.max(0, 540 - wasser), 600), wo = Math.sin(f * 0.13);
    [[215, 0.5], [350, 0.8]].forEach(([x, q], i) => { const h = heb; this.treibt.children[i].setAttribute("transform", ort(x + (h ? 14 * wo * q + h * 0.12 * (i ? 1 : -0.4) : 0), 552 - h + (h ? 6 * Math.sin(f * 0.2 + i * 2) : 0), ` rotate(${r1(h ? 9 * Math.sin(f * 0.11 + i) : 0)})`)); });
    // Haltung: stehen, erschrecken, Luft holen; dann gestreckt schwimmen; am Ende aufrecht vor der Schublade
    const um = gleit(f, AB, 16), an = gleit(f, AN - 12, 22), dreh = (rich + 90) * um * (1 - an) + 8 * an, k = (f - AB) * 0.42, zug = (f - AB) % 40 / 40;
    const hier = { x: 0, y: C, blick: 90, g, wer: this.wer, strich: 5, lid: 0 }, stand = fuesse(0, C, 90, g);
    let q;
    if (f < AB) q = person(f, { ...hier, saat: 5, mund: "ruhig", arme: [{ winkel: [6, 10] }, { winkel: [16, 14], hand: "faust" }] }, [["tu", 24, { augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: 14 }, seh: [0.2, 0.9], arme: [{ winkel: [24, 40] }, { winkel: [34, 40], hand: "faust" }] }, 8], ["tu", 54, { augen: "gross", brauen: "keine", mund: "gepresst", kopf: { neig: -8 }, lehne: -5, arme: [{ winkel: [10, 14] }, { winkel: [70, 24], hand: "faust" }] }, 12], ["tu", 80, { augen: "gross", mund: "gepresst", lehne: 14, kruemme: 8, huefte: [-2, 4], arme: [{ winkel: [-34, 10] }, { winkel: [96, 14], hand: "faust" }] }, 12]]);
    else {
      // Kraulbeine und ein Armzug je 40 Bilder: am Ohr vorbei nach vorn, unter dem Körper zurück; die Lampe bleibt vorn
      const arm = f >= AB + 90 ? mische(103.8, 92, an) : zug < 0.55 ? mische(172, 14, sanft(zug / 0.55)) : mische(14, -188, sanft((zug - 0.55) / 0.45)), beug = f >= AB + 90 ? mische(69.3, 40, an) : zug < 0.55 ? 10 + 60 * Math.sin(Math.PI * zug / 0.55) : 24 * Math.sin(Math.PI * (zug - 0.55) / 0.45) + 10;
      const bein = [0, 1].map(i => ({ winkel: [mische(17 * Math.sin(k + i * Math.PI), 6 + 12 * Math.sin((f - AN) * 0.16 + i * Math.PI), an), mische(14 - 12 * Math.cos(k + i * Math.PI), 24, an)], fusswinkel: 34 }));
      const schwimmt = { ...hier, augen: "gross", mund: "gepresst", lehne: 0, kruemme: -4, kopf: { neig: -62 * (1 - an) - 2 * an }, seh: [0.7, mische(0, 0.35, an)], arme: [{ winkel: [arm, beug], hand: "offen" }, { winkel: [mische(168, 98, an), mische(6, 10, an)], hand: "faust" }], beine: bein };
      q = um < 1 ? ueber({ ...person(AB, { ...hier, mund: "gepresst" }, [["tu", 0, { augen: "gross", mund: "gepresst", lehne: 14, kruemme: 8, huefte: [-2, 4], arme: [{ winkel: [-34, 10] }, { winkel: [96, 14], hand: "faust" }] }]]), beine: stand }, schwimmt, um) : schwimmt;
    }
    // Schublade geht auf, die Hand holt die grüne Akte heraus
    const auf = gleit(f, 212, 18), heraus = gleit(f, 226, 18), w = dreh * Math.PI / 180, um2 = (x, y) => [p[0] + x * Math.cos(w) - y * Math.sin(w), p[1] + bob + x * Math.sin(w) + y * Math.cos(w)], bob = 5 * Math.sin((f - AN) * 0.16) * an, zurueck = (x, y) => { const a = x - p[0], b = y - p[1] - bob; return [a * Math.cos(w) + b * Math.sin(w), -a * Math.sin(w) + b * Math.cos(w)]; };
    const akte = [zx + 34 - 20 * auf, zy + 26 + 26 * auf - 74 * heraus], fasst = gleit(f, 204, 12);
    if (f >= 204) q = dazu(q, { arme: [{ zu: zurueck(...(f < 228 ? [mische(zx + 62, akte[0] + 6, gleit(f, 218, 8)), mische(zy + 54 + 34 * auf, akte[1] + 20, gleit(f, 218, 8))] : [akte[0] + 6, akte[1] + 20])), hand: "faust" }, q.arme[1]], mund: "gepresst" }, fasst);
    // Auftauchen: Lampe nach oben, Beine schlagen; oben die Lampe gegen den Stift tauschen, die Akte aufschlagen, das Datum streichen
    const TAUSCH = 336, SCHLAG = 346, STRICH = 370, fund = lap ? 1 + 1.2 * gleit(f, SCHLAG - 8, 16) : 1, mitAkte = [p[0] + 96, p[1] - 40], KISTE = [p[0] - 172, wasser + 6 + 5 * Math.sin(f * 0.1)], DAT = [mitAkte[0] + 26, mitAkte[1] - 22 * fund + 36 * fund - 40];
    if (steigt > 0) {
      const zurLampe = gleit(f, TAUSCH - 14, 14), zumBlatt = gleit(f, TAUSCH + 4, 22), zieht = gleit(f, STRICH, 9), oben = gleit(f, OBEN - 14, 14), stiftZu = [DAT[0] + mische(28, -62, 1) + 84 * zieht - 14, DAT[1] + 22];
      q = dazu(q, { lehne: 0, kopf: { neig: mische(-14, f > SCHLAG ? 8 : 0, oben) }, seh: [0.7, f > SCHLAG ? 0.5 : -0.3], augen: f > STRICH + 14 ? "froh" : "gross", mund: f < OBEN - 6 ? "gepresst" : f < TAUSCH - 16 ? "staunen" : f > STRICH + 10 ? "lachen" : "laecheln",
        arme: [{ von: { zu: zurueck(akte[0] + 6, akte[1] + 20) }, nach: { zu: zurueck(...mitAkte) }, t: gleit(f, AUF, 14), hand: "faust" },
          { von: { von: { winkel: [98, 10] }, nach: { winkel: [164, 6] }, t: gleit(f, AUF, 18) }, nach: { von: { zu: zurueck(KISTE[0] + 74, KISTE[1] - 20) }, nach: { zu: zurueck(...stiftZu) }, t: zumBlatt * (1 - 0.55 * gleit(f, STRICH + 11, 12)) }, t: zurLampe, hand: "faust" }],
        beine: [0, 1].map(i => ({ winkel: [mische(15, 9, oben) * Math.sin(f * mische(0.42, 0.42, oben) + i * Math.PI), 16 - 10 * Math.cos(f * 0.42 + i * Math.PI)], fusswinkel: 34 })) }, gleit(f, AUF, 12));
    }
    const S = MENSCH.stelle(q), L = S.haende[1], ab6 = steigt > 0 ? -92 * gleit(f, AUF, 18) + 92 * gleit(f, TAUSCH - 14, 14) : 0, lw = ab6 + (f < AB ? mische(mische(66, 20, gleit(f, 24, 8)), -4, gleit(f, 54, 12)) + 10 * gleit(f, 80, 12) : mische(mische(10, -78, um), mische(-78, 6, an), an)), lampe = lap && f >= TAUSCH ? "" : bei(L[0], L[1], viereck(-34, -11, 52, 22) + vieleck([[18, -13], [38, -22], [38, 22], [18, 13]]), lw);
    const zeichne = MENSCH.zeichne({ ...q, ding: "", hinten: lampe });
    this.fig.innerHTML = `<g transform="translate(${r1(p[0])} ${r1(p[1] + bob)}) rotate(${r1(dreh)})">${zeichne}</g>`;
    // Lichtkegel: im Wasser, wo die Lampe hinleuchtet, fehlt das Moiré
    const [lx, ly] = um2(...L), ri = (dreh + lw) * Math.PI / 180, K = (a, r) => [lx + r * Math.cos(ri + a), ly + r * Math.sin(ri + a)], licht = gleit(f, AB + 4, 14) * (1 - gleit(f, OBEN - 30, 16));
    // Der Laptop schwimmt, indem er seinen Deckel auf und zu schlägt; die Lampe klemmt oben am Deckel
    let strahl = "";
    if (lap) {
      const tl = sanft((f - AB - 10) / (AN - AB)), lp = P(tl), hin = gleit(f, AB - 4, 40), da = gleit(f, AN - 8, 26), hoch = gleit(f, AUF, 24), ruht = gleit(f, OBEN - 16, 16);
      const hl = Math.min(heb, 330), start = [215 + (heb ? 7 * wo - hl * 0.05 : 0), 552 - hl + (heb ? 6 * Math.sin(f * 0.2) : 0)], neben = [lp[0] - 190, lp[1] + 40], dort = [E[0] - 190, E[1] - 96 + 8 * Math.sin(f * 0.13)], auf2 = [p[0] - 190, p[1] + 60];
      let o = [0, 1].map(i => mische(mische(mische(start[i], neben[i], hin), dort[i], da), auf2[i], hoch)); o = [0, 1].map(i => mische(o[i], KISTE[i], ruht));
      const kipp = mische(mische((rich + 90) * gleit(f, AB, 18), 14, da), 0, hoch) + (heb && !hin ? 5 * Math.sin(f * 0.11) : 0), schlaegt = hin * (1 - 0.8 * da * (1 - hoch)) * (1 - ruht), deckel = 1 - schlaegt * (0.36 + 0.36 * Math.sin(f * 0.42)), oberkante = -8 - 78 * deckel, lr = mische(mische(-90, 38, da), -90, hoch);
      const klemmt = `<g transform="translate(0 ${r1(oberkante - 10)}) rotate(${r1(lr)})">${viereck(-16, -10, 28, 20)}${vieleck([[12, -11], [28, -18], [28, 18], [12, 11]])}</g>${strich(`M0,${r1(oberkante)}v-6`, 5)}`, stift = f < TAUSCH ? strich(`M76,-10V-62`, 9, rund) : bei(86, -16, viereck(-34, -11, 52, 22) + vieleck([[18, -13], [38, -22], [38, 22], [18, 13]]));
      this.lap.innerHTML = bei(o[0], o[1], stift + klemmt + viereck(-60, -4 - 78 * deckel, 120, 78 * deckel) + strich(`M-36,${r1(-4 - 54 * deckel)}h50M-36,${r1(-4 - 32 * deckel)}h70`, 3.5) + vieleck([[-76, -4], [92, -4], [82, 8], [-66, 8]]), kipp);
      if (licht > 0.02) { const r0 = (kipp + lr) * Math.PI / 180, kr = kipp * Math.PI / 180, q0 = [o[0] - (oberkante - 10) * Math.sin(kr), o[1] + (oberkante - 10) * Math.cos(kr)], R1 = (a, r) => [q0[0] + r * Math.cos(r0 + a), q0[1] + r * Math.sin(r0 + a)]; strahl = `<polygon points="${ecken([R1(-1.2, 16), R1(-0.24, 420 * licht), R1(0, 450 * licht), R1(0.24, 420 * licht), R1(1.2, 16)])}" fill="#000"/>`; }
    }
    this.mo.innerHTML = NATUR.moire("p26t-w", f, { tinte: 1 + 0.35 * gleit(f, AB, 60), grund: "none" });
    const see = { oben: wasser, welle: 11, laenge: 230, tempo: 1.4 }; let d = ""; for (let x = -20; x <= 1940; x += 20) d += `${d ? "L" : "M"}${x},${r1(NATUR.wellenhoehe(f, x, see))}`;
    this.see.innerHTML = `<mask id="p26t-m" maskUnits="userSpaceOnUse" x="-20" y="-300" width="1960" height="3300"><rect x="-20" y="-300" width="1960" height="3300" fill="#fff"/>${licht > 0.02 ? `<polygon points="${ecken([K(-1.2, 16), K(-0.34, 620 * licht), K(-0.18, 680 * licht), K(0, 700 * licht), K(0.18, 680 * licht), K(0.34, 620 * licht), K(1.2, 16)])}" fill="#000"/>${an > 0.02 ? `<circle cx="${r1(lx + 40)}" cy="${r1(ly + 60)}" r="${r1(170 * an)}" fill="#000"/>` : ""}` : ""}${strahl}</mask><path d="${d}V2800H-20Z" fill="url(#p26t-w)" mask="url(#p26t-m)"/>${wasser > cam - 60 ? strich(d, 5) : ""}`;
    this.fach.innerHTML = auf > 0 ? `${viereck(zx + 8, zy + 8, B - 16, HB - 16, INK, 3.5)}${this.ordner || steigt > 0 ? "" : bei(akte[0], akte[1], viereck(0, -22, 112, 92, GRUEN) + strich("M18,4h62M18,24h46", 3.5))}<g transform="translate(${r1(-26 * auf)} ${r1(34 * auf)})">${viereck(zx + 8, zy + 8, B - 16, HB - 16)}${viereck(zx + 62, zy + 40, B - 124, 26, WEISS, 3)}${strich(`M${zx + 78},${zy + 90}h${B - 156}`, 3)}</g>` : "";
    if (this.ordner) { // liegt erst im Fach, kommt mit der Hand heraus und wird groß; dann steigt der Vertrag heraus
      const gross = gleit(f, 246, 16), k = 1 + 1.5 * gross, zeigt = gleit(f, 266, 14), s = 3.5 / Math.sqrt(k), blatt = `<g transform="translate(0 ${r1(-54 * zeigt)})">${viereck(16, -16, 78, 74, WEISS, s)}${strich("M26,-4h34M26,6h56M26,16h48", s)}</g>`;
      this.akte.innerHTML = auf > 0 ? `<g clip-path="url(#p26t-f)">${bei(akte[0] + 6 - 6 * k, akte[1] + 20 - 20 * k, `<g transform="scale(${k.toFixed(3)})">${vieleck([[0, -22], [38, -22], [46, -14], [112, -14], [112, 70], [0, 70]], GRUEN, s)}${zeigt > 0 ? blatt : ""}${viereck(0, 2, 112, 68, GRUEN, s)}${viereck(8, 38, 96, 24, WEISS, s * 0.8)}<text x="56" y="54" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="11.6">${p26TEXTE.ordner}</text></g>`)}</g><clipPath id="p26t-f"><path d="M-20,-300H1960V3300H-20Z${heraus < 0.99 ? `M${zx - 60},${zy + 116}V${zy + 400}H${zx + 300}V${zy + 116}Z` : ""}" clip-rule="evenodd"/></clipPath>` : "";
    }
    if (lap && steigt > 0) { // die Akte wandert mit der Hand nach oben, wird groß und klappt nach oben auf
      const h0 = um2(...S.haende[0]), k = fund, klappt = gleit(f, SCHLAG + 4, 16), s = 3.5 / Math.sqrt(k), streicht = gleit(f, STRICH, 9), cs = Math.cos(Math.PI * klappt);
      const akteBild = `<g transform="translate(${r1(h0[0] - 6)} ${r1(h0[1] - 70 * k + 16)}) scale(${k.toFixed(3)})">${viereck(0, 0, 112, 78, GRUEN, s)}${klappt > 0.02 ? viereck(5, 4, 102, 70, WEISS, s * 0.8) + `<text x="13" y="65" font-family="Space Mono, monospace" font-weight="700" font-size="17">${p26TEXTE.datum}</text>` + strich("M14,17h72M14,28h80M14,39h54", s * 0.8) + (streicht > 0 ? strich(`M10,62L${r1(10 + 46 * streicht)},${r1(62 - 5 * streicht)}`, 3) : "") : ""}<g transform="scale(1 ${r1((Math.abs(cs) < 0.02 ? 0.02 : cs) * 100) / 100})">${viereck(0, 0, 112, 78, cs > 0 ? GRUEN : WEISS, s)}${cs > 0 ? strich("M18,22h62M18,42h46", s) : ""}</g></g>`;
      const h1 = um2(...S.haende[1]), stiftBild = f >= TAUSCH ? vieleck([[h1[0] - 20, h1[1] + 22], [h1[0] + 26, h1[1] - 32], [h1[0] + 34, h1[1] - 25], [h1[0] - 12, h1[1] + 29]], WEISS, 4) + vieleck([[h1[0] + 26, h1[1] - 32], [h1[0] + 38, h1[1] - 38], [h1[0] + 34, h1[1] - 25]], INK, 3) : "";
      this.vorn.innerHTML = akteBild + stiftBild + (f >= TAUSCH ? kreis(h1[0], h1[1], 17) : "") + kreis(h0[0], h0[1], 17) + (f > OBEN - 40 ? strich(d, 5) : "");
    } else this.vorn.innerHTML = "";
    // Luftblasen steigen vom Mund auf
    let b = "";
    for (let i = 0; i < 27; i++) { const t0 = 78 + i * 7, e = (f - t0) / 40; if (e <= 0 || e >= 1) continue; const o = t0 < AB ? [X0 + 50, Y0 - 86 * g] : P(sanft((t0 - AB) / (AN - AB))), x = o[0] + 46 + 22 * Math.sin(e * 8 + i), y = o[1] - 260 * e - (t0 > AN ? 110 : 20); if (y < wasser + 14) continue; b += kreis(x, y, 7 + 10 * zufall(i) + 5 * e, WEISS, 3.5); }
    this.blasen.innerHTML = b;
  }
};

/* ---- 272 Flaschenpost -------------------------------------------------- */
const p26Post = {
  n: 306,
  baue(svg) {
    const Y = this.Y = 640;                                          // Wasserlinie; die Standflächen liegen auf Y − 74
    svg.innerHTML = grund("p26f-r") + `<g class="fern"></g><g class="w"><g class="hinten"></g><g class="mitte"></g><g class="flasche0"></g><g class="see"></g><g class="land"></g><g class="flasche1"></g><g class="figs"></g></g><g class="nah"></g>`;
    for (const k of ["fern", "w", "hinten", "mitte", "flasche0", "see", "land", "flasche1", "figs", "nah"]) this[k] = svg.querySelector("." + k);
    const dreieck = this.dreieck = (x, y, g, f = WEISS, w = 5) => vieleck([[x, y - g], [x + g, y + g * 0.72], [x - g, y + g * 0.72]], f, w);
    const schild = (x, y, art) => viereck(x - 8, y - 230, 16, 230) + viereck(x - 74, y - 360, 148, 136) + (art ? dreieck(x, y - 286, 44, INK, 0) : viereck(x - 36, y - 328, 72, 72, INK, 0));
    const O = this.O = Y - 74, bx = this.bx = 2960, cx = this.cx = 4560;
    // linkes Ufer: Felsen mit Absatz, rechts abfallend; rechtes Ufer: flacher Strand
    this.land.innerHTML = flaeche(`M-60,${O}H470Q540,${O + 4} 556,${Y + 20}Q566,${Y + 120} 620,${Y + 210}Q640,${Y + 330} 700,1130H-60Z`) + strich(`M60,${O + 60}h70M210,${O + 90}h46M400,${O + 66}q40,4 52,40M330,${O + 190}h80M470,${O + 230}q30,30 34,80`, 3.5, rund)
      + flaeche(`M${cx - 420},1130Q${cx - 380},${Y + 120} ${cx - 260},${Y + 44}Q${cx - 140},${O + 6} ${cx},${O}H${cx + 1000}V1130Z`) + strich(`M${cx - 190},${Y + 62}q30,-22 60,-30M${cx + 60},${O + 50}h60M${cx + 330},${O + 80}h80M${cx - 60},${O + 120}h56M${cx + 520},${O + 50}h50`, 3.5, rund);
    this.schild = schild(cx + 440, O, 0);
    // Leuchtturm auf einem Felsen
    const lx = 1560; this.hinten.innerHTML = vieleck([[lx - 64, Y - 70], [lx + 64, Y - 70], [lx + 42, Y - 390], [lx - 42, Y - 390]]) + vieleck([[lx - 58.5, Y - 150], [lx + 58.5, Y - 150], [lx + 53, Y - 230], [lx - 53, Y - 230]], "url(#p26f-r)") + vieleck([[lx - 47.5, Y - 310], [lx + 47.5, Y - 310], [lx + 42, Y - 390], [lx - 42, Y - 390]], "url(#p26f-r)") + viereck(lx - 62, Y - 408, 124, 18) + viereck(lx - 32, Y - 466, 64, 58, PAPIER) + vieleck([[lx - 48, Y - 466], [lx + 48, Y - 466], [lx, Y - 512]])
      + flaeche(`M${lx - 280},${Y + 90}Q${lx - 230},${Y - 10} ${lx - 160},${Y - 34}Q${lx - 120},${Y - 84} ${lx - 40},${Y - 78}Q${lx + 60},${Y - 92} ${lx + 110},${Y - 60}Q${lx + 210},${Y - 30} ${lx + 270},${Y + 90}Z`) + strich(`M${lx - 100},${Y - 40}q30,-14 60,-10M${lx + 60},${Y - 30}q40,4 60,26`, 3.5, rund);
    // Steg der richtigen Adresse: Bohlen auf Pfählen
    this.mitte.innerHTML = [-250, -100, 60, 210].map(q => viereck(bx + q - 9, O + 20, 18, 240)).join("") + viereck(bx - 290, O, 560, 24) + strich([-200, -110, -20, 70, 160].map(q => `M${bx + q},${O + 3}v18`).join(""), 3) + schild(bx + 190, O, 1);
    this.fern.innerHTML = [...Array(9).keys()].map(i => NATUR.wolke(200 + i * 470 + 160 * zufall(i), 96 + 74 * zufall(i + 7), 190 + 80 * zufall(i + 3), { form: i % 3 })).join("");
    // Flasche liegend, Mitte bei (0, 0); auf dem Brief das Zeichen der Adresse
    this.bild = flaeche("M-140,-46H56C92,-46 96,-22 122,-20H176V20H122C96,22 92,46 56,46H-140C-158,46 -166,36 -166,22V-22C-166,-36 -158,-46 -140,-46Z", WEISS, 5) + viereck(176, -15, 30, 30, INK, 3) + viereck(-132, -30, 164, 60, WEISS, 3.5) + dreieck(-54, 4, 22, GRUEN, 3.5) + strich("M-116,-12h24M-116,4h24M-14,-12h28M-14,4h28", 3.5);
  },
  zeige(f) {
    const { Y, O, bx, cx } = this, g = 3.7, LOS = 38, AUF = 64, AN = 250, see = { oben: Y, welle: 13, laenge: 260, tempo: 1.2 }, wh = x => NATUR.wellenhoehe(f, x, see);
    // Treiben: von der Aufschlagstelle über den Steg hinweg bis an den Strand
    const t = anteil(f, AUF, AN - AUF), u = t * t * (3 - 2 * t) * 0.35 + t * 0.65, X = mische(930, cx - 330, u), cam = Math.min(Math.max(mische(0, X - 860, sanft((f - LOS) / 40)), 0), cx - 1100);
    this.w.setAttribute("transform", ort(-cam, 0)); this.fern.setAttribute("transform", ort(-cam * 0.5, 0));
    // Werfer: holt weit aus, Schritt nach vorn, lässt oben los, schwingt durch, winkt nach
    const x0 = 330, ruht = { mund: "laecheln", arme: [{ winkel: [38, 60], hand: "faust", haelt: true }, { winkel: [6, 12] }] };
    const a = person(f, { x: x0, y: O, blick: 90, g, wer: "haarbueschel", saat: 5, ...ruht }, [["tu", 10, { arme: [{ winkel: [-78, 60], hand: "faust", haelt: true }, { winkel: [66, 14] }], lehne: -14, kruemme: -4, mund: "gepresst", kopf: { neig: -4 } }, 16], ["schritt", 27, x0 + 60, 11], ["tu", 32, { arme: [{ winkel: [-196, 20], hand: "faust", haelt: true }, { winkel: [-10, 30] }], lehne: 8, mund: "gepresst" }, 6], ["tu", LOS, { arme: [{ winkel: [-300, 18], hand: "offen" }, { winkel: [-34, 26] }], lehne: 22, kruemme: 6, huefte: [2, 1.5], mund: "froh" }, 9], ["tu", 58, { arme: [{ winkel: [-352, 12], hand: "offen" }, { winkel: [8, 12] }], mund: "laecheln", lehne: 0 }, 12]]);
    // Der Arm geht über hinten und oben nach vorn, Winkel für Winkel
    const wa = f < 10 ? [38, 60] : f < 26 ? [mische(38, -78, sanft((f - 10) / 16)), 60] : f < LOS ? [mische(-78, -222, Math.pow((f - 26) / (LOS - 26), 1.6)), mische(60, 18, sanft((f - 26) / 12))] : f < 52 ? [mische(-222, -316, haus((f - LOS) / 14)), 18] : [mische(-316, -352, sanft((f - 52) / 16)), 12];
    a.arme = [{ winkel: wa, hand: f < LOS ? "faust" : "offen", ...(f < LOS ? { haelt: true } : {}) }, a.arme[1]];
    const S = MENSCH.stelle(a), hand = S.haende[0], halt = m => { const q = person(LOS, { x: x0, y: O, blick: 90, g }, [["schritt", 27, x0 + 60, 11]]); return MENSCH.stelle({ ...q, lehne: 8, arme: [{ winkel: [-222, 18] }, {}] }).haende[0]; };
    // Flasche: in der Hand am Hals, im Flug überschlägt sie sich, taucht ein, treibt mit der Dünung, wird auf den Strand gespült
    let F;
    if (f < LOS) { const arm = (wa[0] + wa[1]) * 1, w = 90 - arm + 150; F = [hand[0], hand[1], w, 0.46]; }
    else if (f < AUF) { this.ab = this.ab || halt(); const e = (f - LOS) / (AUF - LOS), q = wurf(this.ab, [930, Y + 6], 150, e); F = [...q, 90 + 204 + 150 - 0 + 0 * e, mische(0.46, 0.86, e)]; const w0 = 90 + 204 + 150; F[2] = mische(w0, 760, e); }
    else { const tauch = 62 * Math.sin(Math.PI * Math.min((f - AUF) / 16, 1)) * (f < AUF + 16 ? 1 : 0), an = gleit(f, AN - 14, 22); const auf = [cx - 330 + 190 * an, mische(wh(cx - 330), O - 22, an)]; F = f < AN - 14 ? [X, wh(X) - 4 + tauch, mische(40, -7, gleit(f, AUF, 22)) + 6 * Math.sin(f * 0.13), 0.86] : [mische(X, auf[0], an), mische(wh(X) - 4, auf[1], an), mische(-7 + 6 * Math.sin(f * 0.13), -9, an), 0.86]; }
    // liegt am Hals in der Hand: Verschiebung um den halben Hals
    const flasche = f < LOS ? bei(F[0], F[1], bei(-140, 0, this.bild), F[2], F[3]) : bei(F[0], F[1], this.bild, F[2], F[3]);
    const amStrand = f >= AN - 4;
    this.flasche0.innerHTML = f >= LOS + 14 && !amStrand ? flasche : ""; this.flasche1.innerHTML = amStrand ? flasche : "";
    // Wasser: undurchsichtig mit Moiré; die Welle geht bis unter beide Ufer
    let gischt = ""; const sp = f - AUF; if (sp >= 0 && sp < 20) for (let i = 0; i < 9; i++) { const v = -3.4 + i * 0.85, yy = Y - 8 - (13 + 5 * zufall(i)) * sp * 0.9 + 1.05 * sp * sp; if (yy < Y + 6) gischt += kreis(930 + v * sp * 5, yy, 5 + 6 * zufall(i + 4), WEISS, 3.5); }
    // vordere Welle: der Bauch der Flasche liegt darunter
    this.see.innerHTML = NATUR.wasser("p26f-w", f, { ...see, oben: Y + 12, links: Math.max(480, cam - 60), rechts: Math.min(cx - 100, cam + 1980), unten: 1130 }) + gischt;
    // Personen
    const wartet = X < bx - 620, vorbei = X > bx + 160, rb = X > bx + 40 ? 90 : 270, rf = 7 * Math.sin(f * 0.55);
    const bWinkt = { mund: "staunen", augen: "gross", brauen: "hoch", arme: [{ winkel: [128 + rf, 24], hand: "offen" }, { winkel: [140 - rf, 20], hand: "offen" }], lehne: 6 };
    let fx = ""; const sieht = this.sieht = this.sieht || [...Array(306).keys()].map(q => { const e = anteil(q, AUF, AN - AUF); return mische(930, cx - 330, e * e * (3 - 2 * e) * 0.35 + e * 0.65); }), F1 = sieht.findIndex(x => x > bx - 720), F2 = sieht.findIndex(x => x > bx - 10), F3 = sieht.findIndex(x => x > bx + 420);
    if (cam < 900) fx += MENSCH.zeichne({ ...a, ding: f < LOS ? flasche : "" }) + (f >= LOS && f < LOS + 14 ? flasche : "");
    if (Math.abs(cam + 960 - bx) < 1500) { const b = person(f, { x: bx - 40, y: O, blick: 270, g, wer: "schiebermuetze", saat: 8, mund: "ruhig", arme: [{ winkel: [6, 10] }, { winkel: [6, 10] }] }, [["tu", F1, s => ({ ...bWinkt }), 10], ["tu", F2 - 18, { mund: "staunen", augen: "gross", brauen: "hoch", arme: [{ winkel: [10, 14] }, { winkel: [10, 14] }] }, 11], ["dreh", F2 - 6, 90, 12], ["tu", F2 + 5, s => ({ mund: "staunen", augen: "gross", brauen: "hoch", lehne: 10, arme: [{ winkel: [96, 16], hand: "offen" }, { winkel: [112, 12], hand: "offen" }] }), 9], ["tu", F3 - 6, { mund: "welle", brauen: "sorge", lehne: 4, kopf: { neig: 8 }, arme: [{ winkel: [6, 10] }, { winkel: [6, 10] }] }, 14]]); fx += MENSCH.zeichne(b); }
    if (cam > cx - 2200) { const c = person(f, { x: cx + 130, y: O, blick: 270, g, wer: "bart", saat: 2, mund: "ruhig", arme: [{ winkel: [6, 10] }, { winkel: [6, 10] }] }, [["tu", AN - 24, { seh: [0.6, 0.6], kopf: { neig: 10 }, augen: "gross", brauen: "hoch" }, 10], ["tu", AN + 12, { seh: [0.4, 0.9], kopf: { neig: 16 }, lehne: 14, kruemme: 10, arme: [{ winkel: [20, 26] }, { winkel: [20, 26] }] }, 14], ["dreh", AN + 28, 330, 8], ["tu", AN + 28, { seh: [0, 0], kopf: { neig: 0 }, lehne: 0, kruemme: 0, brauen: "hoch", mund: "schief", arme: [{ winkel: [34, 92], hand: "offen" }, { winkel: [34, 92], hand: "offen" }] }, 10]]); fx += this.schild + MENSCH.zeichne(c); } else if (cam > cx - 2600) fx += this.schild;
    this.figs.innerHTML = fx;
    // Das falsche Ufer: Zeichen auf dem Brief gegen Zeichen auf dem Schild
    const e = plopp(f, AN + 34, 12);
    this.nah.innerHTML = e > 0 ? bei(cx + 74 - cam, O - 96 * g, flaeche("M0,0L-44,-62A132,78 0 1 1 -8,-56Z") + this.dreieck(-68, -128, 30, WEISS, 5) + strich("M-20,-140h28M-20,-120h28M8,-154l-22,48", 5) + viereck(32, -154, 48, 48, INK, 0), 0, 0.84 * e) : "";
  }
};

/* ---- 273 Anker --------------------------------------------------------- */
const p26Anker = {
  n: 200,
  baue(svg) {
    const Y = this.Y = 500, G = this.G = 868;
    ebenen(this, svg, "p26a-r", "wolken", "rauch", "see", "seil", "boot", "welle", "alt", "sand");
    // Der alte Rechner auf dem Grund: Röhrenbildschirm auf Gehäuse
    this.rechner = viereck(-190, -96, 380, 96) + viereck(40, -72, 120, 16, INK, 0) + viereck(40, -44, 120, 16, WEISS, 3.5) + viereck(-160, -66, 26, 26, WEISS, 3.5) + strich("M-110,-70h90M-110,-54h90M-110,-38h90", 3.5) + vieleck([[-60, -96], [60, -96], [44, -118], [-44, -118]])
      + viereck(-156, -366, 312, 250) + flaeche("M-122,-328Q0,-342 122,-328Q130,-242 122,-164Q0,-152 -122,-164Q-130,-242 -122,-328Z", "url(#p26a-r)", 3.5) + viereck(-92, -300, 60, 14, WEISS, 0) + viereck(-92, -272, 110, 14, WEISS, 0) + viereck(94, -146, 30, 12, INK, 0);
    this.grund = flaeche(`M-20,${G + 10}Q180,${G - 34} 470,${G - 4}T1000,${G + 6}T1500,${G - 8}T1940,${G + 8}V1110H-20Z`);
  },
  zeige(f) {
    const { Y, G } = this, T = 100, t = f % T;
    // Zwei Anläufe: vorwärts, bis das Seil straff ist, Ruck, zurück
    const vor = t < 46 ? Math.pow(t / 46, 1.5) : 1, halt = t >= 46 && t < 66, zurueck = weg(t, 66, 34), X = 960 + 250 * vor + (halt ? 9 * Math.sin((t - 46) * 1.1) * (1 - (t - 46) / 20) : 0) - 250 * zurueck;
    const kippt = halt ? -7 * Math.sin(Math.min((t - 46) / 7, 1) * Math.PI / 2) * (1 - 0.3 * (t - 46) / 20) - 2 * (1 - Math.min((t - 46) / 7, 1)) : t >= 66 ? -4.9 * (1 - zurueck) : -2 * vor, by = Y + 5 * Math.sin(f / 200 * PI2 * 5), rad = kippt * Math.PI / 180, bild = (x, y) => [X + x * Math.cos(rad) - y * Math.sin(rad), by + x * Math.sin(rad) + y * Math.cos(rad)];
    // Schlepper von der Seite: Rumpf, Deckshaus mit Schornstein, vorn der offene Steuerstand; die Person steht bis zur Hüfte hinter der Bordwand
    const g = 3.3, FX = 96, FY = 34, rx = FX + 25.5 * g, ry = FY - 45 * g;
    const hebt = t < 46 ? 0 : t < 52 ? haus((t - 46) / 6) : 1 - sanft((t - 66) / 12), griff = i => [rx - 3, ry + (i ? -26 : 22)];
    const p0 = { x: FX, y: FY, blick: 90, g, wer: "schiebermuetze", strich: 5, lid: halt ? 0 : MENSCH.lid(f % 100, 4), beine: fuesse(FX, FY, 90, g), mund: "gepresst", lehne: 3 + 4 * vor * (1 - zurueck), arme: [{ zu: griff(0), hand: "faust" }, { zu: griff(1), hand: "faust" }] };
    const schreck = { lehne: 15 * Math.sin(Math.min((t - 46) / 20, 1) * Math.PI) - 3, augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: -5 }, arme: [{ zu: [FX + 30 * g, FY - 70 * g + 5 * Math.sin(t * 1.1)], hand: "offen" }, { zu: [FX + 26 * g, FY - 85 * g - 5 * Math.sin(t * 1.1)], hand: "offen" }] };
    const danach = t >= 66 ? { kopf: { neig: 9 * Math.sin(Math.PI * Math.min((t - 66) / 34, 1)) }, brauen: t < 92 ? "sorge" : "keine", mund: t < 92 ? "welle" : "gepresst" } : {};
    const fig = MENSCH.zeichne(dazu({ ...p0, ...danach }, schreck, hebt));
    const rad2 = strich(`M${FX + 44 * g * 0.9},${FY - 40}L${rx + 8},${ry + 4}`, 12) + strich(`M${FX + 44 * g * 0.9},${FY - 40}L${rx + 8},${ry + 4}`, 4, ' style="stroke:#fff"') + bei(rx, ry, `<ellipse rx="11" ry="46" fill="${WEISS}"${st(5)}/><ellipse rx="4" ry="36" fill="${PAPIER}"${st(3)}/>`, 12);
    const haus2 = viereck(-268, -186, 220, 150) + viereck(-240, -154, 62, 54, PAPIER, 3.5) + viereck(-138, -154, 62, 54, PAPIER, 3.5) + viereck(-290, -206, 264, 22) + viereck(-226, -292, 50, 88) + viereck(-226, -274, 50, 24, INK, 5) + viereck(-234, -304, 66, 16);
    // Rumpf in einem Zug, schwarz: Die Bordkante läuft vom Heck bis zum Bug durch, die weiße Linie darunter folgt ihr und endet innen
    const rumpf = viereck(-364, -100, 26, 50) + strich("M-330,52h-58m0,-28v56", 7, rund) + flaeche("M-384,-66Q-180,-40 60,-42Q270,-46 398,-98Q374,28 272,76H-316Q-372,34 -384,-66Z", INK)
      + strich("M-360,-32Q-170,-10 60,-12Q250,-16 364,-52", 3.5, rund).replaceAll(INK, WEISS) + kreis(-250, 26, 16, PAPIER, 0) + kreis(-150, 28, 16, PAPIER, 0) + kreis(-50, 28, 16, PAPIER, 0);
    this.boot.innerHTML = `<g transform="translate(${r1(X)} ${r1(by)}) rotate(${r1(kippt)})">${haus2}${rad2}${fig}${rumpf}</g>`;
    // Rechner auf dem Grund: der Zug kippt ihn an, dann setzt er sich wieder
    const hops = halt ? Math.sin(Math.PI * Math.min((t - 46) / 14, 1)) : 0, ax = 400, ay = G, kw = 6 * hops;
    this.alt.innerHTML = this.grund + `<g transform="translate(${ax + 140} ${ay}) rotate(${r1(kw)}) translate(-140 0) scale(.74)">${this.rechner}</g>` + strich([[90, 60], [700, 50], [1120, 74], [1600, 56], [1330, 40]].map(([x, y]) => `M${x},${G + y}q24,-10 48,0`).join(""), 3.5, rund);
    // Seil vom Heck zum Rechner: hängt durch oder steht straff; unten eine Schlinge um den Bildschirm
    const w = kw * Math.PI / 180, R = (x, y) => [ax + 140 + (x * 0.74 - 140) * Math.cos(w) - y * 0.74 * Math.sin(w), ay + (x * 0.74 - 140) * Math.sin(w) + y * 0.74 * Math.cos(w)], [hx, hy] = bild(-354, -84), [zx, zy] = R(156, -300), spann = t < 46 ? vor * vor : t < 66 ? 1 : 1 - zurueck, zit = halt ? 7 * Math.sin(t * 2.4) * (1 - (t - 46) / 20) : 0;
    const c = [mische(hx, zx, 0.5) + 60 * (1 - spann) + zit, mische(hy, zy, 0.5) + 190 * (1 - spann) + zit], seil = `M${r1(hx)},${r1(hy)}Q${r1(c[0])},${r1(c[1])} ${r1(zx)},${r1(zy)}`;
    const tau = d => schlauch(d, 14, 5) + strich(d, 3.5, ' stroke-dasharray="3.5 11"');
    this.seil.innerHTML = tau(seil);
    this.alt.innerHTML += tau(`M${ecken([R(-160, -306)])}Q${ecken([R(0, -284)])} ${ecken([R(160, -306)])}`) + kreis(...R(158, -304), 13);
    // Meer mit Moiré; vor dem Rumpf eine zweite Welle, die an ihm endet
    const tt = f / 200 * PI2, hoehe = x => Y + 30 + 9 * Math.sin(x / 240 * PI2 - tt * 4); let d = ""; for (let x = -20; x <= 1940; x += 15) d += `${d ? "L" : "M"}${x},${r1(hoehe(x))}`;
    this.see.innerHTML = NATUR.moire("p26a-w", 30 * Math.sin(tt), { tempo: 1 }) + `<path d="${d}V1110H-20Z" fill="url(#p26a-w)"/>` + strich(d, 5);
    const schaum = []; if (t < 72) for (let i = 0; i < 16; i++) { const q = (t * 0.045 + i / 16) % 1, kraft = halt ? 1.2 : t < 46 ? 0.35 + 0.65 * vor : 1 - (t - 66) / 6, [sx, sy] = bild(-404, 46); schaum.push([sx - 170 * q * kraft, sy - 30 * q + 24 * (zufall(i) - 0.5) * (0.4 + q), (9 + 20 * Math.sin(Math.PI * q) * (0.6 + 0.6 * zufall(i + 5))) * Math.min(kraft * 1.2, 1.2)]); }
    this.welle.innerHTML = schwaden(schaum, 5);
    // Rauch: ungleich große Ballen, die aufsteigen, abtreiben und zergehen; beim Ruck ein Stoß
    const l = []; for (let i = 0; i < 10; i++) for (let k = 0; k < 3; k++) { const q = (f / 200 * 4 + i / 10) % 1, v = zufall(i * 3 + k), z = zufall(i * 7 + k * 5), [mx, my] = bild(-201, -312); l.push([mx - (90 + 150 * z) * q * q - 40 * q + (v - 0.5) * 60 * q, my - (120 + 50 * v) * q + (z - 0.5) * 36 * q, (11 + (16 + 26 * v) * q) * (halt && q < 0.35 ? 1.3 : 1) * Math.min(1, q * 7 + 0.3, (1 - q) * 3.2)]); }
    this.rauch.innerHTML = schwaden(l, 5) + l.filter((q, i) => i % 6 === 1 && q[2] > 20).map(([x, y, r]) => strich(`M${r1(x - r * 0.55)},${r1(y)}A${r1(r * 0.55)},${r1(r * 0.55)} 0 0 1 ${r1(x)},${r1(y - r * 0.55)}`, 3, rund)).join("");
    this.wolken.innerHTML = NATUR.wolke(300, 190, 280, { form: 1 }) + NATUR.wolke(1640, 150, 240, { form: 2 });
    // aufgewirbelter Sand beim Ruck
    const sand = []; if (halt) for (let i = 0; i < 7; i++) { const q = (t - 46) / 20; sand.push([ax + (i - 3) * 62 * (0.8 + 0.5 * q), G + 4 - 40 * Math.sin(Math.PI * q) * (0.5 + 0.5 * zufall(i)), 22 * Math.sin(Math.PI * Math.min(q * 1.1 + 0.05, 1)) * (0.6 + 0.5 * zufall(i + 3))]); }
    this.sand.innerHTML = schwaden(sand, 5);
  }
};

/* ---- 274 Sog am Abfluss ------------------------------------------------ */
const p26Abfluss = {
  n: 240,
  baue(svg) {
    const X = 260, Y = 70, B = 1400, HH = 860, D = this.D = [960, 560];
    svg.innerHTML = grundflaeche() + `<rect x="${X + 14}" y="${Y + 14}" width="${B}" height="${HH}"/>${viereck(X, Y, B, HH, WEISS, 5)}${strich(`M${X},${Y + 70}H${X + B}`, 7)}${viereck(X + 100, Y + 18, 900, 34, WEISS, 5)}${strich(`M${X + 30},${Y + 35}h40m-16,-14l16,14l-16,14`, 5)}${viereck(X + B - 60, Y + 20, 32, 32, WEISS, 5)}${kreuz(X + B - 44, Y + 36, 18, 5)}
      <clipPath id="p26s-c"><rect x="${X + 4}" y="${Y + 74}" width="${B - 8}" height="${HH - 78}"/></clipPath><g clip-path="url(#p26s-c)"><g class="sog"></g><g class="abfluss"></g><g class="inhalt"></g></g><g class="stopfen"></g><g class="zeiger">${`<polygon points="${ZEIGER}" transform="translate(12 12)"/><polygon points="${ZEIGER}" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`}</g>`;
    for (const k of ["sog", "abfluss", "inhalt", "stopfen", "zeiger"]) this[k] = svg.querySelector("." + k);
    let sieb = ""; for (let i = 0; i < 6; i++) { const a = i * PI2 / 6; sieb += `<circle cx="${r1(24 * Math.cos(a))}" cy="${r1(24 * Math.sin(a))}" r="7"/>`; }
    this.abfluss.innerHTML = `${kreis(0, 0, 62, WEISS, 5)}${kreis(0, 0, 46, WEISS, 5)}${sieb}<circle r="7"/>`; schiebe(this.abfluss, ...D);
    // Inhalte der Seite: Bausteine mit ihrer Mitte
    const text = (b, n) => { let d = ""; for (let i = 0; i < n; i++) d += `M${-b / 2},${(i - (n - 1) / 2) * 30}h${i === n - 1 ? b * 0.6 : b}`; return strich(d, 9); };
    const bild = (b, h) => viereck(-b / 2, -h / 2, b, h, PAPIER, 6) + strich(`M${-b / 2},${h * 0.32}L${-b * 0.18},${-h * 0.08}L${b * 0.06},${h * 0.2}L${b * 0.24},${-h * 0.02}L${b / 2},${h * 0.26}`, 6) + kreis(b * 0.26, -h * 0.26, 18, WEISS, 5);
    const teile = [[560, 210, viereck(-240, -26, 480, 52, INK, 0)], [420, 290, text(240, 2)], [500, 460, bild(360, 220)], [1380, 210, viereck(-190, -30, 380, 60, WEISS, 5) + kreis(146, -4, 13, WEISS, 5) + strich("M155,5l14,14", 6)], [1360, 330, text(420, 3)], [1420, 500, viereck(-110, -40, 220, 80, GRUEN, 5) + haken(0, 0, 40, 9)], [440, 660, text(260, 2)], [420, 790, viereck(-120, -60, 240, 120, WEISS, 5) + strich("M-90,-26h120M-90,0h170M-90,26h90", 6)], [720, 790, viereck(-120, -60, 240, 120, WEISS, 5) + strich("M-90,-26h150M-90,0h100M-90,26h140", 6)], [1200, 790, viereck(-120, -60, 240, 120, WEISS, 5) + strich("M-90,-26h90M-90,0h170M-90,26h120", 6)], [1490, 790, viereck(-120, -60, 240, 120, WEISS, 5) + strich("M-90,-26h140M-90,0h80M-90,26h170", 6)], [960, 300, viereck(-70, -70, 140, 140, WEISS, 5) + strich("M-36,30V-6M-12,30V-34M12,30V-16M36,30V-44", 12)], [1440, 650, text(280, 3)]];
    this.t = teile.map(([x, y, s], i) => ({ g: neu(this.inhalt, s), r: Math.hypot(x - D[0], y - D[1]), a: Math.atan2(y - D[1], x - D[0]), x, y, i })).sort((a, b) => a.r - b.r);
    this.t.forEach((t, k) => t.ab = 62 + k * 5.5);
  },
  zeige(f) {
    const [dx, dy] = this.D, zieht = weg(f, 34, 22), da = f < 216;
    // Stöpsel an der Kette, der Mauszeiger zieht ihn heraus und nimmt ihn mit
    const an = weg(f, 6, 24), px = dx + 330 * zieht, py = dy - 330 * zieht + (f >= 30 && f < 38 ? 0 : 0), fort = weg(f, 74, 26), sx = px + 700 * fort, sy = py - 520 * fort, zx = mische(1300, sx + 14 * Math.min(zieht * 8, 1), an), zy = mische(900, sy - 70 * Math.min(zieht * 8, 1), an);
    const haengt = 5 * Math.sin((f - 56) * 0.3) * (f > 56 ? Math.max(1 - (f - 56) / 40, 0) : 0);
    schiebe(this.stopfen, sx, sy, ` rotate(${r1(haengt)})`);
    setze(this.stopfen, `<ellipse cx="0" cy="0" rx="56" ry="${zieht > 0.05 ? 34 : 56}" fill="${INK}"/><ellipse cx="0" cy="${zieht > 0.05 ? -12 : 0}" rx="46" ry="${zieht > 0.05 ? 26 : 46}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${zieht > 0.05 ? strich("M0,-14L10,-52", 6, ' stroke-dasharray="9 5"') + kreis(14, -70, 17, "none", 7) : kreis(0, 0, 17, WEISS, 5)}`);
    schiebe(this.zeiger, zx, zy + (f >= 30 && f < 34 ? 5 : 0), " scale(.8)");
    // Bausteine: erst zittern, dann kreisend hinab
    for (const t of this.t) {
      const u = anteil(f, t.ab, 78), z = f > 50 && u <= 0 ? Math.min((f - 50) / 20, 1) * 3 : 0;
      zeig(t.g, u < 1);
      if (u <= 0) { schiebe(t.g, t.x + z * Math.sin(f * 1.4 + t.i), t.y + z * Math.cos(f * 1.7 + t.i * 2)); continue; }
      const q = u * u * (1.7 - 0.7 * u), r = t.r * Math.pow(1 - q, 0.9), a = t.a + 9.2 * Math.pow(u, 2.1), m = Math.max(0.03, Math.min(1, 0.06 + 1.05 * Math.pow(r / t.r, 0.72)) * (r < 90 ? 0.4 + 0.6 * r / 90 : 1));
      schiebe(t.g, dx + r * Math.cos(a), dy + r * 0.86 * Math.sin(a), ` rotate(${r1(150 * Math.pow(u, 1.8))}) scale(${m.toFixed(3)})`);
    }
    // Strudel: drei Arme, drehen und ziehen sich zusammen
    const k = Math.min(weg(f, 52, 26), 1 - weg(f, 196, 24)); let d = "";
    if (k > 0.02) for (let arm = 0; arm < 3; arm++) { const p = []; for (let i = 0; i <= 34; i++) { const u = i / 34, r = 66 + (330 * k) * Math.pow(u, 1.3), a = arm * PI2 / 3 + u * 4.4 + f * 0.17; p.push([dx + r * Math.cos(a), dy + r * 0.86 * Math.sin(a)]); } d += kurve(p); }
    this.sog.innerHTML = d ? strich(d, 5, rund + ' stroke-dasharray="90 26 40 26"') : "";
  }
};


/* ---- 275 Periskop ------------------------------------------------------ */
/* Aktenmeer: Reihe j (0 hinten bis 5 vorn) aus Heftern, die vorderen größer; dy verschiebt die Reihe in der Höhe */
const aktenreihe = (svg, j, id, dy = 0) => {
    const akte = (b, h, art) => art === 0 ? flaeche(`M${-b / 2},0V${-h}H${-b * 0.12}L${-b * 0.04},${-h - 20}H${b * 0.3}L${b * 0.38},${-h}H${b / 2}V0Z`, WEISS, 5) + strich(`M${-b * 0.34},${-h + 30}H${b * 0.1}`, 5)
      : art === 1 ? viereck(-b * 0.42, -h, b * 0.84, h, WEISS, 5) + strich(`M${-b * 0.28},${-h + 26}H${b * 0.28}M${-b * 0.28},${-h + 48}H${b * 0.28}M${-b * 0.28},${-h + 70}H${b * 0.06}`, 5)
      : viereck(-b * 0.2, -h - 14, b * 0.4, h + 14, `url(#${id})`, 5) + viereck(-b * 0.11, -h + 14, b * 0.22, 50, WEISS, 4);
    const g = neu(svg, ""), q = 0.62 + j * 0.13, abst = 104 * q, n = Math.ceil(2300 / abst), T = [];
    for (let i = 0; i < n; i++) { const z = zufall(i * 7 + j * 131), art = z < 0.5 ? 0 : z < 0.8 ? 1 : 2, br = 170 + 40 * zufall(i + j * 17), hb = br * [0.5, 0.42, 0.2][art], e = neu(g, `<g transform="scale(${q.toFixed(2)})">${akte(br, 130 + 60 * zufall(i * 3 + j), art)}${j < 5 ? `<rect x="-110" y="-4" width="220" height="400" fill="${WEISS}"/>` : `<rect x="${r1(-hb)}" y="-6" width="${r1(2 * hb)}" height="200" fill="${art === 2 ? `url(#${id})` : WEISS}"/>` + strich(`M${r1(-hb)},-6V200M${r1(hb)},-6V200`, 5)}</g>`); T.push({ e, x: -180 + i * abst + 30 * zufall(i + 90), w: (zufall(i * 5 + j * 3) - 0.5) * 22 }); }
    return { g, T, y: 540 + j * 92 + dy, a: 15 + j * 5, ph: j * 1.9 };
};
const wogt = (reihen, w) => { for (const r of reihen) r.T.forEach((t, i) => { const x = t.x + 26 * Math.sin(w * 2 + r.ph), y = r.y + r.a * Math.sin(w * 3 + r.ph + t.x * 0.0052); t.e.setAttribute("transform", ort(x, y, ` rotate(${r1(t.w + 5 * Math.cos(w * 3 + r.ph + t.x * 0.0052))})`)); }); };
/* Kopf des Sehrohrs um (0, -390); Blick b in Grad: 0 nach vorn, +90 nach rechts; zu: Lidschlag */
const sehrohrkopf = (b, zu) => {
    const s = Math.sin(b * Math.PI / 180), c = Math.cos(b * Math.PI / 180), lx = 78 * s, rx = Math.max(58 * c, 9);
    // Kopf: Kasten mit Haube, die Linse wandert um ihn herum, zur Seite steht der Tubus vor
    const tub = Math.abs(s) > 0.25 ? vieleck([[40 * Math.sign(s), -446], [lx * 1.7, -452], [lx * 1.7, -328], [40 * Math.sign(s), -334]], INK, 5) : "";
    const mx = Math.abs(s) > 0.25 ? lx * 1.7 : lx * 0.4;
    return tub + viereck(-66, -470, 132, 160, INK, 5) + viereck(-78, -484, 156, 22, WEISS, 5) + `<ellipse cx="${r1(mx)}" cy="-390" rx="${r1(rx)}" ry="60" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + (zu ? strich(`M${r1(mx - rx)},-390h${r1(2 * rx)}`, 7) : `<ellipse cx="${r1(mx + 0.3 * rx * s)}" cy="-390" rx="${r1(rx * 0.5)}" ry="32"/><ellipse cx="${r1(mx + 0.3 * rx * s - rx * 0.16)}" cy="-402" rx="${r1(rx * 0.14)}" ry="9" fill="${WEISS}"/>`);
};
/* Stadt auf einer Scholle: Häuserzeile, der Rathausturm in der Mitte ist grün */
const p26Stadt = [[-250, 110, 170, 0], [-140, 90, 250, 0], [60, 100, 210, 0], [160, 110, 150, 0]].map(([x, b, h]) => viereck(x, -h, b, h, WEISS, 5) + strich([...Array(Math.floor((h - 30) / 48))].map((_, i) => `M${x + 18},${-h + 24 + i * 48}h22v22h-22ZM${x + b - 40},${-h + 24 + i * 48}h22v22h-22Z`).join(""), 3.5)).join("") + viereck(-50, -330, 110, 330, GRUEN, 5) + vieleck([[-62, -330], [5, -420], [72, -330]], INK, 5) + viereck(-20, -296, 50, 50, WEISS, 5) + strich("M5,-288V-271H18", 5) + viereck(-18, -70, 46, 70, INK, 5) + viereck(-280, 0, 580, 40, WEISS, 5);

const p26Periskop = {
  n: 240, varianten: { blatt: "Findet ein Blatt", stadt: "Entdeckt die Stadt" },
  baue(svg, variante) {
    const stadt = variante === "stadt"; this.tief = stadt ? 140 : 0;
    svg.innerHTML = grundflaeche("p26p-r");
    this.reihen = [];
    for (let j = 0; j < 6; j++) {
      this.reihen.push(aktenreihe(svg, j, "p26p-r"));
      if (j === 2) { this.p = neu(svg, `<g class="spur"></g><g class="rohr">${viereck(-42, -330, 84, 900, INK, 5)}${viereck(-54, -190, 108, 26, WEISS, 5)}${viereck(-30, -156, 10, 700, WEISS, 0)}${viereck(-30, -300, 10, 104, WEISS, 0)}<g class="kopf"></g></g>`); this.rohr = this.p.querySelector(".rohr"); this.kopf = this.p.querySelector(".kopf"); this.spur = this.p.querySelector(".spur"); }
      if (j === 3) { this.fund = neu(svg, stadt ? p26Stadt : `${viereck(-78, -190, 156, 210, GRUEN, 5)}${strich("M-46,-150H46M-46,-118H46M-46,-86H10", 7)}`); }
    }
    this.ausruf = neu(svg, "");
  },
  zeige(f) {
    const w = f / this.n * PI2;
    wogt(this.reihen, w);
    // Sehrohr: taucht auf, sieht sich um, findet, taucht ab
    const auf = weg(f, 14, 34) - weg(f, 208, 28), x = 760, y = 700 + 460 * (1 - auf) + 7 * Math.sin(w * 3);
    schiebe(this.rohr, x, y);
    // Blickrichtung in Grad: 0 nach vorn, +90 nach rechts
    let b = 0; for (const [ab, n, z] of [[50, 26, -80], [84, 40, 78], [130, 26, -40], [160, 16, 62]]) b = mische(b, z, weg(f, ab, n));
    const zu = f >= 118 && f < 123 || f >= 152 && f < 157;
    this.kopf.innerHTML = sehrohrkopf(b, zu);
    this.spur.innerHTML = "";
    const fund = weg(f, 128, 30) - weg(f, 212, 26);
    schiebe(this.fund, 1330, 830 + 3 * this.tief - (175 + 3 * this.tief) * fund + 12 * Math.sin(w * 3 + 1), ` rotate(${r1(this.tief ? 1.5 * Math.sin(w * 3) : 7 + 4 * Math.sin(w * 3))})`);
    const e = plopp(f, 178, 10) * (f < 210 ? 1 : 0);
    this.ausruf.innerHTML = e ? `<g transform="${ort(x + 40, y - 520)} scale(${e.toFixed(3)})">${strich("M0,-20V-86", 18)}<rect x="-9" y="-8" width="18" height="18"/></g>` : "";
  }
};


/* ---- 729 Post am Strand ---------------------------------------------------
   Eine Welle spült vier Flaschen an. Aus der ersten kommt keine Nachricht, sondern eine Wolke. */
const p26Strand = {
  n: 252, XF: [690, 885, 1080, 1275],
  baue(svg) {
    ebenen(this, svg, "p26s-r", "fern", "see", "land", "zunge", "liegt", "fig", "wolke");
    const Y = this.Y = 800; this.see0 = { oben: Y + 12, welle: 13, laenge: 260, tempo: 1.2 };
    // Strand im Schnitt: steigt aus dem Wasser und liegt rechts flach
    this.hang = x => x > 1000 ? 742 : 742 + 92 * Math.pow((1000 - x) / 420, 1.5); let d = "M-40,1100"; for (let x = -40; x <= 1000; x += 20) d += `L${x},${r1(this.hang(x))}`;
    this.land.innerHTML = flaeche(d + "H1980V1100Z", WEISS, 5) + strich("M1080,790h70M1240,840h50M1420,800h80M1620,850h64M1760,796h52M960,850h54M1130,900h60M1500,910h70", 3.5, rund) + [[1190, 806], [1560, 796], [1340, 876]].map(([x, y]) => kreis(x, y, 6, WEISS, 3)).join("") + flaeche("M1700,742q-6,-34 22,-40q36,-4 40,40Z", "url(#p26s-r)", 5);
    this.fern.innerHTML = [[300, 170, 230, 0], [980, 120, 190, 1], [1620, 190, 250, 2]].map(([x, y, b, k]) => NATUR.wolke(x, y, b, { form: k })).join("");
  },
  /* Flasche, Mitte bei (0, 0), Hals nach rechts; zu: mit Korken */
  flasche: (zu, brief = true) => flaeche("M-140,-46H56C92,-46 96,-22 122,-20H176V20H122C96,22 92,46 56,46H-140C-158,46 -166,36 -166,22V-22C-166,-36 -158,-46 -140,-46Z", WEISS, 7) + (zu ? viereck(176, -15, 34, 30, INK, 3) : "") + (brief ? viereck(-126, -28, 150, 56, WEISS, 5) + strich("M-108,-10h80M-108,8h110", 5) : ""),
  zeige(f) {
    const { Y, XF } = this, schub = f < 66 ? sanft((f - 4) / 40) : 1 - sanft((f - 66) / 50), vorn = mische(520, 1330, schub), s0 = 0.56;
    this.see.innerHTML = NATUR.wasser("p26s-w", f, { ...this.see0, links: -40, rechts: 760, unten: 1130 });
    // Zunge der Welle auf dem Hang, mit rundem Schaumrand
    let o = "", u = ""; if (schub > 0.02) { for (let x = 600; x <= vorn; x += 22) { const dick = 34 * Math.min((vorn - x) / 150, 1) + 5 * Math.sin(x * 0.045 - f * 0.35) * Math.min((vorn - x) / 90, 1); o += `L${x},${r1(this.hang(x) - dick - 4)}`; u = `L${x},${r1(this.hang(x) + 2)}` + u; } }
    this.zunge.innerHTML = o ? flaeche("M" + o.slice(1) + `L${r1(vorn)},${r1(this.hang(vorn) - 4)}` + u + "Z", WEISS, 5) + [0, 1, 2, 3].map(i => kreis(vorn - 10 - i * 26, this.hang(vorn) - 12 - 7 * (i % 2), 15 - i, WEISS, 4)).join("") : "";
    // Flaschen reiten auf der Welle und bleiben liegen
    const NIMM = 128, ZUG = 176, lage = XF.map((x, i) => { const ab = Math.min(vorn - 90 - (3 - i) * 195, x), da = f > 44 ? x : ab, w = f > 44 ? [-7, 6, -4, 5][i] * (1 - 0) + 9 * Math.exp(-(f - 44) / 9) * Math.sin((f - 44) * 0.5) : 10 * Math.sin(f * 0.3 + i); return [da, this.hang(da) - 30 - (f > 44 ? 0 : 16), w]; });
    this.liegt.innerHTML = lage.map(([x, y, w], i) => x < 420 && f < 40 || (i === 3 && f >= NIMM) ? "" : bei(x, y, this.flasche(true), w, s0)).join("");
    // Sie geht zur vordersten Flasche, bückt sich und hebt sie auf
    const g = 4.4, x0 = 1720, x1 = 1428, S = 742, p0 = person(f, { x: x0, y: S, blick: 270, g, wer: "brille", saat: 3, mund: "ruhig" }, [["tu", 8, { mund: "froh", brauen: "hoch" }, 10], ["geh", 50, x1, 0]]);
    const bz = sanft((f - 108) / 18) * (1 - sanft((f - NIMM - 4) / 20)), hoch = sanft((f - NIMM - 4) / 22), liegt = [XF[3] + 30, S - 34], vorB = [x1 - 92, S - 236], fl = [mische(liegt[0], vorB[0], hoch), mische(liegt[1], vorB[1], hoch), mische(5, -78, hoch)], zieht = sanft((f - ZUG + 16) / 16), raus = f >= ZUG;
    const c = Math.cos(fl[2] * Math.PI / 180), si = Math.sin(fl[2] * Math.PI / 180), hals = q => [fl[0] + c * q * s0, fl[1] + si * q * s0], greift = sanft((f - 110) / 16), hB = hals(-20), kork = hals(196), KO = raus ? [kork[0] + 46 + 30 * Math.min((f - ZUG) / 5, 1), kork[1] - 52] : [kork[0] + 3 * Math.sin(f * 1.6) * zieht, kork[1] - 4 * zieht];
    const beugt = MENSCH.beuge(0.82 * bz), stutzt = raus ? Math.exp(-(f - ZUG) / 26) : 0, frei = { winkel: [6, 12] };
    let p = p0; if (f >= 108) { p = { ...p0, ...beugt, lehne: (beugt.lehne || 0) - 11 * stutzt - (raus ? 3 : 0), arme: [frei, { von: frei, nach: { zu: hB, hand: "faust" }, t: greift }] }; if (f > 152) p.arme[0] = { von: frei, nach: { zu: KO, hand: "faust" }, t: sanft((f - 152) / 10) }; }
    const flasche = f >= NIMM ? bei(fl[0], fl[1], this.flasche(false), fl[2], s0) + bei(...(raus ? KO : kork), viereck(-13, -14, 26, 28, INK, 3), raus ? 40 : 0, 0.8) : "";
    if (f > 150) Object.assign(p, raus ? { augen: "zu", brauen: "sorge", mund: "gepresst", lid: 0 } : { mund: "froh", brauen: "hoch", seh: [-0.4, 0.5] }); if (f > 218) Object.assign(p, { augen: "gross", brauen: "hoch", mund: "schief" });
    this.fig.innerHTML = MENSCH.zeichne({ ...p, ding: flasche });
    // Die Wolke fährt aus dem Hals ins Gesicht; danach hängt sie über dem Kopf
    if (raus) { const t = f - ZUG, k = MENSCH.stelle({ ...p, ding: "@@" }).kopf, a = hals(182), L = []; for (let i = 0; i < 12; i++) { const ab = i * 0.7, v = sanft((t - ab) / 11), auf = sanft((t - 40) / 26), zx = k[0] + 92 * Math.cos(i * 1.9) * (0.45 + 0.6 * zufall(i)) - 6, zy = k[1] - 6 + 62 * Math.sin(i * 1.9) * (0.5 + 0.5 * zufall(i + 9)) - 178 * auf; if (v > 0) L.push([mische(a[0], zx, v), mische(a[1], zy, v) - 24 * Math.sin(Math.PI * v), (26 + 26 * zufall(i + 3)) * v + 3 * Math.sin(f * 0.2 + i)]); } this.wolke.innerHTML = schwaden(L, 5) + (t < 9 ? strich([[-60, -70], [-90, -20], [-20, -100]].map(([x, y]) => `M${r1(a[0] + x * (0.5 + t * 0.06))},${r1(a[1] + y * (0.5 + t * 0.06))}l${x * 0.4},${y * 0.4}`).join(""), 6, rund) : ""); } else this.wolke.innerHTML = "";
  }
};
/* ---- 892 Boot im Aktenmeer: Alle wollen los, das Sehrohr ist noch eingefahren ---- */
const p26Boot = {
  n: 252,
  baue(svg) {
    svg.innerHTML = grundflaeche("p26b-r"); this.hinten = [0, 1, 2, 3, 4, 5].map(j => aktenreihe(svg, j, "p26b-r", -330)); this.boot = neu(svg, ""); this.vorn = [4, 5].map(j => aktenreihe(svg, j, "p26b-r", 78)); this.blasen = neu(svg, "");
  },
  zeige(f) {
    const w = f / this.n * PI2, B = 770, g = 3.1; wogt([...this.hinten, ...this.vorn], w);
    // Anlauf: Die Schraube dreht an, das Boot ruckt vor und kommt zurück; danach hebt sich das Sehrohr eine Handbreit und sinkt wieder
    const voll = weg(f, 84, 10) - weg(f, 132, 14), x = 46 * (weg(f, 96, 12) - weg(f, 118, 26)), y = 7 * Math.sin(w * 3), nick = -1.6 * voll * Math.sin((f - 84) * .5), hub = 26 * (weg(f, 160, 9) - weg(f, 176, 5)) + (f >= 181 ? 5 * Math.exp(-(f - 181) / 4) * Math.sin((f - 181) * 1.3) : 0), dreh = f < 84 ? 0 : f < 146 ? (f - 84) * .8 * Math.max(voll, .12) : 0;
    const sitz = q => viereck(q - 46, B - 69, 92, 18, INK, 5) + viereck(q - 12, B - 51, 24, 51, WEISS, 5), S = [650, 930, 1210];
    const los = [{ winkel: [84, 4], hand: "zeigt" }, { winkel: [18, 60] }], still = [{ winkel: [22, 52] }, { winkel: [22, 52] }], hoch = weg(f, 162, 8), wippt = f < 84 ? Math.max(0, Math.sin(f * .42)) * 5 : 0;
    const wer = ["pilzkopf", "cornrows", "wellen"], zeigt = [[2, 34], [22, 58], [44, 84]];
    const leute = S.map((q, i) => { const an = weg(f, zeigt[i][0], 9) - weg(f, 86 + 3 * i, 9), ruckt = -9 * voll * Math.sin((f - 88) * .16), hochd = Math.max(0, hoch);
      return MENSCH.zeichne({ x: q, y: B, g, blick: 90, wer: wer[i], sitz: [q, B - 69], beine: [{ fuss: [q + 17 * g, B] }, { fuss: [q + 14 * g, B - 4] }], lid: MENSCH.lid(f, 3 + i * 2), lehne: 3 + wippt * (i === 1 ? 1 : .6) + ruckt * .6, kopf: { neig: -16 * hochd }, seh: [.5, -.8 * hochd], mund: f < 90 ? "froh" : f < 150 ? "gepresst" : f < 186 ? "o" : "gerade", brauen: hochd > .5 ? "hoch" : "keine", arme: [0, 1].map(k => ({ von: still[k], nach: los[k], t: an })) }); }).join("");
    const rumpf = [[330, 560], [430, 452], [1400, 452], [1560, 590], [1560, 680], [1440, 822], [430, 822], [330, 720]], innen = [[388, 580], [450, 496], [1376, 496], [1500, 604], [1500, 664], [1420, B + 8], [450, B + 8], [388, 702]];
    const rohr = viereck(1052, 330 - hub, 44, B - 370, WEISS, 5) + viereck(1040, B - 170 - hub, 68, 44, INK, 5) + strich(`M1012,${r1(B - 148 - hub)}H1136`, 12);
    const kappe = `<g transform="translate(1074 ${r1(508 - hub)}) scale(.52)">${viereck(-66, -470, 132, 110, INK, 5)}${viereck(-78, -484, 156, 22, WEISS, 5)}<ellipse cx="26" cy="-414" rx="50" ry="40" fill="${GRUEN}" stroke="${INK}" stroke-width="8"/>${strich("M-22,-414H74", 9)}</g>`;
    const blatt_ = Math.cos(dreh), schraube = viereck(276, 626, 60, 28, WEISS, 5) + vieleck([[284, 640], [264, 640 - 96 * blatt_], [300, 640 - 84 * blatt_]], INK, 5) + vieleck([[284, 640], [264, 640 + 96 * blatt_], [300, 640 + 84 * blatt_]], INK, 5);
    const turm = kappe + vieleck([[960, 452], [986, 346], [1162, 346], [1188, 452]], INK, 5) + viereck(970, 334, 208, 18, WEISS, 5);
    const pult = viereck(1330, 640, 60, B - 640, WEISS, 5) + vieleck([[1310, 640], [1410, 640], [1400, 596], [1340, 596]], INK, 5) + strich("M1346,618h40", 5);
    this.boot.innerHTML = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(nick)} 940 640)">${schraube}${turm}${vieleck(rumpf, INK, 6)}${vieleck(innen, WEISS, 5)}${rohr}${S.map(sitz).join("")}${pult}${leute}</g>`;
    let bl = ""; for (let i = 0; i < 9; i++) { const ab = 88 + i * 6, t = (f - ab) / 34; if (t > 0 && t < 1) bl += kreis(250 - 60 * t - 26 * zufall(i), 640 - 150 * t + 60 * zufall(i + 7), (9 + 10 * zufall(i + 3)) * Math.min(1, t * 5, (1 - t) * 5), WEISS, 5); }
    this.blasen.innerHTML = bl;
  }
};

/* ---- 893 Sehrohr ins eigene Dach: dreht sich um, biegt sich nach unten und schaut ins eigene Rathaus ---- */
const p26Dach = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p26d-r") + `<defs><clipPath id="p26d-f"><rect x="842" y="560" width="396" height="222"/></clipPath></defs>`;
    this.hinten = [0, 1, 2].map(j => aktenreihe(svg, j, "p26d-r", 30)); this.rohrH = neu(svg, ""); this.haus = neu(svg, ""); this.drin = neu(svg, ""); this.vorn = [4, 5].map(j => aktenreihe(svg, j, "p26d-r", 60)); this.reihen = [...this.hinten, ...this.vorn];
    const fenster = (x, y) => viereck(x, y, 84, 110, `url(#p26d-r)`, 5) + strich(`M${x + 42},${y}v110M${x},${y + 55}h84`, 3.5);
    this.fest = viereck(560, 500, 740, 520, WEISS, 6) + viereck(536, 484, 788, 26, WEISS, 5) + fenster(610, 560) + fenster(724, 560) + viereck(610, 730, 200, 300, WEISS, 5) + viereck(630, 750, 160, 280, INK, 5) + viereck(836, 554, 408, 234, WEISS, 5);
    this.dach = vieleck([[536, 484], [620, 372], [1240, 372], [1324, 484]], `url(#p26d-r)`, 5) + viereck(806, 262, 96, 110, WEISS, 5) + vieleck([[792, 262], [854, 196], [916, 262]], INK, 5) + viereck(828, 284, 52, 52, WEISS, 5) + strich("M854,292V310H868", 5) + viereck(664, 396, 84, 30, INK, 5);
  },
  zeige(f) {
    const w = f / this.n * PI2; wogt(this.reihen, w);
    // Rohr als Linie: senkrecht aus dem Dach, ein Bogen, dann hinab durch die Luke ins Zimmer
    const auf = weg(f, 4, 26), bieg = weg(f, 104, 50), senk = weg(f, 166, 34), R = 170, X0 = 706, Y0 = 410, h = 170 * auf, th = Math.PI * bieg, L = 345 * senk;
    const pfad_ = [[X0, Y0], [X0, Y0 - h]]; for (let i = 1; i <= 18; i++) { const a = th * i / 18; pfad_.push([X0 + R - R * Math.cos(a), Y0 - h - R * Math.sin(a)]); }
    const e = pfad_[pfad_.length - 1], ende = [e[0] + L * Math.sin(th), e[1] - L * Math.cos(th)]; pfad_.push(ende);
    let b = 0; for (const [ab, n, z] of [[34, 14, 80], [60, 22, -75], [88, 16, 0]]) b = mische(b, z, weg(f, ab, n)); const zu = [52, 206, 228].some(q => f >= q && f < q + 5);
    const seite = i => th * Math.min(Math.max(i - 1, 0), 18) / 18, glanz = pfad_.map((q, i) => [q[0] - 15 * Math.cos(seite(i)), q[1] - 15 * Math.sin(seite(i))]), linie_ = `M${ecken(pfad_)}`, k = .8;
    const rohr = `<path d="${linie_}" fill="none" stroke="${INK}" stroke-width="62" stroke-linejoin="round"/><path d="M${ecken(glanz)}" fill="none" stroke="${WEISS}" stroke-width="7"/>` + `<g transform="translate(${r1(ende[0])} ${r1(ende[1])}) rotate(${r1(bieg * 180)}) scale(${k}) translate(0 312)">${sehrohrkopf(b, zu)}</g>`;
    // Luke im Dach klappt auf, kurz bevor das Rohr hinabgeht
    const lu = weg(f, 150, 14), luke = lu > 0 ? vieleck([[972, 400], [1118, 400], [1130, 446], [960, 446]], INK, 5) + vieleck([[972, 400], [1118, 400], [1128, 400 - 74 * lu + 46 * (1 - lu)], [962, 400 - 74 * lu + 46 * (1 - lu)]], WEISS, 5) : vieleck([[972, 400], [1118, 400], [1130, 446], [960, 446]], WEISS, 5);
    const imHaus = ende[1] > 420 && bieg >= 1;
    // vor dem Dach steht nur das Rohr, das noch nicht durch die Luke ist
    const ueberDach = imHaus ? `<clipPath id="p26d-u"><rect x="0" y="-200" width="1920" height="628"/></clipPath><g clip-path="url(#p26d-u)">${rohr}</g>` : rohr;
    const da = weg(f, 196, 8), P = { x: 930, y: 868, g: 2.7, blick: 45, wer: "brille", lid: MENSCH.lid(f, 4), seh: [.2 + .5 * da, .7 - 1.5 * da], kopf: { neig: 8 - 18 * da }, mund: da > .5 ? "o" : "gerade", augen: da > .5 ? "gross" : "punkt", brauen: da > .5 ? "hoch" : "keine", arme: [{ von: { winkel: [38, 70] }, nach: { winkel: [62, 100], hand: "offen" }, t: da }, { von: { winkel: [38, 70] }, nach: { winkel: [62, 100], hand: "offen" }, t: da }] };
    this.haus.innerHTML = this.fest + this.dach + luke + ueberDach;
    this.drin.innerHTML = `<g clip-path="url(#p26d-f)"><rect x="842" y="560" width="396" height="222" fill="${WEISS}"/>${viereck(1150, 590, 70, 60, WEISS, 3.5)}${MENSCH.zeichne(P)}${imHaus ? rohr : ""}${viereck(836, 744, 420, 60, WEISS, 5)}${[0, 1, 2, 3].map(i => viereck(1080 + (i % 2) * 6, 732 - i * 12, 120, 12, i === 3 ? GRUEN : WEISS, 5)).join("")}</g>` + viereck(842, 560, 396, 222, "none", 6);
  }
};

Object.assign(EFFEKTE, { p26Strand, p26Wetter, p26Jahr, p26Vulkan, p26Eisberg, p26Ranke, p26Tauchgang, p26Post, p26Anker, p26Abfluss, p26Periskop, p26Boot, p26Dach });
}
