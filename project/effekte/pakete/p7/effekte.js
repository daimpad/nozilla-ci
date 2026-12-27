/* Paket 7: KI. Neun Entwürfe, Prototyp, nicht Teil des CI.
   Bauweise siehe pipeline/LIESMICH.md, Figurenbilder aus quelle.py und posen.py. */
"use strict";
{
const K = "p7", HER = 332;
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

/* ---- 61 Papagei im Rechner ---- */
const papageiRechner = {
  n: 246,
  baue(svg) {
    const B = this.B = 900;
    svg.innerHTML = papierfrei("p7p-r") + boden(110, 1810, B, 130) + `<defs><clipPath id="p7p-c"><rect x="742" y="112" width="996" height="576"/></clipPath></defs>
      ${flaeche([[1160, 730], [1320, 730], [1342, B - 26], [1138, B - 26]], "url(#p7p-r)", 5)}${rechteck(1030, B - 30, 420, 34, WEISS, 5)}
      <rect x="714" y="84" width="1080" height="660"/>${rechteck(700, 70, 1080, 660, INK, 7)}${rechteck(740, 110, 1000, 580, PAPIER, 5)}<rect x="1690" y="704" width="44" height="12" fill="${WEISS}"/>
      <g clip-path="url(#p7p-c)">${rechteck(730, 636, 1020, 16, WEISS, 5)}<g></g><g></g></g><g></g><g></g>`;
    const k = [...svg.children].slice(-3); [this.vogel, this.blasen] = [...k[0].children].slice(-2); [this.ruf, this.f] = k.slice(1);
    // Einsätze des Papageis: Beginn, Folge der Zeichen
    this.p = [[70, "ABC"], [98, "BCA"], [120, "CAB"], [138, "ACB"], [154, "BAC"], [170, "CBACBA"]];
  },
  drei: (t, x, y, g) => [...t].map((c, i) => { const u = x + (i - (t.length - 1) / 2) * g * 1.55, r = g / 2; return c === "A" ? `<path d="M${r1(u - r)},${r1(y + r)}h${r1(g)}L${r1(u)},${r1(y - r)}Z"/>` : c === "B" ? `<rect x="${r1(u - r * 0.88)}" y="${r1(y - r * 0.8)}" width="${r1(g * 0.88)}" height="${r1(g * 0.88)}"/>` : strich(`M${r1(u - r)},${r1(y + r * 0.2)}q${r1(r / 2)},${r1(-g)} ${r1(r)},0t${r1(r)},0`, g * 0.24); }).join(""),
  /* Auge des Papageis: Pupille wandert, das Lid kommt von oben */
  auge: (x, y, r, sx, sy, lid, w) => { const p = r * .46, h = -r + 2 * r * lid, b = Math.sqrt(Math.max(r * r - h * h, 0)); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/><circle cx="${r1(x + sx * (r - p - 1))}" cy="${r1(y + sy * (r - p - 1))}" r="${r1(p)}"/><circle cx="${r1(x + sx * (r - p - 1) + p * .35)}" cy="${r1(y + sy * (r - p - 1) - p * .35)}" r="${r1(p * .3)}" fill="${WEISS}"/>` + (lid > .04 ? `<path d="M${(x - b).toFixed(2)},${(y + h).toFixed(2)}A${r},${r} 0 ${lid > .5 ? 1 : 0} 1 ${(x + b).toFixed(2)},${(y + h).toFixed(2)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` : ""); },
  zeige(f) {
    // Die Figur spricht vor, der Papagei plappert immer schneller nach
    const g = 4.6, X = 370, B = this.B, rel = (x, y) => [X + x * g, B - y * g], red = f >= 12 && f < 56 ? Math.sin(f * .5) : 0;
    const p = spiel(f, { x: X, y: B, g, blick: 45, mund: "laecheln" }, [
      [6, 10, { arme: [{ winkel: [38, 62], hand: "offen" }, {}], mund: "sprechen" }],
      [56, 12, { arme: [{ winkel: [24, 105] }, { winkel: [30, 100] }], mund: "lachen", augen: "froh" }],
      [122, 12, { arme: [{}, {}], mund: "gerade", augen: "punkt", brauen: "hoch" }],
      [150, 14, { arme: [{ zu: rel(13, 66), hand: "faust" }, { winkel: [30, 80] }], mund: "schief", brauen: "skeptisch", augen: "halb", kopf: { neig: 5 } }]]);
    if (red) { p.arme = [{ winkel: [38 + 7 * red, 62 + 9 * red], hand: "offen" }, {}]; p.mund = f % 8 < 4 ? "sprechen" : "o"; if (f < 18) p.arme[0] = { von: {}, nach: p.arme[0], t: MENSCH.weich((f - 6) / 12) }; }
    setze(this.f, MENSCH.zeichne(p));
    const a = plopp(f, 14) * (1 - weg(f, 58, 8));
    setze(this.ruf, a > 0.03 ? `<g transform="translate(${X + 78} ${B - 395}) scale(${a.toFixed(3)})">${blase(60, -210, 190, 92, 5)}${this.drei("ABC", 60, -210, 66)}</g>` : "");
    // Papagei: groß in der Mitte, hört hin, plappert, verdreht vor Eifer die Augen, sieht am Ende ganz zufrieden aus dem Bild
    const s = this.p.filter(q => f >= q[0]), spricht = s.some(q => f - q[0] < 4 * q[1].length), auf = spricht ? Math.min(3, Math.round(1.6 + 1.6 * Math.sin((f - 64) * 1.5))) : 0;
    const vorn = f >= 210, bildNr = f >= 216 ? 4 : f >= 213 ? 6 : f >= 210 ? 5 : auf;
    const hoert = f < 64, zw = [30, 88, 131, 222].some(t => f >= t && f < t + 6) ? 1 : 0;
    const blick = hoert ? [-.9, .15] : vorn ? [mische(-.2, .75 * Math.sin((f - 216) * .16), f > 216 ? 1 : 0), .1] : spricht ? [-.55 + .45 * Math.sin(f * .33), -.45 + .4 * Math.cos(f * .33)] : [-.9, .2];
    const lid = zw || (hoert ? .12 : vorn ? .3 : f > 168 ? 0 : spricht ? .22 : .34), nick = (hoert && f > 10 ? 3.5 : spricht ? 2.5 : 1) * Math.sin(f * (spricht ? .55 : .3));
    const w = 1.05; let n = 0;
    const bild = SPUR["p7-papagei"][bildNr].replace(/stroke-width="([\d.]+)"/g, (_, q) => `stroke-width="${(q * 0.41).toFixed(2)}"`).replace(/<g data-auge="1">([\s\S]*?)<\/g>/g, (_, t) => { const m = t.match(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)"/), sp = vorn && f >= 216 ? 1 : -1; n++; return this.auge(+m[1], +m[2], +m[3], blick[0] * (bildNr === 4 ? 1 : sp), blick[1], lid, w); });
    setze(this.vogel, bild); schiebe(this.vogel, mische(1400, 1454, weg(f, 206, 12)), 634, ` rotate(${r1(nick)}) scale(4.8)`);
    // Die Blasen stehen im Rechner untereinander, die neueste unten; jede Spitze zeigt auf den Schnabel
    const S = [1275, 455];
    setze(this.blasen, s.map(([ab, t], k) => {
      const q = plopp(f, ab, 7), neuer = this.p.slice(k + 1).reduce((m, e) => m + weg(f, e[0], 9), 0), y = 578 - 98 * neuer, b = 66 * t.length + 24, x1 = 1160, e = [S[0] - x1, S[1] - y], l = Math.hypot(...e), lang = 78 - 46 * weg(f, 204, 10), sp = [e[0] / l * lang, e[1] / l * lang], ay = Math.max(-26, Math.min(26, sp[1] * .5));
      return y < 40 ? "" : `<g transform="translate(${x1} ${r1(y)}) scale(${q.toFixed(3)})"><path d="M0,-38H${-b}V38H0V${r1(Math.min(ay + 13, 38))}L${r1(sp[0])},${r1(sp[1])}L0,${r1(ay - 13)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${this.drei(t, -b / 2, 0, 42)}</g>`;
    }).join(""));
  }
};

/* ---- 62 Sechster Finger ---- */
const sechsterFinger = {
  n: 234,
  baue(svg) {
    svg.innerHTML = papier("p7f-r") + "<g></g><g></g><g></g><g></g><g></g>";
    [this.strahl, this.hand, this.zahl, this.zeiger, this.frage] = [...svg.children].slice(-5);
    // Finger der offenen Hand: Wurzel, Winkel, Länge, Breite (Daumen zuerst)
    this.finger = [[-150, 60, -52, 235, 84], [-128, -92, -17, 262, 76], [-46, -124, -7, 300, 78], [40, -128, 3, 306, 78], [124, -106, 13, 272, 74], [186, -44, 27, 214, 68]];
    this.takt = [72, 90, 108, 126, 144, 164];
  },
  /* offene Hand, Mitte des Handtellers bei (0, 0); kr: Krümmung je Finger, 0 gestreckt bis 1 eingeklappt */
  zeichneHand(kr, wackel) {
    const zuege = this.finger.map(([x, y, w, l, b], i) => {
      const a = (w + wackel[i]) * Math.PI / 180, k = kr[i], L = l * (1 - 0.62 * k), q = (i ? 0.16 : 0.24) * (1 - k), n = [Math.sin(a), -Math.cos(a)], m = [Math.sin(a + (i ? -q * 0.2 : q)), -Math.cos(a + (i ? -q * 0.2 : q))];
      const p1 = [x + n[0] * L * 0.52, y + n[1] * L * 0.52], p2 = [p1[0] + m[0] * L * 0.48, p1[1] + m[1] * L * 0.48];
      return [[x, y], p1, p2, b, m];
    });
    const teller = `M-168,-60Q-140,-150 -40,-150H120Q222,-140 222,-30Q222,110 150,176L128,640H-104L-124,190Q-196,110 -190,40Z`;
    let s = zuege.map(([a, b, c, w]) => zug([a, b, c], w + 13, INK)).join("") + `<path d="${teller}" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + zuege.map(([a, b, c, w]) => zug([a, b, c], w - 1, WEISS)).join("");
    return s;
  },
  zeige(f) {
    const hoch = weg(f, 2, 22) + 0.05 * feder(f, 24, 7, 0.5) * (f > 24) - 0.13 * weg(f, 182, 16) - 0.87 * weg(f, 216, 18), X = 880, Y = 1300 - 640 * hoch;
    const kr = [0, 0, 0, 0, 0, 0], w = [0, 0, 0, 0, 0, 0];
    this.takt.forEach((t, i) => { const q = f - t; if (q >= 0 && q < 14) { w[i] = 7 * Math.sin(q * 1.1) * (1 - q / 14); kr[i] = 0.16 * Math.sin(Math.PI * Math.min(q / 8, 1)); } });
    const scham = weg(f, 184, 16); kr.forEach((_, i) => { kr[i] += scham * [0.25, 0.42, 0.5, 0.5, 0.44, 0][i]; });
    if (f >= 184) w[5] = 9 * Math.sin((f - 184) * 0.55) * (1 - anteil(f, 184, 26));
    const stolz = f >= 26 && f < 64 ? 2.2 * Math.sin((f - 26) * 0.33) : 0;
    setze(this.hand, this.zeichneHand(kr, w)); schiebe(this.hand, X, Y, ` rotate(${r1(stolz + 5 * scham)})`);
    // Stolz: Strahlen und Häkchen
    const an = plopp(f, 26) * (1 - weg(f, 58, 7)), p = f % 12 < 6 ? 0 : 14;
    setze(this.strahl, an > 0.03 && f >= 30 ? strahlen(X + 20, 600, 470 + p, 570 + p, Math.PI * 1.03, Math.PI * 1.97, 11, 12) : "");
    let z = an > 0.03 ? `<g transform="translate(1500 640) scale(${an.toFixed(3)})"><rect x="-76" y="-76" width="180" height="180"/>${rechteck(-90, -90, 180, 180, GRUEN, 9)}${haken(0, 8, 124, 24)}</g>` : "";
    // Strichliste: fünf, dann einer zu viel
    const n = this.takt.filter(t => f >= t).length;
    if (n && f < 222) { let d = ""; for (let i = 0; i < Math.min(n, 4); i++) d += `M${250 + i * 46},300l${i % 2 ? -6 : 6},150`; if (n > 4) d += "M222,424L420,322"; z += strich(d, 15, RUND); if (n > 5) z += strich(`M500,${r1(300 - 60 * (1 - plopp(f, 164, 8)))}l5,150`, 26, RUND); }
    setze(this.zahl, z);
    // Die zweite Hand zählt nach
    const spitzen = this.finger.map(([x, y, a, l]) => [X + x + Math.sin(a * Math.PI / 180) * (l + 78), Y + y - Math.cos(a * Math.PI / 180) * (l + 78)]);
    let l = [[0, 1, 2350, 60], ...this.takt.map((t, i) => [t - 13, 13, spitzen[i][0] + 8, spitzen[i][1] - 6]), [176, 8, spitzen[5][0] + 130, spitzen[5][1] - 120], [196, 20, 2400, 40]];
    const [zx, zy] = lauf(l, f), tipp = this.takt.reduce((s, t) => s + (f >= t - 4 && f < t + 3 ? 12 * Math.sin(Math.PI * (f - t + 4) / 7) : 0), 0);
    setze(this.zeiger, handZeichnen({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", x: zx - tipp * 0.6, y: zy + tipp, g: 0.72, dreh: -142, strich: 7 }).ganz);
    const q = plopp(f, 180, 10) * (1 - weg(f, 218, 8));
    setze(this.frage, q > 0.01 ? `<g transform="translate(330 760) rotate(${r1(5 * Math.sin((f - 180) * 0.2))}) scale(${q.toFixed(3)})">${zeichen("?", 0, 0, 330)}</g>` : "");
  }
};

/* ---- 63 Blick unter die Haube ---- */
const motorhaube = {
  n: 216,
  baue(svg) {
    const s = this.s = 4.6, R = "url(#p7h-r)";
    svg.innerHTML = papier("p7h-r") + `<g transform="translate(850 300)"></g><g></g>`;
    const w = svg.lastElementChild.previousElementSibling, P = (...q) => q.map(x => ipw(...x, s));
    // Wagen: r nach rechts vorn (Kühler), l nach links vorn (Seite)
    const rad = (r, l) => { const [x, y] = ipw(r, l, 15, s); return `<g transform="matrix(1 .5 0 1 ${r1(x)} ${r1(y)})"><circle r="70" fill="${INK}"/><circle r="50" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle r="17" fill="${INK}"/></g>`; };
    const L = 4.4, V = 6.6, M = 3.7, U = 14, O = 46;
    this.P = P; this.L = L; this.V = V; this.M = M; this.O = O;
    w.innerHTML = `<g class="hinten">
      ${flaeche(P([M, 0, U], [V, 0, U], [V, L, U], [M, L, U]), INK, 5)}
      ${flaeche(P([M, 0, O], [M, L, O], [M, L, U], [M, 0, U]), R, 5)}
      ${flaeche(P([M, 0, O], [V, 0, O], [V, 0, U], [M, 0, U]), R, 5)}</g>
      <g class="akten"></g>
      <g class="vorn">
      ${flaeche(P([0, L, U], [V, L, U], [V, L, O], [0, L, O]), R, 5)}
      ${flaeche(P([V, 0, U], [V, L, U], [V, L, O], [V, 0, O]), WEISS, 5)}
      ${flaeche(P([0, 0, O], [M, 0, O], [M, L, O], [0, L, O]), WEISS, 5)}
      ${flaeche(P([0.45, L - 0.2, O], [M, L - 0.2, O], [M - 0.75, L - 0.35, 76], [1, L - 0.35, 76]), R, 5)}
      ${flaeche(P([M, 0.2, O], [M, L - 0.2, O], [M - 0.75, L - 0.35, 76], [M - 0.75, 0.35, 76]), WEISS, 5)}
      ${flaeche(P([1, 0.35, 76], [M - 0.75, 0.35, 76], [M - 0.75, L - 0.35, 76], [1, L - 0.35, 76]), WEISS, 5)}
      ${flaeche(P([M - 0.1, 0.55, 50], [M - 0.1, L - 0.55, 50], [M - 0.68, L - 0.65, 72], [M - 0.68, 0.65, 72]), PAPIER, 3.5)}
      ${flaeche(P([0.82, L - 0.2, 50], [1.78, L - 0.2, 50], [1.78, L - 0.33, 72], [1.18, L - 0.33, 72]), PAPIER, 3.5)}${flaeche(P([1.98, L - 0.2, 50], [3.4, L - 0.2, 50], [2.85, L - 0.33, 72], [1.98, L - 0.33, 72]), PAPIER, 3.5)}
      ${strich(`M${ecken(P([1.9, L, U], [1.9, L, O]))}M${ecken(P([3.55, L, U], [3.55, L, O]))}`, 3.5)}${strich(`M${ecken(P([3.05, L, 38], [3.35, L, 38]))}`, 5)}${flaeche(P([0, L, 34], [0.3, L, 34], [0.3, L, 41], [0, L, 41]), WEISS, 3.5)}
      ${rad(1.2, L)}${rad(5.4, L)}<g class="gesicht"></g></g><g class="haube"></g><g class="blaetter"></g>`;
    const q = c => w.querySelector("." + c);
    [this.akten, this.gesicht, this.haube, this.bl] = ["akten", "gesicht", "haube", "blaetter"].map(q); this.fig = svg.lastElementChild;
    // Drei Stapel alter Akten im Motorraum, hinten zuerst
    let a = "";
    for (const [r, l, z, g] of [[4.05, 0.35, 24, 1.05], [4.05, 0.35, 42, 1.05], [4.2, 2.0, 24, 1.05], [4.2, 2.0, 42, 1.05], [4.2, 2.0, 60, 1.05], [5.35, 0.9, 20, 1.05], [5.35, 0.9, 38, 1.05], [5.2, 2.75, 18, 1.05], [5.2, 2.75, 36, 1.05]]) { const [x, y] = ipw(r, l, z, s); a += `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${TEILE["p7-akten"].replaceAll("server-raster", "p7h-r")}</g>`; }
    this.stapel = a;
    const z = ipw(7.0, 5.85, 0, s); this.ziel = [850 + z[0], 300 + z[1]];
  },
  zeige(f) {
    const { s, P, L, V, M, O } = this, stoss = weg(f, 24, 14) * .22, auf = f < 38 ? stoss : .22 + .78 * MENSCH.weich((f - 36) / 20) + 0.05 * feder(f, 56, 6, 0.7) * (f > 56), phi = auf * 1.18;
    // Haube: Gelenk an der Scheibe, Vorderkante hebt sich; die Figur stemmt sie an, dann springt sie auf
    const T = V - M, h = (t, l, d = 0) => [M + T * t * Math.cos(phi) - d * Math.sin(phi) / 24, l, O + 24 * T * t * Math.sin(phi) * 0.92 + d];
    const [cx, cy] = ipw(...h(0.52, L / 2, 3), s), a = ipw(...h(0.52, L / 2 - 1, 3), s), b = ipw(...h(0.17, L / 2, 3), s), mx = [(a[0] - cx) / 100, (a[1] - cy) / 100, (b[0] - cx) / 100, (b[1] - cy) / 100].map(v => v.toFixed(3)).join(" ");
    setze(this.haube, flaeche(P(h(0, 0), h(1, 0), h(1, L), h(0, L)), WEISS, 5) + flaeche(P(h(1, 0), h(1, L), h(1, L, 3.5), h(1, 0, 3.5)), WEISS, 5) + flaeche(P(h(0, L), h(1, L), h(1, L, 3.5), h(0, L, 3.5)), "url(#p7h-r)", 5) + (auf < 0.3 ? flaeche(P(h(0, 0, 3.5), h(1, 0, 3.5), h(1, L, 3.5), h(0, L, 3.5)), WEISS, 5) + `<g transform="matrix(${mx} ${r1(cx)} ${r1(cy)})">${stern(0, 0, 92, GRUEN, 5)}</g>` : ""));
    const raus = weg(f, 46, 16);
    setze(this.akten, auf > 0.02 ? this.stapel : ""); schiebe(this.akten, 0, (1 - Math.min(raus, 1)) * 70 - 9 * feder(f, 62, 5, 0.9) * (f > 62));
    // Gesicht am Kühler: Scheinwerfer als Augen, erst zufrieden, dann ertappt
    const weit = f >= 54, blinz = [12, 110, 156, 196].some(t => f >= t && f < t + 5), blick = weit ? 9 : 0;
    const auge = l => { const [x, y] = ipw(V, l, 33, s); return `<g transform="matrix(1 -.5 0 1 ${r1(x)} ${r1(y)})"><circle r="33" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${blinz ? strich("M-30,0H30", 5) : `<circle cx="${-blick}" cy="${weit ? 8 : 0}" r="${weit ? 11 : 17}"/>`}</g>`; };
    const [mxx, my] = ipw(V, L / 2, 22, s);
    setze(this.gesicht, auge(0.85) + auge(L - 0.85) + `<g transform="matrix(1 -.5 0 1 ${r1(mxx)} ${r1(my)})">${weit ? strich("M-52,8q13,-18 26,0t26,0t26,0t26,0", 5) : `<path d="M-60,-14H60L44,18H-44Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${strich("M-24,-14V18M0,-14V18M24,-14V18", 3.5)}`}</g>`);
    // Aus dem Motorraum fliegen lose Blätter
    let bl = "";
    for (let i = 0; i < 9; i++) { const t = anteil(f, 52 + 3 * i, 70); if (t <= 0 || t >= 1) continue; const [x, y] = ipw(5.1, 1.6, 50, s); bl += `<g transform="translate(${r1(x + (zufall(i) - 0.3) * 1000 * t + 26 * Math.sin(t * 9 + i))} ${r1(y - 460 * (0.7 + 0.5 * zufall(i + 20)) * 4 * t * (1 - t) * 0.8 + 900 * t * t)})">${blatt(zufall(i + 4) * 6 + t * 3, t * 9 + i, 1.05)}</g>`; }
    setze(this.bl, bl);
    const [X, Y] = this.ziel, g = 4.2, k = ipw(...h(.93, L, -1), s), K = [850 + k[0], 300 + k[1]], k2 = ipw(...h(.62, L, -1), s), K2 = [850 + k2[0], 300 + k2[1]];
    const last = f >= 14 && f < 38 ? Math.sin(Math.PI * anteil(f, 14, 24)) : 0;
    const oben = { arme: [{ winkel: [118, 24], hand: "offen", lage: "hinten" }, { winkel: [118, 24], hand: "offen", lage: "hinten" }] };
    const p = spiel(f, { x: X, y: Y, g, blick: 215 }, [
      [2, 22, { arme: [{ zu: K2, hand: "offen", lage: "hinten" }, { zu: K, hand: "offen", lage: "hinten" }] }],
      [38, 8, oben], [66, 12, { arme: [{}, {}] }], [84, 14, { blick: 360, augen: "gross", brauen: "hoch", mund: "klein" }],
      [106, 14, { arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], brauen: "sorge", mund: "schief", augen: "punkt", kopf: { neig: 7 } }],
      [152, 14, { arme: [{ winkel: [18, 84], hand: "offen" }, { winkel: [18, 84], hand: "offen" }], kopf: { neig: -5 } }]]);
    p.huefte = [0, 4 * last];
    setze(this.fig, MENSCH.zeichne(p));
  }
};

/* ---- 93 Orakel mit Kleingedrucktem ---- */
const orakel = {
  n: 234,
  baue(svg) {
    const s = this.s = 3.25, R = "url(#p7o-r)";
    svg.innerHTML = papier("p7o-r") + `<g transform="translate(840 330)">${kasten(0, 0, -12, 10, 7, 12, s, R, PAPIER)}<g></g><g></g><g></g><g></g><g></g></g>`;
    const w = svg.lastElementChild; [this.streif, this.saeule, this.fig, this.wort, this.fall] = [...w.children].slice(-5);
    // Säule: Stufen, kannelierter Schaft, Kapitell, darauf der Kopf
    const r = 1.2, l = 2.2, a = 3, P = (...q) => ecken(q.map(x => ipw(...x, s))), M = this.M = l + a / 2; let rillen = "";
    for (let i = 1; i < 7; i++) { const u = 0.35 + i * 2.3 / 7; rillen += `M${P([r + a - 0.35, l + u, 22])}L${P([r + a - 0.35, l + u, 74])}M${P([r + u, l + a - 0.35, 22])}L${P([r + u, l + a - 0.35, 74])}`; }
    this.saeule.innerHTML = kasten(r - 0.35, l - 0.35, 0, a + 0.7, a + 0.7, 16, s, R, WEISS, WEISS, 5) + kasten(r + 0.05, l + 0.05, 16, a - 0.1, a - 0.1, 6, s, R, WEISS, WEISS, 5) + kasten(r + 0.35, l + 0.35, 22, a - 0.7, a - 0.7, 52, s, R, WEISS, WEISS, 5) + strich(rillen, 3.5) + kasten(r + 0.05, l + 0.05, 74, a - 0.1, a - 0.1, 6, s, R, WEISS, WEISS, 5) + `<g>${kasten(r + 0.2, l + 0.2, 80, a - 0.4, a - 0.4, 40, s, R, WEISS, WEISS, 5)}<g></g></g>`;
    this.kopf = this.saeule.lastElementChild; this.gesicht = this.kopf.lastElementChild;
    this.kf = [r + a - 0.2, M]; this.rf = r + a + 0.35;
    this.fo = ipw(6.5, 1.1, 0, s);
  },
  zeige(f) {
    const { s, M, rf } = this, P = (...q) => q.map(x => ipw(...x, s));
    const redet = f >= 16 && f < 214, mund = redet ? (f < 60 || f % 60 < 24 ? 0.45 + 0.55 * Math.abs(Math.sin(f * 0.42)) : 0.12) : 0, hebt = 8 * weg(f, 8, 10) - 8 * weg(f, 216, 10);
    this.kopf.setAttribute("transform", `translate(0 ${r1(-hebt)})`);
    // Gesicht auf der rechten Vorderseite: feierlich geschlossene Augen, Bart aus Stein
    const [kx, ky] = ipw(this.kf[0], this.kf[1], 100, s), A = 40;
    setze(this.gesicht, `<g transform="matrix(1 -.5 0 1 ${r1(kx)} ${r1(ky)}) scale(.86)">${strich(`M-${A + 20},-20q20,16 40,0M${A - 20},-20q20,16 40,0`, 7, RUND)}${strich(`M-${A + 24},-46h46M${A - 22},-46h46`, 7)}${strich("M0,-24V8H-12", 6)}<path d="M-34,22H34V${r1(28 + 30 * mund)}H-34Z"/>${strich("M-62,40V76M62,40V76M-40,68V78M-20,68V78M0,68V78M20,68V78M40,68V78", 5)}</g>`);
    // Spruch: ein großes ! mit Strahlen
    const q = plopp(f, 18, 10) * (1 - weg(f, 214, 8)), [bx, by] = [kx + 52, ky + 10], puls = f % 16 < 8 ? 0 : 12;
    setze(this.wort, q > 0.01 ? `<g transform="translate(${r1(bx)} ${r1(by)}) scale(${q.toFixed(3)})">${blase(300, -130, 190, 118, 7)}${zeichen("!", 300, -62, 210)}${f > 28 && f < 70 ? strahlen(300, -130, 235 + puls, 290 + puls, -1.25, 0.7, 6, 10) : ""}</g>` : "");
    // Beipackzettel: läuft aus dem Sockel über die Platte und hängt am Rand hinunter
    const lang = Math.max(26 * Math.pow(anteil(f, 34, 178), 1.25), 0) * (f < 220 ? 1 : 1 - anteil(f, 220, 10)), b = 1.02, rand = 10 - rf, l0 = M - b, l1 = M + b;
    let g = "", d = "", kopfzeile = "";
    if (lang > 0.05) {
      const ort = (u, l) => u <= rand ? ipw(rf + u, l, 1.5, s) : (([x, y]) => [x, y + (u - rand) * 27 * s])(ipw(10, l, 1.5, s));
      const ende = Math.min(lang, rand), knick = lang > rand;
      if (knick) g += flaeche([ort(rand, l0), ort(rand, l1), ort(lang, l1), ort(lang, l0)], WEISS, 5);
      g += flaeche([ort(0, l0), ort(0, l1), ort(ende, l1), ort(ende, l0)], WEISS, 5);
      // Kleingedrucktes wandert mit dem Papier: Zeilenabstand 0,2, ab und zu ein Absatz
      for (let k = 0; k * 0.2 < lang - 0.3; k++) {
        const u = lang - 0.35 - k * 0.2; if (u < 0.06) break;
        if (k % 9 === 8) continue;
        const v = k % 9 === 7 ? 0.45 : 0.86 + 0.1 * zufall(k), p = ort(u, l1 - 0.16), e = ort(u, l1 - 0.16 - (2 * b - 0.32) * v);
        if (k % 9 === 0) kopfzeile += `M${ecken([p])}L${ecken([ort(u, l1 - 1)])}`; else d += `M${ecken([p])}L${ecken([e])}`;
      }
      g += strich(d, 3.2) + strich(kopfzeile, 8);
    }
    const spalt = flaeche(P([rf, l0 - 0.12, 0], [rf, l1 + 0.12, 0], [rf, l1 + 0.12, 6], [rf, l0 - 0.12, 6]), INK, 4);
    setze(this.streif, ""); setze(this.fall, "");
    setze(this.streif, g); setze(this.fig, spalt + "<g></g>"); this.fig._bild = null;
    // Die Figur hört andächtig zu, dann sieht sie das Papier
    { const [x, y] = this.fo, g = 2.8, kopf = [-1, 1].map(i => ({ zu: [x + (17.5 * i - 0.5) * g, y - 84 * g], ellbogen: i })), ruhig = { arme: [{}, {}], augen: "punkt", brauen: undefined, mund: "laecheln", lehne: 0, kopf: { neig: 0 }, seh: [0, 0] };
    setze(this.fig.lastElementChild, MENSCH.zeichne(spiel(f, { x, y, g, blick: 252, saat: 3, ...ruhig }, [
      [18, 12, { lehne: 5, kopf: { neig: -8 } }], [44, 14, { lehne: 0, kopf: { neig: -5 } }], [74, 14, { blick: 318, kopf: { neig: 6 }, seh: [-0.6, 0.8], mund: "klein" }], [96, 10, { augen: "gross", brauen: "hoch" }], [120, 16, { lehne: 4, kopf: { neig: 10 }, seh: [0.4, 0.9] }],
      [148, 14, { blick: HER, arme: kopf, brauen: "sorge", mund: "welle", lehne: 0, kopf: { neig: -4 } }], [166, 14, { kopf: { neig: 5 } }], [184, 14, { kopf: { neig: -4 } }], [212, 14, { ...ruhig, blick: 252 }]]))); }
  }
};

/* ---- 94 Würfel im Anzug ---- */
const wuerfelAnzug = {
  n: 240,
  baue(svg) {
    const T = this.T = 660;
    svg.innerHTML = papierfrei("p7w-r") + boden(290, 1680, 890, 110) + `<g></g><g></g>
      <rect x="374" y="${T + 14}" width="1200" height="226"/>${rechteck(400, T + 40, 1120, 200, WEISS, 7)}${rechteck(430, T + 70, 1060, 140, "url(#p7w-r)", 5)}${rechteck(360, T, 1200, 44, WEISS, 7)}
      <g></g><g></g><g></g>`;
    const g = [...svg.children].filter(e => e.tagName === "g"); [this.koerper, this.kopf, this.blatt, this.arme, this.stempel] = g;
    // Anzug: Jacke, Hemd, Krawatte
    this.koerper.innerHTML = flaeche([[770, T + 4], [742, 470], [800, 418], [1120, 418], [1178, 470], [1150, T + 4]], "url(#p7w-r)", 7) + flaeche([[890, 410], [1030, 410], [960, 620]], WEISS, 6) + flaeche([[890, 410], [842, 424], [866, 500], [840, 512], [958, T], [960, 612]], WEISS, 6) + flaeche([[1030, 410], [1078, 424], [1054, 500], [1080, 512], [962, T], [960, 612]], WEISS, 6) + flaeche([[942, 424], [978, 424], [986, 452], [960, 466], [934, 452]], INK, 5) + flaeche([[948, 464], [972, 464], [990, 560], [960, 596], [930, 560]], INK, 5);
  },
  /* Würfel in Schrägansicht: Drehung um die Hochachse b und die Querachse a, Kante 2h */
  wuerfel(x, y, h, a, b) {
    const dreh = ([p, q, r]) => { let c = Math.cos(a), s = Math.sin(a); [q, r] = [q * c - r * s, q * s + r * c]; c = Math.cos(b); s = Math.sin(b); [p, r] = [p * c + r * s, -p * s + r * c]; c = Math.cos(0.42); s = Math.sin(0.42); return [p, q * c + r * s, -q * s + r * c]; };
    const pt = v => { const [p, q] = dreh(v); return [x + h * p, y + h * q]; };
    const F = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 1], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 6], [[1, 0, 0], [0, 0, -1], [0, 1, 0], 2], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 5], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 3], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 4]];
    const A = 0.5, P = { 1: [[0, 0]], 2: [[-A, -A], [A, A]], 3: [[-A, -A], [0, 0], [A, A]], 4: [[-A, -A], [A, -A], [-A, A], [A, A]], 5: [[-A, -A], [A, -A], [0, 0], [-A, A], [A, A]], 6: [[-A, -A], [A, -A], [-A, 0], [A, 0], [-A, A], [A, A]] };
    const auf = (n, u, v, p, q) => pt([0, 1, 2].map(i => n[i] + u[i] * p + v[i] * q));
    return F.filter(([n]) => dreh(n)[2] > 0.02).map(([n, u, v, z]) => flaeche([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => auf(n, u, v, p, q)), WEISS, 8) + P[z].map(([p, q]) => { const k = []; for (let i = 0; i < 20; i++) { const w = i * PI2 / 20; k.push(auf(n, u, v, p + 0.17 * Math.cos(w), q + 0.17 * Math.sin(w))); } return `<polygon points="${ecken(k)}"/>`; }).join("")).join("");
  },
  antrag: (x, y, g, wert) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})"><rect x="-72" y="-92" width="160" height="208"/>${rechteck(-80, -100, 160, 200, WEISS, 6)}<rect x="-56" y="-76" width="44" height="44"/>${strich("M4,-66H58M4,-44H40M-56,-10H58M-56,12H58M-56,34H20", 6)}${wert ? (wert > 0 ? rechteck(-10, 14, 76, 76, GRUEN, 6) + haken(28, 55, 54, 11) : rechteck(-10, 14, 76, 76, WEISS, 6) + kreuz(28, 52, 36, 11)) : ""}</g>`,
  zeige(f) {
    const L = 76, k = Math.min(Math.floor(f / L), 2), t = f - k * L, T = this.T, wert = [-1, 1, -1], zurueck = f >= 228;
    // Wurf: der Kopf springt hoch, dreht sich und landet auf einer anderen Seite
    const lage = [[0, 0], [Math.PI / 2, 0], [Math.PI, 0], [Math.PI * 1.5, 0]], v = anteil(t, 16, 22), u = zurueck ? 0 : v, a = lage[k][0] + (Math.PI * 2 + Math.PI / 2) * u, b = -0.55 + Math.PI * 2 * u;
    const hoch = zurueck ? 0 : 150 * 4 * v * (1 - v), duck = t >= 10 && t < 16 ? 10 * (t - 10) / 6 : 14 * feder(t, 38, 4, 0.8) * (t >= 38);
    setze(this.kopf, this.wuerfel(960, 288 - hoch + (zurueck ? 0 : duck), 116, zurueck ? mische(Math.PI * 1.5, Math.PI * 2, weg(f, 228, 11)) : a, b));
    // Antrag gleitet herein, wird gestempelt und legt sich zu den anderen
    const fach = i => [1660, 250 + i * 235];
    let h = "", vorn = "";
    for (let i = 0; i <= k; i++) {
      const s = f - i * L, hin = weg(s, 0, 14), fort = weg(s, 58, 16), [fx, fy] = fach(i), g = 1.05;
      const x = mische(mische(-130, 960, hin), fx, fort), y = mische(mische(500, 780, hin), fy, fort) - 60 * Math.sin(Math.PI * fort);
      const weg3 = f >= 228 ? 460 * anteil(f, 228, 10) : 0;
      h += this.antrag(x + weg3, y, g, s >= 49 ? wert[i] : 0);
    }
    setze(this.blatt, h);
    // Arme: rechts der Stempel, links hält das Blatt
    const heb = weg(t, 38, 7) - weg(t, 45, 4), sx = mische(1090, 992, weg(t, 36, 9) - weg(t, 54, 9)), sy = 742 - 130 * heb + (t >= 49 || t < 38 ? -18 * weg(t, 50, 6) * (1 - weg(t, 60, 8)) : 0);
    const an = zurueck ? 0 : weg(t, 36, 9) - weg(t, 54, 9), px = mische(1128, 992, an), py = mische(T - 4, 740, an) - 150 * heb;
    const st = `<g transform="translate(${r1(px)} ${r1(py)})">${rechteck(-42, 44, 84, 26, INK, 4)}${rechteck(-32, 26, 64, 20, WEISS, 6)}${rechteck(-11, -62, 22, 88, WEISS, 6)}</g>`;
    const halt = zurueck ? 0 : weg(t, 8, 8) - weg(t, 54, 8), lx = mische(812, 888, halt), ly = mische(T + 24, 726, halt);
    // Hände wie in HAND.md: Die eine liegt auf der Tischkante und hält das Blatt, die andere umfasst den Griff des Stempels
    const G = 0.29, aermel = (s, hx, hy, ex, ey) => {
      const A = [960 + s * 172, 490], E = [ex, ey], l = Math.hypot(hx - ex, hy - ey), u = [(hx - ex) / l, (hy - ey) / l], q = (a, b) => [hx + u[0] * a - u[1] * b, hy + u[1] * a + u[0] * b];
      return flaeche([q(-34, -31), q(16, -31), q(16, 31), q(-34, 31)], WEISS, 6) + zug([A, E, q(-42, 0)], 78, INK) + zug([A, E, q(-42, 0)], 66, "#fff") + zug([A, E, q(-42, 0)], 66, "url(#p7w-r)");
    };
    const lw = [lx - 6, ly - 78], rw = [px + 74, py - 52], L1 = handZeichnen({ haltung: handMischen("flach", "greift", 0.35 - 0.2 * halt), ansicht: "vorn", dreh: 180 - mische(38, 14, halt), x: lw[0], y: lw[1], an: "gelenk", g: G, arm: 90, strich: 6, links: false });
    const R1 = handZeichnen({ haltung: "griff", ansicht: "ruecken", dreh: -118, an: "griff", x: px, y: py - 4, g: G, arm: 90, strich: 6, links: false });
    setze(this.arme, L1.ganz + aermel(-1, ...lw, mische(698, 742, halt), mische(566, 610, halt)));
    setze(this.stempel, st + R1.ganz + aermel(1, ...rw, mische(1272, 1204, an), mische(550, 600, an) - 40 * heb));
  }
};

/* ---- 95 Lernende Kopiermaschine ---- */
const kopierKette = {
  n: 216, varianten: { haus: "Vorlage mit Haus", kurstext: "Vorlage ist ein Text" },
  baue(svg, v) {
    svg.innerHTML = papier("p7k-r") + strich("M60,150H1860", 7) + "<g></g><g></g><g></g>" + strich("M60,838H1860M60,862H1860", 6);
    [this.kopien, this.licht, this.maschine] = [...svg.children].slice(-4, -1);
    // Vorlage: Haus mit Baum und zwei Zeilen Text, als Punktzüge in feinen Schritten
    const zuege = [[[-78, 30], [-78, -34], [-28, -84], [22, -34], [22, 30], [-78, 30]], [[-88, -26], [-28, -88], [32, -26]], [[-40, 30], [-40, -6], [-14, -6], [-14, 30]], [[-62, -26], [-46, -26], [-46, -10], [-62, -10], [-62, -26]], [[66, 30], [66, -10]], [[66, -10], [46, -22], [44, -46], [66, -62], [88, -46], [86, -22], [66, -10]], [[-90, 30], [94, 30]], [[-90, 62], [86, 62]], [[-90, 88], [40, 88]]];
    // der Text: Überschrift, Absätze aus Wörtern und ein Anfangsbuchstabe
    if (v === "kurstext") { const w = (y, ...l) => { let x = -90; return l.map(b => { const q = [[x, y], [x + b, y]]; x += b + 16; return q; }); }; zuege.splice(0, zuege.length, [[-90, -112], [34, -112]], [[-90, -100], [34, -100]], [[-90, -106], [34, -106]], [[-88, -66], [-88, -28], [-58, -28], [-58, -66], [-88, -66]], ...w(-66, 0, 0, 0, 0).slice(4), ...[[-66, 40, 60], [-32, 66, 34]].flatMap(([y, a, b]) => [[[-40, y], [-40 + a, y]], [[-24 + a, y], [-24 + a + b, y]]]), ...w(4, 52, 74, 26), ...w(36, 30, 40, 78), ...w(68, 70, 34, 44), ...w(100, 44, 60)); }
    this.z = zuege.map(p => { const q = []; for (let i = 0; i + 1 < p.length; i++) { const n = Math.max(Math.round(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 13), 1); for (let j = 0; j < n; j++) q.push([mische(p[i][0], p[i + 1][0], j / n), mische(p[i][1], p[i + 1][1], j / n)]); } q.push(p[p.length - 1]); return q; });
    this.stufen = [0, 1, 2, 3, 4, 5].map(k => this.blatt(k));
  },
  /* Kopie der Stufe k: jede Kopie erbt den Fehler der vorigen und macht ihn größer */
  blatt(k) {
    const weit = [0, 5, 13, 26, 38, 40][k], dick = [6, 7.5, 11, 17, 30, 62][k], eng = [1, 1, 0.97, 0.88, 0.72, 0.42][k];
    const d = this.z.map((p, i) => "M" + ecken(p.map(([x, y], j) => { let a = 0, b = 0; for (let m = 1; m <= k; m++) { a += zufall(i * 31 + j * 7 + m * 101) - 0.5; b += zufall(i * 17 + j * 13 + m * 211) - 0.5; } return [x * eng + a * weit / Math.sqrt(k || 1), (y - 4) * eng + 4 + b * weit / Math.sqrt(k || 1)]; }))).join("");
    let staub = ""; for (let i = 0; i < k * k * 2; i++) { const r = 2 + 5 * zufall(i + 90) * k / 3; staub += `<rect x="${r1(-112 + 218 * zufall(i * 3 + 7))}" y="${r1(-138 + 270 * zufall(i * 5 + 3))}" width="${r1(r)}" height="${r1(r)}"/>`; }
    return `<rect x="-114" y="-142" width="248" height="304"/>${rechteck(-124, -152, 248, 304, WEISS, 6)}<clipPath id="p7k-c${k}"><rect x="-120" y="-148" width="240" height="296"/></clipPath><g clip-path="url(#p7k-c${k})"><path d="${d}" fill="none" stroke="${INK}" stroke-width="${dick}"${RUND}/>${staub}</g>`;
  },
  zeige(f) {
    const D = 34, fall = f > 200 ? 900 * ((f - 200) / 15) ** 2 : 0, X = k => 210 + k * 300, Y = 318, ab = 10, t = f - ab, k = Math.max(0, Math.min(Math.floor(t / D), 4)), s = t < 0 ? -1 : Math.min(t - k * D, D), fertig = t >= 5 * D;
    const u = fertig ? 1 : s < 0 ? 0 : weg(s, 12, 14);
    // Maschine steht unter der letzten Kopie, liest sie und druckt die nächste daneben
    const mx = mische(mische(X(k), X(k + 1), u), X(0), weg(f, 200, 15)), ruettel = !fertig && s >= 12 && s < 26 ? 3 * Math.sin(f * 2.4) : 0;
    let g = "";
    for (let i = 0; i < 6; i++) {
      const neu = i === k + 1 && !fertig;
      if (i > k + 1 || (neu && s < 20)) continue;
      const h = neu ? weg(s, 20, 13) : 1, y = mische(720, Y, h) + (i ? fall : 0);
      g += `<g transform="translate(${X(i)} ${r1(y)})">${this.stufen[i]}${h > 0.98 ? rechteck(-14, -178, 28, 50, WEISS, 6) + strich("M0,-172V-140", 5) : ""}</g>`;
    }
    setze(this.kopien, g);
    // Lichtleiste liest von oben nach unten
    const l = !fertig && s >= 0 && s < 12 ? anteil(s, 0, 11) : -1;
    setze(this.licht, l >= 0 ? strich(`M${X(k) - 150},${r1(Y - 152 + 304 * l)}H${X(k) + 150}`, 14) + strich(`M${X(k) - 146},${r1(Y - 152 + 304 * l)}H${X(k) + 146}`, 5).replace(INK, WEISS) + strich(`M${X(k) - 60},640L${X(k) - 146},${r1(Y - 140 + 304 * l)}M${X(k) + 60},640L${X(k) + 146},${r1(Y - 140 + 304 * l)}`, 4, ' stroke-dasharray="14 12"') : "");
    const zu = fertig ? weg(f, 180, 8) - weg(f, 199, 4) : 0, [ax, ay] = [mx + ruettel, 640];
    const auge = o => zu > 0.5 ? kreuz(o, 60, 30, 8).replaceAll(INK, WEISS) : `<circle cx="${o}" cy="60" r="19" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><circle cx="${o + (u > 0.05 && u < 0.95 ? 7 : 0)}" cy="${l >= 0 ? 52 : 60}" r="8"/>`;
    setze(this.maschine, `<rect x="-116" y="14" width="260" height="172"/>${rechteck(-130, 0, 260, 172, INK, 7)}${rechteck(-150, -22, 300, 30, WEISS, 7)}<rect x="-128" y="-14" width="256" height="13"/>${rechteck(-100, 102, 200, 48, "url(#p7k-r)", 5)}${auge(-50)}${auge(50)}<circle cx="-88" cy="190" r="22" fill="${WEISS}" stroke="${INK}" stroke-width="8"/><circle cx="88" cy="190" r="22" fill="${WEISS}" stroke="${INK}" stroke-width="8"/>`);
    schiebe(this.maschine, ax, ay - 16);
  }
};

/* ---- 125 Heiße Luft ---- */
const heisseLuft = {
  n: 236,
  baue(svg) {
    svg.innerHTML = papierfrei("p7l-r") + boden(150, 1300, 830, 130) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.stativ, this.bild, this.f, this.p1, this.p2] = [...svg.children].slice(-5);
    // Umriss mit 96 Punkten: Leinwand (Rechteck) und Ballon (Tropfen), Punkt für Punkt gemischt
    this.eck = []; this.rund = []; const B = 430, Hh = 250, N = 96;
    for (let i = 0; i < N; i++) {
      const a = i / N * PI2, c = Math.cos(a), s = Math.sin(a), m = Math.max(Math.abs(c) / B, Math.abs(s) / Hh);
      this.eck.push([c / m, s / m]);
      const q = Math.max(s, 0), schmal = 1 - 0.36 * q ** 1.6; this.rund.push([c * 330 * schmal, s * (s > 0 ? 380 : 310)]);
    }
  },
  zeige(f) {
    const X = 930, g = 3.9, B = 830, bl = Math.min(weg(f, 34, 24) * 0.55 + weg(f, 60, 26) * 0.45, 1), auf = Math.pow(anteil(f, 116, 92), 1.8), wind = Math.sin((f - 116) * 0.06) * Math.min(anteil(f, 116, 40), 1);
    const ruck = f >= 104 && f < 118 ? 12 * Math.sin(Math.PI * anteil(f, 104, 14)) : 0, prall = f >= 34 && f < 116 ? 1 + 0.015 * Math.sin(f * 1.1) : 1, cx = X + 130 * wind, cy = mische(380, 300, bl) - 365 * weg(f, 64, 34) + ruck - 1300 * auf;
    const tief = mische(250, 380, bl) * prall, KN = tief + 28;
    const form = u => this.eck.map((p, i) => [mische(p[0], this.rund[i][0], u) * prall, mische(p[1], this.rund[i][1], u) * prall]);
    // Inhalt der Folie wölbt sich mit: große Säulen, Pfeil nach oben
    const inh = u => { const w = (x, y) => { const k = 1 + 0.2 * u * (1 - (x / 430) ** 2 * 0.8), q = 1 - 0.28 * u * (y / 250) ** 2; return [x * q * (1 - 0.1 * u), y * k * (1 + 0.12 * u)]; }; const lin = p => { let d = "M" + ecken([w(...p[0])]); for (let i = 0; i + 1 < p.length; i++) for (let j = 1; j <= 8; j++) d += "L" + ecken([w(mische(p[i][0], p[i + 1][0], j / 8), mische(p[i][1], p[i + 1][1], j / 8))]); return d; };
      let q = ""; [[-260, 60], [-150, 110], [-40, 175], [70, 260]].forEach(([x, h]) => { q += `<path d="${lin([[x, 170], [x, 170 - h], [x + 72, 170 - h], [x + 72, 170], [x, 170]])}Z" fill="url(#p7l-r)" stroke="${INK}" stroke-width="5"/>`; });
      const r = mische(300, 215, u); return q + strich(lin([[-r, 170], [r, 170]]), 5) + strich(lin([[-280, 40], [-120, -30], [20, -110], [250, -180]]), 11) + strich(lin([[176, -186], [252, -181], [214, -114]]), 11); };
    setze(this.bild, f >= 212 ? "" : `<g transform="translate(${r1(cx)} ${r1(cy)}) rotate(${r1(5 * wind * bl)})">${bl < 0.02 ? `<rect x="-416" y="-236" width="860" height="500"/>` : ""}${flaeche(form(bl), WEISS, 6)}${inh(bl)}${bl > 0.8 ? flaeche([[-20, tief - 2], [20, tief - 2], [30, tief + 28], [-30, tief + 28]], WEISS, 5) : ""}</g>`);
    // Stativ bleibt stehen
    setze(this.stativ, strich(`M${X},620V750M${X},750L${X - 110},${B - 6}M${X},750L${X + 110},${B - 6}M${X},750V${B + 12}`, 8, RUND) + rechteck(X - 40, 616, 80, 20, WEISS, 5));
    // Vortragender: redet, erschrickt, rennt hin, packt die Schnüre und hebt ab
    const w0 = 5 * wind * Math.PI / 180, kn = [cx - Math.sin(w0) * KN, cy + Math.cos(w0) * KN], zug0 = kn[1] + 132, hd = f < 116 ? Math.max(zug0, B - 91 * g) : zug0, griff = [-1, 1].map(s => [kn[0] + s * 24 * g, hd]);
    const red = f >= 8 && f < 44, r = red ? Math.sin(f * .42) : 0; let p, haende;
    if (f < 107) p = spiel(f, { x: 420, y: B, g, blick: 45, mund: "sprechen", arme: [{ winkel: [20, 50], hand: "offen" }, {}] }, [
      [6, 10, { arme: [{ winkel: [70 + 12 * r, 40 + 14 * r], hand: "offen" }, { winkel: [20 + 8 * r, 60], hand: "offen" }], mund: "lachen", augen: "froh" }],
      [46, 7, { arme: [{ winkel: [24, 40], hand: "offen" }, { winkel: [24, 40], hand: "offen" }], mund: "staunen", augen: "gross", brauen: "hoch", blick: 90 }],
      [58, "geh", X, { lauf: true, schritt: 32 }], [98, 9, { blick: 0 }]]);
    else {
      const an = MENSCH.weich(anteil(f, 106, 10)), hoch = Math.min(anteil(f, 116, 30), 1), H = MENSCH.haengt(griff, f - 116, { g, blick: 0, weit: 8 * hoch, takt: 50 });
      const st = { x: X, y: B, g, blick: 0, arme: [{}, {}], beine: fussstand(X, B, g, 0), mund: "staunen", augen: "gross", brauen: "hoch" };
      if (f < 116) { st.arme = [0, 1].map(i => ({ von: { winkel: [24, 40], hand: "offen" }, nach: { zu: griff[i], hand: "faust", lage: "hinten" }, t: an })); p = st; }
      else { const u = MENSCH.weich(anteil(f, 116, 10)); p = { ...st, ...H, beine: H.beine.map((b, i) => ({ fuss: [mische(st.beine[i].fuss[0], b.fuss[0], u), Math.min(mische(st.beine[i].fuss[1], b.fuss[1], u), B)], winkel: b.winkel })), y: mische(B, H.y, u), x: mische(X, H.x, u) }; }
      p.lid = MENSCH.lid(f, 5);
    }
    const S = MENSCH.stelle(p);
    let schnur = "";
    if (bl > 0.8) for (const i of [0, 1]) { const frei = [kn[0] + (i ? 1 : -1) * (30 + 8 * Math.sin(f * .3 + i)), kn[1] + 118], t = MENSCH.weich(anteil(f, 108, 8)), e = [0, 1].map(k => mische(frei[k], S.haende[i][k], t)); schnur += `M${r1(kn[0])},${r1(kn[1] - 8)}Q${r1((kn[0] + e[0]) / 2 + (1 - t) * 14 * (i ? 1 : -1))},${r1((kn[1] + 20 + e[1]) / 2)} ${r1(e[0])},${r1(e[1])}`; }
    setze(this.f, f > 214 ? "" : (schnur ? strich(schnur, 4) : "") + S.svg);
    // Publikum von hinten, groß angeschnitten am unteren Rand: erst Zuhören, dann folgen die Köpfe dem Ballon
    const t = MENSCH.weich(anteil(f, 118, 26)), wink = 8 * Math.sin(f * .28) * anteil(f, 150, 10);
    setze(this.p1, MENSCH.zeichne({ x: 1470, y: 1330, g: 6, blick: 180, wer: "dutt", strich: 6, arme: [{ winkel: [8, -6] }, { winkel: [8, -6] }], kopf: { neig: -9 * t + 2 * Math.sin(f * .07), dy: 1.5 * t } }));
    setze(this.p2, MENSCH.zeichne({ x: 1755, y: 1350, g: 6, blick: 180, wer: "locken", strich: 6, arme: [{ von: { winkel: [8, -6] }, nach: { winkel: [140 + wink, 18 + wink], hand: "offen" }, t: MENSCH.weich(anteil(f, 134, 18)) }, { winkel: [8, -6] }], kopf: { neig: -11 * t + 2 * Math.sin(f * .06 + 1), dy: 1.5 * t } }));
  }
};

/* ---- 135 KI in der Bibliothek ---- */
const leeresFach = {
  n: 232,
  baue(svg) {
    const BO = 850; svg.innerHTML = papierfrei("p7b-r") + boden(70, 1850, 860, 150) + "<g></g><g></g><g></g><g></g><g></g>";
    [this.regal, this.lueckeG, this.robo, this.f, this.vorn] = [...svg.children].slice(-5);
    // Regal: drei Böden, weiße Bücher in wechselnden Breiten, im mittleren Fach fehlt eines
    const X0 = this.X0 = 1010, B = 780, Y0 = 110, FH = 236; let g = `<rect x="${X0 + 14}" y="${Y0 + 14}" width="${B}" height="${BO - Y0 - 14}"/>${rechteck(X0, Y0, B, BO - Y0, "url(#p7b-r)", 5)}`;
    for (let r = 0; r < 3; r++) {
      const bod = Y0 + 24 + (r + 1) * FH - 14; let x = X0 + 34, i = r * 40;
      g += `<rect x="${X0 + 24}" y="${Y0 + 24 + r * FH}" width="${B - 48}" height="${FH - 14}" fill="${PAPIER}" stroke="${INK}" stroke-width="5"/>`;
      while (x < X0 + B - 70) {
        const b = 34 + Math.floor(zufall(i + 3) * 4) * 9, h = 150 + Math.floor(zufall(i + 50) * 4) * 14;
        if (r === 1 && x > X0 + 330 && !this.luecke) { this.luecke = [x + 6, bod - 196, 118, 194]; x += 130; continue; }
        if (x + b > X0 + B - 34) break;
        const art = Math.floor(zufall(i + 90) * 3);
        g += rechteck(x, bod - h, b, h, WEISS, 5) + (art === 0 ? strich(`M${x},${bod - h + 24}h${b}M${x},${bod - 30}h${b}`, 3.5) : art === 1 ? strich(`M${x + b / 2},${bod - h + 26}v${r1(h * 0.4)}`, 3.5) : rechteck(x + 9, bod - h + 30, b - 18, 36, WEISS, 3.5));
        x += b; i++;
      }
    }
    this.regal.innerHTML = g;
    const [lx, ly] = this.luecke;
    // Spinnweben in der oberen Ecke und ein leerer Umriss
    const faden = [0, 0.42, 0.85, 1.28, 1.6].map(a => [Math.cos(a), Math.sin(a)]), wo = (k, r) => [lx - 4 + faden[k][0] * r, ly - 22 + faden[k][1] * r];
    this.webe = strich(faden.map((_, k) => `M${ecken([wo(k, 0)])}L${ecken([wo(k, 122)])}`).join("") + [34, 66, 98].map(r => "M" + ecken([wo(0, r)]) + [1, 2, 3, 4].map(k => { const p = wo(k - 1, r), q = wo(k, r), m = [(p[0] + q[0]) / 2 - (faden[k][0] + faden[k - 1][0]) * r * 0.08, (p[1] + q[1]) / 2 - (faden[k][1] + faden[k - 1][1]) * r * 0.08]; return `Q${ecken([m])} ${ecken([q])}`; }).join("")).join(""), 3);
    this.roboX = 300;
  },
  buch: (x, y, g) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})"><rect x="-50" y="-70" width="122" height="158"/>${rechteck(-61, -80, 122, 158, GRUEN, 5)}${strich("M-40,-80V78", 4)}${stern(12, -10, 42, WEISS, 4.5)}</g>`,
  zeige(f) {
    const { roboX: X, luecke: [lx, ly, lb, lh] } = this, B = 870, redet = f >= 12 && f < 66 || f >= 176 && f < 222, zeigt = weg(f, 40, 10) - weg(f, 150, 10) + weg(f, 174, 9);
    // Roboter aus Kästen
    const nick = redet ? 5 * Math.sin(f * 0.55) : 0, blinz = [30, 110, 160].some(t => f >= t && f < t + 5), y = B - 34, h = [X + mische(150, 262, zeigt), y - mische(150, 300, zeigt)];
    const auge = o => blinz ? strich(`M${o - 22},-8h44`, 6) : `<rect x="${o - 20}" y="-30" width="40" height="44"/><rect x="${o + 2}" y="-24" width="13" height="13" fill="${WEISS}"/>`;
    const rohr = d => strich(d, 34, ' stroke-linejoin="miter"') + strich(d, 24, ' stroke-linejoin="miter"').replace(INK, WEISS), arm = (sx, p, q) => rohr(`M${sx},${y - 262}L${ecken([p])}L${ecken([q])}`) + `<g transform="translate(${ecken([q]).replace(",", " ")})">${rechteck(-24, -24, 48, 48, WEISS, 5)}</g>`;
    setze(this.robo, rohr(`M${X - 52},${y - 120}V${y}`) + rohr(`M${X + 52},${y - 120}V${y}`) + rechteck(X - 92, y - 8, 74, 40, WEISS, 5) + rechteck(X + 14, y - 8, 74, 40, WEISS, 5) +
      arm(X - 110, [X - 158, y - 200], [X - 148, y - 130]) + rechteck(X - 112, y - 300, 224, 190, WEISS, 5) + rechteck(X - 70, y - 258, 140, 80, "url(#p7b-r)", 3.5) + stern(X, y - 218, 30, WEISS, 3.5) + arm(X + 110, [X + mische(160, 190, zeigt), y - mische(210, 262, zeigt)], h) + rechteck(X - 28, y - 330, 56, 34, WEISS, 5) +
      `<g transform="translate(${X} ${r1(y - 400 + nick)})">${strich("M0,-78V-120", 5)}${rechteck(-14, -146, 28, 28, WEISS, 5)}${rechteck(-126, -78, 252, 156, WEISS, 5)}${rechteck(-98, -56, 196, 88, PAPIER, 3.5)}${auge(-46)}${auge(46)}${redet && f % 8 < 4 ? `<rect x="-34" y="42" width="68" height="24"/>` : strich("M-34,54h68", 5)}</g>`);
    // Empfehlung mit Bild des Buchs
    const q = plopp(f, 14, 10);
    setze(this.vorn, q > 0.03 ? `<g transform="translate(${X + 126} ${y - 440}) scale(${(q * (1 + (redet ? 0.02 * Math.sin(f * 0.5) : 0))).toFixed(3)})">${blase(252, -150, 176, 130, 5)}${this.buch(248, -148, 1.12)}</g>` : "");
    // Lücke: gestrichelter Umriss, Strahlen, sobald die Figur sie gefunden hat
    setze(this.lueckeG, `<rect x="${lx}" y="${ly}" width="${lb}" height="${lh}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="14 11"/>` + this.webe);
    // Figur: hört zu, geht zum Regal, tastet im leeren Fach, zuckt mit den Schultern
    const g = 5, Y = 888, Z = lx - 118, griff = [lx + 24 + 22 * Math.sin((f - 142) * .22), ly + 146 + 8 * Math.sin((f - 142) * .44)];
    const p = spiel(f, { x: 860, y: Y, g, blick: 300 }, [
      [18, 8, { augen: "gross", brauen: "hoch" }], [48, 14, { blick: 90, augen: "punkt", brauen: "keine" }], [64, "geh", Z, { takt: 10, schritt: 18 }],
      [128, 12, { arme: [{ zu: griff, hand: "offen" }, {}], lehne: 6, mund: "gerade" }], [150, 6, { augen: "gross", brauen: "hoch", mund: "klein" }],
      [168, 12, { arme: [{}, {}], lehne: 0 }], [176, 14, { blick: 0 }], [188, 12, { arme: [{ winkel: [26, 92], hand: "offen" }, { winkel: [26, 92], hand: "offen" }], mund: "schief", brauen: "sorge", augen: "punkt", kopf: { neig: 6 } }]]);
    setze(this.f, MENSCH.zeichne(p));
  }
};

/* ---- 142 Anleitung aus dem Automaten ---- */
const anleitungAutomat = {
  n: 246,
  baue(svg) {
    const B = this.B = 850, X = this.X = 1010, R = "url(#p7m-r)";
    svg.innerHTML = papierfrei("p7m-r") + boden(50, 1860, B + 10, 150) + "<g></g><g></g><g></g>";
    [this.auto, this.papierG, this.f] = [...svg.children].slice(-3);
    // Der Automat füllt fast die Höhe: Kästen, Rohre, Zeiger, Lüftung, unten der Schlitz
    let g = `<rect x="${X + 16}" y="96" width="800" height="${B - 96}"/>${rechteck(X, 80, 800, B - 80, WEISS, 5.5)}${rechteck(X + 60, 26, 210, 54, R, 5.5)}${rechteck(X + 470, 0, 80, 80, WEISS, 5.5)}${rechteck(X + 590, 40, 130, 40, WEISS, 5.5)}`;
    g += rechteck(X + 60, 140, 420, 260, PAPIER, 5.5);                                    // Anzeige
    for (let i = 0; i < 7; i++) g += strich(`M${X + 540},${156 + i * 34}H${X + 740}`, 5.5);   // Lüftung
    g += rechteck(X + 310, 440, 424, 202, INK, 5.5); for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) g += rechteck(X + 330 + c * 68, 460 + r * 62, 44, 38, (r * 5 + c * 3) % 4 ? WEISS : R, 4);
    g += rechteck(X + 60, 450, 210, 170, R, 5.5) + strich(`M${X + 60},535H${X + 270}M${X + 165},450V620`, 4) + strich(`M${X},690H${X + 800}`, 5.5) + rechteck(X + 330, 720, 400, 96, R, 5.5) + strich(`M${X + 463},720V816M${X + 596},720V816`, 4);
    this.auto.innerHTML = `<g>${g}<g></g><g></g></g>`; this.rumpf = this.auto.firstChild; [this.gesicht, this.lampe] = [...this.rumpf.children].slice(-2);
    this.rumpf.insertAdjacentHTML("beforeend", rechteck(X - 30, B - 200, 62, 142, WEISS, 5.5) + `<rect x="${X - 30}" y="${B - 184}" width="16" height="110"/>`);
    // Seiten der Anleitung, von vorn nach hinten: Zahnrad, Pfeil, Fenster, Kurve, Stern als Strichbilder, dazu Zeilen
    const rad = strahlen(0, 0, 15, 27, 0, PI2 * 7 / 8, 8, 7) + `<circle r="15" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`;
    this.seite = [rad, strich("M-26,0H20M4,-18L24,0L4,18", 4), rechteck(-22, -22, 44, 44, WEISS, 4) + strich("M-22,0H22M0,-22V22", 3.5), strich("M-26,18V-20M-26,18H26M-18,8L-4,-6L8,2L24,-18", 4), stern(0, 0, 28, WEISS, 4), strich("M-20,-20L20,20M20,-20L-20,20", 5)];
  },
  zeige(f) {
    const { B, X } = this, g = 3.1, SX = X + 14, Y = B + 22;
    // Fünf Rucke, dazwischen Kraft holen
    const T = [18, 52, 86, 120, 154], D = 146, um = t => MENSCH.weich(anteil(f, t, 15)), gezogen = T.reduce((s, t) => s + um(t), 0), ende = f >= 178, L0 = 84, L = L0 + gezogen * D, spannt = T.some(t => f >= t && f < t + 13), px = SX - L;
    // Papierbahn vom Schlitz bis in die Hände, hängt durch, wenn niemand zieht
    const YS = B - 118, YH = Y - 42 * g, straff = T.reduce((s, t) => s + Math.sin(Math.PI * anteil(f, t - 4, 24)), 0), HO = 46;
    const wo = u => { const q = u / L, durch = Math.min(L / 300, 1) * mische(48, 6, Math.min(straff, 1)); return [SX - u, mische(YS, YH, MENSCH.weich(q) * .5 + q * .5) + durch * 4 * q * (1 - q)]; };
    let oben = [], unten = [], n = Math.max(Math.ceil(L / 25), 2);
    for (let i = 0; i <= n; i++) { const [x, y] = wo(L * i / n); oben.push([x, y - HO]); unten.unshift([x, y + HO]); }
    let bahn = flaeche([...oben, ...unten], WEISS, 5);
    for (let k = 0; k * D < L; k++) { const u = L - k * D; if (k && u > 8) { const [x, y] = wo(u); bahn += strich(`M${r1(x)},${r1(y - HO)}V${r1(y + HO)}`, 3.5, ' stroke-dasharray="8 6"'); } const m = u - 50; if (m > 26) { const [x, y] = wo(m); bahn += `<g transform="translate(${r1(x)} ${r1(y)}) scale(.98)">${this.seite[k % 6]}</g>`; } const v = u - 82; if (v > 56) { const a = wo(v), b = wo(v - 46); bahn += strich([-16, 0, 16].map((o, j) => `M${r1(a[0])},${r1(a[1] + o)}L${r1(mische(a[0], b[0], j === 2 ? 0.5 : 1))},${r1(mische(a[1], b[1], j === 2 ? 0.5 : 1) + o)}`).join(""), 3.5); } }
    // Figur zieht rückwärts: erst zurücklehnen, dann setzt sie einen Fuß nach dem anderen nach hinten
    const kraft = Math.min(T.reduce((s, t) => s + Math.sin(Math.PI * anteil(f, t - 5, 26)), 0), 1), wo0 = (a, b) => T.reduce((s, t) => s + MENSCH.weich(anteil(f, t + a, b - a)), 0), hebt = (a, b) => T.reduce((s, t) => s + Math.sin(Math.PI * anteil(f, t + a, b - a)), 0);
    const x0 = q => SX - L0 - q * D - 25 * g, korpus = x0(gezogen), fuesse = [[x0(wo0(1, 11)) - 9 * g, Y - 4 * g * hebt(1, 11)], [x0(wo0(8, 18)) + 7 * g, Y - 3 * g - 4 * g * hebt(8, 18)]];
    const hd = [[px + 6, wo(L)[1] - 26], [px + 6, wo(L)[1] + 22]], jubel = MENSCH.weich(anteil(f, 186, 12)), sw = Math.sin((f - 186) * .3);
    const p = { x: korpus, y: Y, g, blick: 90, lehne: -19 * kraft * (1 - jubel), huefte: [-2 * kraft, 3.5 * kraft + .6], kopf: { neig: 6 * kraft - 8 * jubel + 4 * jubel * sw }, beine: fuesse.map((q, i) => ({ fuss: q, winkel: i ? 0 : 0 })),
      arme: [{ von: { zu: hd[1], hand: "faust" }, nach: { winkel: [106 + 9 * sw, 18 + 12 * sw], hand: "faust" }, t: jubel }, { zu: hd[0], hand: "faust", lage: "vorn" }], augen: jubel > .5 ? "froh" : kraft > .5 ? "kneifen" : "punkt", mund: jubel > .5 ? "lachen" : "gerade", lid: MENSCH.lid(f, 3) };
    const S = MENSCH.stelle({ ...p, ding: bahn });
    setze(this.papierG, ""); setze(this.f, S.svg);
    // Automat ächzt bei jedem Ruck, am Ende geht ihm das grüne Licht auf
    const ruck = T.reduce((s, t) => s + (f >= t && f < t + 16 ? 5 * Math.sin((f - t) * 1.5) * (1 - (f - t) / 16) : 0), 0), klar = ende;
    schiebe(this.rumpf, ruck + X * 0.1 + 30, B * 0.1, " scale(.9)");
    const [gx, gy] = [X + 270, 270];
    const auge = o => spannt ? strich(`M${gx + o - 28},${gy - 38}l${o < 0 ? 40 : 28},${18}M${gx + o - 28},${gy - 2}l${o < 0 ? 40 : 28},${-18}`, 9, RUND) : klar ? strich(`M${gx + o - 32},${gy - 8}q32,-46 64,0`, 9, RUND) : `<rect x="${gx + o - 18}" y="${gy - 48}" width="36" height="${[8, 40][f % 70 < 5 ? 0 : 1]}"/>`;
    setze(this.gesicht, auge(-90) + auge(90) + (klar ? `<path d="M${gx - 80},${gy + 40}h160q-10,56 -80,56t-80,-56Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` : spannt ? strich(`M${gx - 80},${gy + 66}l27,-22l27,22l26,-22l27,22l26,-22l27,22`, 9) : strich(`M${gx - 60},${gy + 60}h120`, 9)));
    const an = plopp(f, 180, 9); setze(this.lampe, rechteck(X + 604, 6, 104, 34, WEISS, 5.5) + (an > 0.03 ? `<rect x="${X + 604}" y="6" width="104" height="74" fill="${GRUEN}" stroke="${INK}" stroke-width="5.5"/>` + strahlen(X + 656, 60, 90, 130, -Math.PI * 1.02, -Math.PI * -0.02, 6, 7) : ""));
  }
};

/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const hell = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;   // Linie auf einer schwarzen Fläche
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}"${linie(w)}/>`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
const wort = (t, x, y, g = 32, farbe = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y)}" text-anchor="middle" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" fill="${farbe}"${mehr}>${t}</text>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const feder = (f, ab, takt = 0.7, zaeh = 7) => f < ab ? 0 : Math.exp(-(f - ab) / zaeh) * Math.sin((f - ab) * takt);

/* ---- 937 Das mittlere Feld als Motorhaube (Fortsetzung von 63) ------------------
   Eine große Hand tippt auf das mittlere von drei Feldern. Es klappt auf wie eine Haube, dahinter stehen saubere Zahnräder, ganz still. */
const p7motorfeld = {
  n: 176, TEXTE: ["INPUT", "MOTOR", "OUTPUT"], X: [390, 960, 1530], B: 500, H: 440, Y: 250, TIPPT: 44, AUF: 58,
  baue(svg) {
    svg.innerHTML = grund("p7m", `<g></g><g></g><g></g>`); [this.brett, this.klappe, this.hand] = svg.querySelectorAll("svg > g");
    const { TEXTE, X, B, H, Y } = this; let s = rechteck(80, 160, 1760, 640, WEISS, 7) + strich("M100,180H1820V780H100Z", 3.5) + [[104, 184], [1816, 184], [104, 776], [1816, 776]].map(([x, y]) => kreis(x, y, 9, INK, 2)).join("");
    for (const i of [0, 2]) s += rechteck(X[i] - B / 2, Y, B, H, PAPIER, 5) + wort(TEXTE[i], X[i], Y + H - 38, 52);
    // Sinnbilder in den äußeren Feldern: hinein, heraus
    s += am(X[0], Y + 160, rechteck(-30, -84, 130, 168, WEISS, 5) + strich("M-140,0H18M-14,-32L20,0L-14,32", 14)) + am(X[2], Y + 160, rechteck(-100, -84, 130, 168, WEISS, 5) + strich("M-18,0H140M108,-32L142,0L108,32", 14));
    // hinter der Haube: schwarzer Raum mit Zahnrädern, eine Welle, nichts dreht sich
    const [x0, y0] = [X[1] - B / 2, Y]; const rad = (x, y, r, n, w) => { const p = []; for (let i = 0; i < n; i++) for (const [a, q] of [[-.3, 0], [-.18, 1], [.18, 1], [.3, 0]]) { const v = w + (i + a) * PI2 / n; p.push([x + (r + q * 17) * Math.cos(v), y + (r + q * 17) * Math.sin(v)]); } let g = vieleck(p, WEISS, 4) + kreis(x, y, r * .74, WEISS, 3.5); for (let i = 0; i < 5; i++) { const v = w + i * PI2 / 5; g += kreis(x + r * .47 * Math.cos(v), y + r * .47 * Math.sin(v), r * .15, INK, 2); } return g + kreis(x, y, r * .2, INK, 2) + kreis(x, y, r * .09, WEISS, 2); };
    s += rechteck(x0, y0, B, H, INK, 5) + hell(`M${x0 + 16},${y0 + 16}H${x0 + B - 16}V${y0 + H - 16}H${x0 + 16}Z`, 3.5) + rad(X[1] - 104, Y + 254, 98, 16, .1) + rad(X[1] + 68, Y + 142, 74, 12, .22) + rad(X[1] + 132, Y + 308, 70, 12, .13) + rad(X[1] - 118, Y + 84, 38, 8, .2);
    s += [[X[1] - 210, Y + 392], [X[1] + 210, Y + 392], [X[1] + 210, Y + 48], [X[1] - 210, Y + 48]].map(([x, y]) => kreis(x, y, 8, WEISS, 2)).join("");
    setze(this.brett, s);
  },
  zeige(f) {
    const { TEXTE, X, B, H, Y, TIPPT, AUF } = this, druck = Math.sin(Math.PI * anteil(f, TIPPT, 12)), ab = AUF, t = anteil(f, ab, 20), phi = t <= 0 ? 0 : 108 * (1 - (1 - t) ** 3) + 7 * feder(f, ab + 18, .5, 9), a = phi * Math.PI / 180;
    // Haube: Scharnier oben, sie kommt dem Blick entgegen und steht offen über dem Feld
    const x0 = X[1] - B / 2, P = (u, v) => { const z = v * H * Math.sin(a), y = v * H * Math.cos(a), k = 1 + z / 2300; return [X[1] + (u - .5) * B * k, Y + 3 + (y - (z * .1)) * k]; };
    const e = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], innen = phi > 90; let s = "";
    const tief = 4 * druck;
    if (phi < .5) s = am(0, tief, rechteck(x0, Y, B, H, GRUEN, 5) + haubenzeichen(X[1], Y + 160) + wort(TEXTE[1], X[1], Y + H - 38, 52));
    else { const m = [(e[1][0] - e[0][0]) / B, 0, (e[3][0] - e[0][0]) / H, (e[3][1] - e[0][1]) / H, e[0][0], e[0][1]].map(q => q.toFixed(4)).join(" ");
      s = vieleck(e, innen ? "url(#p7m)" : GRUEN, 5) + (innen ? strich([.2, .4, .6, .8].map(u => `M${ecken([P(u, .1)])}L${ecken([P(u, .9)])}`).join(""), 3.5) : phi < 70 ? `<g transform="matrix(${m})">${haubenzeichen(B / 2, 160)}${wort(TEXTE[1], B / 2, H - 38, 52)}</g>` : "") + vieleck([e[3], e[2], [e[2][0], e[2][1] + 12], [e[3][0], e[3][1] + 12]], WEISS, 5);
      if (t >= 1) for (const u of [.06, .94]) { const q = P(u, .92), r = [x0 + u * B, Y + 70]; s += strich(`M${ecken([q])}L${ecken([r])}`, 9); } }
    s += rechteck(x0 + 60, Y - 10, 70, 16, WEISS, 4) + rechteck(x0 + B - 130, Y - 10, 70, 16, WEISS, 4);
    // stiller Glanz: einmal blitzt ein Rad, sonst bewegt sich nichts
    const g = anteil(f, 104, 16), gl = Math.sin(Math.PI * g); if (gl > .02) s += am(X[1] + 112, Y + 92, `<path d="M0,-34Q4,-4 34,0Q4,4 0,34Q-4,4 -34,0Q-4,-4 0,-34Z" fill="${WEISS}"${linie(3)}/>`, ` scale(${gl.toFixed(3)})`);
    setze(this.klappe, s);
    // Hand kommt von rechts unten, tippt, zieht sich zurück
    const da = weich(f, 8, 26), weg_ = weich(f, TIPPT + 9, 24), z = [X[1] + 40, Y + 250], h = [z[0] + 700 * (1 - da) + 900 * weg_, z[1] + 760 * (1 - da) + 900 * weg_ - 46 * weich(f, TIPPT - 10, 7) * (1 - weich(f, TIPPT - 2, 5)) + 6 * druck];
    if (f < TIPPT + 34) { const q = handZeichnen({ haltung: "tippt", ansicht: "ruecken", an: "zeigefinger", x: h[0], y: h[1], g: .62, dreh: -34, arm: 2400, strich: 5 }); setze(this.hand, q.ganz); } else setze(this.hand, "");
  }
};
/* Motorhaube als kleines Zeichen auf dem Feld: Zahnrad mit Schlitz */
function haubenzeichen(x, y) { const p = []; for (let i = 0; i < 10; i++) for (const [a, q] of [[-.3, 62], [-.18, 82], [.18, 82], [.3, 62]]) { const v = (i + a) * PI2 / 10; p.push([x + q * Math.cos(v), y + q * Math.sin(v)]); } return vieleck(p, WEISS, 5) + kreis(x, y, 24, INK, 3); }

return { p7motorfeld };
})();

Object.assign(EFFEKTE, { papageiRechner, sechsterFinger, motorhaube, orakel, wuerfelAnzug, kopierKette, heisseLuft, leeresFach, anleitungAutomat });
Object.assign(EFFEKTE, fassungen);
}
