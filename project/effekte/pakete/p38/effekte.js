/* Paket 38: Garten und Wetter. Aufbau: EFFEKTE.md, Bauweise. Figuren: MENSCH, Natur: NATUR */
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
function fuesse(x, y, blick, g) {
  const a = blick * Math.PI / 180, s1 = Math.sin(a), c1 = Math.cos(a), q = Math.abs(s1), v = s1 < -0.01 ? -1 : 1;
  return [0, 1].map(i => { const s = i ? 1 : -1, nah = s * s1 < 0 ? 1 : -1; return { fuss: [x + (q > 0.9 ? 0 : s * 8.5 * c1 + (q > 0.1 ? nah * -2 * v * q : 0)) * g, y - (nah < 0 ? 3 * q * g : 0)], winkel: 0 }; });
}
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
      else if (!a.lauf && a.takt < 10) { a.schritt = Math.min(170 / a.takt, 28); a.takt = 10; }   // zügig gehen heißt längere Schritte, nicht schnellere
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

/* ---- Natur: Boden, Himmel, Wetter, Pflanzen ---- */
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", ort(x, y, mehr));
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
const bueschel = (x, y, g = 1) => `M${r1(x - 13 * g)},${r1(y)}q${r1(-2 * g)},${r1(-15 * g)} ${r1(-11 * g)},${r1(-22 * g)}M${r1(x)},${r1(y)}q${r1(2 * g)},${r1(-18 * g)} ${r1(-1 * g)},${r1(-33 * g)}M${r1(x + 13 * g)},${r1(y)}q${r1(2 * g)},${r1(-14 * g)} ${r1(11 * g)},${r1(-20 * g)}`;
/* Beet, Wiese, Weg: Standfläche mit Rand, Füße stehen auf y; ein paar Büschel, frei: [[von, bis], …] bleibt leer */
function wiese(y, saat = 1, o = {}) {
  const l = o.links ?? 40, r = o.rechts ?? 1880, t = o.tiefe ?? 110; let d = "";
  for (let i = 0; i < (o.n ?? 13); i++) { const x = l + 60 + zufall(saat * 3 + i) * (r - l - 120), yy = y + t * (i % 3 ? 0.3 : -0.38) - 4; if ((o.frei || []).some(q => x > q[0] - 30 && x < q[1] + 30)) continue; d += bueschel(x, yy, i % 3 ? 0.9 : 0.6); }
  return NATUR.platte(l, r, y, { tiefe: t, dicke: 20, fuell: o.fuell || WEISS }) + strich(d, 3, rund);
}
/* Wolke, Mitte bei (0, 0), g = Breite durch 40 */
const wolke = (g, fill = WEISS, w = 5, bx = 1, form = 0) => NATUR.wolke(0, 5 * g, 40 * g * bx, { form, strich: 5, fuell: fill });
const strahlen = (x, y, innen, aussen, n = 8, dreh = 0) => { let d = ""; for (let i = 0; i < n; i++) { const a = dreh + i * PI2 / n; d += `M${r1(x + innen * Math.cos(a))},${r1(y + innen * Math.sin(a))}L${r1(x + aussen * Math.cos(a))},${r1(y + aussen * Math.sin(a))}`; } return d; };
const sonne = (r = 56, dreh = 0, w = 5) => kreis(0, 0, r, WEISS, w) + strich(strahlen(0, 0, r * 1.35, r * 1.8, 8, dreh), w);
const mond = (r = 50, w = 5) => `<path d="M${r1(r * 0.35)},${r1(-r * 0.94)}A${r},${r} 0 1 0 ${r1(r * 0.35)},${r1(r * 0.94)}A${r1(r * 0.95)},${r1(r * 0.95)} 0 0 1 ${r1(r * 0.35)},${r1(-r * 0.94)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Regen: Striche fallen schräg, dach(x) = Höhe, auf der sie enden (dort ein kleiner Spritzer) */
function regen(f, x0, x1, y0, dach, n, o = {}) {
  const v = o.v || 46, l = o.l || 44, sx = o.schraeg || 0; let d = "", s = "";
  for (let i = 0; i < n; i++) {
    const r = zufall(i * 3.7 + 5), lang = o.weg || 900, T = lang / v + 5, t = (f + r * T + i * 0.37) % T, zyk = Math.floor((f + r * T + i * 0.37) / T);
    const ab = f - t; if (o.von !== undefined && ab < o.von) continue; if (o.bis !== undefined && ab > o.bis) continue;
    const x = mische(x0, x1, zufall(i * 11 + zyk * 31 + 2)), xe = x + 0, y = y0 + v * t - 30, b = dach(xe);
    if (b === null) continue;
    if (y < b) d += `M${r1(x + sx * (y - b) / 100)},${r1(y)}L${r1(x + sx * (Math.max(y - l, y0) - b) / 100)},${r1(Math.max(y - l, y0))}`;
    else if (y < b + v * 4) { const g = (y - b) / (v * 4); s += `M${r1(x - 7 - 12 * g)},${r1(b - 5 - 16 * g * (1 - g) * 4)}l-7,-7M${r1(x + 7 + 12 * g)},${r1(b - 5 - 16 * g * (1 - g) * 4)}l7,-7`; }
  }
  return (d ? strich(d, o.w || 5, rund) : "") + (s ? strich(s, 4, rund) : "");
}
/* Tropfen, Spitze oben, Mitte bei (x, y) */
const tropfen = (x, y, r, fill = WEISS, w = 5) => `<path d="M${r1(x)},${r1(y - 1.7 * r)}C${r1(x + 0.5 * r)},${r1(y - 0.8 * r)} ${r1(x + r)},${r1(y - 0.4 * r)} ${r1(x + r)},${r1(y + 0.15 * r)}A${r1(r)},${r1(r)} 0 0 1 ${r1(x - r)},${r1(y + 0.15 * r)}C${r1(x - r)},${r1(y - 0.4 * r)} ${r1(x - 0.5 * r)},${r1(y - 0.8 * r)} ${r1(x)},${r1(y - 1.7 * r)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
/* Blatt: Ansatz (x, y), Länge l, Richtung w in Grad (0 = rechts, -90 = oben) */
const blatt1 = (x, y, l, w, fill = WEISS, st = 3.5, b = 0.3) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><path d="M0,0Q${r1(l * 0.45)},${r1(-l * b * 1.5)} ${r1(l)},0Q${r1(l * 0.45)},${r1(l * b * 1.5)} 0,0Z" fill="${fill}" stroke="${INK}" stroke-width="${st}" stroke-linejoin="round"/><path d="M${r1(l * 0.12)},0H${r1(l * 0.66)}" stroke="${INK}" stroke-width="${st * 0.7}"/></g>`;
/* Stiel als weiches Band: Punkte, Breite unten und oben */
function band(p, a, b, fill = WEISS, w = 5) {
  const n = p.length, L = [], R = [];
  for (let i = 0; i < n; i++) { const q = p[Math.max(i - 1, 0)], s = p[Math.min(i + 1, n - 1)], dx = s[0] - q[0], dy = s[1] - q[1], l = Math.hypot(dx, dy) || 1, h = mische(a, b, i / (n - 1)) / 2; L.push([p[i][0] - dy / l * h, p[i][1] + dx / l * h]); R.unshift([p[i][0] + dy / l * h, p[i][1] - dx / l * h]); }
  return `<path d="${kurve(L)}L${kurve(R).slice(1)}Z" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
}
/* Baumkrone: Bogenrand um eine Ellipse, dazu Blattstriche; phase bewegt den Rand im Wind */
function krone(cx, cy, a, b, o = {}) {
  const n = o.n || 11, p = []; for (let i = 0; i < n; i++) { const w = i * PI2 / n + (o.seed || 0) * 0.3, r = 0.93 + 0.13 * zufall(i * 7 + (o.seed || 0)); p.push([cx + a * r * Math.cos(w), cy + b * r * Math.sin(w)]); }
  let d = "M" + ecken([p[0]]); for (let i = 0; i < n; i++) { const q = p[(i + 1) % n], r = Math.hypot(q[0] - p[i][0], q[1] - p[i][1]) * 0.56; d += `A${r1(r)},${r1(r)} 0 0 1 ${ecken([q])}`; }
  let s = ""; for (let i = 0; i < (o.striche === undefined ? 9 : o.striche); i++) { const w = zufall(i * 5 + (o.seed || 0)) * PI2, r = 0.75 * Math.sqrt(zufall(i * 3 + 1 + (o.seed || 0))), x = cx + a * r * Math.cos(w), y = cy + b * r * Math.sin(w), g = Math.min(a, b) * 0.13; s += `M${r1(x - g)},${r1(y)}A${r1(g)},${r1(g)} 0 0 0 ${r1(x + g)},${r1(y)}`; }
  return `<path d="${d}Z" fill="${o.fill || WEISS}" stroke="${INK}" stroke-width="${o.w || 6}" stroke-linejoin="round"/>` + strich(s, 4, rund);
}
/* Holzbrett mit Maserung */
const brett = (x, y, b, h, w = 5) => viereck(x, y, b, h, WEISS, w) + strich(b > h ? `M${r1(x + b * 0.08)},${r1(y + h * 0.36)}h${r1(b * 0.3)}M${r1(x + b * 0.55)},${r1(y + h * 0.66)}h${r1(b * 0.34)}` : `M${r1(x + b * 0.36)},${r1(y + h * 0.08)}v${r1(h * 0.3)}M${r1(x + b * 0.66)},${r1(y + h * 0.55)}v${r1(h * 0.34)}`, 3);
const ausruf = (x, y, h, w = 14) => strich(`M${r1(x)},${r1(y - h)}V${r1(y - h * 0.32)}M${r1(x)},${r1(y - h * 0.14)}V${r1(y)}`, w);
const DUNKEL = id => `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><path d="M0,2H8M0,6H8" stroke="#000" stroke-width="2"/></pattern>`;

/* Figur mit einem Ding in der Hand i: Es liegt vor dem Körper und unter der Hand, bei der fernen Hand hinter dem Körper. bild(hand) zeichnet es */
function mitDing(p, i, bild, mehr = {}) {
  const S = MENSCH.stelle(p), s1 = Math.sin(p.blick * Math.PI / 180), nah = s1 > 0.3 ? 0 : s1 < -0.3 ? 1 : i, svg = bild(S.haende[i], S), arme = [0, 1].map(k => ({ ...(p.arme || [])[k], ...(k === i ? { haelt: true } : {}) }));
  return MENSCH.zeichne({ ...p, arme, [nah === i ? "ding" : "hinten"]: svg, ...mehr });
}
const haengt38 = { arme: [{ winkel: [6, 10] }, { winkel: [6, 10] }] };
/* breite Wetterwolke aus runden Ballen: l = [[x, y, r], …], innen Raster */
const wetter = (l, raster) => { const b = (d, fill) => l.map(([x, y, r]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r + d)}" fill="${fill}"/>`).join(""); return b(2.5, INK) + b(-2.5, WEISS) + b(-2.4, raster); };

/* ---- 339 Gießkanne mit Loch --------------------------------------------- */
const p38giesskanne = {
  n: 330,
  baue(svg) {
    const Y = 800; this.Y = Y; this.beet = 1330;
    svg.innerHTML = grundflaeche("p38g-r") + `<g class="himmel"></g>${""}` +
      // Zaun im Hintergrund
      viereck(60, 636, 1800, 14, WEISS, 3.5) + viereck(60, 706, 1800, 14, WEISS, 3.5) + [...Array(15)].map((_, i) => vieleck([[90 + i * 118, 760], [90 + i * 118, 606], [110 + i * 118, 582], [130 + i * 118, 606], [130 + i * 118, 760]], WEISS, 3.5)).join("") + wiese(Y, 4, { n: 0 });
    neu(svg, strich([[400, 838], [1290, 836], [1850, 838]].map(([x, y]) => bueschel(x, y, 1.1)).join(""), 3.5, rund));
    this.spur = neu(svg, ""); this.pflanzen = neu(svg, "");
    // Regentonne mit Hahn
    neu(svg, vieleck([[70, 470], [330, 470], [318, 640], [330, Y], [70, Y], [82, 640]], WEISS, 5) + `<path d="M70,470L82,640L70,${Y}H128L134,640L128,470Z" fill="url(#p38g-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` +
      strich(`M74,540H326M74,730H326`, 12) + `<ellipse cx="200" cy="470" rx="130" ry="24" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + strich(`M118,470Q150,462 182,470T246,470T290,468`, 3.5) + viereck(322, 648, 52, 22, WEISS, 5) + viereck(356, 662, 18, 26, WEISS, 5) + strich(`M340,648V628M322,628H358`, 5));
    // Hochbeet mit Erde
    const B = this.beet; neu(svg, `<path d="${kurve([[B + 6, 700], [B + 90, 684], [B + 200, 692], [B + 330, 680], [B + 474, 700]])}V730H${B + 6}Z" fill="${INK}" stroke="${INK}" stroke-width="5"/>` + `<path d="M${B + 62},698l16,10l-10,12M${B + 172},694l-12,12l18,12M${B + 286},690l14,16l-8,12M${B + 404},694l-12,14l12,10" fill="none" stroke="${WEISS}" stroke-width="3"/>`);
    this.setzlinge = neu(svg, ""); neu(svg, brett(B, 722, 480, 40, 5) + brett(B, 762, 480, 40, 5) + viereck(B - 12, 706, 26, 104, WEISS, 5) + viereck(B + 466, 706, 26, 104, WEISS, 5));
    this.fig = neu(svg, ""); this.nass = neu(svg, ""); this.himmel = svg.querySelector(".himmel");
    // Blumen am Weg: Ort, Endhöhe, Art
    this.blumen = [[470, 250, 0], [548, 400, 1], [640, 300, 2], [728, 470, 0], [812, 330, 1], [896, 430, 2], [980, 290, 0], [1062, 480, 1], [1146, 340, 2], [1226, 270, 0]].map(([x, h, a], i) => ({ x, h, a, i }));
  },
  zeige(f) {
    const Y = this.Y, A = 430, B = 1140, g = 4.2, GI = 86, ZU = 116, VO = 187, HI = 205, G2 = 274, SCH = 294, UM = 312;
    // Weg: hin, gießen, zurück zur Tonne, füllen, wieder hin; die Kanne bleibt immer in derselben Hand
    const T = [14, 44], trag = { arme: [{ winkel: T, hand: "faust" }, { winkel: [6, 10] }], lehne: 0, kopf: { neig: 0 } }, mit = s => ({ arme: [{ winkel: [T[0] + 3 * Math.sin(f * 0.45), T[1]], hand: "faust" }, null] });
    const P = person(f, { x: A, y: Y, blick: 90, g, saat: 4, mund: "ruhig", ...trag }, [["geh", 8, B, { takt: 7, mit }], ["tu", GI, { arme: [{ winkel: [58, 34], hand: "faust" }, { winkel: [10, 16] }], lehne: 10, seh: [0.4, 0.8] }, 12], ["tu", GI + 14, { arme: [{ winkel: [58, 34], hand: "faust" }, { winkel: [30, 60] }], lehne: 12, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.4, 0.8] }, 8], ["tu", ZU - 8, trag, 8],
      ["geh", ZU, A, { takt: 6, mit }], ["dreh", VO + 4, 90, 9], ["geh", HI, B, { takt: 6, mit }], ["tu", G2, { arme: [{ winkel: [58, 34], hand: "faust" }, { winkel: [10, 16] }], lehne: 12, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.4, 0.8] }, 10], ["tu", SCH, { arme: [{ winkel: [64, 82], hand: "faust" }, { winkel: [20, 40] }], augen: "gross", brauen: "hoch", mund: "klein", kopf: { neig: 14 }, seh: [0.4, 0.9] }, 10], ["tu", UM - 2, { ...trag, augen: "gross", brauen: "hoch", mund: "staunen" }, 10], ["dreh", UM, 320, 10]]);
    const x = P.x, s = Math.sin(P.blick * Math.PI / 180) < 0 ? -1 : 1, G = MENSCH.stelle(P).haende[0], st0 = Math.max(gleit(f, GI, 12) - gleit(f, ZU - 9, 8), gleit(f, G2, 12) - gleit(f, SCH - 2, 10)), kipp = st0, schau = gleit(f, SCH, 10) - gleit(f, UM - 2, 10), geht = P.unterwegs, pendel = geht ? 4 * Math.sin(f * 0.45) : 0, w = 34 * kipp - 40 * schau + pendel, gs = f >= UM + 5 || (f > ZU + 4 && f < VO + 9) ? -1 : 1, K = 0.8;
    const voll = f < ZU ? 1 - weg(f, 8, 70) : f < HI ? 0 : 1 - weg(f, HI + 8, 40);
    const kanne = G => `<g transform="translate(${r1(G[0])} ${r1(G[1] - 4)}) scale(${gs * K} ${K}) rotate(${r1(w)})">
      <path d="M-46,52C-58,-14 44,-16 40,50" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
      ${vieleck([[54, 122], [54, 90], [128, 34], [142, 50]], INK)}${vieleck([[112, 26], [142, 2], [178, 42], [150, 66]], INK)}<path d="M126,24L156,56M70,104L126,60" stroke="${WEISS}" stroke-width="4"/>
      ${vieleck([[-58, 50], [58, 50], [66, 142], [-66, 142]], INK)}<path d="M-50,64H50M-56,126H56M-38,76L-42,114" fill="none" stroke="${WEISS}" stroke-width="4"/>
      <path d="M2,142l-11,-13l6,-9l-7,-11l17,5l10,-9l2,16l10,7l-10,14Z" fill="${WEISS}" stroke="${INK}" stroke-width="2"/></g>`;
    this.fig.innerHTML = mitDing(P, 0, kanne);
    // Leck: Tropfen fallen aus dem Loch
    const lw = w * Math.PI / 180, L = [G[0] + gs * -140 * K * Math.sin(lw), G[1] + 140 * K * Math.cos(lw)]; let t = "";
    const br = [G[0] + gs * K * (150 * Math.cos(lw) - 40 * Math.sin(lw)), G[1] + K * (150 * Math.sin(lw) + 40 * Math.cos(lw))], leckt = f < GI + 6 || (f >= HI - 4 && f < G2 + 8);
    if (leckt) for (let i = 0; i < 4; i++) { const u = ((f + i * 3) % 12) / 12, y = L[1] + 8 + 8 * u + (Y - L[1]) * u * u; if (y < Y - 6) t += tropfen(L[0] - s * 7 * 12 * u * (kipp > 0.2 ? 0 : 0.8), y, 8, WEISS, 3.5); }
    // Füllen an der Tonne: ein Strahl aus dem Hahn
    if (f >= VO + 8 && f < HI - 2) t += strich(`M365,690V${Y - 100}`, 9, rund) + `<path d="M365,692V${Y - 102}" stroke="${WEISS}" stroke-width="3"/>`;
    // letzter Tropfen aus der Brause
    for (const a of [GI + 14, G2 + 12]) { const u = (f - a) / 14; if (u > 0 && u < 1) { t += tropfen(br[0], br[1] + 14 + (672 - br[1]) * u * u, 11, WEISS, 5); } else if (u >= 1 && u < 1.6) t += strich(`M${r1(br[0] - 14)},688l-14,-12M${r1(br[0] + 14)},688l14,-12`, 3.5, rund); }
    this.nass.innerHTML = t;
    // nasse Spur
    const bis = f < ZU ? Math.max(x, A) : B, d = Math.max(bis - A, 0); this.spur.innerHTML = d > 10 ? `<path d="M${A - 40},${Y + 4}Q${A - 10},${Y - 12} ${A + 30},${Y - 8}H${r1(A + d - 20)}Q${r1(A + d + 30)},${Y - 8} ${r1(A + d + 40)},${Y + 6}Q${r1(A + d)},${Y + 26} ${r1(A + d - 40)},${Y + 22}H${A}Q${A - 30},${Y + 20} ${A - 40},${Y + 4}Z" fill="url(#p38g-r)" stroke="${INK}" stroke-width="3.5"/>` : "";
    // Blumen wachsen in drei Schüben, jedes Mal wenn Wasser gefallen ist
    let p = ""; for (const b of this.blumen) {
      const da = 8 + 70 * (b.x - A) / (B - A), da2 = HI + 8 + 58 * (b.x - A) / (B - A), u = 0.42 * plopp(f, da + 6, 26) + 0.22 * weg(f, ZU + b.i * 2, 40) + 0.36 * plopp(f, da2 + 6, 30); if (u <= 0.01) continue;
      const hh = b.h * u, q = 6 * Math.sin(f / 14 + b.i) * u, k = [b.x + q, Y - 18 - hh], auf = weg(f, da2 + 14, 24), kn = 0.35 + 0.65 * auf;
      p += band([[b.x, Y - 12], [b.x - 6 + q * 0.3, Y - 18 - hh * 0.5], k], 11, 8, WEISS, 5) + blatt1(b.x, Y - 18 - hh * 0.25, 26 + 60 * u, -34, WEISS, 3.5) + blatt1(b.x - 2, Y - 18 - hh * 0.42, 26 + 56 * u, 214, WEISS, 3.5);
      const R = 46 * kn * Math.min(u * 1.6, 1);
      if (R > 5) { if (b.a === 0) { for (let i = 0; i < 8; i++) p += `<ellipse cx="${r1(R * 0.82)}" rx="${r1(R * 0.46)}" ry="${r1(R * 0.24)}" transform="translate(${r1(k[0])} ${r1(k[1])}) rotate(${i * 45 + 10})" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`; p += kreis(k[0], k[1], R * 0.4, INK, 5); }
        else if (b.a === 1) p += `<path d="M${r1(k[0] - R * 0.7)},${r1(k[1] - R * 1.3)}l${r1(R * 0.35)},${r1(R * 0.45)}l${r1(R * 0.35)},${r1(-R * 0.55)}l${r1(R * 0.35)},${r1(R * 0.55)}l${r1(R * 0.35)},${r1(-R * 0.45)}C${r1(k[0] + R * 0.9)},${r1(k[1] + R * 0.3)} ${r1(k[0] - R * 0.9)},${r1(k[1] + R * 0.3)} ${r1(k[0] - R * 0.7)},${r1(k[1] - R * 1.3)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
        else for (let i = 0; i < 5; i++) { const y = k[1] + (i - 1.5) * R * 0.52, g = R * (0.24 + 0.09 * i); p += kreis(k[0] - g * 0.9, y, g, WEISS, 3.5) + kreis(k[0] + g * 0.9, y, g, WEISS, 3.5); } }
    }
    this.pflanzen.innerHTML = p;
    // Setzlinge lassen die Köpfe hängen, von Mal zu Mal mehr
    const welk = 0.35 + 0.25 * weg(f, 100, 50) + 0.4 * weg(f, G2, 40); p = "";
    [[62, 96], [176, 112], [300, 100], [414, 92]].forEach(([dx, hh], i) => {
      const x0 = this.beet + dx, a = [x0, 694], m = [x0 - 6, 694 - hh * (1 - 0.25 * welk)], e = [x0 + 44 * welk + 8, 694 - hh * (1.15 - 0.85 * welk)], F = i === 1 ? GRUEN : WEISS;
      p += band([a, m, [mische(m[0], e[0], 0.6), Math.min(m[1], e[1]) - 10], e], 10, 7, F, 5) + blatt1(m[0], m[1] + 34, 46, 30 + 50 * welk, F, 4) + blatt1(m[0], m[1] + 22, 42, 150 - 50 * welk, F, 4) + blatt1(e[0], e[1] - 2, 36, 60 + 30 * welk, F, 4);
    });
    this.setzlinge.innerHTML = p;
    // ein ganzer Tag
    const u = f / 320, a = Math.PI * (0.17 + 0.75 * Math.min(u, 1)); this.himmel.innerHTML = `<g transform="${ort(960 - 860 * Math.cos(a), 640 - 480 * Math.sin(a))}">${sonne(62, f / 60)}</g>`;
  }
};


/* ---- 340 Vogelscheuche ---------------------------------------------------- */
const p38scheuche = {
  n: 300,
  S: [1330, 862],
  baue(svg) {
    svg.innerHTML = grundflaeche("p38v-r") + `<defs>${DUNKEL("p38v-d")}</defs><g class="himmel"></g>`; this.himmel = svg.querySelector(".himmel");
    // Acker: Standfläche mit Furchen, die auf den Betrachter zulaufen
    const BO = this.S[1], o = BO - 80, u = BO + 49;
    neu(svg, NATUR.platte(40, 1880, BO, { tiefe: 130, dicke: 20 }) + strich([-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map(i => `M${960 + i * 133},${o}L${960 + i * 143},${u}`).join(""), 3) + strich([[230, 838], [420, 896], [840, 832], [700, 900], [1480, 838], [1700, 892], [1090, 900]].map(([x, y]) => bueschel(x, y, 0.8)).join(""), 3, rund));
    this.sch = neu(svg, ""); this.fig = neu(svg, "");
  },
  zeige(f) {
    const dunkel = f < 132, wut = 1 - weg(f, 120, 26), klein = 1 - 0.36 * sanft((f - 126) / 20) + 0.02 * Math.sin(Math.PI * anteil(f, 144, 10)), [X, BO] = this.S, Y = BO, sink = 0, wind = Math.sin(f * 0.42) * 16 * wut, F = dunkel ? "url(#p38v-d)" : WEISS;
    // Wolke vor der Sonne, sie zieht ab
    const wx = 1330 + 900 * sanft((f - 96) / 76);
    this.himmel.innerHTML = `<g transform="translate(1330 210)">${dunkel ? kreis(0, 0, 118, WEISS, 5) : sonne(104, f / 70)}</g><g transform="translate(${r1(wx)} 250)">${wolke(15, "url(#p38v-r)", 5, 1.1, 1)}</g><g transform="translate(${r1(330 + f * 0.35)} 170)">${wolke(9, WEISS, 5)}</g>`;
    // Mantel: mit Wind breit und gezackt, ohne Wind hängt er schlaff
    const g = [[-26, -430], [-150, -448], [-330, -520], [-392, -470], [-344, -420], [-372, -330], [-290, -352], [-300, -230], [-214, -262], [-226, -120], [-140, -170], [-96, -60], [-40, -128], [0, -40], [46, -126], [104, -54], [146, -166], [236, -112], [216, -256], [312, -224], [288, -346], [380, -322], [346, -414], [398, -462], [330, -514], [150, -448], [26, -430]];
    const r = [[-22, -418], [-90, -414], [-196, -410], [-204, -386], [-200, -330], [-168, -330], [-166, -372], [-96, -362], [-92, -300], [-96, -240], [-92, -190], [-90, -150], [-50, -146], [0, -150], [50, -146], [90, -150], [92, -190], [96, -240], [92, -300], [96, -362], [166, -372], [168, -330], [200, -330], [204, -386], [196, -410], [90, -414], [22, -418]];
    const m = g.map((p, i) => [X + mische(r[i][0], p[0] + wind * (Math.abs(p[0]) / 200) * (p[1] > -400 ? 1 : 0.4), wut), Y + mische(r[i][1], p[1] + wind * 0.5 * Math.sin(i), wut)]);
    // Krallen: in Wirklichkeit zwei kleine Harken
    const kralle = s => { const a = mische(204, 402, wut), b = mische(-398, -492, wut), k = mische(0.62, 1.5, wut); return `<g transform="translate(${r1(X + s * a)} ${r1(Y + b)}) scale(${r1(s * k * 100) / 100} ${r1(k * 100) / 100}) rotate(${r1(mische(24, -12 + wind * 0.4, wut))})">${strich("M-46,0H22M22,-34V34M22,-34H56M22,-11H62M22,12H62M22,34H56", dunkel ? 10 : 8)}</g>`; };
    const stock = viereck(X - 9, Y - 470, 18, 474 - sink, F, 5) + viereck(X - 208, Y - 407, 416, 15, F, 5);
    // Kopf: Reisigbesen, die Borsten nach oben; im Dunkeln sieht das wie Haar und Augen aus
    const borsten = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(i => `M${r1(X + i * 9)},${Y - 500}Q${r1(X + i * 14)},${Y - 560} ${r1(X + i * (18 + 4 * wut) + (zufall(i + 9) - 0.5) * 14 + wind * 0.5)},${r1(Y - 622 - 26 * zufall(i + 20) - 14 * wut)}`).join("");
    const kopf = `<path d="M${X - 34},${Y - 474}L${X - 96},${Y - 610}Q${X},${Y - 660} ${X + 96},${Y - 610}L${X + 34},${Y - 474}Z" fill="${F}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(borsten, 5, rund) + strich(`M${X - 52},${Y - 512}Q${X},${Y - 498} ${X + 52},${Y - 512}M${X - 42},${Y - 490}Q${X},${Y - 478} ${X + 42},${Y - 490}`, 5) + (dunkel ? vieleck([[X - 62, Y - 566], [X - 14, Y - 542], [X - 52, Y - 534]], WEISS, 5) + vieleck([[X + 62, Y - 566], [X + 14, Y - 542], [X + 52, Y - 534]], WEISS, 5) : "");
    const knoepfe = dunkel ? "" : strich(`M${X},${Y - 414}V${Y - 150}`, 3.5) + kreis(X + 16, Y - 360, 7, WEISS, 3.5) + kreis(X + 16, Y - 296, 7, WEISS, 3.5) + kreis(X + 16, Y - 232, 7, WEISS, 3.5) + viereck(X - 74, Y - 262, 44, 50, "url(#p38v-r)", 3.5, ` transform="rotate(-4 ${X - 52} ${Y - 236})"`) + strich(`M${X - 80},${Y - 250}h10M${X - 38},${Y - 250}h12M${X - 76},${Y - 222}h10M${X - 36},${Y - 224}h10`, 3.5);
    // Hut: sitzt schief auf den Borsten, dann in der Hand; Mitte der Krempe bei (0, 0)
    const hut = `<path d="M-74,0L-52,-104Q-20,-84 4,-98Q32,-112 50,-98L74,0Z" fill="${F}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-79,0L-73,-28H73L79,0Z" fill="${dunkel ? F : "url(#p38v-r)"}" stroke="${INK}" stroke-width="5"/><path d="M-150,6Q-80,-14 0,-6T150,2Q110,30 0,24T-150,6Z" fill="${F}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    const NEHM = 240, inHand = f >= NEHM, wh = r1(-8 + wind * 0.3);
    const alles = stock + kralle(-1) + kralle(1) + kopf + vieleck(m, F, 5) + (dunkel ? vieleck([[X - 9, Y - 100], [X + 9, Y - 100], [X + 9, BO + 2], [X - 9, BO + 2]], F, 5) : knoepfe) + (inHand ? "" : `<g transform="translate(${X} ${Y - 604}) rotate(${wh})">${hut}</g>`);
    // Im Licht wird sie klein; die Linien bleiben gleich stark
    this.sch.innerHTML = `<g transform="translate(${X} ${BO}) scale(${klein}) translate(${-X} ${-BO})">${alles.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w / klein)}"`)}</g>`;
    // Person: bangt, schleicht, stutzt, geht hin, hebt den Hut
    const zit = 1.5 * Math.sin(f * 1.7), eng = { arme: [{ winkel: [38, 122], hand: "faust" }, { winkel: [46, 118], hand: "faust" }] }, angst = () => ({ ...eng, lehne: -4 + zit * 0.5, kruemme: 6, augen: "gross", brauen: "sorge", mund: "welle", seh: [0.6, -0.6], kopf: { neig: zit } }), GF = 4.3;
    const griff = [X - 118 * klein, Y - 604 * klein + 14];
    const p = person(f, { x: 320, y: BO, blick: 90, g: GF, saat: 7, mund: "ruhig", ...angst() }, [["tu", 0, angst, 1], ["geh", 28, 760, { takt: 11, mit: () => ({ ...eng, kruemme: 8, augen: "gross", brauen: "sorge", mund: "klein" }) }], ["tu", 104, angst, 8], ["tu", 134, { augen: "gross", brauen: "hoch", mund: "klein", arme: [{ winkel: [14, 30] }, { winkel: [20, 40] }] }, 12],
      ["geh", 152, 1140, { takt: 9 }], ["tu", 224, { arme: [{ winkel: [6, 14] }, { zu: griff, hand: "faust" }], lehne: 6, mund: "ruhig", seh: [0.6, -0.3] }, 14], ["tu", NEHM + 2, { arme: [{ winkel: [6, 14] }, { zu: [1264, 520], hand: "faust" }], lehne: 2, mund: "klein", augen: "gross", brauen: "hoch" }, 8], ["tu", NEHM + 14, { arme: [{ winkel: [52, 66], hand: "offen" }, { zu: [1236, 668], hand: "faust" }], mund: "froh", lehne: -3, kopf: { neig: -4 }, seh: [0.7, -0.1] }, 16]]);
    this.fig.innerHTML = inHand ? mitDing(p, 1, H => `<g transform="translate(${r1(H[0])} ${r1(H[1])}) rotate(${r1(-8 - 14 * gleit(f, NEHM, 14) + 30 * gleit(f, NEHM + 14, 16) + 3 * Math.sin((f - NEHM) / 6) * gleit(f, NEHM + 16, 10))}) scale(0.64) translate(118 -14)">${hut.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w / 0.64)}"`)}</g>`) : MENSCH.zeichne(p);
  }
};

/* ---- 341 Samentütchen über den Zaun --------------------------------------- */
const p38samen = {
  n: 262,
  baue(svg) {
    const Y = 858; this.Y = Y; svg.innerHTML = grundflaeche("p38s-r") + `<g transform="translate(1660 150)">${sonne(58, 0.2)}</g><g transform="translate(300 190)">${wolke(9, WEISS, 5)}</g><g transform="translate(1040 130)">${wolke(7, WEISS, 5)}</g>` + "" + wiese(Y, 21, { n: 0, tiefe: 130 });
    // drei Gärten: gemähter Rasen, wilde Wiese, Kiesbeet mit Platten
    let d = ""; for (let i = 0; i < 8; i++) d += `M${120 + i * 56},${Y - 56}h26M${60 + i * 64},${Y + 30}h34`;
    neu(svg, strich(d, 3) + strich([...Array(15)].map((_, i) => bueschel(710 + (i % 8) * 70 + zufall(i) * 24, i < 8 ? Y - 40 - zufall(i) * 14 : Y + 38, 0.8 + zufall(i) * 0.4)).join(""), 3, rund) + [...Array(5)].map((_, i) => vieleck([[1340 + i * 104, Y - 62], [1424 + i * 104, Y - 62], [1434 + i * 107, Y - 34], [1346 + i * 107, Y - 34]], "url(#p38s-r)", 3)).join("") + strich([...Array(12)].map((_, i) => `M${1350 + i * 42 + zufall(i) * 16},${Y + 18 + zufall(i * 3) * 22}h12`).join(""), 3));
    this.beete = neu(svg, ""); this.pf = [neu(svg, ""), neu(svg, ""), neu(svg, "")];
    // Zäune: Latten, Hecke aus Pfählen mit Seil, Brett an Brett
    const latte = (x, y, b, h) => vieleck([[x, y], [x, y - h], [x + b / 2, y - h - 22], [x + b, y - h], [x + b, y]], WEISS, 5);
    neu(svg, viereck(592, Y - 160, 100, 18, WEISS, 5) + viereck(592, Y - 64, 100, 18, WEISS, 5) + [0, 1, 2].map(i => latte(598 + i * 32, Y + 4, 24, 210)).join("") + viereck(1240, Y - 190, 26, 196, WEISS, 5) + viereck(1300, Y - 190, 26, 196, WEISS, 5) + strich(`M1266,${Y - 160}Q1283,${Y - 138} 1300,${Y - 160}M1266,${Y - 84}Q1283,${Y - 62} 1300,${Y - 84}`, 7));
    this.tuete0 = neu(svg, ""); this.leute = [0, 1, 2].map(() => neu(svg, "")); this.tuete = neu(svg, ""); this.X = [150, 790, 1428];
  },
  // Tütchen: gefaltete Papiertüte mit einer Blüte darauf, Mitte (0, 0)
  tuetchen: g => `<g transform="scale(${g})">${vieleck([[-34, -48], [34, -48], [38, 48], [-38, 48]], GRUEN, 5)}${vieleck([[-34, -48], [34, -48], [30, -26], [-30, -26]], WEISS, 5)}${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-13" rx="7" ry="11" transform="translate(0 14) rotate(${a})" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`).join("")}<circle cx="0" cy="14" r="6"/></g>`,
  // eine Art, drei Formen: gleiche Blätter, gleicher Stiel, andere Blüten
  pflanze(art, x, y, u, f) {
    if (u <= 0.01) return ""; const q = (d, k = 0) => 7 * d * Math.sin(f / 17 + art * 2 + k); let s = "";
    const bl = (x0, y0, l, w) => blatt1(x0, y0, l * Math.min(u * 1.3, 1), w, WEISS, 5, 0.34), auf = plopp(u * 100, 62, 38);
    if (art === 0) { const h = 440 * u; s += band([[x, y], [x + 5, y - h * 0.5], [x + q(1), y - h]], 15, 10) + bl(x + 3, y - h * 0.3, 96, -28) + bl(x + 3, y - h * 0.42, 96, 208);
      if (auf > 0) { const k = [x + q(1), y - h]; for (let i = 0; i < 10; i++) s += `<ellipse cx="${r1(62 * auf)}" rx="${r1(32 * auf)}" ry="${r1(16 * auf)}" transform="translate(${r1(k[0])} ${r1(k[1])}) rotate(${i * 36})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; s += kreis(k[0], k[1], 30 * auf, "url(#p38s-r)", 5); } }
    if (art === 1) { const h = 350 * u, sp = [[-104, 0.9], [0, 1.2], [96, 0.82]]; for (const [dx, m] of sp) s += band([[x, y - h * 0.1], [x + dx * 0.35, y - h * 0.5], [x + dx * u + q(1, dx), y - h * m]], 14, 9); s += viereck(x - 7, y - h * 0.14, 14, h * 0.14, WEISS, 5) + bl(x - 10, y - h * 0.26, 90, 200) + bl(x + 10, y - h * 0.26, 90, -20);
      if (auf > 0) for (const [dx, m] of sp) { const a = 52 * auf, kx = x + dx * u + q(1, dx), ky = y - h * m; s += `<path d="M${r1(kx - a)},${r1(ky - a * 1.1)}l${r1(a * 0.5)},${r1(a * 0.5)}l${r1(a * 0.5)},${r1(-a * 0.75)}l${r1(a * 0.5)},${r1(a * 0.75)}l${r1(a * 0.5)},${r1(-a * 0.5)}Q${r1(kx + a)},${r1(ky + a * 0.6)} ${r1(kx)},${r1(ky + a * 0.6)}Q${r1(kx - a)},${r1(ky + a * 0.6)} ${r1(kx - a)},${r1(ky - a * 1.1)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${r1(kx - a * 0.4)},${r1(ky - a * 0.2)}V${r1(ky + a * 0.3)}M${r1(kx + a * 0.4)},${r1(ky - a * 0.2)}V${r1(ky + a * 0.3)}`, 3.5); } }
    if (art === 2) { const h = 540 * u; s += band([[x, y], [x + 22, y - h * 0.34], [x - 18, y - h * 0.67], [x + q(1), y - h]], 15, 9) + bl(x + 18, y - h * 0.24, 104, -24) + bl(x + 14, y - h * 0.34, 96, 206);
      if (auf > 0) for (let i = 0; i < 7; i++) { const v = i / 6, g = (52 - 30 * v) * auf, by = y - h * (0.52 + 0.5 * v), sx = i % 2 ? 1 : -1, mx = x + (i < 6 ? sx * g * 0.72 : 0) - 14 * Math.sin(v * 3) + q(v); s += `<path d="M${r1(mx)},${r1(by)}m${r1(-g)},0a${r1(g)},${r1(g)} 0 0 1 ${r1(2 * g)},0l${r1(-g * 0.35)},${r1(g * 0.75)}l${r1(-g * 0.65)},${r1(-g * 0.35)}l${r1(-g * 0.65)},${r1(g * 0.35)}Z" fill="${i % 2 ? WEISS : "url(#p38s-r)"}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; } }
    return s;
  },
  wer: ["strohhut", "dutt", "vollbart"],
  // Haltung der Person i in Bild f; das Tütchen liegt immer in Hand 0
  mensch(i, f) {
    const g = 4, Y = this.Y, x = this.X[i], W = [22, 122][i], S = [0, 48, 148][i], ruh = { arme: [{ winkel: [8, 14] }, { winkel: [10, 16] }] }, hat = { arme: [{ winkel: [44, 76], hand: "faust" }, { winkel: [10, 16] }] };
    const wirf = W === undefined ? [] : [["tu", W - 16, { arme: [{ winkel: [-42, 30], hand: "faust" }, { winkel: [36, 20] }], lehne: -7, mund: "gepresst", seh: [0.8, -0.2] }, 9], ["tu", W - 6, { arme: [{ winkel: [118, 14], hand: "faust" }, { winkel: [4, 14] }], lehne: 8, mund: "gepresst", seh: [0.8, -0.2] }, 7], ["tu", W + 6, { ...ruh, mund: "laecheln", seh: [0.8, -0.2] }, 16]];
    if (!i) return person(f, { x, y: Y, blick: 90, g, wer: this.wer[i], saat: 3, mund: "laecheln", ...hat, seh: [0.8, 0] }, [...wirf, ["tu", 78, { ...ruh, mund: "froh", seh: [0.8, 0] }, 12]]);
    const zuck = f > S + 26 && f < S + 46 ? 5 * Math.sin((f - S - 26) * 0.9) : 0;
    return person(f, { x, y: Y, blick: 270, g, wer: this.wer[i], saat: 5 + i, mund: "ruhig", ...ruh, seh: [0.8, -0.2] }, [["tu", S - 14, { arme: [{ winkel: [92, 30], hand: "offen" }, { winkel: [84, 34], hand: "offen" }], lehne: 3, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.8, -0.4] }, 12], ["tu", S + 1, { ...hat, mund: "laecheln" }, 7], ["tu", S + 5, { arme: [{ winkel: [12, 26], hand: "faust" }, { winkel: [12, 16] }], mund: "laecheln" }, 5], ["dreh", S + 8, 90, 11],
      ["tu", S + 18, () => ({ arme: [{ winkel: [74 + zuck, 6], hand: "faust" }, { winkel: [10, 20] }], lehne: 13, kruemme: 6, seh: [0.5, 0.9], kopf: { neig: 8 }, mund: "ruhig" }), 9], ["tu", S + 46, { ...hat, seh: [0.7, 0], mund: "ruhig" }, 11], ["tu", S + 60, { ...hat, augen: "gross", brauen: "hoch", mund: "froh", kopf: { neig: -9 }, seh: [0.7, -0.6] }, 10], ...wirf, ...(i === 2 ? [["tu", S + 84, { arme: [{ winkel: [40, 84], hand: "faust" }, { winkel: [124, 10], hand: "offen" }], augen: "froh", mund: "froh", kopf: { neig: -6 } }, 12]] : [["tu", 180, { ...ruh, mund: "froh", seh: [0.8, -0.2] }, 12]])]);
  },
  zeige(f) {
    const Y = this.Y, X = this.X, P = [436, 1086, 1722], w1 = 22, w2 = 122, F = 26;                       // Würfe
    this.beete.innerHTML = P.map((x, i) => `<path d="M${x - 84},${Y - 2}Q${x - 50},${Y - 26} ${x},${Y - 28}T${x + 84},${Y - 2}Q${x},${Y + 20} ${x - 84},${Y - 2}Z" fill="url(#p38s-r)" stroke="${INK}" stroke-width="5"/>`).join("");
    const u = [1, sanft((f - (w1 + F + 36)) / 40), sanft((f - (w2 + F + 36)) / 40)]; P.forEach((x, i) => { this.pf[i].innerHTML = this.pflanze(i, x, Y - 16, u[i], f); });
    const S1 = w1 + F, S2 = w2 + F, p = [0, 1, 2].map(i => this.mensch(i, f)), hand = (i, b) => MENSCH.stelle(this.mensch(i, b)).haende[0], wer = f < w1 ? 0 : f >= S1 && f < w2 ? 1 : f >= S2 ? 2 : -1, kipp = [S1, S2].reduce((a, ab) => a + 128 * (weg(f, ab + 20, 8) - weg(f, ab + 46, 9)), 0), D = 58;
    const tuete = (q, w) => `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(w)}) translate(0 ${-D})">${this.tuetchen(1.15)}</g>`;
    this.leute.forEach((k, i) => { k.innerHTML = i === wer ? mitDing(p[i], 0, q => tuete(q, f < w1 || (f >= w2 - 16 && f < w2) ? mische(0, 40, gleit(f, (i ? w2 : w1) - 8, 8)) - 30 * (gleit(f, (i ? w2 : w1) - 16, 8) - gleit(f, (i ? w2 : w1) - 8, 8)) : kipp)) : MENSCH.zeichne(p[i]); });
    // Flug: aus der einen Hand im Bogen über den Zaun in die andere
    let flug = ""; for (const [ab, i] of [[w1, 0], [w2, 1]]) if (f >= ab && f < ab + F) { const t = (f - ab) / F, a = hand(i, ab), b = hand(i + 1, ab + F), q = wurf(a, b, 210, t); flug = tuete(q, mische(40, 360, t)); }
    // beim Säen fallen drei Körner
    let korn = ""; for (const [ab, i] of [[S1, 1], [S2, 2]]) for (let j = 0; j < 5; j++) { const t = (f - ab - 27 - j * 3.5) / 11; if (t > 0 && t < 1) { const h = hand(i, ab + 32); korn += `<ellipse cx="${r1(mische(h[0] + 92, P[i] - 24 + j * 11, t))}" cy="${r1(mische(h[1] + 66, Y - 20, t * t))}" rx="8" ry="5" fill="${INK}"/>`; } }
    this.tuete.innerHTML = korn + flug;
  }
};

/* ---- 342 Kompost ------------------------------------------------------------ */
const ort2 = (a, b, t) => [mische(a[0], b[0], t), mische(a[1], b[1], t)];
const p38kompost = {
  n: 300,
  baue(svg) {
    const Y = 846; this.Y = Y; svg.innerHTML = grundflaeche("p38k-r") + `<defs>${DUNKEL("p38k-d")}</defs><g class="himmel"></g>` + "" + wiese(Y, 33, { n: 14, frei: [[330, 760], [860, 1560]] });
    this.himmel = svg.querySelector(".himmel");
    const X = 900, B = 640; this.X = X; this.B = B;
    // Rückwand und Pfosten hinten
    neu(svg, viereck(X + 14, 520, B - 28, 326, "url(#p38k-d)", 5) + brett(X + 14, 506, B - 28, 26, 5));
    this.ranke = neu(svg, ""); this.haufen = neu(svg, ""); this.flug = neu(svg, "");
    // vorn: Latten mit Lücken, dazwischen sieht man die Schichten
    neu(svg, [610, 706, 802].map(y => brett(X - 14, y, B + 28, 38, 5)).join("") + viereck(X - 26, 520, 44, 326, WEISS, 5) + viereck(X + B - 18, 520, 44, 326, WEISS, 5) + `<rect x="${X - 26}" y="520" width="16" height="326" fill="url(#p38k-r)" stroke="${INK}" stroke-width="5"/><rect x="${X + B - 18}" y="520" width="16" height="326" fill="url(#p38k-r)" stroke="${INK}" stroke-width="5"/>` + strich([bueschel(X - 60, Y + 26, 0.8), bueschel(X + B + 60, Y + 20, 0.9)].join(""), 3, rund));
    this.dampf = neu(svg, ""); this.stapel = neu(svg, ""); this.fig = neu(svg, "");
  },
  // gescheiterte Vorhaben: Plan mit Kreuz, gerissener Bildschirm, zerbrochene Lampe
  ding(i) {
    if (i === 0) return `<g transform="rotate(-6)">${vieleck([[-62, -78], [44, -78], [64, -56], [64, 78], [-62, 78]], WEISS, 5)}${strich("M-40,-52H16M-40,48H36M-40,64H10", 5)}${kreuz(0, 2, 62, 12)}</g>`;
    if (i === 1) return viereck(-82, -62, 164, 108, WEISS, 5) + viereck(-66, -47, 132, 76, "url(#p38k-r)", 3.5) + strich("M-20,-47l16,26l-22,14l30,36M-4,-21l40,10l14,40", 5) + vieleck([[-26, 46], [26, 46], [36, 74], [-36, 74]], WEISS, 5);
    return `<g transform="rotate(16)"><path d="M-26,34C-30,6 -60,0 -58,-32A58,58 0 0 1 -14,-88L0,-54L18,-78L34,-50L56,-58A58,58 0 0 1 58,-32C60,0 30,6 26,34Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${viereck(-25, 34, 50, 30, "url(#p38k-r)", 5)}${strich("M-25,48H25M-12,72H12", 5)}${strich("M-10,34V6L-22,-14M10,34V6L20,-8", 3.5)}</g>`;
  },
  W3: [44, 92, 140], XP: 690, LAG: [[430, -176, -8], [452, -70, 0], [560, -84, -14]],
  // Mitte des Dings i, solange es in den Händen liegt
  mitte(i, f) {
    const Y = this.Y, x = this.XP, W = this.W3[i], L = this.LAG[i], q = [[W - 28, [L[0], Y + L[1]]], [W - 17, [x - 96, Y - 262]], [W - 11, [x + 4, Y - 240]], [W - 6, [x + 96, Y - 270]], [W - 1, [x + 118, Y - 330]]];
    let k = 0; while (k < q.length - 1 && f >= q[k + 1][0]) k++; return k === q.length - 1 ? q[k][1] : ort2(q[k][1], q[k + 1][1], gleit(f, q[k][0], q[k + 1][0] - q[k][0]));
  },
  zeige(f0) {
    const X = this.X, Y = this.Y, B = this.B, W3 = this.W3, x = this.XP, GF = 4.2, f = f0;
    // Person: bückt sich zum Stapel, hebt an, dreht sich, wirft über den Rand
    const ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }, akte = [];
    W3.forEach((W, i) => { if (i) akte.push(["tu", W - 46, { ...ruh, mund: "ruhig" }, 9], ["dreh", W - 44, 270, 9]);
      akte.push(["tu", W - 40, { arme: [{ winkel: [64, 8], hand: "offen" }, { winkel: [58, 8], hand: "offen" }], lehne: i ? 40 : 30, kruemme: 14, huefte: [i ? 5 : 3, i ? 4 : 2], mund: "gepresst", brauen: i ? "keine" : "sorge", seh: [0.6, 0.7] }, 12], ["tu", W - 28, { ...ruh, lehne: 0, mund: "gepresst", brauen: "sorge" }, 10], ["dreh", W - 17, 90, 11], ["tu", W - 8, { arme: [{ winkel: [106, 16], hand: "offen" }, { winkel: [102, 16], hand: "offen" }], lehne: 7, mund: "gepresst", seh: [0.7, -0.2] }, 7], ["tu", W + (i < 2 ? 1 : 3), { ...ruh, lehne: 5, mund: "gepresst" }, 14]); });
    akte.push(["tu", 146, { ...ruh, brauen: "sorge", mund: "schief", seh: [0.8, 0.1] }, 14], ["tu", 208, { ...ruh, arme: [{ winkel: [20, 34] }, { winkel: [24, 40] }], augen: "gross", brauen: "hoch", mund: "staunen", lehne: -5, kopf: { neig: -8 }, seh: [0.8, -0.6] }, 14], ["tu", 254, (s, f) => MENSCH.freude(f, { blick: 90 }), 14]);
    const p = person(f, { x, y: Y, blick: 270, g: GF, saat: 5, wer: "haarbueschel", mund: "schief", brauen: "sorge", ...ruh, lehne: 3, kopf: { neig: 8 }, seh: [0.6, 0.6] }, akte), nr = W3.findIndex(W => f >= W - 28 && f < W);
    let s = viereck(350, Y - 18, 262, 22, WEISS, 5) + viereck(376, Y + 4, 30, 14, WEISS, 5) + viereck(556, Y + 4, 30, 14, WEISS, 5);
    for (const i of [2, 1, 0]) if (f < W3[i] - 28) { const L = this.LAG[i]; s += `<g transform="translate(${L[0]} ${Y + L[1]}) rotate(${L[2]})">${this.ding(i)}</g>`; }
    this.stapel.innerHTML = s;
    if (nr >= 0) {
      const M = this.mitte(nr, f), W = W3[nr], da = gleit(f, W - 28, 5), rechts = Math.sin(p.blick * Math.PI / 180), h = [52, 60, 40][nr], q = [0, 1].map(k => [M[0] + (k ? 1 : -1) * mische(48, 12, Math.abs(rechts)) - 34 * rechts, M[1] + h * 0.55]);
      this.fig.innerHTML = MENSCH.zeichne({ ...p, arme: q.map(z => ({ zu: z, hand: "offen", haelt: true })), ding: `<g transform="translate(${r1(M[0])} ${r1(M[1])}) rotate(${r1(this.LAG[nr][2] * (1 - da) + 10 * gleit(f, W - 8, 7))}) scale(${r1((1 - 0.14 * da) * 100) / 100})">${this.ding(nr).replace(/stroke-width="5"/g, 'stroke-width="5.8"')}</g>` });
    } else this.fig.innerHTML = MENSCH.zeichne(p);
    // im Flug, im Kasten
    const ziel = [[X + 200, 560], [X + 420, 560], [X + 310, 540]]; let fl = "";
    for (let i = 0; i < 3; i++) { const t = (f - W3[i]) / 22, a = this.mitte(i, W3[i]); if (t >= 0 && t < 1) { const q = wurf(a, [ziel[i][0], 690], 190, t); fl += `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(10 + 190 * t)}) scale(${r1((0.86 + 0.14 * t) * 100) / 100})">${this.ding(i)}</g>`; } }
    this.flug.innerHTML = fl;
    // Haufen: wächst mit jedem Wurf, sackt danach zusammen und wird zu Krume
    const n = W3.reduce((a, w) => a + weg(f, w + 18, 8), 0), rott = sanft((f - 164) / 46), top = 760 - 56 * n + 66 * rott - 8 * [0, 1, 2].reduce((a, i) => a + Math.sin(Math.PI * anteil(f, W3[i] + 20, 10)), 0);
    let g = `<path d="${kurve([[X + 14, top + 34], [X + 130, top - 6], [X + 260, top - 24], [X + 400, top - 14], [X + 530, top + 4], [X + B - 14, top + 38]])}V${Y + 10}H${X + 14}Z" fill="url(#p38k-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`, z = "";
    for (let i = 0; i < 3; i++) if (f >= W3[i] + 22) { const e = 1 - 0.55 * rott, y0 = top + [6, 10, -8][i] + 70 * rott; g += `<g transform="translate(${ziel[i][0]} ${r1(y0)}) rotate(${[24, -16, 60][i] + 18 * rott}) scale(${r1(e * 100) / 100} ${r1((1 - 0.8 * rott) * 100) / 100})">${rott < 0.96 ? this.ding(i) : ""}</g>`; }
    for (let i = 0; i < 46; i++) { const kx = X + 30 + zufall(i) * (B - 60), ky = top + 50 + zufall(i * 3 + 1) * (Y - top - 60); if (zufall(i * 7) < 0.35 + 0.65 * rott) z += `M${r1(kx)},${r1(ky)}l${r1(10 + 9 * zufall(i * 2))},${r1(-5 + 10 * zufall(i * 5))}`; }
    // im Kasten bleibt alles hinter den Latten
    this.haufen.innerHTML = g + strich(z, 3.5);
    // Wärme steigt auf, solange es arbeitet
    let d = ""; for (let i = 0; i < 4; i++) { const t = ((f - 160 - i * 9) % 36) / 36; if (f > 160 + i * 9 && f < 234) { const wx = X + 130 + i * 126, wy = top - 30 - 130 * t, l = 60 * Math.sin(Math.PI * t); d += `M${wx},${r1(wy)}q-16,${r1(-l * 0.4)} 0,${r1(-l * 0.8)}t0,${r1(-l * 0.8)}`; } }
    this.dampf.innerHTML = d ? strich(d, 5, rund) : "";
    // Himmel: Tag, Nacht, Tag, Nacht, Tag
    const tg = f < 156 ? 0.4 + 0.1 * f / 156 : 0.5 + (f - 156) / 34, k = Math.min(tg, 4.45), a = Math.PI * (k % 1), nacht = Math.floor(k) % 2; this.himmel.innerHTML = `<g transform="${ort(1000 - 1060 * Math.cos(a), 700 - 560 * Math.sin(a))}">${nacht ? mond(58) : sonne(60, f / 60)}</g>`;
    // aus der Krume wächst das nächste Vorhaben: Blätter, Knospe, Lampe
    const u = sanft((f - 198) / 56), au = plopp(f, 244, 18), rx = X + 330; let r = "";
    if (u > 0.01) {
      const hh = 430 * u, wi = 6 * Math.sin(f / 13) * u, p = [[rx, top + 10], [rx - 24, top - hh * 0.35], [rx + 20, top - hh * 0.7], [rx + wi, top - hh]];
      r += band(p, 22, 12, WEISS, 5); [[0.22, -26, 0], [0.32, 206, 1], [0.52, -30, 2], [0.62, 212, 3]].forEach(([v, w, i]) => { const m = weg(f, 206 + i * 8, 22); if (m > 0.02) r += blatt1(rx - 18 * Math.sin(v * 6), top - hh * v, 128 * m, w + 4 * Math.sin(f / 15 + i), WEISS, 5, 0.32); });
      const kx = rx + wi, ky = top - hh;
      if (au < 0.05) r += `<path d="M${r1(kx)},${r1(ky + 8)}q-26,-20 0,-62q26,42 0,62Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
      else r += `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(au * 100) / 100})">${strich(strahlen(0, -86, 96, 128, 9, -Math.PI / 2 + 0), 5)}<rect x="-90" y="-26" width="180" height="60" fill="none"/>${viereck(-24, -28, 48, 30, WEISS, 5)}${strich("M-24,-13H24", 5)}<path d="M-24,-28C-28,-54 -62,-60 -60,-98A60,60 0 0 1 60,-98C62,-60 28,-54 24,-28Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${strich("M-10,-28V-60L-24,-84M10,-28V-60L24,-84", 5)}</g>`;
    }
    this.ranke.innerHTML = r;
  }
};


/* ---- 343 Blitzableiter ------------------------------------------------------ */
const p38blitz = {
  n: 280,
  baue(svg) {
    const Y = 862; this.Y = Y; svg.innerHTML = grundflaeche("p38b-r") + `<defs>${DUNKEL("p38b-d")}</defs>` + "" + wiese(Y, 12, { n: 14, links: -400, tiefe: 120, frei: [[250, 700], [860, 1300], [1520, 1700]] });
    this.blasen = neu(svg, ""); this.wolke = neu(svg, ""); this.kabel = neu(svg, ""); this.stange = neu(svg, ""); this.schein = neu(svg, "");
    this.r = neu(svg, ""); this.m = neu(svg, ""); this.l = neu(svg, ""); this.stangeV = neu(svg, ""); this.blitz = neu(svg, "");
    // Einschläge: Bild, Ziel (x, y)
    this.schlag = [22, 58, 112, 206, 240];
  },
  // Blitz: breit an der Wolke, ein Knick, spitz am Ziel
  zack(x0, y0, x1, y1, d, w) {
    const m = d % 2 ? -1 : 1, h = y1 - y0;
    return vieleck([[-0.5, 0], [0.75, 0], [0.32, 0.36], [0.95, 0.33], [0, 1], [0.18, 0.55], [-0.6, 0.6]].map(([a, t]) => [mische(x0, x1, t) + m * a * w * 1.9 * (t < 1 ? 1 : 0), y0 + h * t]), WEISS, 5);
  },
  zeige(f) {
    const Y = this.Y, S = this.schlag, trifft = i => f - S[i], X1 = 960, X2 = 1190;
    // Beschwerden steigen als Sprechblasen in die Wolke
    let b = ""; for (let i = 0; i < 9; i++) { const ab = -40 + i * 27, t = (f - ab) / 62; if (t <= 0 || t >= 1) continue; const x = [110, 1830, 640, 1390, 120, 1840, 100, 1400, 660][i], y = mische(700, 150, sanft(t)); b += `<g transform="translate(${r1(x + (x < 960 ? 90 : -90) * t * t)} ${r1(y)}) scale(${r1((0.9 - 0.25 * t) * 100) / 100})">${`<path d="M-58,-46H58V34H${x < 960 ? -6 : 30}L${x < 960 ? -34 : 34},66V34H-58Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`}${ausruf(0, 22, 56, 13)}</g>`; }
    this.blasen.innerHTML = b;
    // Wolke zittert vor jedem Schlag
    let zit = 0; S.forEach(s => { if (f > s - 10 && f < s) zit = 5 * Math.sin(f * 2.4); }); const atmen = 1 + 0.02 * Math.sin(f / 11);
    this.wolke.innerHTML = `<g transform="translate(${r1(960 + zit)} 0)">${wetter([[-640, 120, 62], [-520, 92, 84], [-380, 110, 92], [-240, 78, 92], [-90, 104, 104], [70, 76, 98], [230, 108, 100], [390, 84, 94], [530, 110, 82], [650, 124, 58]].map(([x, y, r], i) => [x, y, r * atmen + 2 * Math.sin(f / 9 + i * 2)]), "url(#p38b-r)")}</g>`;
    const g = 4, ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }, arm2 = (a, b, m = {}) => ({ arme: [{ winkel: [a, b], ...m }, { winkel: [a - 4, b], ...m }] });
    // Mitte: wird getroffen, weicht aus, wird wieder getroffen; steif vor Schreck, die Füße bleiben stehen
    const pm = []; for (const i of [0, 1, 2]) { pm.push(["tu", S[i], { ...arm2(62 + 8 * Math.sin(f * 2.2), 16, { hand: "offen" }), augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: 4 * Math.sin(f * 2.6) } }, 3], ["tu", S[i] + 11, { ...ruh, augen: "halb", brauen: "sorge", mund: "welle", kopf: { neig: 7 }, seh: [0, 0.5] }, 10]); if (i === 1) pm.push(["geh", 72, X2, { takt: 6 }], ["dreh", 103, 0, 8]); }
    pm.push(["tu", S[2] + 44, { ...arm2(150, 74), vor: 0.25, augen: "kneifen", brauen: "sorge", mund: "gepresst" }, 12], ["tu", S[3] + 8, { ...ruh, augen: "gross", brauen: "hoch", mund: "klein" }, 12], ["dreh", S[3] + 14, 300, 9], ["tu", S[4] + 4, { ...ruh, mund: "froh", augen: "froh", kopf: { neig: -5 } }, 12]);
    const M = person(f, { x: X1, y: Y, blick: 0, g, saat: 4, mund: "ruhig", ...ruh }, pm), xm = M.x; this.m.innerHTML = MENSCH.zeichne(M);
    // Rechts schaut nur zu
    const schreck = { ...arm2(24, 62), augen: "gross", brauen: "sorge", mund: "staunen", lehne: -5 };
    this.r.innerHTML = MENSCH.zeichne(person(f, { x: 1610, y: Y, blick: 315, g, wer: "langer-bart", saat: 8, mund: "ruhig", ...ruh, seh: [0.4, 0] }, [["tu", S[0] + 2, schreck, 5], ["tu", S[0] + 24, { ...ruh, brauen: "sorge", mund: "schief" }, 12], ["tu", S[2] + 2, schreck, 5], ["tu", S[2] + 26, { ...ruh, brauen: "sorge", mund: "schief" }, 12], ["tu", S[3] + 2, { ...ruh, augen: "gross", brauen: "hoch", mund: "klein" }, 6], ["tu", S[4] + 4, { arme: [{ winkel: [8, 14] }, { winkel: [70, 60], hand: "daumen" }], mund: "froh", augen: "froh" }, 12]]));
    // Links denkt nach, geht hinaus, kommt mit der Stange in der Hand, setzt sie in den Boden und tritt zurück
    const XS = 560, HOL = 116, SET = 176, LOS = 193, tr = { arme: [{ winkel: [52, 46], hand: "faust" }, { winkel: [66, 40], hand: "faust" }] }, GR = 214;
    const akte = [["tu", 30, { arme: [{ winkel: [12, 20] }, { winkel: [38, 134], hand: "faust" }], brauen: "skeptisch", mund: "schief", seh: [0.3, -0.7] }, 12], ["tu", 54, { arme: [{ winkel: [8, 14] }, { winkel: [96, 96], hand: "zeigen" }], augen: "gross", brauen: "hoch", mund: "froh" }, 9], ["tu", 64, { ...ruh, mund: "froh" }, 7], ["geh", 68, -190, { takt: 6 }]];
    let L; if (f < HOL) L = person(f, { x: 330, y: Y, blick: 45, g, wer: "runde-brille", saat: 6, mund: "ruhig", ...ruh, seh: [0.4, 0] }, akte);
    else L = person(f, { x: -190, y: Y, blick: 90, g, wer: "runde-brille", saat: 6, mund: "gepresst", ...tr }, [["geh", HOL, XS - 122, { takt: 6, mit: () => ({ ...tr, mund: "gepresst", lehne: 5 }) }], ["tu", SET - 6, { ...tr, lehne: 6, mund: "gepresst" }, 8], ["tu", LOS, { ...ruh, mund: "ruhig" }, 9], ["geh", LOS + 1, 360, { blick: 90, takt: 7 }], ["tu", S[3] + 1, { ...ruh, augen: "gross", brauen: "hoch", mund: "staunen", lehne: -5 }, 4], ["tu", S[4] + 4, { arme: [{ winkel: [70, 34], hand: "offen" }, { winkel: [8, 14] }], mund: "froh", augen: "froh" }, 12]]);
    // Stange: Kugel oben, Erdspieß unten; getragen leicht geneigt, dann im Boden
    const an = trifft(3) >= 0, kopf = an ? GRUEN : WEISS, stange = (fx, fy, w) => `<g transform="translate(${r1(fx)} ${r1(fy)}) rotate(${r1(w)})">${viereck(-8, -440, 16, 446, INK, 5)}<path d="M-3,-400V-20" stroke="${WEISS}" stroke-width="3"/>${vieleck([[-10, -440], [10, -440], [0, -506]], INK, 5)}${kreis(0, -434, 24, kopf, 5)}</g>`, erde = `<path d="M${XS - 46},${Y + 4}q18,-24 46,-24t46,24q-46,16 -92,0Z" fill="url(#p38b-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    const auf = gleit(f, SET - 4, 12), frei = f >= LOS;
    if (f >= HOL && !frei) { const h0 = MENSCH.stelle(L).haende[0], unten = [mische(h0[0], XS, auf), mische(Y - 26, Y - 2, auf)], w = mische(7, 0, auf), c = Math.cos(w * Math.PI / 180), sn = Math.sin(w * Math.PI / 180), am = d => [unten[0] + sn * d, unten[1] - c * d], fx = [mische(h0[0] - sn * GR, XS, auf), unten[1]], q = d => [fx[0] + sn * d, fx[1] - c * d]; this.l.innerHTML = MENSCH.zeichne({ ...L, arme: [{ zu: q(GR), hand: "faust", haelt: true }, { zu: q(GR + 52), hand: "faust" }], ding: stange(fx[0], fx[1], w) }); }
    else this.l.innerHTML = MENSCH.zeichne(L);
    this.stange.innerHTML = frei ? stange(XS, Y - 2, 0) : ""; this.stangeV.innerHTML = f >= SET + 6 ? erde : "";
    // Blitze und Rauch
    let z = "", zs = ""; S.forEach((s, i) => { const t = f - s, x = i < 2 ? X1 : i === 2 ? X2 : XS, y = i < 3 ? Y - 404 : Y - 508; if (t >= 0 && t < 10) z += this.zack(i < 3 ? x + [-50, 60, -80][i] : [700, 500][i - 3], 176, x, y, i, t < 5 ? 36 : 24), zs += strich(strahlen(x, y + (i < 3 ? 60 : 40), i < 3 ? 150 : 62, i < 3 ? 210 : 112, i < 3 ? 9 : 8, 0.2 + i), 5);
      if (i < 3 && t >= 10 && t < 40) for (let j = 0; j < 3; j++) { const u = (t - 10 - j * 5) / 22; if (u > 0 && u < 1) z += kreis(xm + (j - 1) * 34 + 12 * Math.sin(u * 5 + j), Y - 420 - 95 * u, 9 + 15 * Math.sin(Math.PI * u), WEISS, 5); } });
    this.blitz.innerHTML = z; this.schein.innerHTML = zs;
  }
};


/* ---- 344 Siebzig Prozent Regen ------------------------------------------------ */
const p38prozent = {
  n: 276,
  baue(svg) {
    const Y = 862; this.Y = Y; svg.innerHTML = grundflaeche("p38p-r") + `<g class="himmel"></g>` + "" + wiese(Y, 41, { n: 14 });
    this.himmel = svg.querySelector(".himmel");
    // Tafel: zehn gleiche Felder, sieben mit Regen, drei mit Sonne
    const X = 604, B = 780, TY = 250, F = 156; this.X = X; this.TY = TY; this.F = F; this.art = [1, 1, 0, 1, 1, 0, 1, 1, 1, 0].map(x => !!x);
    neu(svg, viereck(X + 90, 570, 26, Y - 578, WEISS, 5) + viereck(X + B - 116, 570, 26, Y - 578, WEISS, 5) + viereck(X - 24, TY - 104, B + 48, 2 * F + 128, WEISS, 5));
    neu(svg, `<text x="${X + B / 2 - 44}" y="${TY - 28}" font-family="Zilla Slab, serif" font-weight="700" font-size="84" text-anchor="middle">70 %</text>${`<g transform="translate(${X + B / 2 + 126} ${TY - 46})">${wolke(1.9, WEISS, 5)}${strich("M-22,16l-6,16M0,16l-6,16M22,16l-6,16", 5, rund)}</g>`}`);
    this.felder = neu(svg, ""); this.a = neu(svg, ""); this.b = neu(svg, ""); this.regen = neu(svg, "");
  },
  // Rahmen springt über die Felder und wird langsamer; Ende auf Feld z
  spring(f, ab, z) { const t = f - ab, zeit = [0, 4, 8, 12, 17, 22, 28, 35, 43]; if (t < 0) return -1; let i = 0; while (i < 8 && t >= zeit[i + 1]) i++; const folge = [3, 8, 1, 6, 4, 9, 0, 7]; return i >= 8 ? z : folge[i]; },
  zeige(f) {
    const Y = this.Y, X = this.X, F = this.F, TY = this.TY, A1 = 16, E1 = A1 + 43, A2 = 134, E2 = A2 + 43;        // zwei Ziehungen
    const i1 = this.spring(f, A1, 2), i2 = this.spring(f, A2, 4), wahl = i2 >= 0 ? i2 : i1, steht = (f >= E1 && f < A2) || f >= E2;
    let s = ""; this.art.forEach((r, i) => { const x = X + (i % 5) * F, y = TY + Math.floor(i / 5) * F, an = steht && i === wahl; s += viereck(x, y, F, F, an ? GRUEN : r ? "url(#p38p-r)" : WEISS, 5) + `<g transform="translate(${x + F / 2} ${y + F / 2 - (r ? 14 : 0)})">${r ? wolke(2.4, WEISS, 5) + strich("M-24,24l-7,20M2,24l-7,20M28,24l-7,20", 5, rund) : sonne(24, 0.2, 5)}</g>`; });
    if (wahl >= 0) { const x = X + (wahl % 5) * F, y = TY + Math.floor(wahl / 5) * F; s += `<rect x="${x}" y="${y}" width="${F}" height="${F}" fill="none" stroke="${INK}" stroke-width="${steht ? 18 : 14}"/>`; }
    this.felder.innerHTML = s;
    // Himmel: erst offen, dann Sonne, dann ziehen Wolken zu
    const so = plopp(f, E1 + 6, 16) * (1 - weg(f, E2 + 2, 18)), zu = weg(f, E2, 26); let h = so > 0.02 ? `<g transform="translate(1640 170) scale(${r1(so * 100) / 100})">${sonne(92, f / 40)}</g>` : "";
    if (zu > 0) for (const [sx, l] of [[-1100, [[60, 60, 80], [190, 84, 92], [340, 62, 100], [500, 78, 92], [650, 56, 96], [810, 70, 88], [950, 52, 84]]], [1100, [[1090, 62, 92], [1240, 78, 88], [1390, 58, 98], [1540, 82, 94], [1690, 60, 98], [1840, 72, 88]]]]) h += wetter(l.map(([x, y, r]) => [x + sx * (1 - zu), y, r]), "url(#p38p-r)");
    if (f < E1 + 40) h += `<g transform="translate(${r1(1640 + 460 * sanft((f - E1 - 2) / 26))} 180)">${wolke(9, WEISS, 5)}</g><g transform="translate(${r1(250 - 520 * sanft((f - E1 - 2) / 26))} 150)">${wolke(8, WEISS, 5)}</g>`;
    this.himmel.innerHTML = h;
    const g = 4.1, ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] };
    // links mit Schirm: der Stock steht vor dem Körper und in der Hand, das Dach über dem Kopf
    const xa = 262, R = 206, halt = { winkel: [58, 74], hand: "faust" }, mit = (a = { winkel: [8, 14] }) => ({ arme: [halt, a] });
    const pa = person(f, { x: xa, y: Y, blick: 62, g, wer: "bommelmuetze", saat: 3, mund: "ruhig", ...mit(), seh: [0.6, 0] }, [["tu", A1, { ...mit(), mund: "klein", seh: [0.7, -0.6], kopf: { neig: -6 } }, 10], ["tu", E1 + 6, { ...mit(), augen: "gross", brauen: "hoch", mund: "staunen", seh: [0.6, -0.8], kopf: { neig: -8 } }, 6], ["tu", E1 + 28, { ...mit({ winkel: [30, 128], hand: "faust" }), brauen: "sorge", mund: "schief", seh: [-0.4, 0.4], kopf: { neig: 6 } }, 14], ["tu", A2 - 2, { ...mit(), mund: "klein", seh: [0.7, -0.6], kopf: { neig: -6 } }, 12], ["tu", E2 + 24, { ...mit(), mund: "froh", augen: "froh", kopf: { neig: 0 } }, 12]]);
    const ky = -272, [gx, gy] = MENSCH.stelle(pa).haende[0], wipp = 1.5 * Math.sin(f / 15), rand = [0, 1, 2, 3, 4].map(i => `Q${r1(R - (i + 0.5) * 2 * R / 5)},${ky - 22} ${r1(R - (i + 1) * 2 * R / 5)},${ky + 6}`).join("");
    const schirm = `<g transform="translate(${r1(gx)} ${r1(gy)}) rotate(${r1(wipp)})">${strich(`M0,${ky - 118}V60`, 16) + `<path d="M0,${ky - 118}V60" stroke="${WEISS}" stroke-width="6"/>`}${strich("M0,56q0,30 -24,30q-22,0 -22,-22", 9)}<path d="M${-R},${ky + 6}Q${r1(-R * 0.92)},${ky - 118} 0,${ky - 124}Q${r1(R * 0.92)},${ky - 118} ${R},${ky + 6}${rand}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${strich([-0.6, -0.2, 0.2, 0.6].map(v => `M0,${ky - 122}Q${r1(v * R * 0.95)},${ky - 104} ${r1(v * R)},${ky + 6}`).join(""), 3.5)}${viereck(-5, ky - 148, 10, 28, INK, 3)}</g>`;
    this.a.innerHTML = mitDing(pa, 0, () => schirm);
    // rechts mit Schwimmreifen: der Reifen liegt um den Bauch, die Hände liegen darauf
    const xb = 1668, froh = gleit(f, E1 + 10, 10) - gleit(f, A2 - 10, 10), sw = froh * Math.sin((f - E1) / 5), ry = Y - 178, a = 150, t = 42, bo = v => 36 * Math.sqrt(Math.max(1 - v * v, 0));   // t: halbe Dicke des Schlauchs
    const auf = { arme: [{ winkel: [38, 34], hand: "offen" }, { winkel: [38, 34], hand: "offen" }] }, hoch = (s, f) => ({ arme: [{ winkel: [128 + 9 * Math.sin(f / 5), 28], hand: "offen" }, { winkel: [128 - 9 * Math.sin(f / 5), 28], hand: "offen" }], mund: "froh", augen: "froh", kopf: { neig: 5 * Math.sin(f / 5) } });
    const pb = person(f, { x: xb, y: Y, blick: 0, g, wer: "seitenscheitel", saat: 9, mund: "ruhig", ...auf }, [["tu", A1, { ...auf, mund: "klein", seh: [-0.7, -0.6] }, 10], ["tu", E1 + 6, hoch, 10], ["tu", A2 - 8, { ...auf, mund: "klein", seh: [-0.7, -0.6] }, 12], ["tu", E2 + 26, { ...auf, augen: "gross", brauen: "hoch", mund: "staunen", seh: [0, -0.8] }, 8], ["tu", E2 + 50, { ...auf, brauen: "sorge", mund: "gerade", seh: [-0.7, 0.1], kopf: { neig: 5 } }, 14]]);
    const hinten = `<path d="M${-a + 16},-18C${-a * 0.6},-78 ${a * 0.6},-78 ${a - 16},-18V18H${-a + 16}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    const kante = (v0, v1, o) => { const q = []; for (let i = 0; i <= 8; i++) { const v = mische(v0, v1, i / 8); q.push([v * a, bo(v) + o]); } return q; };
    const seg = (v0, v1) => `<polygon points="${ecken([...kante(v0, v1, -t + 2.5), ...kante(v0, v1, t - 2.5).reverse()])}" fill="url(#p38p-r)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
    const vorn = `<path d="${kurve(kante(-0.96, 0.96, -t))}C${a + 42},${-t + 14} ${a + 42},${t + 10} ${ecken([kante(0.96, 0.96, t)[0]])}L${kurve(kante(0.96, -0.96, t)).slice(1)}C${-a - 42},${t + 10} ${-a - 42},${-t + 14} ${ecken([kante(-0.96, -0.96, -t)[0]])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${seg(-0.8, -0.42)}${seg(-0.14, 0.24)}${seg(0.52, 0.86)}`, lage = q => `<g transform="translate(${xb} ${ry}) rotate(${r1(3.5 * sw)})">${q}</g>`;
    this.b.innerHTML = MENSCH.zeichne({ ...pb, arme: pb.arme.map(q => ({ ...q, haelt: true })), hinten: lage(hinten), ding: lage(vorn) });
    // Regen: bleibt am Schirm und auf der Tafel hängen
    const dach = x => Math.abs(x - gx) < R + 4 ? gy + ky + 6 - 126 * Math.sqrt(Math.max(1 - ((x - gx) / (R + 6)) ** 2, 0)) : x > X - 24 && x < X + 804 ? TY - 104 : Math.abs(x - xb) < 70 ? Y - 420 : Math.abs(x - xb) < 186 ? ry - 30 : Y - 50 + 80 * zufall(Math.floor(x));
    this.regen.innerHTML = f > E2 + 16 ? regen(f, 60, 1860, 190, dach, 120, { von: E2 + 16, weg: 760 }) : "";
  }
};

/* ---- 358 Schwall oder Wasserhahn ---------------------------------------------- */
const p38hahn = {
  n: 276,
  baue(wurzel) {
    const Y = 810; this.Y = Y; wurzel.innerHTML = grundflaeche("p38w-r"); const svg = neu(wurzel, ""); svg.setAttribute("transform", "translate(0 50)"); svg.innerHTML = `<g class="himmel"></g>` + wiese(Y, 52, { n: 14, frei: [[130, 660], [740, 960], [960, 1520]] });
    this.himmel = svg.querySelector(".himmel");
    // Gerüst und Behälter: links oben, mit Schauglas; das Rohr führt über den Topf
    neu(svg, strich(`M150,440V${Y}M620,440V${Y}M150,470L620,770M620,470L150,770M150,620H620`, 15) + `<path d="M150,440V${Y}M620,440V${Y}M150,470L620,770M620,470L150,770M150,620H620" stroke="${WEISS}" stroke-width="5"/>` + viereck(120, 420, 530, 30, WEISS, 5));
    this.zulauf = neu(svg, ""); neu(svg, viereck(150, 130, 470, 290, WEISS, 5) + `<rect x="150" y="130" width="60" height="290" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>` + strich("M150,196H620M150,354H620", 12) + viereck(300, 160, 200, 230, PAPIER, 5));
    this.glas = neu(svg, ""); neu(svg, strich("M500,190h-34M500,230h-22M500,270h-34M500,310h-22M500,350h-34", 5) + viereck(620, 344, 236, 56, WEISS, 5) + `<rect x="620" y="378" width="236" height="22" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>` + viereck(812, 330, 44, 84, WEISS, 5) + viereck(806, 336, 80, 30, WEISS, 0) + `<path d="M812,330H884V430H812Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`);
    this.figH = neu(svg, ""); this.pfl = neu(svg, ""); this.topf = neu(svg, ""); this.wasser = neu(svg, ""); this.klappe = neu(svg, ""); this.hahn = neu(svg, ""); this.fig = neu(svg, "");
  },
  zeige(f) {
    const Y = this.Y, X = 848, S = 16, E = 52, voll = 1 - anteil(f, S + 2, E - S - 4) + sanft((f - 98) / 30) - 0.1 * anteil(f, 150, 110);
    // Himmel: Sonne steigt in der Dürre, wandert danach weiter
    const tr = sanft((f - 56) / 30) * (1 - sanft((f - 176) / 40)); this.himmel.innerHTML = `<g transform="translate(${r1(1480 + 60 * sanft(f / 260))} ${r1(210 - 40 * tr)}) scale(${r1((0.8 + 0.5 * tr) * 100) / 100})">${sonne(74, f / 40)}</g>`;
    // Schauglas
    const wy = 390 - 220 * Math.min(Math.max(voll, 0), 1); this.glas.innerHTML = `<path d="M300,${r1(wy)}q25,-9 50,0t50,0t50,0t50,0V390H300Z" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>`;
    // Nachschub kommt von links oben durch ein Rohr
    const zu = f > 92 && f < 132; this.zulauf.innerHTML = viereck(-10, 60, 230, 44, WEISS, 5) + viereck(196, 50, 40, 84, WEISS, 5) + (zu ? strich("M20,82h40M90,82h40M150,82h30".replace(/M(\d+)/g, (_, a) => "M" + r1(((+a + f * 6) % 180))), 5) : "");
    // Person: rechts vom Topf, weicht vor dem Wasser zurück, holt den Hahn hervor und dreht ihn auf
    const g = 4.2, AN = 160, ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }, trag = { arme: [{ winkel: [8, 14] }, { winkel: [62, 66], hand: "faust" }] }, GRIFF = [X + 60, 476], dreht = f => ({ arme: [{ winkel: [10, 16] }, { zu: [GRIFF[0] + 8, GRIFF[1] - 16 * Math.cos((f - AN - 8) / 24 * PI2 * (f < AN + 32 ? 1 : 0))], hand: "faust" }] });
    const PE = person(f, { x: 1290, y: Y, blick: 270, g, wer: "pferdeschwanz", saat: 5, mund: "laecheln", ...ruh, seh: [0.7, 0.1] }, [["tu", 18, { arme: [{ winkel: [70, 60], hand: "offen" }, { winkel: [62, 64], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "staunen", lehne: -8 }, 6], ["geh", 27, 1450, { blick: 270, takt: 7, mit: () => ({ arme: [{ winkel: [70, 60], hand: "offen" }, { winkel: [62, 64], hand: "offen" }], augen: "gross", brauen: "sorge", mund: "staunen", lehne: -6 }) }], ["tu", 60, { ...ruh, augen: "halb", brauen: "sorge", mund: "gepresst", seh: [0.7, 0.4] }, 10], ["tu", 82, { arme: [{ winkel: [10, 20] }, { winkel: [34, 134], hand: "faust" }], brauen: "sorge", mund: "schief", seh: [0.6, 0.2] }, 12],
      ["tu", 97, { arme: [{ winkel: [8, 14] }, { winkel: [-24, 20], hand: "faust" }], augen: "gross", brauen: "hoch", mund: "laecheln" }, 8], ["tu", 107, { ...trag, mund: "froh" }, 9], ["geh", 114, 1012, { lauf: true, mit: () => ({ ...trag, mund: "laecheln" }) }], ["tu", AN - 12, (s, f) => ({ ...dreht(AN), mund: "gepresst", seh: [0.7, -0.4], kopf: { neig: -6 } }), 12], ["tu", AN + 2, (s, f) => ({ ...dreht(f), mund: "gepresst", seh: [0.7, -0.4], kopf: { neig: -6 } }), 4], ["tu", AN + 38, { ...ruh, mund: "laecheln", seh: [0.7, 0.1] }, 14], ["tu", 246, { ...ruh, mund: "froh", augen: "froh" }, 12]]);
    const da = f >= 100, fest = f >= AN;
    const hahnbild = gd => `${viereck(-36, 0, 72, 24, GRUEN, 5)}<path d="M18,24H-18V34H-76V64H-44V56H18Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(38 44)">${viereck(-20, -7, 30, 14, GRUEN, 5)}<g transform="scale(1 ${r1(Math.max(Math.abs(Math.cos(gd * 2 * Math.PI / 180)), 0.25) * 100) / 100})">${viereck(8, -30, 16, 60, GRUEN, 5)}</g></g>`;
    const inHand = q => { const u = gleit(f, AN - 12, 12), z = [mische(q[0] - 58, X, u), mische(q[1] - 46, 432, u)]; return `<g transform="translate(${r1(z[0])} ${r1(z[1])})">${hahnbild(0)}</g>`; };
    const bildP = da && !fest ? (f < 107 ? MENSCH.zeichne({ ...PE, hinten: inHand(MENSCH.stelle(PE).haende[1]) }) : mitDing(PE, 1, inHand)) : MENSCH.zeichne(PE);
    this.figH.innerHTML = f < 96 ? bildP : ""; this.fig.innerHTML = f < 96 ? "" : bildP;
    // Pflanze: erst jung und aufrecht, dann umgeworfen, dann welk, dann groß
    const druck = weg(f, S + 8, 10) - 0.75 * weg(f, E + 4, 14), welk = sanft((f - 62) / 44) * (1 - sanft((f - 176) / 44)), gr = sanft((f - 184) / 62), P0 = [X, 634], hh = 150 - 60 * gr, nei = Math.min(Math.max(druck, 0) * 0.9 + 1.0 * welk, 1.25), wi = 5 * Math.sin(f / 14) * (1 - welk);
    const pk = [P0[0] + hh * Math.sin(nei) * 0.8 + wi, P0[1] - hh * Math.cos(nei) * (1 - 0.2 * welk) + 20 * welk], mi = [P0[0] + hh * 0.16 * Math.sin(nei), P0[1] - hh * 0.5 * Math.cos(nei * 0.55)]; let p = band([P0, mi, pk], 16, 10, WEISS, 5);
    for (const [v, w, l] of [[0.3, -24, 84], [0.42, 204, 84], [0.66, -34, 74], [0.74, 214, 74]]) { const m = v < 0.5 || gr > 0 ? (v < 0.5 ? 1 : gr) : 0; if (m > 0.05) { const q = v < 0.5 ? [mische(P0[0], mi[0], v * 2), mische(P0[1], mi[1], v * 2)] : [mische(mi[0], pk[0], v * 2 - 1), mische(mi[1], pk[1], v * 2 - 1)]; p += blatt1(q[0], q[1], l * m * (1 + 0.25 * gr), w > 90 ? w - 74 * Math.min(nei, 1) : w + 84 * Math.min(nei, 1), WEISS, 5, 0.32); } }
    let zw = ""; [[-150, 132, 212], [14, 52, 226], [-84, 62, 218]].forEach(([dx, hz, ab], i) => {
      const u = sanft((f - ab + 24) / 34); if (u < 0.03) return; const a = [P0[0] + dx * 0.12, P0[1]], c = [X + dx * u + wi, 634 - hz * u - 10], bl = plopp(f, ab + 8, 18);
      zw += band([a, [mische(a[0], c[0], 0.35), mische(a[1], c[1], 0.62)], c], 12, 8, WEISS, 5) + blatt1(mische(a[0], c[0], 0.3), mische(a[1], c[1], 0.5), 58 * u, dx < -100 ? 196 : -20, WEISS, 5, 0.32);
      if (bl > 0.02) { for (let j = 0; j < 9; j++) zw += `<ellipse cx="${r1(38 * bl)}" rx="${r1(22 * bl)}" ry="${r1(12 * bl)}" transform="translate(${r1(c[0])} ${r1(c[1])}) rotate(${j * 40 + i * 13})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; zw += kreis(c[0], c[1], 19 * bl, "url(#p38w-r)", 5); }
    });
    p = (gr < 0.98 ? p + `<ellipse cx="${r1(pk[0])}" cy="${r1(pk[1])}" rx="13" ry="20" transform="rotate(${r1(nei * 57)} ${r1(pk[0])} ${r1(pk[1])})" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : p) + zw;
    this.pfl.innerHTML = p;
    const riss = sanft((f - 72) / 30) * (1 - sanft((f - 178) / 24));
    this.topf.innerHTML = `<path d="M${X - 104},640Q${X},616 ${X + 104},640V670H${X - 104}Z" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5"/>` + (riss > 0.05 ? strich(`M${X - 58},632l${r1(12 * riss)},12M${X + 34},628l${r1(-10 * riss)},16l${r1(12 * riss)},8`, 5) : "") + vieleck([[X - 100, 700], [X + 100, 700], [X + 74, Y + 18], [X - 74, Y + 18]], WEISS, 5) + `<path d="M${X - 100},700h44L${X - 42},${Y + 18}H${X - 74}Z" fill="url(#p38w-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + viereck(X - 118, 650, 236, 52, WEISS, 5);
    // Wasser: ein Schwall mit Kopf und Ende, breit bis über den Topf, danach eine Welle am Boden
    let w = "";
    if (f >= S && f < E + 10) {
      const k = Math.min(430 + 9 * (f - S) ** 1.75, 640), o = f < E ? 430 : 430 + 3.2 * (f - E) ** 2, z = i => 8 * Math.sin(f * 0.9 + i * 1.7);
      if (k >= 640) w += [-1, 1].map(s => { const q = Math.min((f - S - 8) * 26, Y + 20 - 650) * (f < E + 4 ? 1 : 0); return q > 10 ? `<path d="M${X + s * 92},644C${X + s * 150},640 ${r1(X + s * (156 + z(6 + s)))},${r1(650 + q * 0.5)} ${r1(X + s * (150 + z(8 + s)))},${r1(650 + q)}L${r1(X + s * 84)},${r1(650 + q)}Q${X + s * 104},${r1(650 + q * 0.5)} ${X + s * 92},644Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` : ""; }).join("");
      if (o < 640) w += `<path d="M${X - 34},${r1(o)}C${r1(X - 60 + z(0))},${r1(mische(o, k, 0.35))} ${r1(X - 118 + z(1))},${r1(mische(o, k, 0.6))} ${r1(X - 128 + z(2))},${r1(k)}Q${X},${r1(k + 34)} ${r1(X + 128 + z(3))},${r1(k)}C${r1(X + 116 + z(4))},${r1(mische(o, k, 0.6))} ${r1(X + 62 + z(5))},${r1(mische(o, k, 0.35))} ${X + 34},${r1(o)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich([-0.6, -0.2, 0.25, 0.62].map((v, i) => { const a = mische(o, k, 0.2 + 0.18 * ((f * 0.3 + i) % 2)); return `M${r1(X + v * 60)},${r1(a)}L${r1(X + v * 104)},${r1(Math.min(a + 70, k))}`; }).join(""), 5, rund);
    }
    const t = (f - S - 8) / 44; if (t > 0 && t < 1.7) {
      const br = 700 * haus(Math.min(t, 1)), ho = 108 * Math.sin(Math.PI * Math.min(t / 1.7, 1)) ** 0.7, L = [], n = 14; for (let i = 0; i <= n; i++) { const u = i / n; L.push([mische(X - 90 - br * 0.9, X + 90 + br, u), Y + 24 - ho * Math.sin(Math.PI * u) ** 0.5 * (0.72 + 0.28 * Math.sin(f * 0.7 + i * 1.9))]); }
      w += `<path d="${kurve(L)}Q${X},${Y + 62} ${ecken([L[0]])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich([0.2, 0.36, 0.55, 0.7, 0.84].map((u, i) => { const x = mische(L[0][0], L[n][0], u), y = Y + 14 - ho * 0.4 + 5 * Math.sin(f * 0.6 + i); return `M${r1(x - 40)},${r1(y)}q20,-12 40,0t40,0`; }).join(""), 5, rund);
      if (t < 0.9) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.12 + 0.76 * zufall(i + 4)), v = 13 + 9 * zufall(i * 3), q = (f - S - 10 - i * 3); if (q > 0 && q < 26) w += tropfen(X + Math.cos(a) * v * q + (Math.cos(a) > 0 ? 100 : -100), 650 + Math.sin(a) * v * q + 0.75 * q * q, 11 + 6 * zufall(i), WEISS, 5); }
    }
    // Pfütze versickert
    const pf = weg(f, E + 24, 12) * (1 - sanft((f - 88) / 22)); if (pf > 0.03 && t >= 1.6) w += `<ellipse cx="${X + 40}" cy="${Y + 38}" rx="${r1(420 * pf)}" ry="${r1(24 * pf)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
    // stetige Tropfen aus dem Hahn, einer alle 14 Bilder; erst als dünner Faden sichtbar geöffnet
    if (f >= 194) for (let i = 0; i < 2; i++) { const q = (f - 194 - i * 14) % 28, yy = 510 + 1.05 * q * q; if (f >= 194 + i * 14 && q >= 0) { if (yy < 640) w += tropfen(X - 60, yy, 12, WEISS, 5); else if (q < 16 && gr < 0.9) w += strich(`M${X - 74},632l-12,-12M${X - 46},632l12,-12`, 5, rund); } }
    this.wasser.innerHTML = w;
    // Klappe am Rohr: springt auf, hängt; der Hahn kommt später davor
    const auf = weg(f, S - 4, 6), pend = f > S && f < 100 ? 10 * Math.exp(-(f - S) / 30) * Math.sin(f * 0.5) : 0; this.klappe.innerHTML = f < AN - 4 ? `<g transform="translate(${X + 34} 430) rotate(${r1(-104 * auf + pend)})">${viereck(-72, 0, 74, 16, WEISS, 5)}</g>${kreis(X + 34, 432, 9, WEISS, 5)}` : "";
    // Hahn: erst in der Hand, dann am Rohr, der Griff dreht sich; grün, weil er die Wendung ist
    this.hahn.innerHTML = fest ? `<g transform="translate(${X} 432)">${hahnbild(90 * sanft((f - AN - 8) / 24))}</g>` : "";
  }
};

/* ---- 374 Zwei Bäume im Wind ---------------------------------------------------- */
const p38wurzeln = {
  n: 250,
  baue(svg) {
    const Y = 640; this.Y = Y; svg.innerHTML = grundflaeche("p38t-r") + `<g class="himmel"></g>` + "";
    this.himmel = svg.querySelector(".himmel"); this.b1 = neu(svg, "");
    // Boden im Schnitt: Kante, Grasnarbe, Schichten; die Wurzeln erscheinen erst später
    neu(svg, `<path d="M70,${Y}H1850L1836,${Y + 90}L1856,${Y + 170}L1830,${Y + 270}H96L66,${Y + 180}L86,${Y + 80}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M70,${Y}H1850L1846,${Y + 24}H75Z" fill="url(#p38t-r)" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich([...Array(22)].map((_, i) => bueschel(110 + i * 80 + 30 * zufall(i), Y, 0.6 + 0.3 * zufall(i * 3))).join(""), 3, rund) + strich([...Array(24)].map((_, i) => `M${r1(120 + zufall(i + 5) * 1660)},${r1(Y + 56 + zufall(i * 3 + 2) * 190)}h${r1(16 + 26 * zufall(i * 7))}`).join(""), 3) + [[220, 850], [980, 800], [1180, 870], [1700, 830], [1500, 770]].map(([x, y]) => vieleck([[x - 34, y + 12], [x - 20, y - 16], [x + 14, y - 20], [x + 36, y + 4], [x + 18, y + 20]], WEISS, 3.5)).join(""));
    this.w1 = neu(svg, ""); this.b2 = neu(svg, ""); this.fig = neu(svg, ""); this.wind = neu(svg, "");
    // Wurzeln: Verzweigung fest vorgegeben, wächst vom Stamm nach unten
    this.wz = []; const ast = (x, y, a, l, d, ab, k) => { const p = [[x, y]]; let aa = a; for (let i = 0; i < 4; i++) { aa += (zufall(k + i * 3) - 0.5) * 0.5; x += l / 4 * Math.cos(aa); y += l / 4 * Math.sin(aa); y = Math.min(Math.max(y, Y + 34 + 20 * i), 868 + 20 * zufall(k)); p.push([x, y]); } this.wz.push({ p, d, ab }); if (d > 9) { ast(x, y, aa - 0.5, l * 0.72, d * 0.58, ab + 0.32, k * 2 + 1); ast(x, y, aa + 0.45, l * 0.66, d * 0.52, ab + 0.32, k * 2 + 7); } };
    [[2.72, 200, 26], [2.1, 170, 28], [1.55, 180, 30], [1.02, 170, 28], [0.4, 210, 26]].forEach(([a, l, d], i) => ast(560 + (i - 2) * 26, Y + 6, a, l, d, 0, 11 + i * 13));
  },
  // echter Baum: Stamm biegt sich, Krone lebt
  echt(x, y, b, f) {
    const s = t => [x + b * 210 * t * t, y - 330 * t + 26 * Math.abs(b) * t], A = [0, 0.25, 0.5, 0.75, 1].map(s), k = s(1.24), L = A.map((p, i) => [p[0] - 34 + 12 * i / 4, p[1]]), R = A.map((p, i) => [p[0] + 34 - 12 * i / 4, p[1]]).reverse();
    return `<path d="M${x - 62},${y + 6}Q${x - 38},${y - 14} ${ecken([L[0]])}L${kurve(L).slice(1)}L${kurve(R).slice(1)}Q${x + 38},${y - 14} ${x + 62},${y + 6}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich(`M${r1(A[1][0] - 12)},${r1(A[1][1])}q-4,-30 2,-62M${r1(A[2][0] + 8)},${r1(A[2][1] + 30)}q6,-26 0,-56`, 3.5) +
      krone(k[0] + b * 30, k[1] - 40, 232 * (1 + 0.08 * Math.abs(b)), 168 * (1 - 0.1 * Math.abs(b)), { n: 12, seed: 3 + (Math.abs(b) > 0.25 ? Math.floor(f / 3) % 2 * 0.12 : 0), w: 5, striche: 12 });
  },
  zeige(f) {
    const Y = this.Y, X2 = 1250, AB = 96;                                             // AB: die Kulisse kippt
    // Böen: erst leicht, dann stark
    const st = 0.16 * sanft((f - 14) / 14) * (1 - sanft((f - 40) / 12)) + sanft((f - 60) / 22) * (1 - sanft((f - 128) / 40)), bo = st * (0.72 + 0.09 * Math.sin(f * 0.55)) - 0.12 * Math.exp(-Math.max(f - 150, 0) / 20) * Math.sin(Math.max(f - 150, 0) * 0.28);
    const zieh = f * 1.2 + 260 * sanft((f - 56) / 90); this.himmel.innerHTML = [[200, 130, 10], [900, 90, 8], [1620, 150, 9]].map(([x, y, g]) => `<g transform="translate(${r1(((x + zieh * 1.6 + 300) % 2520) - 300)} ${y})">${wolke(g, WEISS, 5)}</g>`).join("");
    this.b1.innerHTML = this.echt(560, Y + 6, bo, f);
    // Kulisse: Sperrholz mit aufgemaltem Baum, Latte und Fußbrett; steht nur auf dem Boden
    const t = Math.max(f - AB, 0), w0 = f < AB ? 5 * st * Math.abs(Math.sin(f * 0.5)) * (f > 60 ? 1 : 0.4) : 0, wk = 59 * Math.min((t / 22) ** 2.4, 1), prall = t > 22 ? 6 * Math.exp(-(t - 22) / 8) * Math.abs(Math.sin((t - 22) * 0.36)) : 0, w = w0 + wk - prall;
    this.b2.innerHTML = `<g transform="translate(${X2 + 70} ${Y}) rotate(${r1(w)}) translate(-70 0)">${strich("M12,-300L92,-10", 14) + `<path d="M12,-300L92,-10" stroke="${WEISS}" stroke-width="5"/>`}<g transform="translate(11 0)">${vieleck([[-34, 0], [-22, -330], [22, -330], [34, 0]], INK, 5)}${krone(0, -446, 232, 168, { n: 12, seed: 3, w: 5, striche: 0, fill: INK })}</g>${vieleck([[-34, 0], [-22, -330], [22, -330], [34, 0]], WEISS, 5)}${strich("M-12,-82q-4,-30 2,-62M8,-150q6,-26 0,-56", 3.5)}${krone(0, -446, 232, 168, { n: 12, seed: 3, w: 5, striche: 12 })}${viereck(-84, -22, 160, 22, WEISS, 5)}${kreis(-60, -11, 4, INK, 1)}${kreis(52, -11, 4, INK, 1)}</g>`;
    // Staub beim Aufschlag
    let v = ""; if (t > 21 && t < 42) { const u = (t - 21) / 21; for (let i = 0; i < 6; i++) v += kreis(1590 + i * 62 + 26 * u * (i - 2.5), Y - 14 - 60 * u * (0.4 + 0.6 * zufall(i)), (12 + 16 * zufall(i * 3)) * Math.sin(Math.PI * Math.min(u + 0.15, 1)), WEISS, 5); }
    // Windstriche und Blätter
    let d = ""; const stark = Math.max(st - 0.05, 0); if (stark > 0.02) for (let i = 0; i < 11; i++) { const q = ((f * (26 + 10 * zufall(i)) + i * 397) % 2700) - 400, y = 90 + zufall(i * 5) * 480, l = 260 * Math.min(stark * 1.4, 1); if (zufall(i * 9) < stark + 0.2) d += `M${r1(q)},${r1(y)}q${r1(l * 0.3)},-14 ${r1(l * 0.6)},0t${r1(l * 0.6)},-2`; }
    let bl = ""; for (let i = 0; i < 12; i++) { const q = (f - 64 - i * 7) / 44; if (q > 0 && q < 1) bl += blatt1(620 + 1400 * q ** 1.4, 200 + 200 * zufall(i) + 260 * q * zufall(i * 3) + 40 * Math.sin(q * 9 + i), 40, f * 14 + i * 50, WEISS, 5, 0.4); }
    this.wind.innerHTML = v + (d ? strich(d, 5, rund) : "") + bl;
    // Person lehnt an der Kulisse, verliert den Halt, macht einen Schritt, sieht dann nach unten und zum echten Baum
    const rad = w * Math.PI / 180, lok = [1231 - X2 - 70, -214], griff = [X2 + 70 + lok[0] * Math.cos(rad) - lok[1] * Math.sin(rad), Y + lok[0] * Math.sin(rad) + lok[1] * Math.cos(rad)], ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }, LOS = AB + 13;
    const an = { arme: [{ zu: griff, hand: "offen" }, { winkel: [10, 20] }], lehne: 11 };
    this.fig.innerHTML = MENSCH.zeichne(person(f, { x: 1112, y: Y + 4, blick: 90, g: 3.7, wer: "eine-locke", saat: 4, mund: "laecheln", ...an }, [["tu", 0, () => an, 1], ["tu", 60, { ...an, lehne: 14, augen: "halb", brauen: "sorge", mund: "gepresst" }, 12], ["tu", LOS - 4, { ...an, lehne: 17, augen: "gross", brauen: "hoch", mund: "staunen" }, 5],
      ["tu", LOS, { arme: [{ winkel: [104, 20], hand: "offen" }, { winkel: [-58, 20], hand: "offen" }], lehne: 22, augen: "gross", brauen: "hoch", mund: "staunen" }, 6], ["schritt", LOS + 1, 1150, 11], ["tu", LOS + 14, { ...ruh, lehne: 6, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.7, 0.7], kopf: { neig: 10 } }, 14], ["dreh", 152, 270, 12], ["tu", 166, { ...ruh, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.7, 0.9], kopf: { neig: 12 }, lehne: 5 }, 10], ["tu", 208, { arme: [{ winkel: [8, 14] }, { winkel: [66, 8], hand: "zeigen" }], mund: "froh", seh: [0.8, 0.5] }, 14]]));
    // Wurzeln: der ganze Halt lag die ganze Zeit unter der Erde
    const wu = sanft((f - 158) / 62); let r1a = "", r2a = ""; if (wu > 0) for (const e of this.wz) { const u = anteil(wu, e.ab / 0.32 * 0.25, 0.26); if (u <= 0.02) continue; const n = e.p.length - 1, m = u * n, q = e.p.slice(0, Math.floor(m) + 1); if (m < n) { const a = e.p[Math.floor(m)], b = e.p[Math.floor(m) + 1], c = m - Math.floor(m); q.push([mische(a[0], b[0], c), mische(a[1], b[1], c)]); } if (q.length > 1) { const s = kurve(q); r1a += `<path d="${s}" stroke-width="${r1(e.d + 12)}"/>`; r2a += `<path d="${s}" stroke-width="${r1(e.d)}"/>`; } }
    this.w1.innerHTML = r1a ? `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${INK}">${r1a}</g><g stroke="${GRUEN}">${r2a}</g></g>` : "";
  }
};


/* ---- 376 Schirm ohne Stoff ------------------------------------------------------ */
const p38stoff = {
  n: 276,
  baue(svg) {
    const Y = 800; this.Y = Y; svg.innerHTML = grundflaeche("p38o-r") + `<g class="himmel"></g>`;
    this.himmel = svg.querySelector(".himmel");
    // Podest mit Stufe und Teppich, zwei Pfosten mit Seil, eine Girlande
    neu(svg, vieleck([[330, Y - 14], [1590, Y - 14], [1690, Y + 62], [230, Y + 62]], WEISS, 5) + viereck(230, Y + 62, 1460, 46, WEISS, 5) + `<rect x="230" y="${Y + 62}" width="1460" height="16" fill="url(#p38o-r)" stroke="${INK}" stroke-width="5"/>` + vieleck([[760, Y - 14], [1160, Y - 14], [1196, Y + 62], [724, Y + 62]], "url(#p38o-r)", 5) + vieleck([[724, Y + 62], [1196, Y + 62], [1196, Y + 108], [724, Y + 108]], "url(#p38o-r)", 5));
    neu(svg, [270, 1650].map(x => viereck(x - 9, 230, 18, Y - 200, WEISS, 5) + kreis(x, 220, 20, WEISS, 5)).join("")); this.fahnen = neu(svg, "");
    this.pf = neu(svg, ""); this.a = neu(svg, ""); this.b = neu(svg, ""); this.haende = neu(svg, ""); this.regen = neu(svg, "");
  },
  // Schirmgestell: o = 0 zu, 1 offen; Griff bei (0, 0), Stock nach oben; Stoff fehlt
  gestell(o) {
    const L = 300, n = 6, sp = 214, ob = -L; let s = "", v = "";
    for (let i = 0; i < n; i++) { const k = i / (n - 1) * 2 - 1, x = mische(k * 20, k * sp, o), y = mische(ob + 176, ob + 74 + 30 * k * k - 22, o), mx = mische(k * 13, k * sp * 0.62, o), my = mische(ob + 80, ob - 2 + 14 * k * k, o); v += `M0,${ob}Q${r1(mx)},${r1(my)} ${r1(x)},${r1(y)}`; if (Math.abs(k) > 0.1) s += `M0,${r1(mische(ob + 150, ob + 96, o))}L${r1(mische(k * 12, k * sp * 0.52, o))},${r1(mische(ob + 92, ob + 14 + 8 * k * k, o))}`; s += `M${r1(x)},${r1(y)}m-7,0h14`; }
    return strich(`M0,${ob - 34}V58q0,34 -26,34q-24,0 -24,-24`, 17) + `<path d="M0,${ob - 30}V58q0,34 -26,34q-24,0 -24,-24" fill="none" stroke="${WEISS}" stroke-width="5"/>` + strich(s, 5) + strich(v, 10, rund) + viereck(-12, mische(ob + 138, ob + 84, o), 24, 24, WEISS, 5) + viereck(-9, ob - 8, 18, 18, INK, 3);
  },
  schleife: (x, y, g) => `<g transform="translate(${x} ${y}) scale(${g})"><path d="M-6,8L-34,64L-14,58L-6,74L8,12ZM6,8L34,64L14,58L6,74L-8,12Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M0,0C-30,-46 -74,-34 -66,0C-74,34 -30,42 0,0C30,-46 74,-34 66,0C74,34 30,42 0,0Z" fill="${GRUEN}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${viereck(-14, -14, 28, 28, GRUEN, 5)}</g>`,
  zeige(f) {
    const Y = this.Y, U = 34, R = 128, OF = 146;                                        // U: Übergabe, R: Regen, OF: aufspannen
    // Himmel zieht sich zu
    const zu = sanft((f - 84) / 44), sx = 1500 + 120 * zu; this.himmel.innerHTML = `<g transform="translate(1420 170)">${sonne(76, f / 40)}</g>` + (zu > 0 ? [[-1100, [[250, 70, 80], [390, 92, 92], [540, 68, 98], [700, 88, 90], [850, 64, 94]]], [1100, [[1000, 82, 92], [1150, 66, 90], [1300, 90, 94], [1450, 66, 98], [1600, 84, 88], [1720, 72, 70]]]].map(([v, l]) => wetter(l.map(([x, y, r]) => [x + v * (1 - zu), y, r]), "url(#p38o-r)")).join("") : "");
    // Girlande schaukelt, im Regen hängt sie tiefer
    const tief = 70 + 26 * sanft((f - R - 10) / 40), wi = Math.sin(f / 13), P = u => [mische(270, 1650, u), 232 + tief * 4 * u * (1 - u) + 5 * wi * Math.sin(u * 6)]; let g = strich("M" + [...Array(25)].map((_, i) => P(i / 24).map(r1).join(",")).join("L"), 5);
    for (let i = 0; i < 14; i++) { const u = (i + 0.5) / 14, p = P(u); g += `<g transform="translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(7 * Math.sin(f / 9 + i))})">${vieleck([[-26, 0], [26, 0], [0, 56]], i % 2 ? WEISS : "url(#p38o-r)", 5)}</g>`; } this.fahnen.innerHTML = g;
    const GF = 4, G = Y + 26, ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] };
    // links: überreicht, klatscht, tritt zurück und rettet sich unter die Urkunde
    const HOL = R + 24, reicht = { arme: [{ winkel: [82, 6], hand: "faust" }, { winkel: [10, 16] }] }, halt = { arme: [{ winkel: [46, 70], hand: "faust" }, { winkel: [10, 16] }] }, klatsch = (s, f) => { const o = 7 + 7 * Math.cos((f - U) * 0.75); return { arme: [{ winkel: [56 + o, 60], hand: "offen" }, { winkel: [56 - o, 60], hand: "offen" }], mund: "froh", augen: "froh" }; };
    const oben = { arme: [{ winkel: [128, 34], hand: "offen" }, { winkel: [128, 34], hand: "offen" }], mund: "gepresst", brauen: "sorge", seh: [0.7, -0.2] };
    const pa = person(f, { x: 806, y: G, blick: 90, g: GF, wer: "tolle", saat: 3, mund: "laecheln", ...halt }, [["tu", 10, { ...reicht, lehne: 7, mund: "froh" }, 16], ["tu", U + 12, { ...ruh, mund: "froh" }, 10], ["tu", U + 22, klatsch, 8], ["tu", 98, { ...ruh, mund: "laecheln" }, 10], ["geh", 100, 590, { blick: 90, takt: 8 }], ["tu", R + 6, { ...ruh, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.4, -0.9], kopf: { neig: -8 } }, 8], ["dreh", HOL - 6, 0, 8], ["tu", HOL, { arme: [{ winkel: [-6, 20], hand: "faust" }, { winkel: [-6, 20], hand: "faust" }], mund: "gepresst", brauen: "sorge" }, 7], ["tu", HOL + 7, { ...oben, arme: [{ winkel: [44, 118], hand: "offen" }, { winkel: [44, 118], hand: "offen" }] }, 8], ["tu", HOL + 15, oben, 11]]);
    const da = gleit(f, HOL + 9, 16), nass = sanft((f - R - 50) / 60), Sa = MENSCH.stelle(pa), hx = [Sa.haende[0], Sa.haende[1]], my = mische((hx[0][1] + hx[1][1]) / 2 - 14, G - 414, da), kx = Sa.kopf[0], br = mische(46, 152, da), ey = mische(my + 60, G - 356 + 14 * nass, da);
    const papier = f >= HOL + 7 ? `<path d="M${r1(kx)},${r1(my)}Q${r1(kx + br * 0.75)},${r1(my)} ${r1(kx + br)},${r1(ey)}L${r1(kx + br * 0.94)},${r1(ey + 26)}Q${r1(kx + br * 0.7)},${r1(my + 34)} ${r1(kx)},${r1(my + 26)}Q${r1(kx - br * 0.7)},${r1(my + 34)} ${r1(kx - br * 0.94)},${r1(ey + 26)}L${r1(kx - br)},${r1(ey)}Q${r1(kx - br * 0.75)},${r1(my)} ${r1(kx)},${r1(my)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + (da > 0.96 ? strich(`M${r1(kx - 92)},${r1(my + 20)}q30,-8 62,-8`, 3) + haken(kx + 52, my + 14, 22, 6) : "") : "";
    this.a.innerHTML = MENSCH.zeichne({ ...pa, [da > 0.96 ? "ding" : "hinten"]: papier });
    // rechts: nimmt, ist stolz, spannt auf und wird nass
    const nimmt = { arme: [{ winkel: [10, 16] }, { zu: [806 + 122 + 6, G - 280], hand: "faust" }], lehne: 7, mund: "froh" }, traegt = { arme: [{ winkel: [10, 16] }, { winkel: [58, 70], hand: "faust" }] };
    const pb = person(f, { x: 1078, y: G, blick: 270, g: GF, wer: "bob-mit-pony", saat: 8, mund: "laecheln", ...ruh }, [["tu", 14, { ...nimmt, seh: [0.7, 0] }, 16], ["tu", U + 8, { ...traegt, mund: "froh", augen: "froh" }, 14], ["dreh", U + 26, 305, 10], ["tu", 92, { ...traegt, mund: "ruhig", seh: [0.2, -0.8] }, 12], ["tu", R + 4, { ...traegt, augen: "gross", brauen: "hoch", mund: "klein", seh: [0.2, -0.8], kopf: { neig: -6 } }, 8], ["tu", OF - 8, { arme: [{ winkel: [40, 96], hand: "faust" }, { winkel: [58, 70], hand: "faust" }], augen: "kneifen", mund: "gepresst" }, 7], ["tu", OF + 14, { ...traegt, augen: "gross", brauen: "hoch", mund: "laecheln", seh: [0.2, -0.9], kopf: { neig: -8 } }, 10], ["tu", OF + 50, { ...traegt, augen: "halb", brauen: "sorge", mund: "welle", seh: [0.2, 0.3], kopf: { neig: 8 } }, 14]]);
    const o = Math.max(plopp(f, OF, 12) + (f > OF + 12 ? 0.07 * Math.exp(-(f - OF - 12) / 8) * Math.sin((f - OF) * 0.9) : 0), 0), schirm = (q, w) => `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(w)})">${this.gestell(o)}${this.schleife(0, 34, 0.74)}</g>`, w = f > OF ? 3 * Math.sin((f - OF) * 0.16) * Math.exp(-(f - OF) / 60) : 0;
    // der Stock wandert von Hand zu Hand: erst greift die zweite Hand darüber, dann lässt die erste los
    const NIMM = U + 6; let bBild;
    if (f < NIMM) { this.a.innerHTML = mitDing(pa, 0, H => schirm(H, 0)); bBild = MENSCH.zeichne(pb); }
    else { const z = gleit(f, NIMM, 14); bBild = mitDing(pb, 1, H => schirm([H[0], H[1] + mische(56, 0, z)], w)); }
    this.b.innerHTML = bBild; const xa = pa.x, xb = pb.x;
    // Regen: fällt durch das Gestell, prasselt auf Papier und Köpfe
    const kopf = (x, r) => x0 => Math.abs(x0 - x) < r, ka = kopf(xa, 150), kb = kopf(xb, 70), ka0 = kopf(xa, 70), dach = x => ka(x) && da > 0.9 ? G - 420 + 70 * Math.max(Math.abs(x - xa) / 150 - 0.4, 0) : ka0(x) ? G - 410 : kb(x) ? G - 410 : x > 330 && x < 1600 ? Y + 6 + 46 * zufall(Math.floor(x * 3)) : 960;
    let r = f > R ? regen(f, 240, 1690, 150, dach, 110, { von: R, weg: 760 }) : "";
    const pf = sanft((f - R - 30) / 70); this.pf.innerHTML = pf > 0.02 ? `<path d="M${r1(xb - 190 * pf)},${Y + 34}q${r1(60 * pf)},${r1(-22 * pf)} ${r1(150 * pf)},${r1(-14 * pf)}t${r1(180 * pf)},${r1(6 * pf)}q${r1(40 * pf)},${r1(14 * pf)} ${r1(-20 * pf)},${r1(24 * pf)}t${r1(-230 * pf)},${r1(4 * pf)}t${r1(-80 * pf)},${r1(-20 * pf)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : "";
    if (f > OF + 30) for (const [dx, dy, i] of [[-70, -340, 0], [72, -330, 1]]) { const q = (f + i * 13) % 26; r += tropfen(xb + dx, G + dy + 0.5 * q * q, 9, WEISS, 3.5); }
    this.regen.innerHTML = r;
    // Konfetti bei der Übergabe
    let k = ""; for (let i = 0; i < 26; i++) { const q = f - U - 16 - i * 0.8; if (q > 0 && q < 74) k += `<rect x="-8" y="-5" width="16" height="10" transform="translate(${r1(500 + zufall(i) * 900 + 20 * Math.sin(q / 6 + i))} ${r1(-20 + q * (9 + 5 * zufall(i * 3)))}) rotate(${r1(q * 9 + i * 40)})" fill="${i % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="3.5"/>`; }
    this.haende.innerHTML = k;
  }
};


/* ---- 455 Baum für später ----------------------------------------------------------- */
const p38baum = {
  n: 306,
  baue(svg) {
    const Y = 862; this.Y = Y; svg.innerHTML = grundflaeche("p38a-r") + `<g class="himmel"></g>` + "" + wiese(Y, 71, { n: 15, rechts: 2300, frei: [[300, 580], [830, 1090], [1430, 1650]] });
    this.himmel = svg.querySelector(".himmel"); this.baum = neu(svg, "");
    // Bank von der Seite: Beine, Sitz, Lehne; sie steht schon da, bevor der Baum da ist
    const X = this.SX, S = this.SY; neu(svg, vieleck([[X - 66, S + 4], [X - 44, S + 4], [X - 80, S - 150], [X - 100, S - 146]], WEISS, 5) + viereck(X - 58, S + 14, 20, Y - S - 14, WEISS, 5) + viereck(X + 28, S + 14, 20, Y - S - 14, WEISS, 5) + brett(X - 74, S, 138, 20, 5));
    this.fig = neu(svg, ""); this.kind = neu(svg, ""); this.neu = neu(svg, ""); this.laub = neu(svg, "");
  },
  SX: 390, SY: 786,
  setzling: (x, y, g, w, fill) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g})">${band([[0, 0], [3, -44], [0, -92]], 11, 7, fill, 5)}${blatt1(1, -44, 52, -28, fill, 5, 0.36)}${blatt1(1, -58, 52, 208, fill, 5, 0.36)}${blatt1(0, -88, 46, -62, fill, 5, 0.36)}${blatt1(0, -88, 42, -128, fill, 5, 0.36)}</g>`,
  zeige(f) {
    const Y = this.Y, X = 960, A = 74, B = 196;                                         // Jahre laufen von A bis B
    // Himmel: ein Bogen je Jahr, zum Schluss steht die Sonne
    const j = f < A ? 0.32 : 0.32 + 5.12 * sanft((f - A) / (B - A)) , a = Math.PI * (0.08 + 0.84 * (j % 1)); this.himmel.innerHTML = `<g transform="${ort(960 - 900 * Math.cos(a), 640 - 500 * Math.sin(a))}">${sonne(62, f / 40)}</g>` + [[300, 130, 9], [1100, 90, 7], [1700, 170, 8]].map(([x, y, g]) => `<g transform="translate(${r1(((x + j * 1500 + 260) % 2440) - 260)} ${y})">${wolke(g, WEISS, 5)}</g>`).join("");
    // Baum wächst
    const u = sanft((f - A + 4) / (B - A)), wi = 5 * Math.sin(f / 17), YB = Y - 8; let s = `<path d="M${X - 90},${Y + 2}Q${X},${Y - 34} ${X + 90},${Y + 2}Q${X},${Y + 26} ${X - 90},${Y + 2}Z" fill="url(#p38a-r)" stroke="${INK}" stroke-width="5"/>`;
    if (u < 0.09) s += this.setzling(X, YB, 1 + 4 * u, 2 * Math.sin(f / 11) + (f < 22 ? 3 * Math.sin(f * 0.6) : 0), GRUEN);
    else {
      const h = mische(150, 385, u), b0 = mische(16, 84, u), b1 = b0 * 0.62, ka = mische(80, 520, u), kb = mische(70, 216, u), ky = YB - h - kb * 0.62, top = YB - h - 20;
      s += `<path d="M${r1(X - b0 * 1.05)},${YB + 6}Q${r1(X - b0 * 0.55)},${r1(YB - 20)} ${r1(X - b0 / 2)},${r1(YB - h * 0.3)}L${r1(X - b1 / 2)},${r1(top)}H${r1(X + b1 / 2)}L${r1(X + b0 / 2)},${r1(YB - h * 0.3)}Q${r1(X + b0 * 0.55)},${r1(YB - 20)} ${r1(X + b0 * 1.05)},${YB + 6}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich([0.2, 0.42, 0.6].map((v, i) => `M${r1(X + (i - 1) * b0 * 0.2)},${r1(YB - h * v)}q${i % 2 ? 6 : -6},${r1(-h * 0.07)} 0,${r1(-h * 0.14)}`).join(""), 3.5);
      if (u > 0.45) s += `<path d="M${r1(X - b1 * 0.4)},${r1(YB - h * 0.74)}L${r1(X - ka * 0.5)},${r1(ky + kb * 0.5)}M${r1(X + b1 * 0.4)},${r1(YB - h * 0.78)}L${r1(X + ka * 0.5)},${r1(ky + kb * 0.5)}" stroke="${INK}" stroke-width="${r1(b0 * 0.42)}"/><path d="M${r1(X - b1 * 0.3)},${r1(YB - h * 0.72)}L${r1(X - ka * 0.5)},${r1(ky + kb * 0.5)}M${r1(X + b1 * 0.3)},${r1(YB - h * 0.76)}L${r1(X + ka * 0.5)},${r1(ky + kb * 0.5)}" stroke="${WEISS}" stroke-width="${r1(b0 * 0.42 - 13)}"/>`;
      s += krone(X + wi, ky, ka, kb, { n: 9 + Math.round(5 * u), seed: 5, w: 5, striche: 5 + Math.round(12 * u) });
    }
    this.baum.innerHTML = s;
    // Blätter fallen, wenn ein Jahr vergeht
    let l = ""; if (u > 0.2) for (let i = 0; i < 9; i++) { const q = (f - 104 - i * 11) / 34; if (q > 0 && q < 1) l += blatt1(X + (zufall(i) - 0.5) * 900 * u + 40 * Math.sin(q * 8 + i), mische(YB - 300, Y + 30, q), 36, 200 * q + i * 60 + 60 * Math.sin(q * 9), WEISS, 5, 0.4); } this.laub.innerHTML = l;
    // dieselbe Person: pflanzt, geht zur Bank, steht dort still, während der Baum und ihr Bart wachsen, und setzt sich
    const g = 4, SX = this.SX, ruh = { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }] }, ST = 204, hockt = { huefte: [-6, -10], lehne: 38, kruemme: 12, mund: "ruhig", seh: [0.6, 0.8], kopf: { neig: 8 } }, xs = SX + 44;
    const drueckt = f => ({ ...hockt, arme: [{ zu: [X - 14, Y - 58 - 7 * Math.abs(Math.sin(f / 5)) * (f < 22 ? 1 : 0)], hand: "offen" }, { zu: [X + 2, Y - 72 - 7 * Math.abs(Math.cos(f / 5)) * (f < 22 ? 1 : 0)], hand: "offen" }] });
    const p = person(f, { x: X - 112, y: Y, blick: 90, g, wer: "", saat: 7, mund: "laecheln", ...ruh }, [["tu", 0, (s, f) => drueckt(f), 1], ["tu", 22, { ...ruh, mund: "laecheln", seh: [0.6, 0.6] }, 14], ["geh", 36, xs, { takt: 6 }], ["dreh", 94, 90, 9], ["tu", 102, { ...ruh, mund: "laecheln", seh: [0.8, 0.2] }, 10], ["tu", 124, { ...ruh, mund: "ruhig", seh: [0.8, -0.3], kopf: { neig: -5 } }, 16], ["tu", 166, { arme: [{ winkel: [8, 14] }, { winkel: [8, 14] }], kruemme: 9, lehne: 4, mund: "laecheln", seh: [0.8, -0.4], kopf: { neig: -4 } }, 18]]);
    let q = p; if (f >= ST) {
      const sitz = { ...p, x: SX, sitz: [SX, this.SY], beine: fuesse(xs, Y, 90, g), kruemme: 9, lehne: 0, arme: [{ winkel: [36, 30] }, { winkel: [40, 30] }] }, H0 = MENSCH.stelle(sitz).huefte, frei = { ...sitz, sitz: undefined, x: xs, huefte: [(SX - xs) / g, 29.7 - (Y - H0[1]) / g] }, u = gleit(f, ST, 20); delete frei.sitz;
      q = MENSCH.misch({ ...p, huefte: [0, 0], beine: sitz.beine }, frei, u); q.lehne = (q.lehne || 0) + 24 * Math.sin(Math.PI * u);
      if (f >= 262) q = { ...q, arme: [q.arme[0], { von: q.arme[1], nach: { winkel: [74 + 5 * Math.sin((f - 262) / 4), 62 + 9 * Math.sin((f - 262) / 4)], hand: "offen" }, t: gleit(f, 262, 12) }], mund: "froh", augen: "froh" };
    }
    // der Bart wächst: Das neue Merkmal wird von der Stirn abwärts sichtbar, der Rest der Figur ist derselbe
    const Kq = MENSCH.stelle(q).kopf[1], bart = [["", 0], ["vollbart", 118], ["langer-bart", 150]]; let fig = "";
    bart.forEach(([wer, ab], i) => { const u = i ? gleit(f, ab, 26) : 1; if (u <= 0 || (bart[i + 1] && f >= bart[i + 1][1] + 26)) return; const z = MENSCH.zeichne({ ...q, wer }); fig += u >= 1 ? z : `<clipPath id="p38a-c${i}"><rect x="0" y="0" width="1920" height="${r1(mische(Kq - 20, Kq + 60 + 110 * i, u))}"/></clipPath><g clip-path="url(#p38a-c${i})">${z}</g>`; });
    this.fig.innerHTML = fig;
    // ein Kind bringt den nächsten Setzling
    const ab = 196, gk = 3.1, Z = [1520, Y - 6]; let n = "", k = "";
    if (f >= ab) {
      const PFL = 256, trag = { arme: [{ winkel: [30, 56], hand: "faust" }, { winkel: [34, 54], hand: "faust" }] }, tief = { huefte: [6, -8], lehne: 34, kruemme: 14, kopf: { neig: 4 }, seh: [-0.4, 0.7], mund: "froh" }, kp = person(f, { x: 2010, y: Y, blick: 270, g: gk, wer: "pferdeschwanz", saat: 2, mund: "froh", ...trag }, [["geh", ab, Z[0] + 82, { takt: 6, mit: () => ({ ...trag, mund: "froh" }) }], ["tu", PFL, { ...tief, arme: [{ zu: [Z[0] + 14, Y - 42], hand: "faust" }, { zu: [Z[0] + 6, Y - 52], hand: "faust" }] }, 14], ["tu", PFL + 18, (s, f) => ({ ...tief, arme: [{ zu: [Z[0] + 4, Y - 48 - 6 * Math.abs(Math.sin(f / 4))], hand: "offen" }, { zu: [Z[0] + 14, Y - 38 - 6 * Math.abs(Math.cos(f / 4))], hand: "offen" }] }), 8]]);
      const e = gleit(f, PFL, 14), H = MENSCH.stelle(kp).haende[1], o = [mische(H[0], Z[0], e), mische(H[1] + 26, Z[1], e)], pfl = this.setzling(o[0], o[1], 1.05, mische(-6, 0, e) + 2 * Math.sin(f / 11), GRUEN);
      if (e > 0.3) n += `<path d="M${r1(Z[0] - 66 * e)},${Y + 8}Q${Z[0]},${r1(Y + 8 - 34 * e)} ${r1(Z[0] + 66 * e)},${Y + 8}Q${Z[0]},${r1(Y + 8 + 20 * e)} ${r1(Z[0] - 66 * e)},${Y + 8}Z" fill="url(#p38a-r)" stroke="${INK}" stroke-width="5"/>`;
      k = e > 0 ? pfl + n + MENSCH.zeichne(kp) : MENSCH.zeichne({ ...kp, arme: kp.arme.map((v, i) => i ? { ...v, haelt: true } : v), ding: pfl });
    }
    this.kind.innerHTML = k;
  }
};

/* ---- 765 Tütchen an der Schnur ----------------------------------------------
   Ein Samentütchen wird über den Zaun gereicht, hängt aber noch an einer Schnur, deren Ende die gebende Person festhält.
   Fassung „zurueck“: Das Tütchen kommt über den Zaun zurück, und das Bild darauf ist ein anderes. */
const kuchentuete = g => `<g transform="scale(${g})">${vieleck([[-34, -48], [34, -48], [38, 48], [-38, 48]], GRUEN, 5)}${vieleck([[-34, -48], [34, -48], [30, -26], [-30, -26]], WEISS, 5)}<path d="M-24,30V8L14,-6Q26,2 25,12V30Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-24,8Q0,14 25,12M-24,19Q0,24 25,21" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="3" cy="-9" r="6.5" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/></g>`;
const p38schnur = {
  n: 200, varianten: { standard: "die Schnur bleibt in der Hand", zurueck: "das Tütchen kommt verändert zurück" },
  baue(svg, v) {
    this.v = v; const Y = this.Y = 858; svg.innerHTML = grundflaeche("p38v-r") + `<g transform="translate(1640 160)">${sonne(58, 0.2)}</g><g transform="translate(330 190)">${wolke(9, WEISS, 5)}</g><g transform="translate(1130 130)">${wolke(7, WEISS, 5)}</g>` + wiese(Y, 21, { n: 0, tiefe: 130 });
    neu(svg, strich([...Array(16)].map((_, i) => bueschel(150 + (i % 8) * 92 + zufall(i) * 30, i < 8 ? Y - 44 : Y + 40, 0.8 + zufall(i) * 0.4)).join(""), 3, rund) + [...Array(6)].map((_, i) => vieleck([[1150 + i * 118, Y - 62], [1246 + i * 118, Y - 62], [1258 + i * 121, Y - 34], [1158 + i * 121, Y - 34]], "url(#p38v-r)", 3)).join(""));
    this.pf = neu(svg, ""); this.hinten = neu(svg, ""); const latte = x => vieleck([[x, Y + 4], [x, Y - 186], [x + 14, Y - 208], [x + 28, Y - 186], [x + 28, Y + 4]], WEISS, 5);
    // der Zaun steht zwischen den beiden, gereicht wird darüber
    neu(svg, viereck(872, Y - 150, 176, 18, WEISS, 5) + viereck(872, Y - 62, 176, 18, WEISS, 5) + [880, 924, 968, 1012].map(latte).join("")); this.vorn = neu(svg, "");
  },
  zeige(f) {
    const Y = this.Y, g = 4, zur = this.v === "zurueck", ueber = [960, Y - 262], D = 58, art = zur ? 1 : 0;
    this.pf.innerHTML = p38samen.pflanze(0, 330, Y - 16, 1, f).replaceAll("p38s-r", "p38v-r") + p38samen.pflanze(1, 1610, Y - 16, zur ? 1 : 0.02, f).replaceAll("p38s-r", "p38v-r") + (zur ? "" : `<path d="M1530,${Y - 2}Q1560,${Y - 26} 1610,${Y - 28}T1690,${Y - 2}Q1610,${Y + 20} 1530,${Y - 2}Z" fill="url(#p38v-r)" stroke="${INK}" stroke-width="5"/>`);
    const bild = zur ? kuchentuete : p38samen.tuetchen, tuete = (q, w = 0, m = 1.15) => `<g transform="translate(${r1(q[0])} ${r1(q[1])}) rotate(${r1(w)}) translate(0 ${r1(-D * m / 1.15)})">${bild(m)}</g>`;
    if (zur) {
      // von rechts herüber: anreichen, nehmen, ansehen
      const N = 44, reicht = gleit(f, 10, 16) * (1 - gleit(f, N + 6, 14)), nimmt = gleit(f, 24, 16), schaut = gleit(f, N + 10, 18), gross = 1.15 + 0.85 * gleit(f, N + 14, 18);
      const L = person(f, { x: 800, y: Y, blick: 90, g, wer: "dutt", saat: 3, mund: "ruhig", seh: [0.8, 0] }, [["tu", N + 34, { augen: "gross", brauen: "hoch", mund: "staunen" }, 8], ["tu", N + 74, { augen: "froh", brauen: undefined, mund: "lachen" }, 12]]);
      const R = person(f, { x: 1120, y: Y, blick: 270, g, wer: "vollbart", saat: 6, mund: "laecheln", seh: [0.8, 0] }, [["tu", N + 40, { mund: "froh", augen: "froh" }, 12]]);
      L.arme = [{ winkel: [8, 14] }, { von: { von: { winkel: [10, 16] }, nach: { zu: ueber, hand: "faust" }, t: nimmt }, nach: { zu: [928, Y - 246], hand: "faust" }, t: schaut, hand: nimmt > 0.6 ? "faust" : "offen" }]; L.lehne = 5 * nimmt * (1 - schaut); L.kopf = { neig: 5 * schaut + (f > N + 40 ? -4 : 0) };
      R.arme = [{ winkel: [8, 14] }, { von: { winkel: [34, 82], hand: "faust" }, nach: { zu: ueber, hand: "faust" }, t: reicht, hand: f > N + 4 && f < N + 22 ? "offen" : "faust" }]; if (f > N + 14) R.arme[1] = { von: { zu: ueber }, nach: { winkel: [10, 16] }, t: gleit(f, N + 6, 14) }; R.lehne = 5 * reicht;
      const sl = MENSCH.stelle(L), sr = MENSCH.stelle(R), h = f < N ? sr.haende[1] : sl.haende[1], t = tuete(h, 0, f < N ? 1.15 : gross);
      this.hinten.innerHTML = MENSCH.zeichne(R) + (f < N ? "" : MENSCH.zeichne(L)); this.vorn.innerHTML = f < N ? t + MENSCH.zeichne(L) : t; return;
    }
    // über den Zaun reichen; die andere Hand hält das Ende der Schnur
    const N = 40, reicht = gleit(f, 12, 16) * (1 - gleit(f, N + 4, 14)), nimmt = gleit(f, 22, 16), RUCK = 112, zug = f > RUCK ? Math.exp(-(f - RUCK) / 12) : 0, G = MENSCH.gang(f, { von: [1120, Y], bis: [1392, Y], ab: N + 26, g, takt: 10, schritt: 17 }), geht = f >= N + 26, da = f >= RUCK - 2;
    const L = person(f, { x: 800, y: Y, blick: 90, g, wer: "strohhut", saat: 3, mund: "laecheln", seh: [0.8, 0] }, [["tu", RUCK - 14, { mund: "gepresst", brauen: "tief" }, 8], ["tu", RUCK + 30, { mund: "laecheln", brauen: undefined }, 14]]);
    const HALT = [882, Y - 190], straff = f > RUCK ? 1 : 0; L.lehne = 5 * reicht - 7 * straff * (1 - Math.exp(-(f - RUCK) / 5));
    L.arme = [{ zu: [HALT[0] - 34 * reicht + 6 * straff, HALT[1] + 4], hand: "faust" }, { von: { winkel: [30, 84], hand: "faust" }, nach: { zu: ueber, hand: "faust" }, t: reicht, hand: "faust" }]; if (f > N + 4) L.arme[1] = { von: { zu: ueber, hand: "offen" }, nach: { zu: [HALT[0] - 22, HALT[1] + 12], hand: "faust" }, t: gleit(f, N + 4, 20), hand: f < N + 16 ? "offen" : "faust" };
    let R = { x: 1120, y: Y, g, wer: "vollbart", lid: MENSCH.lid(f, 6), seh: [0.8, 0], mund: "laecheln" };
    const hin = MENSCH.weich((f - N - 12) / 14), her = MENSCH.weich((f - RUCK - 14) / 14), holt = gleit(f, N + 1, 11);
    if (geht && !da) R = { ...R, ...G, blick: 90 }; else R = { ...R, x: da ? G.x : 1120, beine: MENSCH.stand(da ? G.x : 1120, Y, da ? 90 + 180 * her : 270 - 180 * hin, g), lehne: (da ? -9 * zug : 5 * nimmt * (1 - holt)) };
    const armR = f < N + 1 ? { von: { winkel: [10, 16] }, nach: { zu: ueber, hand: "faust" }, t: nimmt, hand: nimmt > 0.7 ? "faust" : "offen" } : f < RUCK - 10 ? { von: { zu: ueber, hand: "faust" }, nach: { winkel: [34, 78], hand: "faust" }, t: holt, hand: "faust" } : null;
    R.arme = [{ winkel: [8, 14] }, armR || { winkel: [34, 78], hand: "faust" }];
    // beim Ruck bleibt das Tütchen hinten, der Arm wird lang
    if (f >= RUCK - 10) { const p = gleit(f, RUCK - 6, 7), ziel = [G.x - 104 * p + 8 * zug * Math.sin(f), Y - 236 - 6 * p]; R.arme = [{ winkel: [8, 14] }, { von: { winkel: [34, 78], hand: "faust" }, nach: { zu: ziel, hand: "faust" }, t: p, hand: "faust" }]; }
    R = da ? MENSCH.wendet({ ...R, augen: "gross", brauen: her > 0.6 ? "skeptisch" : "hoch", mund: her > 0.6 ? "schief" : "staunen" }, 90, 270, her) : geht ? R : MENSCH.wendet(R, 270, 90, hin);
    const sl = MENSCH.stelle(L), sr = MENSCH.stelle(R), hl = sl.haende[0], h = f < N ? sl.haende[1] : sr.haende[1], T = [h[0], h[1] - 6], weit = Math.hypot(T[0] - hl[0], T[1] - hl[1]), durch = Math.max(0, 190 - Math.max(0, weit - 90) * 0.42) * (f > RUCK - 4 ? 0 : 1) + (f > RUCK - 4 ? 16 * zug * Math.cos((f - RUCK) * 1.4) : 0);
    const oben = [960, Math.min(Y - 214, (hl[1] + T[1]) / 2 + durch)], faden = f < N ? `M${r1(hl[0])},${r1(hl[1])}Q${r1((hl[0] + T[0]) / 2)},${r1((hl[1] + T[1]) / 2 + 110)} ${r1(T[0])},${r1(T[1])}` : `M${r1(hl[0])},${r1(hl[1])}Q${r1((hl[0] + oben[0]) / 2)},${r1((hl[1] + oben[1]) / 2 + durch * 0.4)} ${oben[0]},${r1(oben[1])}Q${r1((oben[0] + T[0]) / 2)},${r1((oben[1] + T[1]) / 2 + durch * 0.7)} ${r1(T[0])},${r1(T[1])}`;
    const ende = `<path d="M${r1(hl[0])},${r1(hl[1])}q-16,26 -6,52" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`, t = tuete(h, f >= RUCK - 6 ? -14 * gleit(f, RUCK - 6, 7) : 0);
    this.hinten.innerHTML = MENSCH.zeichne(L) + (f >= N ? MENSCH.zeichne({ ...R, ding: t }) : ""); this.vorn.innerHTML = strich(faden, 5, rund) + ende + (f < N ? t + MENSCH.zeichne(R) : "");
  }
};

/* ---- 841 Halber Schirm ----------------------------------------------------------- */
const p38halb = {
  n: 310,
  baue(svg) { const Y = 880; svg.innerHTML = grundflaeche("p38q-r") + wetter([[250, 60, 96], [390, 104, 104], [560, 62, 124], [730, 108, 112], [900, 58, 128], [1070, 104, 116], [1240, 62, 126], [1400, 106, 108], [1560, 66, 112], [1690, 92, 84]], "url(#p38q-r)") + NATUR.platte(150, 1790, Y - 8, { tiefe: 130 }) + "<g></g>"; this.g = svg.lastElementChild; },
  // eine Hälfte: Stock und das Tuch auf der Seite s, an der Schnittkante glatt; (0, 0) ist die Hand
  haelfte(s, w = 0) {
    const L = 372, R = 350, T = 168, z = [0, 0.34, 0.68, 1].map(k => [s * R * k, -L + T - 8 * (1 - k)]); let saum = ""; for (let i = 2; i >= 0; i--) saum += `Q${r1((z[i][0] + z[i + 1][0]) / 2)},${r1(z[i][1] - 34)} ${r1(z[i][0])},${r1(z[i][1])}`;
    return `<g transform="rotate(${r1(w)})">` + `<path d="M${s * 5},${-L - 26}V62q0,30 ${s * 24},30q${s * 22},0 ${s * 22},-22" fill="none" stroke="${INK}" stroke-width="13"/><path d="M${s * 5},${-L - 22}V62q0,30 ${s * 24},30q${s * 22},0 ${s * 22},-20" fill="none" stroke="${WEISS}" stroke-width="4"/><path d="M0,${-L}C${s * 190},${-L - 4} ${s * (R - 20)},${-L + 70} ${s * R},${-L + T}${saum}Z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + `<path d="M${s * 6},${-L + 8}C${s * 74},${-L + 30} ${s * 112},${-L + 90} ${z[1].map(r1)}M${s * 6},${-L + 6}C${s * 140},${-L + 16} ${s * 224},${-L + 80} ${z[2].map(r1)}" fill="none" stroke="${WEISS}" stroke-width="4"/></g>`;
  },
  zeige(f) {
    const Y = 930, GF = 4.2, XA = 850, XM = 960, KLICK = 240, GEHT = 118, hoch = Y - 232, L = 372, R = 350, T = 168;
    // links: eine Hälfte trocken, die andere nass; der Blick geht hinüber
    const rueck = gleit(f, KLICK - 26, 22), sa = mische(XA + 78, XM, rueck), wA = (-13 + 1.4 * Math.sin(f * 0.09)) * (1 - rueck), arm = x => ({ arme: [{ winkel: [8, 14] }, { zu: [x + 8, hoch + 6], hand: "faust" }] });
    const pa = person(f, { x: XA, y: Y, blick: 0, g: GF, wer: "locs", saat: 3, mund: "gerade", ...arm(sa) }, [["tu", 24, { seh: [0.9, 0.1], brauen: "hoch", mund: "klein", kopf: { neig: 4 } }, 9], ["tu", 58, { seh: [-0.9, 0.1], brauen: "hoch", mund: "laecheln", kopf: { neig: -4 } }, 9], ["tu", 92, { seh: [0.9, 0.2], brauen: "skeptisch", mund: "schief", kopf: { neig: 5 } }, 9], ["tu", GEHT + 34, { seh: [0.9, 0], augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: 0 } }, 8], ["tu", KLICK - 14, { augen: "punkt", brauen: undefined, mund: "laecheln" }, 8], ["tu", KLICK + 6, { seh: [0, 0], augen: "froh", mund: "froh" }, 10]]); pa.arme = arm(sa).arme;
    // rechts kommt die andere Hälfte
    const kommt = f >= GEHT, arme2 = q => [{ zu: [q, hoch + 6], hand: "faust" }, { winkel: [8, 14] }]; let pb = null, sb = 0;
    if (kommt) { pb = person(f, { x: 2060, y: Y, blick: 270, g: GF, wer: "halboffen", saat: 8, mund: "laecheln" }, [["geh", GEHT, 1070, { blick: 270, takt: 7 }], ["dreh", KLICK - 14, 0, 12], ["tu", KLICK + 6, { augen: "froh", mund: "froh" }, 10]]); sb = Math.max(XM, mische(pb.x - 74, XM, gleit(f, KLICK - 12, 12))); if (f > KLICK) sb = XM; pb.arme = [arme2(sb + 4)[0], (pb.arme || [])[1] || { winkel: [8, 14] }]; }
    const zu = f >= KLICK, stoss = zu ? 5 * Math.exp(-(f - KLICK) / 7) * Math.sin((f - KLICK) * 0.9) : 0, HA = `<g transform="translate(${r1(sa)} ${hoch})">${this.haelfte(-1, wA + stoss)}</g>`, HB = kommt ? `<g transform="translate(${r1(sb)} ${hoch})">${this.haelfte(1, zu ? stoss : 1.5 * Math.sin(f * 0.4))}</g>` : "";
    let s = mitDing(pa, 1, () => HA) + (pb ? mitDing(pb, 0, () => HB) : "");
    // geschlossen: eine Spange hält beide Hälften zusammen
    if (f >= KLICK + 2) { const u = plopp(f, KLICK + 2, 9); s += `<g transform="translate(${XM} ${hoch - L - 2}) scale(${r1(u * 10) / 10})">${viereck(-26, -16, 52, 32, GRUEN, 5)}</g>`; if (f < KLICK + 14) s += [0, 1, 2, 3, 4].map(i => { const a = Math.PI * (1.1 + 0.2 * i), q = 44 + 3 * (f - KLICK); return strich(`M${r1(XM + q * Math.cos(a))},${r1(hoch - L + q * Math.sin(a))}l${r1(24 * Math.cos(a))},${r1(24 * Math.sin(a))}`, 5); }).join(""); }
    // Regen: das Tuch hält ihn auf, sonst trifft er Kopf und Schulter
    const tuch = (x, m, q, w = 0) => { const k = Math.tan(w * Math.PI / 180), d = q * (x - m - L * k) / R; return d < 0 || d > 1 ? null : hoch - L + T * d * d + q * d * R * k - 4; }, leib = (x, m) => { const d = Math.abs(x - m); return d < 70 ? Y - 408 + 70 - Math.sqrt(4900 - d * d) : null; };
    const dach = x => tuch(x, sa, -1, wA) ?? (kommt ? tuch(x, sb, 1) : null) ?? leib(x, pa.x) ?? (pb ? leib(x, pb.x) : null) ?? (x > 170 && x < 1770 ? Y + 40 * zufall(Math.floor(x * 3)) - 10 : 1130);
    s += regen(f, 110, 1810, 190, dach, 130, { weg: 760 });
    // an der nassen Hälfte läuft das Wasser herunter
    const rinnt = (m, q, bis) => { for (let i = 0; i < 4; i++) { const t = (f + i * 13) % 52, y = Y - 226 + 5 * t; if (f < bis + i * 6 && t > 6 && y < Y - 60) s += tropfen(m + q * (58 + 11 * (i % 2)), y, 8, WEISS, 3.5); } }; rinnt(pa.x, 1, KLICK); if (pb && f > KLICK - 24) rinnt(pb.x, -1, KLICK);
    this.g.innerHTML = s;
  }
};

Object.assign(EFFEKTE, { p38giesskanne, p38scheuche, p38samen, p38kompost, p38blitz, p38prozent, p38hahn, p38wurzeln, p38stoff, p38baum });
Object.assign(EFFEKTE, { p38schnur, p38giesskanne, p38scheuche, p38samen, p38kompost, p38blitz, p38prozent, p38hahn, p38wurzeln, p38stoff, p38baum, p38halb });
}
