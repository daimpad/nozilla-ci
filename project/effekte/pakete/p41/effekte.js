/* Metaphern, Paket 41: Haus, Tür und Treppe (318, 319, 330, 364, 370, 396, 410, 435, 448, 453).
   Aufbau: EFFEKTE.md, Bauweise. Alle Motive stehen auf einer Bühne von vorn. */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (figuren_raum.py), hier wieder als SVG, Fußpunkt bei (0, 0). */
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
const nummer = (k, name, i) => Math.min(Math.max(Math.floor(i), 0), SPUR[k][name].length - 1);
function bild(k, name, i = 0, dick = 2) {
  const j = nummer(k, name, i), s = k + "/" + name + j + "/" + dick;
  if (!fertig.has(s)) fertig.set(s, SPUR[k][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * dick)}"`));
  return fertig.get(s);
}
/* Figur mit dem Fußpunkt bei (x, y), Größe g (1 = 420 Bildpunkte), s = -1 blickt nach links */
const fig = (k, [name, i], x, y, g = 1, s = 1, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr} scale(${r1(g * s * 100) / 100} ${g})">${bild(k, name, i, g < 0.7 ? 2.6 : 2)}</g>`;
/* Hände derselben Figur im Bild: [[xl, yl], [xr, yr]] */
const hand = (k, [name, i], x, y, g = 1, s = 1) => MASS[k][name][nummer(k, name, i)].map(q => [x + q[0] * g * s, y + q[1] * g]);
/* Ablauf: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts)] */
function haltung(plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], Math.max((p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0), 0)]; }
/* Gang: Bild nach dem zurückgelegten Weg, damit die Füße nicht rutschen (163 Bildpunkte je Doppelschritt) */
const gang = (weit, g = 1) => ["geht", Math.floor((Math.abs(weit) / (163 * g) * 12) % 12)];

/* ---- Kleine Helfer ------------------------------------------------------ */
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
const sanft = t => { t = klemme(t); return t * t * (3 - 2 * t); };
const lin = (f, ab, n) => klemme((f - ab) / n);
/* gleichmäßiger Weg mit weichem Anfang und Ende */
const fahrt = (f, ab, n, k = 0.18) => { const t = lin(f, ab, n), v = 1 / (1 - k); return t < k ? v * t * t / (2 * k) : t > 1 - k ? 1 - v * (1 - t) * (1 - t) / (2 * k) : v * (t - k / 2); };
const feder = (n, a = 1, w = 0.8, d = 6) => n < 0 ? 0 : a * Math.exp(-n / d) * Math.sin(n * w);
const strich = (d, w = 4.5, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const form = (d, fill = WEISS, w = 5) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const eck = (p, fill = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const kiste = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ring = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const ohne = (x, y, b, h, fill) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"/>`;
const bei = (x, y, svg, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${svg}</g>`;
const dreh = w => ` rotate(${r1(w)})`;
const zieh = p => "M" + ecken(p).replace(/ /g, "L");
/* weiche Kurve durch Punkte */
function kurve(p) {
  const q = i => p[klemme(i, 0, p.length - 1)]; let d = "M" + ecken([p[0]]);
  for (let i = 0; i < p.length - 1; i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]); }
  return d;
}
/* kurze Striche rund um einen Punkt, wachsen in 8 Bildern nach außen */
function schlag(n, x, y, r = 40, m = 7, von = 0, bis = PI2, lang = 30, w = 5) {
  if (n < 0 || n >= 8) return ""; let d = "";
  for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - (bis - von > 6 ? 0 : 1)), q = r + n * 6, l = lang * (1 - n / 10); d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + l) * Math.cos(a), y + (q + l) * Math.sin(a)]])}`; }
  return strich(d, w);
}
/* Staub: ein paar weiße Ballen, wachsen und schrumpfen */
function staub(n, x, y, g = 1, m = 6, dauer = 18) {
  if (n < 0 || n >= dauer) return ""; const t = n / dauer; let s = "";
  for (let i = 0; i < m; i++) { const a = Math.PI * (1 + (i + 0.5) / m), q = g * (30 + 110 * haus(t)) * (0.7 + 0.5 * zufall(i + x)), r = g * (16 + 14 * zufall(i * 3 + 1)) * Math.sin(Math.PI * Math.min(t * 1.25 + 0.12, 1)); if (r > 1) s += ring(x + q * Math.cos(a) * 1.3, y + q * Math.sin(a) * 0.5, r, WEISS, 4); }
  return s;
}
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const lagen = (svg, id, n = 1, mehr = "") => { svg.innerHTML = grund(id, mehr) + "<g></g>".repeat(n); return [...svg.children].slice(-n); };

/* ---- 318 Rohrpost hinter der Wand --------------------------------------- */
const p41rohrpost = (() => {
  const B = 900, G = 1.15, Y = 590, X0 = 430, LOCH = 760, WAND = 2010, ENDE = 1130, id = "p41r";
  const kapsel = (x, y, fill = WEISS, w = 0) => bei(x, y, `<path d="M-34,-23H34V23H-34Z" fill="${fill}" stroke="${INK}" stroke-width="5"/><path d="M-46,-27h14v54h-14zM32,-27h14v54h-14z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + strich("M-18,-7H18M-18,7H8", 3.5), dreh(w));
  const hammer = (p, w) => bei(p[0], p[1], kiste(-7, -112, 14, 150) + form("M-52,-142H40L56,-126V-104H-52Z"), dreh(w));
  // gezackter Rand des Durchbruchs, x von a nach b
  const oben = x => Y - 112 + 34 * zufall(Math.round(x / 46)) - 14, unten = x => Y + 108 - 30 * zufall(Math.round(x / 46) + 77) + 10;
  const graben = (a, b) => { const p = [], q = []; for (let x = Math.ceil(a / 46) * 46; x < b; x += 46) { p.push([x, oben(x)]); q.unshift([x + 20, unten(x)]); } return [[a - 26, Y - 30], [a - 8, Y - 74], ...p, [b + 4, Y - 66], [b + 34 * zufall(Math.round(b / 46)), Y - 6], [b + 2, Y + 60], ...q, [a - 14, Y + 62], [a - 38, Y + 22]]; };
  const haufen = (x, y, R) => { let s = ""; R.forEach((n, r) => { for (let i = 0; i < n; i++) s += kapsel(x + r * 48 + i * 96 + (zufall(i + r * 9 + x) - 0.5) * 12, y - r * 50, WEISS); }); return s; };
  const stapel = haufen(2268, 676, [4, 2]), boden = haufen(2880, B - 24, [6, 5, 4, 4, 3, 3, 2, 2, 1]);
  return {
    n: 276,
    baue(svg) {
      [this.g] = lagen(svg, id);
      // Tapete und Bilder: daran sieht man die Fahrt
      let w = ""; for (let x = 60; x < WAND; x += 118) w += `M${x},0V${B - 44}`;
      this.tapete = strich(w, 2.6) + kiste(980, 150, 250, 190) + form("M1010,310L1070,230L1110,280L1150,215L1200,310Z", `url(#${id})`, 4) + kiste(1520, 130, 190, 230) + ring(1615, 215, 38, WEISS, 4) + strich("M1560,330Q1615,240 1670,330", 4) + ring(300, 240, 78) + strich("M300,240V190M300,240L336,256", 6) + ohne(-200, B - 44, WAND + 200, 44, WEISS) + strich(`M-200,${B - 44}H${WAND}`, 5);
      // Hohlraum: Ziegel, alte Leitungen, dazwischen das Glasrohr
      let z = ""; for (let r = 0; r < 6; r++) { z += `M-60,${Y - 120 + r * 42}H${WAND}`; for (let x = -60 + (r % 2) * 55; x < WAND; x += 110) z += `M${x},${Y - 120 + r * 42}v42`; }
      const rohr = (d, b) => strich(d, b, INK) + strich(d, b - 9, WEISS);
      let q = ""; for (const x of [610, 1130, 1490, 1830]) q += rohr(`M${x},${Y - 160}V${Y + 160}`, 40) + kiste(x - 28, Y + 62, 56, 18);
      this.hohl = ohne(-100, Y - 170, WAND + 100, 340, `url(#${id})`) + strich(z, 2.4) + q + strich(`M400,${Y - 80}Q700,${Y - 40} 900,${Y - 84}T1400,${Y - 80}T${WAND},${Y - 76}`, 7) + strich(`M400,${Y + 84}Q800,${Y + 60} 1200,${Y + 88}T${WAND},${Y + 80}`, 5);
      this.rohr = d => strich(d, 78, INK) + strich(d, 67, WEISS);
      // Nebenraum
      this.neben = strich(`M${WAND + 70},${B}H3300`, 5) + kiste(2600, 120, 260, 230) + strich("M2730,120V350M2600,235H2860", 4);
      this.tisch = kiste(2250, 700, 560, 26) + kiste(2280, 726, 500, 174) + kiste(2310, 756, 200, 60) + kiste(2550, 756, 200, 60) + ring(2410, 786, 7, INK, 0) + ring(2650, 786, 7, INK, 0);
    },
    zeige(f) {
      const T = 54, cam = ENDE * fahrt(f, 92, 116, 0.25);
      // Kapsel: huscht erst vorbei, dann läuft sie langsam genug, dass man folgen kann
      const kx = 560 + 1790 * fahrt(f, 80, 120, 0.12), front = f < T ? 0 : Math.max(LOCH + 130 * weg(f, T, 5), Math.min(kx + 190, WAND + 60)), links = LOCH - 170 * weg(f, T, 5);
      let s = this.tapete;
      if (f >= T) {
        const p = graben(links, front);
        s += `<clipPath id="${id}c"><polygon points="${ecken(p)}"/></clipPath><g clip-path="url(#${id}c)">${this.hohl}${this.rohr(`M-100,${Y}H${WAND + 60}`)}${strich(`M-100,${Y - 20}H${WAND + 60}`, 3)}`;
        for (let x = 540; x < WAND; x += 300) s += kiste(x, Y - 45, 26, 90);
        s += (kx < WAND - 40 && f >= 74 ? kapsel(kx - 340 * (1 - lin(f, 72, 8)), Y, GRUEN) + strich(`M${r1(kx - 96)},${Y - 12}h-44M${r1(kx - 88)},${Y + 10}h-64`, 4) : "") + `</g><polygon points="${ecken(p)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      }
      // Riss vor dem Schlag
      if (f > 30 && f < T) s += strich(`M700,500l22,20l-10,26l20,18` + (f > 26 ? `l-8,30l14,26M722,520l34,-8l16,-22` : ""), 4);
      // Wand zum Nebenraum, das Rohr kommt heraus
      const D = `M${WAND + 40},${Y}H2300Q2352,${Y} 2352,${Y + 34}`;
      s += ohne(WAND + 70, 0, 1300, B, PAPIER) + this.neben;
      s += this.rohr(D) + strich(`M${WAND + 70},${Y - 20}H2296`, 3) + (kx >= WAND - 60 && f < 200 ? kapsel(Math.min(kx, 2310), Y, GRUEN, 0) : "") + kiste(2308, Y + 30, 88, 20);
      s += kiste(WAND, -20, 70, 400, WEISS, 6) + ohne(WAND + 4, 0, 62, 376, `url(#${id})`) + kiste(WAND - 6, 372, 82, 22, WEISS, 6);
      s += strich(`M${WAND},394V${B}M${WAND + 70},394V${B}`, 3.5);
      s += strich(`M-300,${B}H3400`, 6);
      // Empfänger hinter dem Tisch
      const pp = haltung([[0, "steht"], [168, "steht", 1], [173, "steht"], [208, "hebt", 0, 1.6], [226, "merkt", 0, 1.5], [236, "ertappt", 0, 1.7]], f), px = 2690, py = 878;
      s += fig("p41-post", pp, px, py, G, 1);
      s += this.tisch + stapel + boden;
      if (f >= 200) {                             // die grüne Kapsel fällt aus dem Rohr auf den Haufen und wird genommen
        const h = hand("p41-post", pp, px, py, G), zu = [2352, 640], t = f - 200;
        if (f < 208) s += kapsel(2352, 600 + 46 * (t / 8) * (t / 8) * 1, GRUEN, 60 * t / 8);
        else { const a = h[0], u = sanft((f - 209) / 9); s += kapsel(mische(zu[0], a[0], u), mische(646, a[1] - 26, u), GRUEN, mische(60, -12, u)); }
      }
      // Brocken
      if (f >= T) for (let i = 0; i < 40; i++) {
        const x0 = i < 9 ? LOCH - 90 + i * 24 : LOCH + 140 + (i - 9) * 40, ab = i < 9 ? T : 82 + (x0 - 760) / 14.9; if (x0 > WAND - 30) continue;
        const t = f - ab; if (t < 0) continue;
        const y0 = Y + (i % 3 - 1) * 70, vx = (i < 9 ? (zufall(i) - 0.62) * 13 : (zufall(i) - 0.5) * 5), vy = -7 * zufall(i + 5), gr = 13 + 15 * zufall(i + 40), yb = B - gr * 0.55, tt = (-vy + Math.sqrt(vy * vy + 2 * 1.1 * (yb - y0))) / 1.1, u = Math.min(t, tt), hopp = t > tt ? 16 * Math.abs(Math.sin((t - tt) * 0.45)) * Math.exp(-(t - tt) / 5) : 0;
        s += bei(x0 + vx * u, y0 + vy * u + 0.55 * u * u - hopp, eck([[-gr, -gr * 0.5], [gr * 0.4, -gr * 0.7], [gr, gr * 0.2], [gr * 0.2, gr * 0.6], [-gr * 0.8, gr * 0.5]], WEISS, 4), dreh((zufall(i + 9) - 0.5) * 30 * Math.min(t, tt)));
      }
      // Sie: klopft, holt aus, schlägt zu, staunt, geht der Kapsel nach
      const x = X0 + 1610 * fahrt(f, 94, 116, 0.12), los = f >= 94 && f < 210;
      const hp = los ? gang(x - X0, G) : haltung([[0, "klopft"], [12, "klopft", 0, 1], [16, "klopft", 3, -1], [22, "klopft", 0, 1], [26, "klopft", 3, -1], [36, "holt", 0, 1.7], [50, "haut", 0, 1], [58, "staunt", 0, 1.6], [84, "ab", 0, 1.6], [210, "steht", 1], [222, "fragt", 0, 1.7]], f);
      s += fig("p41-rohr", hp, x, B, G);
      const h = hand("p41-rohr", hp, x, B, G)[1];
      if (f < 66) { const w = f < 36 ? 30 + 34 * (hp[1] / 3) : f < 50 ? mische(30, -52, sanft((f - 36) / 12)) : mische(-52, 82, Math.pow(lin(f, 50, 4), 1.4)) - 20 * lin(f, 56, 8); s += hammer(h, w); }
      else if (f < 300) { const t = f - 66; s += hammer([X0 + 190 + 60 * lin(f, 66, 12), Math.min(690 + 1.1 * t * t, B - 30)], Math.min(62 + t * 3, 90)); }
      for (const a of [15, 25]) s += schlag(f - a, 672, 486, 40, 5, -1.3, 1.3, 26);
      s += schlag(f - T, LOCH, Y + 20, 150, 12, 0, PI2, 60, 7) + staub(f - T, LOCH, B - 10, 1.6, 8, 24);
      setze(this.g, `<g transform="translate(${r1(-cam)} 0)">${s}</g>`);
    }
  };
})();

/* ---- 319 Eine Tür für alle ---------------------------------------------- */
const p41tuer = (() => {
  const id = "p41t", V = 7.2, ST = [370, 640, 910], L = 138, WAND = 1560, G = 0.56, JAM = 92;
  // Wege: jeder Flur führt über Rampen zur selben Tür; Strecke d = Abstand bis zur Tür
  const wege = [[[-200, 370], [470, 370], [730, 640], [830, 640], [1060, 910], [2300, 910]], [[-200, 640], [730, 640], [830, 640], [1060, 910], [2300, 910]], [[-200, 910], [2300, 910]]];
  const lang = w => { const a = [0]; for (let i = 1; i < w.length; i++) a.push(a[i - 1] + Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1])); return a; };
  const M = wege.map(lang), bisTuer = wege.map((w, k) => { const i = w.length - 1; return M[k][i] - (w[i][0] - (WAND - 78)); });
  const ort = (k, d) => { const s = bisTuer[k] - d, m = M[k], w = wege[k]; let i = 1; while (i < m.length - 1 && s > m[i]) i++; const u = (s - m[i - 1]) / (m[i] - m[i - 1]); return [mische(w[i - 1][0], w[i][0], u), mische(w[i - 1][1], w[i][1], u), Math.atan2(w[i][1] - w[i - 1][1], w[i][0] - w[i - 1][0]) * 180 / Math.PI]; };
  // gemeinsame Strecke bis zur Tür: ab hier teilen sich die Flure k und j den Weg
  const teilt = (k, j) => k === j ? 1e9 : Math.min(k, j) === 0 && Math.max(k, j) === 1 ? bisTuer[1] - M[1][1] + 105 : WAND - 78 - 1060 + 105;
  const wagen = [2, 1, 0, 2, 0, 1, 2, 2, 0, 1, 2, 0, 1, 2, 2, 0, 1, 0].map((k, i) => ({ k, i, t: 6 + i * 21 }));
  const halt = []; for (const w of wagen) { if (w.t < JAM - 6) { w.q = -1e9; continue; } let d = 0; for (const o of halt) if (o.q < teilt(w.k, o.k)) d = Math.max(d, o.q + L); w.q = d; halt.push(w); }
  const last = i => { const a = i % 4, r = ring(-30, -13, 13, WEISS, 4) + ring(30, -13, 13, WEISS, 4) + ring(-30, -13, 3, INK, 0) + ring(30, -13, 3, INK, 0), b = kiste(-52, -38, 104, 12, WEISS, 4); return r + b + (a === 0 ? kiste(-42, -104, 84, 66, WEISS, 4) + strich("M-42,-80H42M0,-104V-80", 3) : a === 1 ? kiste(-46, -64, 92, 26, WEISS, 4) + kiste(-38, -90, 76, 26, WEISS, 4) + kiste(-44, -114, 82, 24, WEISS, 4) + strich("M-26,-51H8M-20,-77H10M-26,-102H4", 3) : a === 2 ? form("M-20,-100V-116H20V-100", "none", 4) + kiste(-46, -100, 92, 62, WEISS, 4) + strich("M-26,-100V-38M26,-100V-38", 3) : [0, 1, 2, 3].map(j => kiste(-46 + j * 23, -108 + (j % 2) * 8, 23, 70 - (j % 2) * 8, j === 2 ? `url(#${id})` : WEISS, 4)).join("")); };
  return {
    n: 252,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      let s = "";
      // Haus im Schnitt
      s += eck([[20, 118], [WAND + 90, 118], [WAND + 40, 60], [70, 60]], `url(#${id})`, 6) + ohne(50, 118, WAND - 50, 792, WEISS);
      const zimmertuer = (x, y) => kiste(x, y - 178, 92, 178, PAPIER, 4) + ring(x + 78, y - 88, 5, INK, 0), fenster = (x, y, b = 130) => kiste(x, y - 186, b, 100, PAPIER, 4) + strich(`M${x + b / 2},${y - 186}v100`, 3), tafel = (x, y) => kiste(x, y - 170, 110, 70, WEISS, 4) + strich(`M${x + 16},${y - 148}h60M${x + 16},${y - 130}h78M${x + 16},${y - 114}h40`, 3);
      s += zimmertuer(110, 370) + fenster(260, 370) + zimmertuer(110, 640) + tafel(260, 640) + zimmertuer(420, 640) + fenster(110, 910) + zimmertuer(300, 910) + tafel(440, 910) + zimmertuer(600, 910) + fenster(740, 910) + fenster(1180, 910, 170);
      s += [700, 960, 1220].map(x => fenster(x, 370, 170)).join("") + [960, 1220].map(x => fenster(x, 640, 170)).join("");
      const decke = (p, t = 22) => eck([...p, ...[...p].reverse().map(q => [q[0], q[1] + t])], `url(#${id})`, 5);
      s += decke([[50, 370], [470, 370], [730, 640]]) + decke([[50, 640], [830, 640], [1048, 896]]);
      const gelaender = (a, b) => { let d = ""; for (let i = 0; i <= 5; i++) { const x = mische(a[0], b[0], i / 5), y = mische(a[1], b[1], i / 5); d += `M${r1(x)},${r1(y)}v-74`; } return strich(d + `M${a[0]},${a[1] - 74}L${b[0]},${b[1] - 74}`, 3); };
      s += gelaender([470, 370], [730, 640]) + gelaender([830, 640], [1060, 910]);
      s += kiste(28, 118, 24, 792, `url(#${id})`, 5) + kiste(WAND, 118, 26, 534, `url(#${id})`, 5) + kiste(WAND - 8, 648, 42, 16, WEISS, 5);
      s += strich("M-20,910H1940", 7) + strich("M-20,1000H1940M200,955h90M700,955h90M1200,955h90M1700,955h90", 3.5);
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const lage = w => { const d = V * (w.t - f) + 0; return Math.max(d, w.q); };
      // Türblatt: jeder Wagen stößt es auf, danach fällt es zu; ab JAM klemmt es
      let auf = 0; for (const w of wagen) { const d = lage(w); if (w.q < 0) auf = Math.max(auf, sanft((70 - d) / 60) * sanft((d + 330) / 90)); }
      const ruck = f >= 124 && f < 196 ? Math.max(0, Math.sin((f - 124) * 0.5)) : 0, stoss = feder(f - JAM - 1, 12, 1.2, 5);
      const offen = f < JAM ? auf : 0.05 + 0.02 * ruck + stoss / 200;
      // Wagen
      for (const w of wagen) {
        const d = lage(w), [x, y, a] = ort(w.k, d); if (x < -80 || x > 2000) continue;
        const n = w.q >= 0 ? f - (w.t - w.q / V) : -1, st = feder(n, 9, 0.9, 5) - (ruck && w.q < 1 && w.q >= 0 ? 6 * ruck : 0);
        const wackel = n < 0 ? 1.4 * Math.sin(d * 0.09) : feder(n, 5, 0.9, 5);
        s += bei(x + st * Math.cos(a * Math.PI / 180), y, last(w.i), dreh(a + wackel));
        if (w.q >= 0) s += schlag(n, x + 58, y - 60, 14, 4, -1, 1, 20, 4);
      }
      // oben schiebt jemand den letzten Wagen, sieht nach der Uhr
      const L0 = wagen[wagen.length - 1], dO = lage(L0), pO = ort(0, dO), nO = f - (L0.t - L0.q / V), xO = pO[0] - 118;
      s += fig("p41-oben", nO < 0 ? gang(xO + 400, G) : haltung([[0, "steht"], [6, "schaut", 0, 1.6]], nO), xO, 370, G);
      // Tür von der Seite: Rahmen in der Wand, das Blatt schwingt nach außen
      const b = 168 * offen, tx = WAND + 26;
      s += strich(`M${WAND + 4},664V910M${WAND + 22},664V910`, 3);
      const blatt = eck([[tx, 668], [tx + b + 14, 668 - 14 * offen], [tx + b + 14, 910 + 14 * offen], [tx, 910]], WEISS, 5) + (b > 40 ? eck([[tx + 26 * offen, 700], [tx + b - 12, 696], [tx + b - 12, 764], [tx + 26 * offen, 764]], "none", 3) : "") + ring(tx + b + 6, 818, 9, WEISS, 5);
      s += blatt;
      // Keil unter der Tür
      const keil = f >= JAM - 12 ? eck([[tx + 12, 912], [tx + 86, 912], [tx + 12, 884]], GRUEN, 5) : "";
      // draußen: winkt durch, zieht, kniet, zeigt
      const ax = 1810, zx = tx + 122;
      const xa = f < 100 ? ax : mische(ax, zx, fahrt(f, 100, 14)), po = f < 100 ? ["steht", f > 60 && f < 64 ? 0 : 0] : f < 114 ? gang(ax - xa, G) : haltung([[0, "greift", 0, 1.4], [124, "zieht"], [198, "laesst", 0, 1.4], [212, "buecken", 0, 1.8]], f);
      let pz = po, xz = xa; if (f >= 124 && f < 198) pz = ["zieht", 8 * ruck];
      if (f >= 114 && f < 198) { const h = hand("p41-zieht", pz, 0, 0, G, -1); xz = tx + b + 20 - Math.min(h[0][0], h[1][0]) - 6; }
      if (f >= 198) { const h = hand("p41-zieht", ["zieht", 0], 0, 0, G, -1), h2 = tx + 34 - Math.min(h[0][0], h[1][0]) - 6; xz = mische(h2, h2 + 24, sanft((f - 198) / 12)); }
      s += keil + fig("p41-zieht", pz, xz, 910, G, -1);
      if (f >= 124 && f < 198) s += schlag((f - 124) % 12.57 < 6 ? (f - 124) % 12.57 : -1, tx + 20, 640, 26, 5, -2.6, -0.4, 22, 4);
      s += f >= 222 ? schlag((f - 222) / 1.2, tx + 52, 880, 40, 5, -2.7, -0.3, 26, 5) : "";
      setze(this.g, s);
      // am Ende näher heran: Der Grund liegt am Boden
      const z = 1 + 0.55 * weg(f, 206, 26); for (const g of [this.a, this.g]) g.setAttribute("transform", `translate(${r1(1920 * (1 - z))} ${r1(1000 * (1 - z))}) scale(${z})`);
    }
  };
})();

/* ---- 330 Umzug vor fremdem Schloss -------------------------------------- */
const p41umzug = (() => {
  const id = "p41u", B = 910, TX = 760, TB = 230, G = 1.02;
  const schluessel = (g = 1) => `<g transform="scale(${g})">${ring(0, 0, 40, GRUEN, 6)}${ring(0, 0, 15, WEISS, 5)}${form("M-10,38V150H10V128H34V108H10V92H28V74H10V38Z", GRUEN, 6)}</g>`;
  /* Hand von oben, hält einen Ring zwischen Daumen und Zeigefinger; der Ring hängt bei (0, 0) */
  const griff = () => glied([[8, -900], [14, -250]], 128) + eck([[-74, -900], [102, -900], [110, -330], [-82, -330]], WEISS, 6) + kiste(-96, -340, 220, 46, WEISS, 6) + ring(76, -317, 9, WEISS, 5) +
    form("M-62,-262Q-70,-190 -48,-150L60,-140Q92,-180 82,-262Z", WEISS, 6) + finger3([[52, -168], [66, -96], [30, -52]], 34) + finger3([[24, -166], [36, -88], [14, -36]], 36) + finger3([[-46, -190], [-74, -84], [-10, -12]], 40) + ohne(-40, -262, 100, 92, WEISS);
  return {
    n: 250,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      let s = "";
      s += eck([[60, 210], [1160, 210], [1080, 70], [140, 70]], `url(#${id})`, 6) + kiste(100, 210, 1020, B - 210, WEISS, 6);
      // Schaufenster mit den Möbeln
      s += kiste(170, 400, 500, 400, PAPIER, 6) + kiste(150, 800, 540, 26, WEISS, 5) + eck([[150, 330], [690, 330], [720, 400], [120, 400]], WEISS, 5) + strich("M228,330L212,400M306,330L304,400M384,330L396,400M462,330L488,400M540,330L580,400M618,330L664,400", 4);
      s += bei(400, 800, form("M-150,-70V-150Q-150,-172 -128,-172H128Q150,-172 150,-150V-70Z") + strich("M0,-172V-80", 4) + kiste(-172, -122, 40, 100) + kiste(132, -122, 40, 100) + kiste(-132, -84, 264, 58) + strich("M0,-84V-26M-146,-20V0M146,-20V0", 5));
      s += bei(228, 800, strich("M0,0V-262", 5) + eck([[-34, -262], [34, -262], [52, -330], [-52, -330]].map(q => [q[0], q[1]]), WEISS, 5) + strich("M-26,0H26", 7));
      s += bei(604, 800, eck([[-30, 0], [30, 0], [40, -74], [-40, -74]], WEISS, 5) + form("M0,-74C-10,-150 -60,-170 -56,-214C-16,-206 0,-160 0,-74C4,-180 44,-220 62,-248C74,-190 40,-130 0,-74Z", WEISS, 5));
      // Tür
      s += kiste(TX - 26, 356, TB + 52, B - 356, WEISS, 6);
      s += kiste(TX + 40, 250, TB - 80, 74, WEISS, 5) + strich(`M${TX + 66},300q22,-40 46,0t46,0`, 5);
      s += strich(`M-20,${B}H1940`, 7) + strich("M-20,1010H1940M160,962h100M700,962h100M1240,962h100M1720,962h100", 3.5);
      // Umzugswagen, Laderaum offen und leer
      s += kiste(1330, 250, 700, 560, WEISS, 6) + kiste(1372, 296, 700, 470, `url(#${id})`, 5) + strich("M1372,766H1920M1372,640h548M1372,470h548", 3) + kiste(1310, 806, 720, 34, WEISS, 6) + ring(1690, 860, 62, WEISS, 6) + ring(1690, 860, 24, WEISS, 5) + eck([[1330, 820], [1330, 846], [1140, B], [1110, B]], WEISS, 5) + strich("M1286,838l8,14M1240,858l8,14M1194,878l8,14", 4);
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const x0 = 1210, x1 = 1090, geht = f >= 10 && f < 26, x = mische(x0 + 60, x1, fahrt(f, 10, 18));
      const zerrt = f >= 38 && f < 82 ? Math.max(0, Math.sin((f - 38) * 0.57)) : 0, r = zerrt * 5;
      // Türblatt mit Schloss
      s += kiste(TX + r * 0.6, 380, TB, B - 380, PAPIER, 6) + kiste(TX + 34 + r * 0.6, 420, TB - 68, 150, "none", 4) + kiste(TX + 34 + r * 0.6, 740, TB - 68, 130, "none", 4);
      const griffP = [TX + TB - 34 + r * 0.6, 686];
      s += kiste(TX - 30, 602, TB + 60, 34, WEISS, 5) + strich(`M${TX - 14},619h1M${TX + TB + 14},619h1`, 9);
      const lw = f >= 38 && f < 100 ? 9 * Math.sin(f * 1.1) * (f < 82 ? zerrt : Math.exp(-(f - 82) / 6)) : 0;
      s += strich(`M${griffP[0] - 12},${griffP[1] - 34}v68`, 9) + ring(...griffP, 11, WEISS, 5);
      s += bei(TX + 96, 620, form("M-46,20V-20A46,46 0 0 1 46,-20V20H26V-20A26,26 0 0 0 -26,-20V20Z") + kiste(-76, 16, 152, 128, WEISS, 7) + ring(0, 66, 17, INK, 0) + form("M-8,70H8L14,112H-14Z", INK, 0) + ring(-60, 32, 4, INK, 0) + ring(60, 32, 4, INK, 0) + ring(-60, 128, 4, INK, 0) + ring(60, 128, 4, INK, 0), dreh(lw));
      // Wagen: jemand wartet
      s += fig("p41-pack", haltung([[0, "wartet"], [134, "schaut", 0, 2], [206, "uhr", 0, 1.8]], f), 1560, B, G);
      // Hand mit dem Schlüssel
      const hub = 150 * weg(f, 162, 7) - 70 * sanft((f - 176) / 10) + 130 * weg(f, 189, 7) - 26 * sanft((f - 204) / 14), ky = -640 + 990 * weg(f, 118, 30) - hub, kx = 1010 - 14 * sanft((f - 160) / 40);
      const pend = f > 118 ? 15 * Math.sin((f - 118) * 0.17) * Math.exp(-lin(f, 130, 60) * 1.6) + feder(f - 163, 13, 0.4, 14) + feder(f - 190, 13, 0.4, 14) : 0;
      if (f >= 116) s += bei(kx, ky, bei(0, 6, ring(0, 24, 26, "none", 7) + bei(0, 50, bei(0, 40, schluessel(1.05)), dreh(0)) + bei(8, 46, form("M0,0L34,18L62,92L10,110L-16,38Z", WEISS, 5) + ring(10, 24, 5, WEISS, 4) + strich("M40,56q-20,-8 -22,14q2,22 26,12M10,62l22,-8M14,74l20,-6", 4.5), dreh(-28)), dreh(pend)) + griff());
      // Sie: zerrt, sucht, staunt, streckt sich, springt
      let p, y = B, xf = x;
      if (geht) p = gang(x - x0 - 60, G);
      else if (f < 10) p = ["steht", 0];
      else if (f < 38) p = haltung([[0, "ruettelt", 0, 1.6]], f - 27);
      else if (f < 82) p = ["ruettelt", 4 + 2 * zerrt];
      else p = haltung([[82, "ruettelt", 6, -1.5], [92, "sucht", 0, 1.6], [108, "zuckt", 0, 1.7], [130, "schaut", 0, 1.6], [150, "reckt", 0, 1.5], [168, "springt"], [177, "reckt", 5, 1], [185, "springt"], [194, "reckt", 5, 1], [204, "sinkt", 0, 2]], f);
      if (f >= 27 && f < 92) { const h = hand("p41-umzug", p, 0, 0, G, -1), q = Math.min(h[0][0], h[1][0]); xf = mische(x, griffP[0] - q + 8, sanft((f - 27) / 10)); this.xf = xf; }
      else if (f >= 92) xf = 1120;
      for (const ab of [168, 185]) { const t = lin(f, ab, 9); if (t > 0 && t < 1) y = B - 4 * 92 * t * (1 - t); }
      s += fig("p41-umzug", p, xf, y, G, -1) + staub(f - 177, xf, B, 0.6, 5, 12) + staub(f - 194, xf, B, 0.6, 5, 12);
      if (f >= 38 && f < 82) s += schlag(((f - 38) % 11) - 3, TX + 96, 590, 86, 6, -2.8, -0.3, 24);
      setze(this.g, s);
    }
  };
})();
/* ---- 364 Sofa im Treppenhaus -------------------------------------------- */
const p41sofa = (() => {
  const id = "p41s", U = 940, O = 462, D = 36, L0 = 740, L1 = 1150, MX = 945, G = 0.8, LG = 476, HO = 190;
  const sofa = form(`M${-LG / 2 + 30},50V-78Q${-LG / 2 + 30},-95 ${-LG / 2 + 48},-95H${LG / 2 - 48}Q${LG / 2 - 30},-95 ${LG / 2 - 30},-78V50Z`) + strich("M0,-95V-10", 4) + kiste(-LG / 2 + 40, -14, LG / 2 - 40, 34) + kiste(0, -14, LG / 2 - 40, 34) + kiste(-LG / 2 + 30, 20, LG - 60, 50, `url(#${id})`) + kiste(-LG / 2, -42, 46, 116) + kiste(LG / 2 - 46, -42, 46, 116) + kiste(-LG / 2 + 12, 74, 18, 21, INK, 2) + kiste(LG / 2 - 30, 74, 18, 21, INK, 2);
  return {
    n: 262,
    baue(svg) {
      [this.a, this.g, this.v] = lagen(svg, id, 3);
      let s = ohne(0, 0, W, O, WEISS) + ohne(0, O, W, U - O, WEISS);
      // unten: Tür, Briefkästen; oben: Wohnungstür, Fenster, Bild
      s += kiste(90, U - 330, 180, 330, PAPIER, 5) + kiste(116, U - 300, 128, 110, WEISS, 4) + ring(246, U - 160, 8, INK, 0);
      for (let i = 0; i < 6; i++) s += kiste(1640 + (i % 2) * 104, 620 + Math.floor(i / 2) * 66, 92, 54, PAPIER, 4) + strich(`M${1660 + (i % 2) * 104},${638 + Math.floor(i / 2) * 66}h50`, 4);
      s += kiste(110, O - 330, 170, 330, PAPIER, 5) + ring(136, O - 160, 8, INK, 0) + kiste(430, 90, 230, 170, PAPIER, 5) + strich("M545,90V260", 4) + kiste(1620, 100, 180, 140, PAPIER, 5) + strich("M1640,220L1690,150L1722,190L1750,166L1782,220", 4);
      // Treppe hinten, führt durch die Öffnung nach oben
      let d = `M1580,${U}`; const N = 9, b = 48, h = (U - O) / N; for (let i = 0; i < N; i++) d += `V${r1(U - (i + 1) * h)}H${1580 - (i + 1) * b}`;
      s += form(d + `V${r1(O + 60)}L1500,${U}Z`, PAPIER, 5);
      s += strich(`M1560,${U - h}V${U - h - 130}L1168,${O - 78}`, 6) + strich([1, 2, 3, 4, 5, 6].map(i => `M${1560 - i * 58},${r1(U - h - 130 - i * 60)}v118`).join(""), 3.5);
      this.a.innerHTML = s;
      this.v.innerHTML = kiste(-20, O, L0 + 20, D, `url(#${id})`, 6) + kiste(L1, O, 800, D, `url(#${id})`, 6) + strich(`M-20,${U}H1940`, 7) + strich("M-20,1016H1940", 4);
    },
    zeige(f) {
      let s = "";
      // Sofa: Mitte, Neigung
      let x = MX, y = U - 262, w = 0;
      const zerr = f >= 14 && f < 74 ? Math.sin((f - 14) * PI2 / 20) * sanft((f - 14) / 6) * sanft((74 - f) / 6) : 0;
      x += 34 * zerr; w += 4 * zerr;
      // dreimal gegen die Decke
      const st = [84, 97, 110], hoch = f < 76 ? 0 : f < 122 ? Math.max(...st.map(a => f <= a ? Math.pow(lin(f, a - 7, 7), 2) : 1 - sanft((f - a) / 6))) : 0, ANSCHLAG = O + D + HO / 2 + 2;
      y = mische(y, ANSCHLAG, hoch); w += st.reduce((q, a) => q + feder(f - a, 3, 1.1, 4), 0);
      // drehen, durch die Öffnung werfen, oben ablegen
      const auf = sanft((f - 176) / 20), wurf = lin(f, 202, 15), legt = lin(f, 217, 12);
      if (f >= 176) { w = -90 * auf; y = mische(U - 262, U - 262 + 6, auf); }
      if (f >= 196) y += 26 * sanft((f - 196) / 6);
      if (wurf > 0) y = mische(U - 230, O - 242, 1 - (1 - wurf) * (1 - wurf));
      if (legt > 0) { const k = legt * legt; w = -90 + 90 * k; x = mische(MX, 470, 1 - (1 - legt) * (1 - legt)); y = Math.min(mische(O - 242, O - HO / 2, k), O - Math.abs(Math.sin(w * Math.PI / 180)) * LG / 2 - Math.abs(Math.cos(w * Math.PI / 180)) * HO / 2); }
      if (f >= 229) y -= 18 * Math.abs(Math.sin((f - 229) * 0.42)) * Math.exp(-(f - 229) / 4);
      // unten: zwei, die tragen
      const T = ["p41-sofa-a", "p41-sofa-b"];
      const nah = 118 * auf;
      const tr = T.map((k, i) => {
        const r = i ? -1 : 1, z = zerr * r;                                       // z > 0: das Sofa kommt auf die Person zu … weg von ihr
        let p = f < 76 ? (z < 0 ? ["traegt", -7 * z] : ["schiebt", 5 * z]) : f < 122 ? ["hebt", 3.4 * hoch] : f < 176 ? haltung([[122, "schiebt"], [140 + i * 4, "schaut", 0, 1.8], [172, "schaut", 4, -1.5]], f) : f < 200 ? ["schiebt", 5 * Math.sin(Math.PI * lin(f, 176, 22))] : haltung([[200, "hebt", 1, 0.8], [216, "frei", 0, 1.3], [230, "freut", 0, 1.4]], f);
        const h = hand(k, p[0] === "freut" || p[0] === "frei" ? ["traegt", 0] : p, 0, 0, G, 1), hx = (h[0][0] + h[1][0]) / 2, hy = (h[0][1] + h[1][1]) / 2;
        const px = MX + (f < 76 ? 34 * zerr * (z < 0 ? 0.75 : 0.35) : 0) - r * (LG / 2 + hx - 34 - nah), hop = f >= 176 && f < 196 ? 9 * Math.abs(Math.sin((f - 176) * Math.PI / 10)) : 0;
        return { k, p, px, r, hop, hy };
      });
      for (const q of tr) s += fig(q.k, q.p, q.px, U - q.hop, G, q.r);
      s += bei(x, y, sofa, dreh(w));
      // Hände vor das Sofa: der nahe Arm liegt schon davor, dazu Schwungstriche
      if (f >= 14 && f < 74) s += strich(zerr > 0.5 ? `M${MX + 330},620h54M${MX + 340},646h34` : zerr < -0.5 ? `M${MX - 330},620h-54M${MX - 340},646h-34` : "", 5);
      for (const a of st) s += schlag(f - a, L0 - 10, O + D + 6, 26, 5, 0.3, 2.2, 30, 6) + schlag(f - a, L1 + 10, O + D + 6, 26, 5, 0.9, 2.8, 30, 6);
      for (let i = 0; i < 14; i++) { const a = st[i % 3], n = f - a; if (n >= 0 && n < 26) s += eck([[-6, -5], [7, -3], [3, 6]].map(q => [q[0] + L0 + 20 + zufall(i) * 380 + (zufall(i + 4) - 0.5) * 3 * n, q[1] + O + D + 0.6 * n * n]), WEISS, 3); }
      // oben: kommt dazu, sieht hinunter, zeigt die Drehung
      const cx = mische(1980, 1290, fahrt(f, 92, 46, 0.15)), pc = f < 138 ? gang(1980 - cx, G) : haltung([[0, "schaut", 0, 1.4], [150, "auf", 0, 1.3], [158, "kreist", 0, 1], [170, "kreist", 0, 1], [182, "kreist", 0, 1], [194, "auf", 6, -1.5], [226, "freut", 0, 1.5]], f);
      s += f > 92 ? fig("p41-sofa-c", pc, cx, O, G, -1) : "";
      if (f >= 156 && f < 214) {                                                   // grüner Pfeil: so herum
        const u = weg(f, 156, 14) * (1 - lin(f, 197, 6)), n = Math.round(20 * u), p = []; for (let i = 0; i <= n; i++) { const a = 0.2 - i / 20 * 2.5; p.push([MX + 150 * Math.cos(a), 250 + 130 * Math.sin(a)]); }
        if (n > 1) { const [q, r] = [p[p.length - 1], p[p.length - 2]], a = Math.atan2(q[1] - r[1], q[0] - r[0]), z = (d, l) => [q[0] + l * Math.cos(a + d), q[1] + l * Math.sin(a + d)], sp = eck([z(0, 46), z(1.9, 40), z(-1.9, 40)], GRUEN, 6); s += strich(kurve(p), 38) + sp + strich(kurve(p), 26, GRUEN) + eck([z(0, 40), z(1.9, 33), z(-1.9, 33)], GRUEN, 0); }
      }
      s += staub(f - 229, 470, O, 1.6, 8, 20);
      setze(this.g, s);
    }
  };
})();

/* ---- 370 Klingelbrett ohne Namen ---------------------------------------- */
const p41klingel = (() => {
  const id = "p41k", B = 950, G = 0.8, PX = 1040, PY = 560, SP = 5, ZE = 8, DX = 42, DY = 37;
  const knopf = i => [PX + 32 + (i % SP) * DX, PY + 34 + Math.floor(i / SP) * DY];
  const FE = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if (!(r === 2 && c > 1 )) FE.push([150 + c * 285, 86 + r * 172 + (r === 2 ? 60 : 0)]);
  const FB = 150, FH = 124;
  const dinge = [
    () => kiste(20, 84, 44, 40, WEISS, 4) + form("M42,84C36,50 10,44 14,24C34,30 42,54 42,84C46,46 64,36 74,14C82,44 60,60 42,84Z", WEISS, 4),
    n => bei(76, 124, form("M-10,0V-46H-52L-66,-30V-86L-52,-70H10L64,-100V-16L10,-46V0Z", WEISS, 4), dreh(-8 + 5 * Math.sin(n * 0.35))),
    () => bei(70, 70, eck([[-80, 34], [-86, 14], [40, -34], [48, -10]], WEISS, 4) + eck([[38, -42], [76, -56], [88, -20], [50, -4]], WEISS, 4) + strich("M-20,24L-36,60M-20,24L0,60", 4)),
    n => bei(75, 128, strich("M0,0V-70", 7) + form("M-60,-66A60,50 0 0 1 60,-66Q40,-80 20,-66Q0,-80 -20,-66Q-40,-80 -60,-66Z", WEISS, 4), dreh(6 * Math.sin(n * 0.3))),
    n => bei(75, 70, ring(0, 6, 40, WEISS, 5) + strich("M0,6V-18M0,6L16,14M-26,40l-10,14M26,40l10,14", 5) + ring(-26, -34, 13, WEISS, 4) + ring(26, -34, 13, WEISS, 4), dreh(9 * Math.sin(n * 1.6) * Math.exp(-n / 30))),
    n => bei(80, 128, strich("M-10,0L20,-74", 8) + eck([[6, -70], [40, -56], [58, -96], [16, -112]], WEISS, 4) + strich("M22,-72L32,-104M34,-68L46,-98", 3), dreh(8 * Math.sin(n * 0.4))),
    () => bei(75, 124, kiste(-50, -64, 100, 64, WEISS, 4) + ring(0, -30, 22, WEISS, 4) + ring(0, -30, 9, INK, 0) + kiste(-34, -80, 30, 16, WEISS, 4)),
    n => bei(75, 124, form("M-44,0V-58H34V0Z", WEISS, 4) + form("M34,-46H54V-16H34", "none", 5) + strich([0, 1, 2].map(i => `M${-28 + i * 22},${-70 - 5 * Math.sin(n * 0.2 + i)}q8,-9 0,-18t0,-18`).join(""), 3.5))
  ];
  const WER = 9;                                                                    // in diesem Fenster steht jemand
  return {
    n: 262,
    baue(svg) {
      svg.innerHTML = grund(id) + "<g><g></g><g></g></g>"; this.k = svg.lastElementChild; [this.a, this.g] = this.k.children;
      let s = eck([[40, 40], [1880, 40], [1840, -60], [80, -60]], `url(#${id})`, 5) + kiste(80, 40, 1760, B - 40, WEISS, 5);
      let z = ""; for (let i = 0; i < 46; i++) { const x = 100 + zufall(i) * 1640, y = 60 + zufall(i + 50) * 860; z += `M${r1(x)},${r1(y)}h44v16h-20`; } s += strich(z, 2);
      s += strich("M80,392H1840", 3.5);
      // Haustür
      s += kiste(760, 540, 220, B - 540, WEISS, 5) + kiste(784, 564, 172, B - 564, PAPIER, 5) + kiste(808, 590, 124, 130, `url(#${id})`, 4) + ring(936, 770, 9, WEISS, 5) + eck([[730, 540], [1010, 540], [980, 506], [760, 506]], WEISS, 5);
      // Klingelbrett
      s += kiste(PX, PY, 232, 330, WEISS, 6); for (const [x, y] of [[10, 10], [222, 10], [10, 320], [222, 320]]) s += ring(PX + x, PY + y, 3, INK, 0);
      s += strich(`M-200,${B}H2100`, 6) + strich("M-200,1022H2100", 3.5);
      this.a.innerHTML = s;
    },
    zeige(f) {
      const z = mische(1.86, 1, weg(f, 126, 32)), cx = 1236, cy = 742, tx = mische(W / 2 - cx * z, 0, z < 1.0001 ? 1 : 0), u = (1.86 - z) / 0.86;
      this.k.setAttribute("transform", `translate(${r1(mische(W / 2 - cx * 1.86, 0, u))} ${r1(mische(H / 2 - cy * 1.86, 0, u))}) scale(${z})`);
      let s = "";
      // welche Knöpfe sind gedrückt
      const wahl = (name, j) => { const h = hand("p41-klingel", [name, j], 0, B, G, -1).sort((a, b) => a[0] - b[0])[0], r = klemme(Math.round((h[1] - 6 - PY - 34) / DY), 0, ZE - 1); return [r * SP + 3, knopf(r * SP + 3)[0] - h[0] + 22]; };
      const WA = [wahl("zeigt", 5), wahl("hoch", 3), wahl("tief", 5)], einzel = [[WA[0][0], 22], [WA[1][0], 42], [WA[2][0], 60]], wisch = 98;
      for (let i = 0; i < SP * ZE; i++) {
        const [x, y] = knopf(i), r = Math.floor(i / SP), an = einzel.some(q => q[0] === i && f >= q[1] && f < q[1] + 8) || (f >= wisch + r * 2.6 && f < wisch + r * 2.6 + 9);
        s += ring(x, y, 13, WEISS, 4) + (an ? ring(x, y, 7, INK, 0) : ring(x - 1.5, y - 1.5, 6, WEISS, 2.4));
      }
      for (const [i, a] of einzel) { const [x, y] = knopf(i); s += schlag((f - a) / 1.3, x, y, 20, 8, 0, PI2, 18, 4); }
      if (f >= wisch && f < 132) { const n = f - wisch; s += strich([0, 1, 2, 3, 4, 5].map(i => { const a = -2.6 + i * 0.42, q = 170 + 16 * ((n * 0.6 + i * 0.37) % 1); return `M${ecken([[PX + 116 + q * Math.cos(a), PY + 150 + q * 1.15 * Math.sin(a)]])}L${ecken([[PX + 116 + (q + 28) * Math.cos(a), PY + 150 + (q + 28) * 1.15 * Math.sin(a)]])}`; }).join(""), 5); }
      // Fenster: Läden auf, etwas schaut heraus
      FE.forEach(([x, y], i) => {
        const ab = 146 + Math.floor(zufall(i * 7 + 3) * 34), n = f - ab, a = n < 0 ? 0 : Math.min(1, n / 5) + feder(n - 5, 0.12, 0.9, 4), offen = n >= 0;
        s += kiste(x - 6, y - 6, FB + 12, FH + 12, WEISS, 5) + (offen ? ohne(x, y, FB, FH, `url(#${id})`) : "");
        if (offen) {
          const hoch = 1 - weg(f, ab + 2, 9), innen = i === WER ? fig("p41-mieter", ["schaut", (f - ab) % 40 > 36 ? 1 : 0], x + FB / 2, y + 336 + hoch * 110, 0.8) : bei(x, y + hoch * 130, dinge[i % dinge.length](n));
          s += `<clipPath id="${id}f${i}"><path d="M${x - 60},${y - 70}H${x + FB + 60}V${y + FH}H${x - 60}Z"/></clipPath><g clip-path="url(#${id}f${i})">${innen}</g>`;
        }
        s += strich(`M${x - 6},${y + FH + 6}h${FB + 12}`, 7);
        // Läden: schmal, wenn sie quer stehen
        const c = Math.cos(a * Math.PI * 0.86), bl = FB / 2 * c, sch = 9 * Math.sin(a * 2.7);
        for (const r of [1, -1]) {
          const x0 = r > 0 ? x - 3 : x + FB + 3, x1 = x0 + r * (Math.abs(bl) < 6 ? 6 : bl);
          s += eck([[x0, y - 3], [x1, y - 3 - sch], [x1, y + FH + 3 + sch], [x0, y + FH + 3]], WEISS, 4) + strich([0.22, 0.38, 0.54, 0.7, 0.86].map(q => `M${r1(mische(x0, x1, 0.2))},${r1(y + FH * q - 6)}L${r1(mische(x0, x1, 0.8))},${r1(y + FH * q - 6)}`).join(""), 3);
        }
        s += schlag(n, x + FB / 2, y + FH / 2, 104, 8, 0, PI2, 20, 4);
      });
      // Kellerfenster: dort sitzt die Person, die zuständig ist
      const KX = 1560, KY = 760, KB = 210, KH = 170, kn = f - 204, ka = kn < 0 ? 0 : Math.min(1, kn / 6);
      s += kiste(KX - 8, KY - 8, KB + 16, KH + 16, WEISS, 5);
      if (kn >= 0) { const hp = kn < 12 ? ["auf", kn / 1.8] : ["winkt", Math.floor(kn / 5) % 2]; s += ohne(KX, KY, KB, KH, `url(#${id})`) + `<clipPath id="${id}k"><rect x="${KX - 60}" y="${KY - 60}" width="${KB + 60}" height="${KH + 60}"/></clipPath><g clip-path="url(#${id}k)">${fig("p41-keller", hp, KX + 88, KY + 330 + 130 * (1 - weg(f, 206, 9)), 0.8)}</g>`; }
      const kb = KB * Math.cos(ka * 1.9);
      s += eck([[KX + KB, KY - 3], [KX + KB - kb, KY - 3 - 14 * ka], [KX + KB - kb, KY + KH + 3 + 14 * ka], [KX + KB, KY + KH + 3]], PAPIER, 5) + strich([0.25, 0.5, 0.75].map(q => `M${r1(KX + KB - kb * q)},${KY + 14}V${KY + KH - 14}`).join(""), 4) + strich(`M${KX - 8},${KY + KH + 8}h${KB + 16}`, 7) + schlag(kn, KX + KB / 2, KY + 60, 130, 7, -3.1, -0.04, 24, 5);
      // Sprechblase mit grünem Haken
      const bl = weg(f, 218, 10); if (bl > 0) s += bei(KX + 90, KY - 26, `<g transform="scale(${r1(bl * 100) / 100})">${form("M-64,-128H64V-28H14L-6,0L-14,-28H-64Z", WEISS, 5)}${strich("M-34,-78L-10,-54L36,-104", 17)}${strich("M-34,-78L-10,-54L36,-104", 10, GRUEN)}</g>`);
      // die Figur: drückt, wartet, drückt alle
      let p, x = 1400, r = -1;
      const X = WA.map(q => q[1]);
      if (f < 98) { x = f < 32 ? X[0] : f < 52 ? mische(X[0], X[1], sanft((f - 32) / 8)) : f < 72 ? mische(X[1], X[2], sanft((f - 52) / 8)) : mische(X[2], 1390, sanft((f - 72) / 10)); p = haltung([[0, "steht"], [12, "zeigt", 0, 1.6], [24, "zeigt", 4, -1.8], [34, "hoch", 0, 2], [40, "hoch", 3], [46, "hoch", 3, -1.8], [53, "tief", 0, 1.3], [63, "tief", 5, -1.8], [74, "kinn", 0, 1.5], [88, "beide", 0, 1.5]], f); }
      else { const w = mische(1390, 1352, sanft((f - 92) / 8)); x = f < 126 ? w : mische(1352, 1400, sanft((f - 126) / 14)); p = haltung([[98, "wischt", 0, 1.7], [122, "steht"], [150, "staunt", 0, 1.6], [196, "staunt", 5, -1.6], [208, "steht", 1], [212, "runter", 0, 1.6], [232, "freut", 0, 1.6]], f); if (f >= 208) r = 1; }
      s += fig("p41-klingel", p, x, B, G, r);
      setze(this.g, s);
    }
  };
})();

/* ---- 396 Zugbrücke von innen -------------------------------------------- */
const p41burg = (() => {
  const id = "p41b", B = 880, G = 0.98, GX = 1240, WL = 640, WD = 150, UFER = GX - WL, TOR = 420, KX = 1650, KY = 660;
  const zinnen = (a, b, y) => { let d = `M${a},${y}`; for (let x = a; x < b - 1; x += 88) d += `V${y - 54}H${Math.min(x + 48, b)}V${y}H${Math.min(x + 88, b)}`; return d; };
  return {
    n: 288,
    baue(svg) {
      svg.innerHTML = grund(id) + "<g><g></g><g></g></g>"; this.k = svg.lastElementChild; [this.a, this.g] = this.k.children;
      let s = "";
      // Hof mit Mauer hinten, gedeckter Tisch
      s += form(zinnen(GX + WD, 3400, 230) + `V${B}H${GX + WD}Z`, WEISS, 5);
      let z = ""; for (let i = 0; i < 60; i++) { const x = GX + WD + 40 + Math.floor(zufall(i) * 24) * 76, y = 290 + Math.floor(zufall(i + 90) * 13) * 42; z += `M${x},${y}h54v26h-54z`; } s += strich(z, 2);
      const fahnen = (x0, x1, y, n) => { const p = i => { const u = i / n; return [mische(x0, x1, u), y + 70 * 4 * u * (1 - u)]; }; let g = strich(kurve(Array.from({ length: 13 }, (_, i) => p(i * n / 12))), 4); for (let i = 0; i < n; i++) { const [a, b] = p(i + 0.5); g += eck([[a - 24, b], [a + 24, b + 1], [a, b + 52]], i % 2 ? `url(#${id})` : WEISS, 4); } return g; };
      s += fahnen(GX + WD + 10, 2330, 290, 9) + fahnen(2330, 3260, 290, 9);
      this.tisch = kiste(2440, 690, 720, 24) + strich("M2490,714V880M3110,714V880", 9) + form("M2440,714V770Q2500,792 2560,770T2680,770T2800,770T2920,770T3040,770T3160,770V714Z", WEISS, 5)
        + [2490, 2600, 2960, 3070].map(x => form(`M${x - 24},646H${x + 24}L${x + 18},690H${x - 18}Z`, WEISS, 5) + strich(`M${x + 24},656h12v18h-16`, 4)).join("")
        + kiste(2700, 640, 170, 50) + kiste(2724, 596, 122, 44) + strich("M2700,660q14,14 28,0t28,0t28,0t28,0t28,0t30,0M2724,612q12,12 24,0t24,0t24,0t24,0t26,0", 3.5) + strich("M2756,596v-34M2786,596v-34M2816,596v-34", 6) + [2756, 2786, 2816].map(x => form(`M${x},560q-9,-12 0,-24q9,12 0,24Z`, WEISS, 3)).join("");
      // Graben und Ufer
      s += form(`M-400,${B}H${UFER}V1130H-400Z`, WEISS, 6) + form(`M${GX},${B}H3500V1130H${GX}Z`, WEISS, 6) + form(`M${UFER + 6},1002q24,-18 48,0${"t48,0".repeat(12)}V1130H${UFER + 6}Z`, `url(#${id})`, 5);
      s += strich([0, 1, 2, 3, 4].map(i => `M${UFER - 40 - i * 110},${B + 60 + (i % 2) * 50}h50M${GX + 60 + i * 420},${B + 70 + (i % 2) * 40}h60`).join(""), 3.5);
      // Torturm im Schnitt
      s += form(zinnen(GX - 20, GX + WD + 20, 130) + `V196H${GX + WD}V${B - TOR}H${GX}V196H${GX - 20}Z`, `url(#${id})`, 6);
      s += ohne(GX + 3, B - TOR + 3, WD - 6, TOR - 6, PAPIER) + strich(`M${GX + WD},${B - TOR}V${B}`, 3);
      this.a.innerHTML = s;
    },
    zeige(f) {
      const dreht = 128 * 0 + lin(f, 156, 62), w = Math.PI / 2 * (1 - Math.pow(dreht, 1.35)), fall = f - 218;
      const cam = mische(1430, 140, fahrt(f, 74, 44, 0.3));
      const L = WL + 34, spitze = [GX - L * Math.cos(w), B - L * Math.sin(w)], wack = feder(fall, 5, 1, 5);
      let s = "";
      // Gäste am anderen Ufer
      const los = f >= 230, gx1 = 470 + 500 * fahrt(f, 234, 42, 0.15), gx2 = 250 + 490 * fahrt(f, 236, 42, 0.15);
      const g1 = f >= 234 ? gang(gx1 - 470, G) : haltung([[0, "winkt", Math.floor(f / 6) % 2], [120, "ruft", 0, 1.5], [150, "steht"], [219, "freut", 0, 1.3], [229, "freut", 5, -1.2]], f);
      const g2 = f >= 236 ? gang(gx2 - 250, G) : haltung([[0, "steht", 1], [124, "zuckt", 0, 1.6], [150, "zuckt", 6, -1.6], [162, "steht"], [221, "freut", 0, 1.3], [232, "freut", 5, -1.2]], f);
      const huepf = (a) => f >= a && f < a + 9 ? 40 * Math.sin(Math.PI * (f - a) / 9) : 0;
            s += bei(90, B, kiste(-58, -112, 116, 112) + strich("M-58,-60H58M0,-112V0", 9) + form("M0,-112C-50,-160 -60,-112 0,-112C50,-160 60,-112 0,-112Z", WEISS, 5));
      const gaeste = fig("p41-gast2", g2, gx2, B - huepf(222), G) + fig("p41-gast1", g1, gx1, B - huepf(220), G); if (f < 230) s += gaeste;
      // Kette: von der Spitze durch den Turm zur Kurbel
      const RO = [GX + 40, B - TOR - 96], kette = (a, b, durch = 0) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return `<path d="M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + durch]])} ${ecken([b])}" fill="none" stroke="${INK}" stroke-width="11"/><path d="M${ecken([a])}Q${ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + durch]])} ${ecken([b])}" fill="none" stroke="${WEISS}" stroke-width="4" stroke-dasharray="11 9" stroke-dashoffset="${r1(-dreht * 300)}"/>`; };
      const an = [GX - (L - 60) * Math.cos(w), B - (L - 60) * Math.sin(w)];
      s += kette(an, [RO[0] - 40, RO[1]], dreht > 0.02 ? 14 : 0) + kiste(GX - 6, RO[1] - 18, WD + 12, 36, PAPIER, 5) + kette([RO[0] - 40, RO[1]], [GX + WD, RO[1]]) + kette([GX + WD, RO[1]], [KX - 34, KY - 26]);
      // Brücke
      const P = (l, h) => [GX - l * Math.cos(w) - h * Math.sin(w), B - l * Math.sin(w) + h * Math.cos(w) + wack * l / L];
      s += eck([P(0, 0), P(L, 0), P(L, 26), P(0, 26)], WEISS, 6) + strich(Array.from({ length: 10 }, (_, i) => zieh([P(60 + i * 62, 0), P(60 + i * 62, 26)])).join(""), 4) + ring(...P(0, 8), 13, WEISS, 5);
      s += staub(fall, UFER - 20, B, 1.8, 9, 24) + schlag(fall, UFER - 40, B - 10, 50, 7, -3, -0.2, 40, 6);
      if (f >= 230) s += gaeste;                                                   // vor der Kette
      // Winde im Hof, die Kurbel ist grün
      const dr = -dreht * PI2 * 4.6, K = 58, kn = [KX + K * Math.cos(dr), KY + K * 0.62 * Math.sin(dr)];
      s += eck([[KX - 64, B], [KX - 30, KY - 30], [KX + 30, KY - 30], [KX + 64, B]], WEISS, 6) + strich(`M${KX - 50},${B - 84}H${KX + 50}`, 5) + ring(KX, KY, 46, WEISS, 6) + strich([0, 1, 2, 3].map(i => `M${KX},${KY}L${ecken([[KX + 44 * Math.cos(dr + i * Math.PI / 2), KY + 44 * Math.sin(dr + i * Math.PI / 2)]])}`).join(""), 4) + strich(zieh([[KX, KY], kn]), 20) + strich(zieh([[KX, KY], kn]), 10, GRUEN) + ring(...kn, 14, GRUEN, 5) + ring(KX, KY, 10, WEISS, 5);
      // die Gastgeberin wartet, horcht, geht zur Kurbel
      const X0 = 2230, XK = 1650; let p, x = X0, r = -1;
      const hk = hand("p41-burg", ["kurbelt", 0], 0, 0, G, 1), xk = KX + K - (hk[0][0] + hk[1][0]) / 2 * -1;
      if (f < 100) { p = haltung([[0, "steht"], [14, "uhr", 0, 1.6], [40, "uhr", 7, -1.6], [52, "zuckt", 0, 1.6], [78, "zuckt", 7, -1.6], [90, "horcht", 0, 1.4]], f); }
      else if (f < 118) p = ["horcht", 7];
      else if (f < 142) { x = mische(X0, xk, fahrt(f, 118, 24, 0.15)); x = f < 118 ? X0 : x; p = f < 118 ? p : gang(X0 - x, G * 1.6); }
      else { x = xk; const i = Math.abs(dr) / PI2 * 12; p = f < 156 ? haltung([[142, "sieht", 0, 1], [148, "greift", 0, 1.2]], f) : f < 219 ? ["kurbelt", Math.floor(i % 12)] : haltung([[219, "greift", 5, -1.2], [227, "freut", 0, 1.5]], f); }
      if (f >= 156 && f < 219) { const h = hand("p41-burg", p, 0, 0, G, -1); x = kn[0] - (h[0][0] + h[1][0]) / 2; x = mische(xk, x, 0.35); }
      s += fig("p41-burg", p, x, B, G, r);
      s += this.tisch;
      setze(this.g, s); this.k.setAttribute("transform", `translate(${r1(-cam)} 0)`);
    }
  };
})();

/* ---- 410 Männchen vom Schild -------------------------------------------- */
const p41schild = (() => {
  const id = "p41m", B = 900, SX = 1130, G = 1.02;
  /* Männchen: Winkel in Grad, 0 = nach unten, positiv nach vorn (rechts); g = 1 ist 250 Bildpunkte hoch */
  const mann = (x, y, g, { al = [30, 60], ar = [-30, 10], bl = [28, 6], br = [-22, -40], neig = 6 }, rand = 6) => {
    const R = Math.PI / 180, p = (o, w, l) => [o[0] + l * Math.sin(w * R), o[1] + l * Math.cos(w * R)], hu = [0, -108], sch = p(hu, 180 - neig, 84), kopf = p(hu, 180 - neig, 122);
    const arm = ([a, b]) => { const e = p(sch, a, 42); return [sch, e, p(e, b, 40)]; }, bein = ([a, b]) => { const k = p(hu, a, 54), f = p(k, b, 54); return [hu, k, f]; };
    const T = [arm(ar), bein(br), [hu, sch], bein(bl), arm(al)], tief = Math.max(bein(bl)[2][1], bein(br)[2][1]), B_ = [24, 28, 40, 28, 24];
    return bei(x, y - tief * g, `<g transform="scale(${g})">` + (rand ? T.map((q, i) => zug(q, B_[i] + 2 * rand / g, INK)).join("") + ring(...kopf, 27 + rand / g, INK, 0) : "") + T.map((q, i) => zug(q, B_[i], WEISS)).join("") + ring(...kopf, 27, WEISS, 0) + "</g>");
  };
  const GEH = { al: [34, 70], ar: [-30, 6], bl: [32, 10], br: [-20, -44], neig: 5 };
  const schritt = u => { const s = Math.sin(u * PI2), c = Math.cos(u * PI2); return { al: [34 * s, 34 * s + 26 + 14 * s], ar: [-34 * s, -34 * s + 26 - 14 * s], bl: [-28 * s, -28 * s - 22 * Math.max(0, c)], br: [28 * s, 28 * s - 22 * Math.max(0, -c)], neig: 5 }; };
  const misch = (a, b, u) => { const o = {}; for (const k of Object.keys(a)) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mische(v, b[k][i], u)) : mische(a[k], b[k], u); return o; };
  return {
    n: 132,
    baue(svg) {
      svg.innerHTML = grund(id) + "<g><g></g><g></g></g>"; this.k = svg.lastElementChild; [this.a, this.g] = this.k.children;
      let s = strich(`M-100,${B}H3400`, 7) + strich("M-100,985H3400M200,942h110M700,942h110M1300,942h110M1800,942h110M2300,942h110", 3.5);
      // Ziel: ein Haus mit offener Tür
      s = eck([[1990, 330], [2700, 330], [2620, 190], [2070, 190]], `url(#${id})`, 6) + kiste(2030, 330, 630, B - 330, WEISS, 6) + kiste(2120, 470, 210, B - 470, PAPIER, 6) + kiste(2420, 470, 170, 170, PAPIER, 6) + strich("M2505,470V640M2420,555H2590", 4) + eck([[2330, 470], [2390, 440], [2390, B + 24], [2330, B]], WEISS, 5) + s;
      // zwei Bäume, Laterne
      const baum = (x, h) => kiste(x - 12, B - h, 24, h, WEISS, 5) + `<path d="M${x - 90},${B - h}q-40,-90 30,-130q20,-90 80,-70q80,0 80,80q50,50 0,120Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      s = baum(60, 330) + baum(1640, 300) + s;
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const cam = 640 * fahrt(f, 66, 46, 0.2);
      // Schild am Pfosten, wippt nach dem Absprung
      const w = feder(f - 31, 5, 0.75, 8), sy = 274;
      const pfeil = "M-250,-150H130L250,0L130,150H-250Z";
      s += kiste(SX - 14, 400, 28, B - 400, WEISS, 6);
      s += bei(SX, sy, form(pfeil, GRUEN, 8) + form("M-226,-128H120L220,0L120,128H-226Z", "none", 4) + strich("M40,0H150M112,-40L152,0L112,40", 24) + strich("M40,0H150M112,-40L152,0L112,40", 13, WEISS) + (f >= 30 ? `<g>${strich("M-160,-66a26,26 0 1 1 1,0M-160,-54V14L-196,92M-160,14L-126,92M-200,-10L-160,-40L-118,-8", 4).replace("/>", ' stroke-dasharray="3 14"/>')}</g>` : ""), dreh(w));
      // Weg des Männchens: bewegt den Kopf, holt Schwung, springt, winkt, geht voran
      const mx0 = SX - 150, my0 = sy + 108, LX = 860;
      if (f < 30) {
        const u = f < 12 ? 0 : sanft((f - 12) / 6), h = f < 22 ? 0 : sanft((f - 22) / 7);
        let q = misch(GEH, { al: [-60, -100], ar: [60, 110], bl: [4, 0], br: [-6, -4], neig: 0 }, u); if (f >= 12 && f < 24) q = { ...q, neig: 7 * Math.sin((f - 12) * 1.05) };
        q = misch(q, { al: [-50, -70], ar: [-60, -80], bl: [62, -40], br: [54, -46], neig: 30 }, h); s += mann(mx0, my0, 0.86, q, 0);
      } else if (f < 46) {
        const t = (f - 30) / 16, x = mische(mx0, LX, t), y = mische(my0, B, t) - 4 * 120 * t * (1 - t);
        s += mann(x, y, mische(0.86, 1.35, t), misch({ al: [150, 170], ar: [120, 150], bl: [40, -20], br: [-30, -70], neig: -10 }, { al: [100, 120], ar: [80, 100], bl: [30, -30], br: [16, -40], neig: 14 }, t));
      } else if (f < 66) {
        const n = f - 46, hock = Math.exp(-n / 3), q = misch({ al: [20, 40], ar: [-20, 6], bl: [6, 0], br: [-8, -4], neig: 0 }, { al: [80, 100], ar: [60, 80], bl: [66, -46], br: [50, -52], neig: 26 }, hock), wi = sanft((n - 5) / 4);
        s += mann(LX, B, 1.35, misch(q, { ...q, ar: [-128, -165 + 26 * Math.sin(n * 0.9)] }, wi));
      } else {
        const x = LX + 1010 * fahrt(f, 64, 52, 0.14), weit = x - LX, an = sanft((f - 112) / 6), q = misch(schritt(weit / 262), { al: [96, 92], ar: [-16, 4], bl: [5, 0], br: [-7, -3], neig: 0 }, an);
        s += mann(x, B, 1.35, q);
      }
      s += staub(f - 46, LX, B, 0.9, 6, 14) + schlag(f - 30, mx0, my0 - 90, 90, 9, 0, PI2, 34, 6);
      // die Figur: ratlos, staunt, geht mit
      const x = 420 + 990 * fahrt(f, 72, 48, 0.14), p = f >= 72 && f < 119 ? gang(x - 420, G * 1.35) : haltung([[0, "ratlos", 7], [16, "staunt", 0, 1.4], [50, "folgt", 0, 1.6], [119, "steht", 1]], f);
      s += fig("p41-weg", p, x, B, G);
      setze(this.g, s); this.k.setAttribute("transform", `translate(${r1(-cam)} 0)`);
    }
  };
})();

/* ---- 435 Das blanke Fenster --------------------------------------------- */
const p41fenster = (() => {
  const id = "p41f", X0 = 70, Y0 = 50, FB = 1780, FH = 850, G = 0.86, DACH = 640, PX = 1210;
  const WEG = [[60, 175], [1880, 185], [1880, 470], [60, 480], [60, 770], [1900, 775], [2350, 1000]];
  const L = WEG.slice(1).map((p, i) => Math.hypot(p[0] - WEG[i][0], p[1] - WEG[i][1])), LL = L.reduce((a, b) => a + b, 0);
  /* Punkte des Wegs bis zum Anteil u */
  const bis = u => { let r = u * LL; const p = [WEG[0]]; for (let i = 0; i < L.length; i++) { if (r >= L[i]) { p.push(WEG[i + 1]); r -= L[i]; } else { const t = r / L[i]; p.push([mische(WEG[i][0], WEG[i + 1][0], t), mische(WEG[i][1], WEG[i + 1][1], t)]); break; } } return p; };
  const haus = (x, y, b, sp, ze, dach) => { let s = (dach ? eck([[x - 14, y], [x + b / 2, y - dach], [x + b + 14, y]], `url(#${id})`, 4) : "") + kiste(x, y, b, 1000 - y, WEISS, 5); const dx = (b - 30) / sp; for (let i = 0; i < sp; i++) for (let j = 0; j < ze; j++) s += kiste(x + 24 + i * dx, y + 34 + j * 92, dx - 20, 56, PAPIER, 3.5); return s; };
  return {
    n: 204,
    baue(svg) {
      svg.innerHTML = grund(id) + `<defs><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><path fill="none" stroke="#000" stroke-width="326" stroke-linecap="round" stroke-linejoin="round" d="M-900,-900h1"/></mask></defs>` + "<g></g><g></g><g></g>".replace("<g></g><g></g>", `<g></g><g></g><g mask="url(#${id}m)"></g>`);
      const g = [...svg.children].slice(-4); [this.a, this.g, this.t, this.v] = g; this.m = svg.querySelector("mask path");
      // die Stadt draußen
      let s = ring(330, 190, 62, WEISS, 5) + strich("M700,190q30,-44 78,-20q22,-46 74,-18q50,-10 54,38H700ZM1420,130q24,-36 62,-16q20,-36 58,-14q42,-6 44,30H1420Z", 5);
      s += haus(110, 420, 260, 3, 5, 120) + haus(420, 300, 210, 2, 7, 0) + haus(1610, 340, 260, 3, 7, 0) + haus(690, 500, 230, 3, 5, 90);
      s += kiste(470, 250, 26, 50) + kiste(1700, 262, 40, 78) + strich("M1720,262v-40", 4);
      s += kiste(960, DACH, 560, 400, WEISS, 6) + kiste(938, DACH - 4, 604, 30, `url(#${id})`, 5); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) s += kiste(990 + i * 104, DACH + 56 + j * 110, 76, 70, PAPIER, 4);
      this.a.innerHTML = s + strich("M1390,640V300", 9);
      // der Belag auf der Scheibe
      let d = ohne(0, 0, W, H, WEISS) + ohne(0, 0, W, H, `url(#${id})`);
      for (let i = 0; i < 16; i++) { const x = 140 + zufall(i) * 1640, y = 90 + zufall(i + 40) * 760, r = 34 + 60 * zufall(i + 80); d += `<path d="M${r1(x - r)},${r1(y)}q${r1(r * 0.2)},${r1(-r * 0.9)} ${r1(r)},${r1(-r * 0.7)}t${r1(r)},${r1(r * 0.6)}q${r1(-r * 0.1)},${r1(r * 0.8)} ${r1(-r)},${r1(r * 0.7)}t${r1(-r)},${r1(-r * 0.6)}Z" fill="${i % 3 ? PAPIER : WEISS}"/>`; }
      d += strich("M520,250q90,-70 190,10M540,290q80,-54 156,6M1180,560q-70,90 -190,60M1190,520q-80,70 -170,50M1500,240q40,60 10,150M300,640q90,40 180,-10", 5);
      for (const [x, y] of [[880, 330], [935, 300], [992, 312], [1040, 350]]) d += [7, 14, 21].map(r => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * 1.35)}" fill="none" stroke="${INK}" stroke-width="3"/>`).join("");
      this.t.innerHTML = d;
    },
    zeige(f) {
      const u = fahrt(f, 14, 96, 0.08), p = bis(u), e = p[p.length - 1];
      this.m.setAttribute("d", f < 13 ? "M-900,-900h1" : zieh([[-300, 175], ...p]));
      let s = "";
      // grüne Fahne auf dem Dach
      const we = i => 11 * Math.sin(f * 0.24 - i * 0.9) * i / 3, fo = [0, 1, 2, 3, 4].map(i => [1390 + i * 38, 306 + we(i)]), fu = [4, 3, 2, 1, 0].map(i => [1390 + i * 38, 418 + we(i)]);
      s += `<path d="${kurve(fo)}L${kurve(fu).slice(1)}Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + ring(1390, 298, 9);
      // gegenüber steht jemand
      const po = haltung([[0, "steht", 1], [116, "merkt", 0, 1.8], [138, "winkt", 0, 1.5]], f), wi = f >= 148 ? ["winken", [0, 1, 2, 3, 4, 5, 4, 3, 2, 1][Math.floor((f - 148) / 1.4) % 10]] : po;
      s += fig("p41-drueben", wi, PX, DACH, G);
      setze(this.g, s);
      // Rahmen, Hand mit Tuch
      let v = `<path fill-rule="evenodd" d="M-20,-20H1940V1100H-20ZM${X0},${Y0}V${Y0 + FH}H${X0 + FB}V${Y0}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + strich(`M${X0 - 26},${Y0 - 24}H${X0 + FB + 26}V${Y0 + FH + 24}H${X0 - 26}Z`, 4) + kiste(-20, 950, 1960, 44, PAPIER, 6);
      // Griff
      v += kiste(X0 + FB + 12, 470, 26, 60, WEISS, 4) + kiste(X0 + FB - 30, 486, 60, 22, WEISS, 4);
      if (f < 122) {
        const an = 1 - sanft((f - 1) / 12), i = p.length - 2, r = i % 2 ? 0 : (i === 2 ? -1 : 1), x = e[0] + 700 * an, y = e[1] + 900 * an, w = 7 * r + 5 * Math.sin(f * 0.8) * (f > 13 ? 1 : 0);
        // Arm kommt von rechts unten
        const ax = mische(x, 1500, 0.35) + 330, arm = [[x + 26, y + 34], [mische(x, ax, 0.5) + 60, y + 320], [ax, 1500]];
        v += strich(kurve(arm), 172) + strich(kurve(arm), 160, WEISS);
        const falt = k => 10 * Math.sin(f * 0.7 + k);
        v += bei(x, y, `<path d="M-150,${r1(-96 + falt(0))}Q-90,-138 -20,-116T126,${r1(-108 + falt(1))}Q172,-40 140,20T${r1(136 + falt(2))},124Q50,150 -14,122T-136,${r1(118 + falt(3))}Q-176,60 -146,4T-150,${r1(-96 + falt(0))}Z" fill="${PAPIER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + strich("M-118,-66q30,24 24,64M108,-74q-26,30 -10,62M-104,92q34,-14 40,-44M98,94q-20,-18 -14,-42", 4)
          + `<path d="M58,66C92,20 90,-40 56,-70C24,-98 -40,-92 -70,-58C-92,-34 -90,6 -72,34C-52,70 10,100 58,66Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><path d="M-58,30C-96,26 -122,2 -118,-24C-114,-46 -86,-44 -72,-24C-62,-12 -50,-4 -36,-2" fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, dreh(w));
      }
      // blank: Glanzstriche laufen einmal über die Scheibe
      const gl = lin(f, 118, 20); if (gl > 0 && gl < 1) { const x = mische(200, 1500, gl); v += `<clipPath id="${id}c"><rect x="${X0}" y="${Y0}" width="${FB}" height="${FH}"/></clipPath><g clip-path="url(#${id}c)">${strich(`M${r1(x + 150)},150L${r1(x)},420M${r1(x + 210)},190L${r1(x + 110)},370`, 14, WEISS)}${strich(`M${r1(x + 160)},150L${r1(x + 10)},420M${r1(x + 220)},190L${r1(x + 120)},370`, 3)}</g>`; }
      setze(this.v, v);
    }
  };
})();

/* ---- 448 Der Schlüssel unter der Matte ---------------------------------- */
const p41matte = (() => {
  const id = "p41t", B = 890, G = 1.16, TX = 930, TB = 520, TY = 90, TH = B - TY;
  const schl = (x, y, w, g = 1) => bei(x, y, `<g transform="scale(${g})">` + [[INK, 12], [GRUEN, 0]].map(([c, z]) => `<path d="M0,0H92M66,0V26M88,0V30" fill="none" stroke="${c}" stroke-width="${13 + z}" stroke-linecap="square"/><circle cx="-26" cy="0" r="24" fill="none" stroke="${c}" stroke-width="${14 + z}"/>`).join("") + "</g>", dreh(w));
  /* zehn Schlösser, o = 0 zu … 1 auf; Mitte bei (0, 0) */
  const buegel = (o, b, h, w) => bei(0, -14 * o, strich(`M${-b},0V${-h}A${b},${b} 0 0 1 ${b},${-h}V${o > 0.3 ? -h * 0.6 : 0}`, w + 9) + strich(`M${-b},0V${-h}A${b},${b} 0 0 1 ${b},${-h}V${o > 0.3 ? -h * 0.6 : 0}`, w, WEISS), dreh(-16 * o));
  const loch = (y = 0, g = 1) => ring(0, y - 6 * g, 8 * g, INK, 0) + eck([[-4 * g, y - 4 * g], [4 * g, y - 4 * g], [7 * g, y + 17 * g], [-7 * g, y + 17 * g]], INK, 0);
  const riegel = (o, b) => kiste(-b - 60 * o + 0, -9, b * 2, 18, WEISS, 4.5) + kiste(-b * 0.7, -20, 20, 40, WEISS, 4) + kiste(b * 0.2, -20, 20, 40, WEISS, 4) + ring(-b * 0.2 - 60 * o, 0, 11, WEISS, 4);
  const S = [
    [150, 60, o => buegel(o, 26, 22, 11) + kiste(-46, -14, 92, 68) + loch(18)],
    [370, 74, o => riegel(o, 88)],
    [150, 190, o => kiste(-74, -30, 148, 60) + [-48, -16, 16, 48].map((x, i) => kiste(x - 13, -20, 26, 40, PAPIER, 3.5) + strich(`M${x - 5},${r1(-8 + 14 * ((o * 1.5 + i * 0.3) % 1))}h10`, 4)).join("")],
    [385, 196, o => ring(0, 0, 52) + strich(Array.from({ length: 12 }, (_, i) => `M${ecken([[42 * Math.cos(i * Math.PI / 6), 42 * Math.sin(i * Math.PI / 6)]])}L${ecken([[49 * Math.cos(i * Math.PI / 6), 49 * Math.sin(i * Math.PI / 6)]])}`).join(""), 3.5) + bei(0, 0, ring(0, 0, 28, PAPIER) + strich("M0,-24V-4", 7), dreh(230 * o))],
    [150, 456, o => kiste(-34, -46, 68, 92, WEISS) + loch(-4, 1.4)],
    [385, 330, o => strich(`M-96,-24q${r1(48 - 20 * o)},${r1(40 + 60 * o)} 96,${r1(20 + 40 * o)}T96,-24`, 20) + `<path d="M-96,-24q${r1(48 - 20 * o)},${r1(40 + 60 * o)} 96,${r1(20 + 40 * o)}T96,-24" fill="none" stroke="${WEISS}" stroke-width="10" stroke-dasharray="17 8"/>` + bei(0, 14 + 34 * o, buegel(o, 15, 12, 8) + kiste(-28, -8, 56, 44) + loch(12, 0.8))],
    [150, 320, o => ring(0, 0, 46) + bei(0, 0, strich("M-66,0H66M0,-66V66", 19) + strich("M-66,0H66M0,-66V66", 10, WEISS) + ring(0, 0, 16), dreh(150 * o))],
    [385, 462, o => kiste(-44, -50, 88, 100) + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => kiste(-32 + (i % 3) * 23, -20 + Math.floor(i / 3) * 21, 16, 14, o > 0.2 && i === 4 ? INK : PAPIER, 3)).join("") + kiste(-32, -40, 62, 13, PAPIER, 3)],
    [150, 590, o => riegel(o, 84)],
    [385, 596, o => buegel(o, 34, 14, 13) + form("M-52,-14H52V18Q52,62 0,66Q-52,62 -52,18Z") + loch(18, 1.1)]
  ];
  const HA = 4;                                                                     // in dieses Schloss passt der Schlüssel
  return {
    n: 256,
    baue(svg) {
      [this.a, this.g] = lagen(svg, id, 2);
      let s = ohne(0, 0, W, B, WEISS), z = ""; for (let i = 0; i < 44; i++) { const x = 30 + Math.floor(zufall(i) * 22) * 84, y = 60 + Math.floor(zufall(i + 60) * 19) * 42; if (x < 760 || x > 1520) z += `M${x},${y}h62v28h-62z`; } s += strich(z, 2.2);
      s += kiste(170, 200, 330, 330, WEISS, 6) + kiste(194, 224, 282, 282, PAPIER, 5) + strich("M335,224V506M194,365H476", 5) + kiste(150, 530, 370, 26, WEISS, 5);
      s += strich(`M1700,${B - 60}l-20,-150M1700,${B - 60}q-10,-160 60,-230M1700,${B - 60}q30,-90 90,-110`, 5) + form(`M1680,${B - 206}q-60,-60 -20,-130q50,50 20,130ZM1760,${B - 290}q-30,-80 40,-130q40,80 -40,130ZM1790,${B - 170}q30,-70 100,-60q-20,70 -100,60Z`, WEISS, 5) + form(`M1636,${B - 96}H1764L1746,${B}H1654Z`, WEISS, 5) + kiste(1626, B - 116, 148, 26);
      s += ohne(0, B, W, H - B, PAPIER) + strich(`M-20,${B}H1940`, 7) + strich("M-20,1024H1940", 4);
      s += kiste(TX - 44, TY - 44, TB + 88, TH + 44, WEISS, 6);
      this.a.innerHTML = s;
    },
    zeige(f) {
      let s = "";
      const auf = haus(lin(f, 192, 24)), hell = f >= 192;
      // dahinter: ein heller Flur
      s += ohne(TX, TY, TB, TH, `url(#${id})`) + strich(`M${TX},${TY}V${B}H${TX + TB}V${TY}Z`, 6);
      if (hell) s += kiste(TX + 130, TY + 90, 300, TH - 190, PAPIER, 5) + strich(`M${TX},${TY}l130,90M${TX + TB},${TY}l-90,90M${TX},${B}l130,-100M${TX + TB},${B}l-90,-100`, 5) + strich(`M${TX + 280},${TY}v120`, 5) + eck([[TX + 226, TY + 210], [TX + 334, TY + 210], [TX + 310, TY + 118], [TX + 250, TY + 118]], WEISS, 5);
      // Tür mit zehn Schlössern, Angel rechts
      const c = Math.cos(auf * 1.08), sk = 46 * Math.sin(auf * 1.08), lx = TX + TB - TB * c;
      s += eck([[TX + TB, TY], [lx, TY - sk], [lx, B + sk], [TX + TB, B]], PAPIER, 7);
      const an = i => i === HA ? 150 : 158 + [1, 0, 2, 3, 4, 5, 6, 7, 8, 9][i] * 3.4;
      let sl = ""; S.forEach(([x, y, z], i) => { const n = f - an(i), o = n < 0 ? 0 : Math.min(1, n / 4) + feder(n - 4, 0.14, 1.1, 4); sl += bei(x, y + 40, z(o)); if (i !== HA || f >= 150) sl += schlag(n, x, y + 40, 70, 7, 0, PI2, 22, 5); });
      if (f >= 146) sl += schl(S[HA][0] - 74, S[HA][1] + 40, 0, 0.8);
      s += c > 0.995 ? bei(TX, TY, sl) : `<g transform="matrix(${r1(c * 1000) / 1000} ${r1(sk / TB * 1000) / 1000} 0 ${r1((TH + sk * 1.2) / TH * 1000) / 1000} ${r1(lx)} ${r1(TY - sk)})">${sl}</g>`;
      // Fußmatte, die linke Ecke geht hoch
      const h = weg(f, 97, 10) * (1 - weg(f, 122, 7)), M = [[TX - 10, B + 26], [TX + TB - 10, B + 26], [TX + TB + 60, B + 104], [TX - 80, B + 104]];
      const KX = TX + 60, KY = B + 62, da = f < 112;
      if (h > 0.02) {
        s += eck(M, `url(#${id})`, 4) + (da ? schl(KX, KY, -8, 0.9) + schlag(f - 104, KX + 20, KY, 70, 9, 0, PI2, 26, 6) : "");
        const a = mische(0, 250, h), k1 = [M[0][0] + a, M[0][1]], k2 = [M[3][0] + a * 1.3, M[3][1]], e1 = [k1[0] + a * 0.62, k1[1] - 200 * h * (1 - h) - 34 * h], e2 = [k2[0] + a * 0.74, k2[1] - 240 * h * (1 - h) - 44 * h];
        s += eck([k1, M[1], M[2], k2], WEISS, 6) + strich(`M${r1(k1[0] + 60)},${M[0][1] + 14}H${TX + TB - 34}L${TX + TB + 12},${B + 90}H${r1(k2[0] + 60)}`, 4)
          + form(`M${ecken([k1])}Q${ecken([[k1[0] - 26 * h, k1[1] - 40 * h]])} ${ecken([e1])}L${ecken([e2])}Q${ecken([[k2[0] - 30 * h, k2[1] - 48 * h]])} ${ecken([k2])}Z`, PAPIER, 6);
      } else s += eck(M, WEISS, 6) + strich(`M${TX + 20},${B + 40}H${TX + TB - 34}L${TX + TB + 12},${B + 90}H${TX - 34}Z`, 4) + strich([0, 1, 2, 3, 4, 5].map(i => `M${TX + 50 + i * 80},${B + 64}l20,-12l20,12l20,-12`).join(""), 4);
      // die Figur
      const X1 = 760, x = mische(-140, X1, fahrt(f, 0, 34, 0.15)), HX = TX + S[HA][0], HY = TY + S[HA][1] + 40, xs = HX - hand("p41-matte", ["dreht", 2], 0, 0, G)[1][0] - 58;
      let p = f < 34 ? gang(x + 140, G) : haltung([[34, "steht", 0], [40, "schaut", 0, 1.8], [56, "schaut", 4, -1.6], [64, "sieht", 0], [71, "sieht", 1], [78, "sieht", 2], [84, "buecken", 0, 1.3], [96, "hebt", 0, 1.8], [114, "auf", 0, 1.5], [128, "steht", 0], [132, "dreht", 0], [146, "dreht", 1, 2], [156, "zurueck", 0, 1.8], [218, "freut", 0, 1.5]], f), px = x;
      if (f >= 84) px += 56 * sanft((f - 84) / 12);
      if (f >= 128) px = mische(X1 + 56, Math.min(xs, 880), sanft((f - 126) / 8));
      if (f >= 156) px = mische(Math.min(xs, 880), 740, sanft((f - 156) / 10));
      if (f >= 128 && f < 134) p = ["dreht", 0];
      s += fig("p41-matte", p, px, B + 30, G);
      // Schlüssel in der Hand, dann im Schloss
      if (!da && f < 146) { const q = hand("p41-matte", p, px, B + 30, G).sort((a, b) => b[0] - a[0])[0]; s += schl(q[0] + 24, q[1] - 4, f < 128 ? -20 : 0, 0.8); }
      setze(this.g, s);
    }
  };
})();

/* ---- 453 Der Schalter beim Nachbarn ------------------------------------- */
const p41schalter = (() => {
  const id = "p41n", B = 800, G = 0.92, LX = 60, LB = 740, RX = 1120, RB = 740, Y = 210, SX = LX + LB - 8, SY = 470;
  const KAB = [[SX, SY + 30], [SX, 880], [RX + 380, 880], [RX + 380, B - 3], [RX + RB - 40, B - 3], [RX + RB - 40, Y + 6], [RX + 260, Y + 6], [RX + 260, Y + 60]];
  const L = KAB.slice(1).map((p, i) => Math.hypot(p[0] - KAB[i][0], p[1] - KAB[i][1])), LL = L.reduce((a, b) => a + b, 0);
  const ort = u => { let r = klemme(u) * LL; for (let i = 0; i < L.length; i++) { if (r <= L[i]) return [mische(KAB[i][0], KAB[i + 1][0], r / L[i]), mische(KAB[i][1], KAB[i + 1][1], r / L[i])]; r -= L[i]; } return KAB[KAB.length - 1]; };
  const D = [26, 84, 128], LAUF = 22, lampe = (x, an) => strich(`M${x},${Y}v50`, 6) + form(`M${x - 62},${Y + 108}L${x - 30},${Y + 50}H${x + 30}L${x + 62},${Y + 108}Z`, WEISS, 5) + form(`M${x - 24},${Y + 108}a24,24 0 0 0 48,0Z`, an ? GRUEN : `url(#${id})`, 5) + (an ? strich([-1.2, -0.6, 0, 0.6, 1.2].map(a => `M${ecken([[x + 52 * Math.sin(a), Y + 114 + 52 * Math.cos(a)]])}L${ecken([[x + 84 * Math.sin(a), Y + 114 + 84 * Math.cos(a)]])}`).join(""), 5) : "");
  return {
    n: 226,
    baue(svg) {
      svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/><rect width="${W}" height="${H}" fill="url(#${id})"/><g></g>`; this.g = svg.lastElementChild;
      let s = `<path d="M1010,120a46,46 0 1 1 -40,-70a38,38 0 0 0 40,70Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      for (const [x, y] of [[90, 70], [420, 40], [880, 230], [1080, 300], [1420, 50], [1840, 90], [900, 420]]) s += `<path d="M${x},${y - 13}L${x + 4},${y - 4}L${x + 13},${y}L${x + 4},${y + 4}L${x},${y + 13}L${x - 4},${y + 4}L${x - 13},${y}L${x - 4},${y - 4}Z" fill="${WEISS}" stroke="${INK}" stroke-width="2.5"/>`;
      s += ohne(-10, B, 1940, 300, WEISS) + strich(`M-20,${B}H1940`, 7) + strich("M120,930h80M420,970h60M700,1010h90M1180,960h70M1560,1000h90M1760,930h60", 4);
      // Zaun zwischen den Häusern
      for (let i = 0; i < 5; i++) s += eck([[846 + i * 46, B], [846 + i * 46, B - 100], [862 + i * 46, B - 122], [878 + i * 46, B - 100], [878 + i * 46, B]], WEISS, 4.5);
      this.haus = s;
    },
    zeige(f) {
      let s = this.haus;
      const an = D.filter(d => f >= d + LAUF).length % 2 === 1, letzt = Math.max(...D.map(d => f >= d ? d : -99));
      const zimmer = (x, b, hell) => eck([[x - 34, Y - 12], [x + b + 34, Y - 12], [x + b / 2 + 150, 90], [x + b / 2 - 150, 90]], WEISS, 6) + ohne(x, Y, b, B - Y, hell ? PAPIER : WEISS) + (hell ? "" : ohne(x, Y, b, B - Y, `url(#${id})`)) + strich(`M${x},${B}V${Y - 12}H${x + b}V${B}`, 14) + strich(`M${x},${B}V${Y - 12}H${x + b}V${B}`, 4, WEISS);
      // eigenes Zimmer: bleibt dunkel
      s += zimmer(LX, LB, false) + lampe(LX + 400, false);
      s += form(`M${LX + 40},${B - 26}V${B - 190}q0,-34 34,-34H${LX + 130}q34,0 34,34V${B - 116}H${LX + 280}V${B - 26}Z`, WEISS, 5) + strich(`M${LX + 164},${B - 116}V${B - 66}H${LX + 280}M${LX + 60},${B - 26}v26M${LX + 260},${B - 26}v26`, 5) + kiste(LX + 60, 330, 170, 130, WEISS, 5) + strich(`M${LX + 76},444l44,-60l32,34l30,-26l32,52`, 4);
      // Haus gegenüber
      s += zimmer(RX, RB, an) + lampe(RX + 260, an);
      s += kiste(RX + 560, B - 150, 110, 150, WEISS, 5) + strich(`M${RX + 560},${B - 78}h110M${RX + 606},${B - 112}h18M${RX + 606},${B - 40}h18`, 5) + kiste(RX + 576, B - 226, 78, 60, WEISS, 5) + strich(`M${RX + 615},${B - 196}v-18M${RX + 615},${B - 196}l14,8M${RX + 588},${B - 166}v14M${RX + 642},${B - 166}v14`, 4);
      const hoch = [D[0], D[2]].some(d => f >= d + LAUF + 3) && an ? Math.max(...[D[0], D[2]].map(d => f >= d + LAUF + 3 && f < d + LAUF + 60 ? weg(f, d + LAUF + 3, 8) : 0)) : 0;
      const np = an ? (f >= D[2] + LAUF + 26 ? ["genervt", (f - D[2] - LAUF - 26) / 1.6] : ["wach", (f - (f >= D[2] + LAUF ? D[2] : D[0]) - LAUF) / 1.6]) : ["schlaeft", Math.floor(f / 16) % 2];
      s += this.bett(np, an ? Math.max(hoch, f > D[2] + LAUF ? 1 : 0) : 0, f, an);
      // Kabel unter der Straße, der Strom läuft grün
      const kab = zieh(KAB); s += strich(kab, 15) + strich(kab, 6, WEISS);
      const q = lin(f, letzt, LAUF); if (letzt >= 0 && q < 1) { const p = []; for (let i = 0; i <= 14; i++) p.push(ort(q - 0.11 * (1 - i / 14))); s += strich(zieh(p), 24) + strich(zieh(p), 14, GRUEN) + ring(...ort(q), 17, GRUEN, 5); }
      // Schalter an der Wand
      const zu = D.filter(d => f >= d).length % 2; s += kiste(SX - 34, SY - 42, 30, 84, WEISS, 5) + bei(SX - 34, SY, eck([[0, -22], [0, 22], [-15, zu ? 20 : 4], [-15, zu ? -4 : -20]], WEISS, 4.5));
      for (const d of D) s += schlag(f - d, SX - 40, SY, 36, 7, 1.7, 4.6, 26, 5);
      // die Figur
      const hx = hand("p41-schalter", ["drueckt", 3], 0, 0, G).sort((a, b) => b[0] - a[0])[0][0], x = SX - 38 - hx;
      const plan = [[0, "steht", 0]]; D.forEach((d, i) => { plan.push([d - 11, "hebt", 0, 1.5], [d - 3, "drueckt", 0, 1], [d + 4, "drueckt", 3, -1.2]); if (i < 2) plan.push([d + 10, "schaut", 0, 1.6]); if (i === 0) plan.push([d + 28, "zuckt", 0, 1.7]); });
      plan.push([D[2] + 9, "steht", 0], [D[2] + LAUF + 30, "merkt", 0, 1.6]);
      s += fig("p41-schalter", haltung(plan, f), x, B, G);
      setze(this.g, s);
    },
    bett([name, i], hoch, f, an) {
      const x = RX + 270, y = B; let s = kiste(x - 150, y - 300, 300, 300, WEISS, 6) + kiste(x - 128, y - 278, 256, 120, PAPIER, 4.5) + form(`M${x - 104},${y - 172}q-14,-70 30,-74H${x + 74}q44,4 30,74Z`, WEISS, 5);
      s += `<clipPath id="${id}b"><rect x="${x - 220}" y="0" width="440" height="${y - 150}"/></clipPath><g clip-path="url(#${id}b)">${fig("p41-nachbar", [name, i], x, y + 96 - 96 * hoch, 0.86)}</g>`;
      s += form(`M${x - 158},${y - 26}V${y - 150}Q${x - 80},${y - 172} ${x},${y - 158}T${x + 158},${y - 150}V${y - 26}Z`, WEISS, 6) + strich(`M${x - 158},${y - 118}Q${x - 80},${y - 138} ${x},${y - 124}T${x + 158},${y - 118}`, 5) + strich(`M${x - 90},${y - 90}l30,24M${x},${y - 84}l30,24M${x + 90},${y - 90}l30,24`, 4) + kiste(x - 158, y - 30, 316, 20, WEISS, 5) + kiste(x - 150, y - 10, 18, 10, INK, 2) + kiste(x + 132, y - 10, 18, 10, INK, 2);
      return s;
    }
  };
})();

Object.assign(EFFEKTE, { p41rohrpost, p41tuer, p41umzug, p41sofa, p41klingel, p41burg, p41schild, p41fenster, p41matte, p41schalter });
}
