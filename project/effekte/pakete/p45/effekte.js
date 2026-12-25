/* Spezialeffekte, Paket 45: Messen, Suchen, Sehen (327, 354, 360, 368, 378, 381, 398, 403, 405, 421).
   Aufbau: EFFEKTE.md, Bauweise. Die Bühnen entstehen hier, die Haltungen der Figuren in quelle.py. */
"use strict";
{
/* ---- Figurenbilder ------------------------------------------------------
   SPUR[kürzel][name][i] liegt gepackt vor (kern/posen.py), hier wieder als SVG, Fußpunkt bei (0, 0), 300 hoch. */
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
/* Figur mit dem Fußpunkt bei (x, y), Größe g (negativ: gespiegelt), Umriss im Bild etwa 5 breit */
function fig(k, name, i, x, y, g = 1.5, w = 0) {
  const j = nummer(k, name, i), a = Math.abs(g), dick = r1(Math.max(5, 2.4 * a) / (2.3 * a) * 10) / 10, s = k + "/" + name + j + "/" + dick;
  if (!fertig.has(s)) fertig.set(s, SPUR[k][name][j].replace(/url\(#nz-au-fein\)/g, WEISS).replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, b) => `stroke-width="${r1(b * dick)}"`));
  return `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""} scale(${g} ${a})">${fertig.get(s)}</g>`;
}
/* Ort einer Hand im Bild; seite 0 = linker, 1 = rechter Arm der Zeichnung */
const hand = (k, name, i, x, y, g, seite) => { const m = MASS[k][name][nummer(k, name, i)]; return [x + m[2 * seite] * g, y + m[2 * seite + 1] * Math.abs(g)]; };
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts)] */
function haltung(plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0)]; }
/* Schrittbild zum zurückgelegten Weg, damit kein Fuß rutscht */
const schritt = (strecke, g) => Math.floor(Math.abs(strecke) / (117.3 * Math.abs(g)) * 12) % 12;

/* ---- Kleine Helfer ------------------------------------------------------ */
const klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), sanft = t => t * t * (3 - 2 * t);
/* Wert über die Zeit: Stützpunkte [bild, wert], dazwischen weich (oder mit eigener Kurve) */
function spur(f, p, e = sanft) {
  if (f <= p[0][0]) return p[0][1];
  for (let i = 1; i < p.length; i++) if (f < p[i][0]) return mische(p[i - 1][1], p[i][1], e((f - p[i - 1][0]) / (p[i][0] - p[i - 1][0])));
  return p[p.length - 1][1];
}
const gerade = t => t, faellt = t => t * t;
/* Fall mit kurzem Aufsetzen: 0 bis 1 in n Bildern, danach zwei kleine Sprünge */
const fall = (f, ab, n, s = 0.12) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const a = (t - 1) / 0.55, b = (t - 1.55) / 0.35; return a < 1 ? 1 - 4 * s * a * (1 - a) : b < 1 ? 1 - 1.2 * s * b * (1 - b) : 1; };
const klingt = (f, ab, a, t = 7, w = 0.9) => f < ab ? 0 : a * Math.exp(-(f - ab) / t) * Math.sin((f - ab) * w);
const D = p => "M" + p.map(q => r1(q[0]) + "," + r1(q[1])).join("L");
const linie = (d, w = 5, farbe = INK, mehr = "") => `<path d="${typeof d === "string" ? d : D(d)}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${mehr}/>`;
const form = (d, fill = WEISS, w = 5, farbe = INK) => `<path d="${typeof d === "string" ? d : D(d) + "Z"}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round"/>`;
const eck = (x, y, b, h, fill = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(b, 0))}" height="${r1(Math.max(h, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const setz = (x, y, innen, w = 0, sx = 1, sy = sx) => `<g transform="translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${Math.round(sx * 1000) / 1000} ${Math.round(sy * 1000) / 1000})` : ""}">${innen}</g>`;
function kurve(p, zu) {
  const n = p.length, q = i => zu ? p[(i + n) % n] : p[klemme(i, 0, n - 1)]; let d = D([p[0]]);
  for (let i = 0; i < (zu ? n : n - 1); i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += `C${r1(b[0] + (c[0] - a[0]) / 6)},${r1(b[1] + (c[1] - a[1]) / 6)} ${r1(c[0] - (e[0] - b[0]) / 6)},${r1(c[1] - (e[1] - b[1]) / 6)} ${r1(c[0])},${r1(c[1])}`; }
  return d + (zu ? "Z" : "");
}
/* Strahlen, die in 8 Bildern nach außen laufen (Einschlag, Klick) */
const schlag = (n, x, y, r = 50, m = 8, von = 0, bis = PI2, lang = 34) => { if (n < 0 || n >= 9) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (bis - von >= PI2 ? m : m - 1), q = r + n * 7, l = lang * (1 - n / 11); d += D([[x + q * Math.cos(a), y + q * Math.sin(a)], [x + (q + l) * Math.cos(a), y + (q + l) * Math.sin(a)]]); } return linie(d, 6); };
/* Bühne: Papier, Raster, ein ruhender Teil und eine Gruppe, die je Bild neu gezeichnet wird */
function buehne(svg, id, fest = "") {
  svg.innerHTML = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${fest}</g><g></g>`;
  return svg.lastElementChild;
}
const boden = (y, farbe = WEISS) => `<rect x="-10" y="${y}" width="${W + 20}" height="${H - y + 10}" fill="${farbe}"/>` + linie(`M-10,${y}H${W + 10}`, 5);
/* Greifende Hand mit Daumen und Zeigefinger, Griffpunkt bei (0, 0), der Arm läuft nach rechts oben aus dem Bild (aus Paket 18) */
const griff = zu => { const w = 34 * (1 - zu), arm = [[214, -88], [1700, -730]], ball = [[150, -120], [196, -30], [286, -62], [250, -164]], fl = (r, q) => zug(arm, 118 + r, q) + `<polygon points="${ecken(ball)}" fill="${q}" stroke="${q}" stroke-width="${56 + r}" stroke-linejoin="round"/>`;
  return [finger3([[190, -10], [110, 64 + w * 0.4], [10, 26 + w]], 46) + fl(12, INK), finger3([[210, -150], [112, -146 - w * 0.6], [4, -22 - w]], 46) + fl(0, WEISS)]; };

/* ---- 327 Zielscheibe nachträglich ---------------------------------------- */
const p45zielscheibe = {
  n: 250,
  baue(svg) {
    const M = this.M = [0.84, 0.26, 990, 150], P = this.P = (u, v) => [M[2] + u * M[0], M[3] + u * M[1] + v];
    // Bretterwand, schräg ins Bild gestellt: Latten, Astlöcher, Nägel, Pfosten
    let w = form([P(-16, 10), P(0, 0), P(0, 640), P(-16, 646)], "url(#p45z-r)") + form([P(0, 0), P(1200, 0), P(1200, 640), P(0, 640)]);
    for (let i = 1; i < 11; i++) w += linie([P(i * 100, 0), P(i * 100, 640)], 3.5);
    for (const v of [70, 575]) for (let i = 0; i < 11; i++) w += linie([P(i * 100 + 44, v), P(i * 100 + 44.5, v)], 9);
    for (const [u, v, l] of [[40, 200, 90], [150, 480, 70], [262, 110, 60], [762, 160, 110], [858, 420, 80], [948, 250, 70], [660, 540, 60]]) w += linie(`M${ecken([P(u, v)])}q14,${l / 2} 0,${l}`, 3);
    const gras = [[70, 1], [190, .8], [640, 1.1], [780, .9]].map(([x, g]) => linie(`M${x},${862 + 40 * g}l-12,-34m12,34l2,-44m-2,44l16,-30`, 4)).join("");
    this.g = buehne(svg, "p45z-r", boden(800) + gras + w);
    this.ziel = [430, 262]; this.k = MASS["p45-schuetze"].malt.map(m => [m[0], m[1]]);
  },
  zeige(f) {
    const K = "p45-schuetze", g = 1.6, Y = 868, { P } = this, [zu, zv] = this.ziel, [ax, ay] = P(zu, zv);
    // Farbe an der Wand: erst innen, dann außen, zuletzt der Punkt in der Mitte
    const RINGE = [[62, 104, 124], [118, 127, 149], [176, 152, 178]], ring = (r, a) => { const p = [], n = Math.max(2, Math.ceil(44 * a)); for (let i = 0; i <= n; i++) { const t = -2.2 + PI2 * a * i / n; p.push(P(zu + r * Math.cos(t), zv + r * Math.sin(t))); } return p; };
    let farbe = "", spitze = null;
    for (const [r, a, b] of [...RINGE].reverse()) { const u = klemme((f - a) / (b - a)); if (u > 0) farbe += linie(ring(r, sanft(u)), 25); }
    const tupf = klemme((f - 184) / 5); if (tupf > 0) farbe += `<path d="${D(ring(36 * tupf, 1))}Z" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/>`;
    // Pfeil: auf der Sehne, im Flug, in der Wand (zittert aus)
    const pfeil = (x, y, w = 0, steckt = 0) => setz(x, y, linie(`M${steckt ? -4 : 0},0H-240`, 9) + (steckt ? "" : form("M22,0L-16,-13V13Z", INK, 3)) + form("M-188,0L-212,-19H-256L-238,0L-256,19H-212Z", WEISS, 4.5) + linie("M-188,0H-238", 4), w);
    let o = farbe, x = 330, fg = "", vorn = "";
    const imEimer = f < 97 || f >= 201, eimer = setz(878, 886, (imEimer ? linie("M4,-50L30,-190", 15) + linie("M4,-50L30,-186", 6, WEISS) : "") + form("M-34,-62L-26,0H26L34,-62Z", WEISS) + form("M-36,-68H36V-54H-36Z", INK, 3) + linie("M-34,-62Q0,-128 34,-62", 4)), pinsel = (hx, hy, w, voll = 1) => setz(hx, hy, linie("M-120,0H118", 15) + linie("M-116,0H114", 6, WEISS) + form("M116,-13H140V13H116Z", "url(#p45z-r)", 4) + form("M140,-13Q170,-12 186,0Q170,12 140,13Z", voll ? INK : WEISS, 4), w);
    if (f < 56) {
      const zieht = f < 26 ? 0 : 1, [n, i] = haltung([[0, "spannt"], [26, "los"], [36, "senkt", 0, 1.8]], f), a = hand(K, n, i, x, Y, g, 0), b = hand(K, "spannt", 0, x, Y, g, 1);
      const beben = f < 26 ? 1.2 * Math.sin(f * 1.9) * (f / 26) : 0, w = f < 36 ? 0 : 74 * sanft(klemme((f - 36) / 12)), ab = f < 48 ? 0 : fall(f, 48, 7, .05), bx = a[0] + 10, by = mische(a[1], Y - 10, ab), dreh = mische(w, 90, ab);
      const R = [Math.cos(dreh * Math.PI / 180), Math.sin(dreh * Math.PI / 180)], B = (u, v) => [bx + u * R[0] - v * R[1], by + u * R[1] + v * R[0] + beben], sp = zieht ? 0 : 1;
      const oben = B(-62 + 10 * (1 - sp), -186 - 12 * (1 - sp)), unten = B(-62 + 10 * (1 - sp), 186 + 12 * (1 - sp)), holz = linie(kurve([oben, B(-6, -120), B(8, -40), B(8, 40), B(-6, 120), unten]), 15) + linie(kurve([oben, B(-6, -120), B(8, -40), B(8, 40), B(-6, 120), unten]), 5, WEISS);
      const mitte = sp ? [b[0] + 6, a[1] + beben] : B(-52 + klingt(f, 26, 26, 5, 1.7), 0);
      if (f >= 48) o += holz + linie([oben, mitte, unten], 3.5);
      o += (f < 48 ? holz : "") + fig(K, n, i, x, Y, g); if (f < 48) vorn += linie([oben, mitte, unten], 3.5);
      if (f < 26) vorn += pfeil(mitte[0] + 256, mitte[1]);
    }
    if (f >= 26 && f < 33) { const u = (f - 25) / 8, h0 = hand(K, "spannt", 0, 330, Y, g, 0), px = mische(640, ax, u), py = mische(h0[1], ay, u) - 34 * u * (1 - u); vorn += pfeil(px, py, -4 + 4 * u) + (f < 28 ? "" : linie(`M${px - 300},${r1(py - 16)}h-${130}M${px - 330},${r1(py + 16)}h-90`, 4)); }
    if (f >= 33) vorn = pfeil(ax, ay, klingt(f, 33, 9, 8, 1.5), 1) + schlag(f - 33, ax, ay, 40, 7, 1.9, 4.4) + vorn;
    if (f >= 56) {
      const bo = [[-186, -72], [-120, -16], [-40, -2], [40, -2], [120, -16], [186, -72]]; o += setz(360, 858, linie(kurve(bo), 15) + linie(kurve(bo), 5, WEISS) + linie([bo[0], bo[5]], 3.5));
      const X = 868, lx = spur(f, [[56, 330], [60, 345], [92, X - 15], [96, X]], gerade);
      if (f < 96) { o += eimer + fig(K, "geht", schritt(lx - 330, g), lx, Y, g); }
      else if (f < 104) { const [n, i] = ["greift", (f - 96) / 1.6], h = hand(K, n, i, X, Y, g, 0); o += eimer + fig(K, n, i, X, Y, g); vorn += pinsel(h[0] + 12, h[1] + 4, 40 - 60 * sanft((f - 96) / 8), 1); }
      else if (f < 194) {
        // der Pinsel führt: Spitze auf dem Ring, Hand aus dem Raster der Haltungen, der Körper geht mit
        const RI = [...RINGE, [0, 184, 190]], alt = RI.filter(q => f >= q[1]).pop(), nk = RI.find(q => f < q[1]), pu = q => { const t = -2.2 + PI2 * sanft(klemme((f - q[1]) / (q[2] - q[1]))); return [zu + q[0] * Math.cos(t), zv + q[0] * Math.sin(t)]; };
        let q = pu(alt); if (f > alt[2] && nk) { const e = pu(nk), u = sanft((f - alt[2]) / (nk[1] - alt[2])); q = [mische(q[0], e[0], u), mische(q[1], e[1], u)]; }
        spitze = P(...q); const du = (q[0] - zu) / 176, hx = spitze[0] - 176 + 26 * du, hy = spitze[1] + 52, bx = X + 104 + 62 * du, soll = [(hx - bx) / g, (hy - Y) / g];
        let best = 0, bd = 1e9; this.k.forEach((m, i) => { const d = Math.hypot(m[0] - soll[0], m[1] - soll[1]); if (d < bd) { bd = d; best = i; } });
        const ein = sanft(klemme((f - 104) / 5)), kx = mische(X, bx, ein), h = hand(K, "malt", best, kx, Y, g, 0), wi = Math.atan2(spitze[1] - h[1], spitze[0] - h[0] - 14) * 180 / Math.PI, la = Math.hypot(spitze[0] - h[0] - 14, spitze[1] - h[1]);
        o += eimer + fig(K, "malt", best, kx, Y, g); vorn += pinsel(spitze[0] - 186 * Math.cos(wi * Math.PI / 180), spitze[1] - 186 * Math.sin(wi * Math.PI / 180), wi); this.la = la;
      } else {
        const zx = spur(f, [[194, X + 104], [207, 700]], gerade), [n, i] = haltung([[194, "geht"], [207, "dreht", 0, 3], [213, "freut", 0, 1.3]], f), h = f >= 213 ? 26 * Math.abs(Math.sin(klemme((f - 218) / 22) * PI2)) : 0;
        o += eimer + fig(K, n, n === "geht" ? 11 - schritt(X + 104 - zx, g) : i, zx, Y - h, g);
        if (f < 201) { const u = (f - 193) / 8; vorn += pinsel(mische(1130, 880, u), mische(620, 760, u) - 4 * 190 * u * (1 - u), mische(-20, -262, u)); }
        o += schlag(f - 214, ax, ay, 190, 12);
      }
    } else o = eimer + o;
    this.g.innerHTML = o + vorn;
  }
};

/* ---- 354 Fernglas verkehrt herum ----------------------------------------- */
const p45fernglas = {
  n: 245,
  baue(svg) {
    // Balkon eines Amtes links, sonst freier Platz
    let h = eck(-20, -20, 250, 868, WEISS); for (const y of [90, 400]) h += eck(50, y, 110, 180, PAPIER) + linie(`M105,${y}v180M50,${y + 80}h110`, 4) + eck(38, y + 180, 134, 18, WEISS);
    h += eck(-20, -20, 270, 60, "url(#p45f-r)");
    this.g = buehne(svg, "p45f-r", boden(848) + h + linie("M260,960h180M700,1000h240M1180,950h200M1560,1010h170", 4));
  },
  zeige(f) {
    const A = "p45-amt", F = "p45-frau", N = "p45-mann", g = 1.62, Y = 900, X = 440;
    const auf = [[0, "schaut"], [66, "senkt", 0, 2], [84, "senkt", 6], [102, "senkt", 6, -2], [115, "schaut"], [158, "staunt", 0, 1.6], [170, "weicht", 0, 2]];
    const [n, i] = haltung(auf, f), a0 = hand(A, n, i, X, Y, g, 0), a1 = hand(A, n, i, X, Y, g, 1), m = [(a0[0] + a1[0]) / 2 + 14, (a0[1] + a1[1]) / 2 - 24];
    // das Glas in der Seitenansicht; w = 180: das weite Ende liegt am Auge
    const w = 180 * (1 - sanft(klemme((f - 82) / 20))), glas = setz(m[0], m[1], form("M-78,-22H-26L10,-44H84V44H10L-26,22H-78Z", WEISS, 6) + form("M-92,-28H-74V28H-92Z", INK, 4) + form("M80,-50H98V50H80Z", INK, 4) + eck(-18, -31, 20, 62, "url(#p45f-r)", 4), w);
    const vornX = m[0] + 92, zu = sanft(klemme((f - 160) / 16)), auf0 = 1, R = 405 * (1 - zu) * auf0, cx = mische(1128, vornX, zu), cy = mische(506, m[1], zu);
    // die beiden stehen die ganze Zeit dort, der Blick durchs Glas verdeckt sie
    const winkt = (k, t) => 4 - Math.abs(4 - Math.floor(t / 2.2) % 9), fx = 1030, mx = 1216, G = 1.42, YL = 880;
    let leute = "";
    {
      const [p, q] = haltung([[0, "winkt", 0], [190, "dreht"], [194, "reicht", 0, 1.6]], f), hd = hand(F, p, q, fx, YL, G, 1), blatt = f >= 194 ? klemme((f - 192) / 10) : 0;
      leute = fig(N, f < 192 ? "steht" : "winkt", f < 192 ? 0 : winkt(N, f - 192), mx, YL - 6, G);
      const zettel = setz(hd[0] - 34, hd[1] - 8, form("M-52,-66H34L52,-48V66H-52Z", GRUEN) + linie("M-32,-34H18M-32,-8H32M-32,18H32M-32,44H8", 5), -6);
      const p0 = p === "reicht" ? "" : fig(F, p, p === "winkt" ? winkt(F, f) : q, fx, YL, G);
      leute += p === "reicht" ? zettel + fig(F, p, q, fx, YL, G) : p0;
    }
    // Bild im Glas: erst winzig am Ende eines Rohrs, dann ganz nah
    let bild = "";
    if (R > 6) {
      const runter = spur(f, [[70, 0], [84, 1]], faellt), rein = spur(f, [[106, 1], [120, 0]], t => 1 - (1 - t) * (1 - t));
      const klein = f < 86 ? `<g transform="translate(0 ${r1(30 - 900 * runter)})">` + kreis(1128, 476, 372, "url(#p45f-r)", 5) + kreis(1128, 476, 300, WEISS, 5) + kreis(1128, 476, 236, "url(#p45f-r)", 5) + kreis(1128, 476, 176, PAPIER, 6) +
        linie("M966,512H1290", 3.5) + linie("M1108,516L1040,628M1150,516L1218,628", 3) + eck(1196, 478, 40, 34, WEISS, 3) + form("M1190,480L1216,460L1242,480Z", WEISS, 3) + fig2(F, "winkt", winkt(F, f), 1112, 526, .21) + fig2(N, "steht", 0, 1150, 526, .21) + "</g>" : "";
      const nah = f >= 104 ? `<g transform="translate(0 ${r1(30 + 950 * rein)})">` + linie("M700,330H1560", 5) + fig(N, "steht", 0, 1335, 1560, 4.1) + fig(F, "winkt", winkt(F, f), 985, 1600, 4.3) + "</g>" : "";
      bild = `<defs><clipPath id="p45f-c"><circle cx="1128" cy="506" r="405"/></clipPath></defs>` +
        `<g transform="translate(${r1(cx)} ${r1(cy)}) scale(${Math.round(R / 405 * 1000) / 1000}) translate(-1128 -506)"><circle cx="1128" cy="506" r="405" fill="${PAPIER}"/><g clip-path="url(#p45f-c)">${klein}${nah}</g><circle cx="1128" cy="506" r="405" fill="none" stroke="${INK}" stroke-width="22"/><circle cx="1128" cy="506" r="405" fill="none" stroke="${WEISS}" stroke-width="8"/></g>`;
    }
    // Sehstrahlen vom Glas zum Rand des Bildes
    const st = f < 68 || f >= 116 && f < 160 ? linie(`M${r1(vornX + 8)},${r1(m[1] - 26)}L${1128 - 250},${506 - 319}M${r1(vornX + 8)},${r1(m[1] + 26)}L${1128 - 250},${506 + 319}`, 4, INK, 'stroke-dasharray="4 16"') : "";
    const rueck = 200 * sanft(klemme((f - 166) / 22));
    this.g.innerHTML = `<g transform="translate(${r1(rueck)} 0)">` + leute + st + bild + fig(A, n, i, X, Y, g) + glas + "</g>";
  }
};
/* kleine Figur mit feinem Umriss */
function fig2(k, name, i, x, y, g) { return fig(k, name, i, 0, 0, .75).replace(/^<g transform="[^"]*">/, `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">`); }

/* ---- 360 Sehtest --------------------------------------------------------- */
const p45sehtest = {
  n: 240,
  baue(svg) {
    this.g = buehne(svg, "p45s-r", "");
    svg.querySelector("defs").innerHTML += `<pattern id="p45s-d" width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="3.1"/></pattern><pattern id="p45s-h" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="2.4"/></pattern>`;
    svg.children[2].innerHTML = linie("M1460,870V1090", 16) + eck(1110, 96, 700, 790, WEISS, 7) + eck(1110, 96, 700, 40, "url(#p45s-r)", 5) + linie("M1140,858H1170M1750,858H1780M1140,166H1170M1750,166H1780", 6);
  },
  zeige(f) {
    // Unschärfe b je Glas; jedes Glas macht das Zeichen auf der Tafel ein Stück schärfer
    const T = [34, 68, 102, 136], B = [116, 86, 56, 25, 0]; let b = B[0]; T.forEach((t, i) => { b = mische(b, B[i + 1], sanft(klemme((f - t - 2) / 7))); });
    const F = "M-132,-128C-132,-300 132,-300 132,-132C132,-18 0,-26 0,82", pu = "M0,212h.1", s = (w, farbe, ende = "round") => `<path d="${F + pu}" fill="none" stroke="${farbe}" stroke-width="${r1(w)}" stroke-linecap="${ende}" stroke-linejoin="round"/>`;
    const scharf = b < 1, kern = 84 - b * 0.9; let z = "";
    if (scharf) { const fest = klemme((f - 145) / 5); z = `<path d="${F}" fill="none" stroke="${INK}" stroke-width="84"/>` + setz(0, 212, eck(-48, -48, 96, 96, GRUEN, 9), 0, 1 + 0.18 * Math.sin(Math.PI * fest)); }
    else z = s(84 + b * 1.9, "url(#p45s-h)") + s(84 + b * 0.95, "url(#p45s-d)") + (kern > 4 ? s(kern, INK) : "");
    let o = setz(1460, 512, z);
    // Brustbild; vor den Augen sitzt die Probierbrille
    const K = "p45-patient", g = 3.7, X = 470, Y = 1420, beugt = klemme((f - 4) / 14), [n, i] = haltung([[0, "neigt"], [36, "neigt", 0, 6], [104, "sieht", 0, 2], [146, "froh"]], f), klick = T.reduce((a, t) => a + klingt(f, t, 9, 4, 1.1), 0);
    const kx = X + klick + (n === "neigt" ? mische(24, 0, klemme((f - 36) / 24)) : 0), ky = Y + (n === "froh" ? -10 * Math.sin(Math.PI * klemme((f - 146) / 10)) : 0);
    o += fig(K, n, i, kx, ky, g);
    const L = [kx + 66, ky - 912], fern = [kx + 170, ky - 912], zahl = T.filter(t => f >= t).length;
    // Augen: Mit jedem Glas werden sie größer
    const lid = f % 71 > 66 ? 1 : 0, gr = [12, 17, 23, 30, 33]; let r = gr[0]; T.forEach((t, k) => { r = mische(r, gr[k + 1], sanft(klemme((f - t) / 5))); });
    const auge = (p, sx) => lid ? linie(`M${r1(p[0] - 26 * sx)},${r1(p[1])}h${r1(52 * sx)}`, 8) : `<ellipse cx="${r1(p[0] + 8 * sx)}" cy="${r1(p[1])}" rx="${r1(r * sx)}" ry="${r1(r * 1.06)}" fill="${INK}"/>` + (r > 16 ? `<ellipse cx="${r1(p[0] + 8 * sx + r * .34 * sx)}" cy="${r1(p[1] - r * .4)}" rx="${r1(r * .24 * sx)}" ry="${r1(r * .26)}" fill="${WEISS}"/>` : "");
    const glas = (p, sx, w) => `<ellipse cx="${r1(p[0])}" cy="${r1(p[1])}" rx="${r1(66 * sx)}" ry="68" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`;
    o += glas(fern, .62, 9) + glas(L, 1, 9) + linie([[L[0] + 64, L[1] - 14], [fern[0] - 40, fern[1] - 14]], 10) + linie([[L[0] - 66, L[1] - 6], [kx - 96, L[1] - 24]], 10);
    // eingesetzte Gläser: Ring an Ring, jedes ein Stück weiter vorn, mit Griff nach oben
    const stiel = (x, y, w, sx = 1) => setz(x, y, eck(-11, -118, 22, 52, WEISS, 6), w) ;
    for (let k = 0; k < zahl; k++) { const v = 13 * (k + 1), w = [-32, -10, 12, 34][k]; o += stiel(L[0] + v * .5, L[1], w) + `<ellipse cx="${r1(L[0] + v)}" cy="${r1(L[1])}" rx="65" ry="70" fill="none" stroke="${INK}" stroke-width="9"/><ellipse cx="${r1(L[0] + v)}" cy="${r1(L[1])}" rx="65" ry="70" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`; }
    o += auge([L[0] + 6 * zahl, L[1]], 1) + auge(fern, .6);
    // die Hand bringt das nächste Glas: herein, einsetzen, hinaus
    for (const [k, t] of T.entries()) {
      const u = f < t ? spur(f, [[t - 15, 1], [t, 0]], x => 1 - (1 - x) ** 2.2) : spur(f, [[t + 3, 0], [t + 15, 1]], faellt); if (f < t - 15 || f > t + 15) continue;
      const w = [-32, -10, 12, 34][k], v = 13 * (k + 1), q = w * Math.PI / 180, ox = 330 * u, oy = -720 * u, gx = L[0] + v * .5 + 122 * Math.sin(q) + ox, gy = L[1] - 122 * Math.cos(q) + oy, [hin, vor] = griff(f < t + 3 ? 1 : 0);
      const ein = f < t ? setz(L[0] + v + ox, L[1] + oy, `<ellipse rx="65" ry="70" fill="none" stroke="${INK}" stroke-width="9"/><ellipse rx="65" ry="70" fill="none" stroke="${WEISS}" stroke-width="3.5"/>`) + stiel(L[0] + v * .5 + ox, L[1] + oy, w) : "";
      o += setz(gx, gy, hin, -18, .8) + ein + setz(gx, gy, vor, -18, .8);
    }
    this.g.innerHTML = o;
  }
};

/* ---- 368 Suche unter der Laterne ----------------------------------------- */
const p45laterne = {
  n: 263,
  baue(svg) {
    // Nacht als Raster, darin der Lichtkegel; Häuserzeile nur als Umriss
    const haus1 = (x, b, y, dach) => form(dach ? [[x, 800], [x, y], [x + b / 2, y - 110], [x + b, y], [x + b, 800]] : [[x, 800], [x, y], [x + b, y], [x + b, 800]], "none", 4);
    let h = haus1(-40, 230, 420, 1) + haus1(190, 190, 340, 0) + haus1(900, 260, 390, 1) + haus1(1160, 200, 300, 0) + haus1(1360, 270, 430, 1) + haus1(1630, 330, 350, 0);
    for (const [x, y] of [[60, 480], [240, 410], [310, 410], [240, 540], [980, 460], [1070, 460], [1200, 370], [1280, 370], [1200, 500], [1280, 500], [1450, 500], [1690, 420], [1800, 420], [1690, 560], [1800, 560]]) h += `<path d="M${x},${y}h44v66h-44zM${x + 22},${y}v66" fill="none" stroke="${INK}" stroke-width="3.5"/>`;
    const licht = "M560,236L666,236L1010,900Q613,990 216,900Z";
    this.g = buehne(svg, "p45l-r", `<rect width="${W}" height="${H}" fill="url(#p45l-r)"/>` + h + linie("M-10,800H1930", 5) + linie("M1230,985h120M1500,890h170M1660,1010h150M60,1020h120", 4) + `<path d="${licht}" fill="${PAPIER}"/><path d="M216,900Q613,810 1010,900Q613,990 216,900Z" fill="${WEISS}"/>` + linie("M560,236L216,900M666,236L1010,900", 4, INK, 'stroke-dasharray="2 20"') + linie("M380,800H846", 5) +
      form("M600,868V250H626V868Z") + form("M574,868H652V900H574Z") + eck(590, 560, 46, 16) + form("M540,236L572,150H654L686,236Z") + form("M590,150L613,112L636,150Z", INK) + form("M560,236H666L650,262H576Z", WEISS, 4));
  },
  zeige(f) {
    const K = "p45-sucher", g = 1.5, Y = 906, KX = 1310, KY = 930, gr = f >= 158;
    // Weg der Figur: rechts, bücken, links, bücken, kratzen, an den Rand des Lichts, zurück
    const x = spur(f, [[14, 470], [44, 760], [74, 760], [104, 430], [160, 430], [194, 880], [228, 880], [242, 720]], gerade), geht = (a, b) => f >= a && f < b;
    let n, i, s = 1;
    if (f < 14) [n, i] = ["steht", 0];
    else if (geht(14, 44)) [n, i] = ["geht", schritt(x - 470, g)];
    else if (geht(44, 74)) [n, i] = haltung([[44, "sucht", 0, 2], [54, "schwenkt", 0, 2], [64, "sucht", 6, -2]], f);
    else if (geht(74, 104)) [n, i, s] = ["geht", schritt(760 - x, g), -1];
    else if (geht(104, 132)) [n, i, s] = [...haltung([[104, "sucht", 0, 2], [113, "schwenkt", 0, 2], [124, "sucht", 6, -1.6]], f), -1];
    else if (geht(132, 160)) [n, i] = haltung([[132, "kratzt", 0, 2], [143, "kratzt", 4], [146, "kratzt", 5], [149, "kratzt", 4], [152, "kratzt", 5], [154, "kratzt", 5, -1.4]], f);
    else if (geht(160, 194)) [n, i] = ["geht", schritt(x - 430, g)];
    else if (geht(194, 228)) [n, i] = haltung([[194, "rand", 0, 1.8], [212, "zuckt", 0, 1.6]], f);
    else if (geht(228, 242)) [n, i, s] = ["geht", schritt(880 - x, g), -1];
    else [n, i, s] = ["sucht", (f - 242) / 1.6, -1];
    // der Schlüssel im Dunkeln
    const auf = gr ? 1 + 0.2 * Math.sin(Math.PI * klemme((f - 158) / 9)) : 1, fl = gr ? GRUEN : WEISS;
    let o = setz(KX, KY, `<path d="M-92,0a34,24 0 1,0 68,0a34,24 0 1,0 -68,0ZM-72,0a14,9 0 1,0 28,0a14,9 0 1,0 -28,0Z" fill-rule="evenodd" fill="${fl}" stroke="${INK}" stroke-width="5"/>` + form("M-25,-7H84V26H66V10H52V22H34V8H-25Z", fl), -8, auf);
    if (gr) { const p = Math.floor((f - 158) / 14) % 2; o += [-2.7, -2.2, -1.57, -0.95, -0.45].map((a, k) => linie([[KX + (84 + 10 * ((k + p) % 2)) * Math.cos(a), KY - 6 + (56 + 8 * ((k + p) % 2)) * Math.sin(a)], [KX + 128 * Math.cos(a), KY - 6 + 92 * Math.sin(a)]], 6)).join(""); }
    o += fig(K, n, i, x, Y, g * s);
    // Fragezeichen beim Kratzen
    const q = klemme((f - 138) / 5) * (f < 160 ? 1 : 0); if (q > 0) o += setz(x + 118, 420, `<path d="M-26,-34C-26,-76 28,-76 28,-34C28,-8 0,-8 0,20M0,48V50" fill="none" stroke="${WEISS}" stroke-width="30" stroke-linejoin="round" stroke-linecap="square"/><path d="M-26,-34C-26,-76 28,-76 28,-34C28,-8 0,-8 0,20M0,48V50" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="square"/>`, 6, sanft(q));
    this.g.innerHTML = o;
  }
};

/* ---- 378 Maß nehmen für eine Mütze --------------------------------------- */
/* Maßband von p nach q, so weit abgerollt wie u: Band mit Teilstrichen, am Ende die Lasche */
function massband(p, q, u, dick = 30) {
  if (u <= 0) return ""; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) * u, w = Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI; let t = "";
  for (let i = 1; i * 18 < l - 6; i++) t += `M${i * 18},${-dick / 2}v${i % 5 ? dick * 0.36 : dick * 0.7}`;
  return setz(p[0], p[1], eck(0, -dick / 2, l, dick, WEISS, 4.5) + linie(t, 3.5) + eck(-7, -dick / 2 - 8, 11, dick + 16, INK, 2) + eck(l - 5, -dick / 2 - 8, 11, dick + 16, INK, 2), w);
}
/* dasselbe Band, wenn es niemand mehr hält: es liegt in Wellen; a = Höhe der Wellen */
function schlaff(p, q, a, dick = 30, start = 0) {
  const l = q[0] - p[0], P = [], X = t => p[0] + l * t * (1 - .0035 * a), Y = t => p[1] + (q[1] - p[1]) * t + a * Math.sin(start + t * Math.abs(l) / 62), n = Math.ceil(Math.abs(l) / 18); let t = "";
  for (let i = 0; i <= n; i++) { P.push([X(i / n), Y(i / n)]); if (i && i < n) t += `M${r1(X(i / n))},${r1(Y(i / n) - dick / 2)}v${r1(dick * (i % 5 ? .36 : .7))}`; }
  return linie(P, dick + 4.5, INK).replace(/round/g, "butt") + linie(P, dick - 4.5, WEISS).replace(/round/g, "butt") + linie(t, 3.5) + P.filter((_, i) => !i || i === n).map(e => eck(e[0] - 5, e[1] - dick / 2 - 8, 11, dick + 16, INK, 2)).join("");
}
const p45muetze = {
  n: 262,
  baue(svg) {
    let h = form([[1340, 890], [1340, 420], [1790, 420], [1790, 890]]) + form([[1296, 430], [1565, 170], [1834, 430], [1790, 430], [1565, 222], [1340, 430]], "url(#p45m-r)") + form([[1340, 430], [1565, 222], [1790, 430]]);
    h += eck(1410, 640, 120, 250, "url(#p45m-r)") + linie("M1510,772h.1", 12) + eck(1610, 510, 120, 130, PAPIER) + linie("M1670,510V640M1610,575H1730", 4) + eck(1505, 320, 120, 80, PAPIER) + linie("M1565,320V400", 4) + eck(1596, 640, 148, 16);
    // Fahrrad auf dem Ständer
    const rad = (x, y) => kreis(x, y, 104, "none", 13) + kreis(x, y, 104, "none", 5).replace(INK, WEISS) + Array.from({ length: 6 }, (_, i) => linie([[x + 96 * Math.cos(i * Math.PI / 6 + .2), y + 96 * Math.sin(i * Math.PI / 6 + .2)], [x - 96 * Math.cos(i * Math.PI / 6 + .2), y - 96 * Math.sin(i * Math.PI / 6 + .2)]], 2)).join("") + kreis(x, y, 11, INK, 2), A = [800, 786], B = [1120, 786], T = [930, 790], S = [886, 620], L = [1074, 610];
    const rohr = p => linie(p, 17) + linie(p, 7, WEISS);
    h += rad(...A) + rad(...B) + rohr([A, S, T, A]) + rohr([S, L, T]) + rohr([L, B]) + rohr([L, [1062, 556], [1100, 540]]) + rohr([S, [878, 584]]) + form("M836,570H922L914,590H850Z", INK) + kreis(T[0], T[1], 26, WEISS, 6) + linie([[T[0], T[1]], [T[0] + 22, T[1] + 48]], 9) + linie([[T[0] + 6, T[1] + 50], [T[0] + 42, T[1] + 48]], 10);
    this.g = buehne(svg, "p45m-r", boden(890) + h);
    const d = svg.children[2].innerHTML; svg.children[2].innerHTML = d;
  },
  zeige(f) {
    const K = "p45-kunde", S = "p45-schneider", g = 1.5, Y = 905, kx = 270, AB = 202;                         // AB: die Mütze sitzt, die Bänder fallen
    // Weg: Kopf, Schuhe, Fahrrad, Haus
    const sx = spur(f, [[54, 470], [68, 660], [94, 660], [122, 1210]], gerade);
    let n, i;
    if (f < 54) [n, i] = haltung([[0, "kopf"], [28, "runter", 0, 1.5], [46, "auf", 0, 1.6]], f);
    else if (f < 68) [n, i] = ["geht", schritt(sx - 470, g)];
    else if (f < 94) [n, i] = haltung([[68, "rad", 0, 1.6], [88, "rad", 5, -1.4]], f);
    else if (f < 122) [n, i] = ["geht", schritt(sx - 660, g)];
    else [n, i] = haltung([[122, "haus", 0, 1.6], [150, "haus", 5, -1.6], [158, "holt", 0, 1.8], [176, "wirft", 0, 1.3], [184, "stolz", 0, 1.8]], f);
    const [kn, ki] = haltung([[0, "steht"], [16, "schielt"], [32, "unten"], [56, "schaut"], [196, "duckt", 0], [AB, "duckt", 0, 1.2], [210, "duckt", 3, -2], [218, "froh", 0, 2]], f);
    let o = "", oben = "";
    // Bänder: messen, stehen bleiben, am Ende fallen und liegen bleiben
    const lang = [[[430, 880], [140, 880]], [[690, 930], [1230, 930]], [[1262, 890], [1262, 172]]], u = [sanft(klemme((f - 38) / 9)), sanft(klemme((f - 74) / 14)), sanft(klemme((f - 128) / 20))];
    const kopf = sanft(klemme((f - 12) / 12));
    const welle = n => f < AB + n ? 0 : 13 * (1 - Math.exp(-(f - AB - n) / 4) * Math.cos((f - AB - n) * .8));
    // das senkrechte Band knickt um, wenn es losgelassen wird, und fällt nach links
    if (f < AB + 6) o += massband(...lang[2], u[2], 32);
    else { const t = klemme((f - AB - 6) / 24), w = 90 * faellt(t), b = f > AB + 30 ? 5 * Math.abs(Math.sin((f - AB - 30) * .5)) * Math.exp(-(f - AB - 30) / 6) : 0, a = (-90 - w + b) * Math.PI / 180; if (t < 1) oben += massband([1262, 906], [1262 + 718 * Math.cos(a), 906 + 718 * Math.sin(a)], 1, 32); else o += schlaff([1262, 938], [552, 938], welle(30), 32, 1); }
    o += f < AB + 12 ? massband(...lang[1], u[1], 32) : schlaff([690, 930 + 62 * fall(f, AB + 12, 8, .1)], [1230, 930 + 62 * fall(f, AB + 12, 8, .1)], welle(16), 32);
    // Kunde mit Band um den Kopf; die Mütze ersetzt es
    const kopfY = Y - 252 * g, d = kn === "duckt" ? Math.min(ki, 3) * 6 : 0; o += fig(K, kn, ki, kx, Y, g);
    if (f < AB) { const r = 74, e = -r + 2 * r * kopf, q = []; for (let k = 0; k <= 16; k++) { const x = mische(-r, e, k / 16); q.push([kx + x, kopfY - 30 + 15 * Math.sqrt(Math.max(0, 1 - x * x / r / r))]); } if (kopf > 0) { o += linie(q, 26) + linie(q, 17, WEISS); let t = ""; q.forEach(([x, y], k) => { if (k && k < 16) t += `M${r1(x)},${r1(y - 8)}v${k % 4 ? 7 : 14}`; }); o += linie(t, 3); } }
    if (f >= AB + 8) o += schlaff([140, 944], [430, 944], welle(8), 30, 2); else if (u[0] > 0) o += massband([lang[0][0][0], 944], [lang[0][1][0], 944], u[0], 30);
    // Schneider mit Rolle in der Hand; Notizrolle wächst mit jedem Maß
    if (f >= 122 && f < 152 || f >= 68 && f < 94 || f < 47) { const h = hand(S, n, i, sx, Y, g, n === "haus" || f < 54 ? 1 : 0); oben += setz(h[0] + (n === "geht" ? 0 : f < 54 ? -12 : 12), h[1] - 6, eck(-24, -24, 48, 48, WEISS, 5) + eck(-9, -9, 18, 18, INK, 2)); }
    o += fig(S, n, i, sx, Y, g);
    // Mütze: aus der Tasche, im Flug, auf dem Kopf
    if (f >= 164) {
      const m = (w, st = 1) => `<g transform="rotate(${r1(w)}) scale(1 ${st})">` + form("M-80,0C-84,-92 84,-92 80,0Z", GRUEN, 6) + form("M-88,-14H88V22H-88Z", GRUEN, 6) + linie("M-56,-12V20M-28,-12V20M0,-12V20M28,-12V20M56,-12V20", 4) + kreis(0, -86, 23, WEISS, 6) + "</g>";
      const ziel = [kx, kopfY - 34];
      if (f < 180) { const h = hand(S, n, i, sx, Y, g, 1), k = klemme((f - 164) / 6); o += setz(h[0] + 4, h[1] - 14, m(20), 0, .4 + .6 * k); }
      else if (f < AB) { const h = hand(S, "wirft", 3, sx, Y, g, 1), t = (f - 180) / (AB - 180); o += setz(mische(h[0], ziel[0], t), mische(h[1] - 14, ziel[1], t) - 4 * 330 * t * (1 - t), m(20 - 740 * (1 - (1 - t) * (1 - t)) + 0 * t)); }
      else { const sq = 1 - klingt(f, AB, .3, 5, .8); o += setz(ziel[0], ziel[1] + d, m(0, sq)) + schlag(f - AB, ziel[0], ziel[1] - 20, 110, 7, Math.PI, PI2); }
    }
    this.g.innerHTML = o + oben;
  }
};

/* ---- 381 Durchschnittsschuh ---------------------------------------------- */
/* Fußsohle von oben, Länge 1 nach oben, Mitte bei (0, 0) */
function sohle(L, B, w = 5, fill = WEISS, links = 1) {
  const p = [[-.30, -.20], [-.46, -.02], [-.40, .16], [-.20, .26], [.10, .22], [.42, .10], [.50, -.10]], q = [[0, .5], [-.30, .40], [-.34, .20], [-.40, 0], [-.50, -.18], [-.34, -.30], [.0, -.32], [.36, -.26], [.44, -.08], [.24, .10], [.30, .30], [.24, .44]].map(([x, y]) => [x * B * links, y * L]);
  let z = ""; [[-.34, -.39, .15], [-.10, -.425, .105], [.10, -.41, .095], [.27, -.375, .085], [.41, -.32, .075]].forEach(([x, y, r]) => { z += `<ellipse cx="${r1(x * B * links)}" cy="${r1(y * L)}" rx="${r1(r * B)}" ry="${r1(r * B * 1.25)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`; });
  return form(kurve(q, 1), fill, w) + z;
}
/* Bein mit bloßem Fuß von der Seite, Ferse bei (0, 0), Zehen nach rechts, L lang; das Bein kommt von oben */
function bein(L, dick, wackel = 0) {
  const h = L * .30, zeh = L * .15, a = L * .08, y = -2400;
  let s = form(`M${r1(a)},${y}V${r1(-h * 1.15)}C${r1(a)},${r1(-h * .7)} ${r1(-L * .05)},${r1(-h * .5)} ${r1(-L * .04)},${r1(-h * .2)}C${r1(-L * .03)},0 ${r1(L * .05)},0 ${r1(L * .1)},0H${r1(L * .9)}C${r1(L)},0 ${r1(L * 1.02)},${r1(-zeh)} ${r1(L * .9)},${r1(-zeh * 1.05)}C${r1(L * .72)},${r1(-zeh * 1.2)} ${r1(a + dick * 1.12)},${r1(-h * .95)} ${r1(a + dick)},${r1(-h * 1.5)}V${y}Z`, WEISS, 6);
  // große Zehe vorn und die Knöchellinie
  s += setz(L * .87, -zeh * .5, form(kurve([[0, zeh * .5], [-L * .06, 0], [0, -zeh * .52], [L * .1, -zeh * .3], [L * .13, zeh * .16], [L * .08, zeh * .5]], 1), WEISS, 6) + linie(`M${r1(L * .07)},${r1(-zeh * .22)}q${r1(L * .035)},${r1(zeh * .1)} ${r1(L * .03)},${r1(zeh * .32)}`, 4), wackel);
  return s + linie(`M${r1(a + dick * .32)},${r1(-h * .82)}q${r1(dick * .16)},${r1(-dick * .14)} ${r1(dick * .32)},0`, 5);
}
const p45schuh = {
  n: 255,
  baue(svg) {
    this.g = buehne(svg, "p45d-r", boden(872));
    this.mass = [[430, 172], [210, 100], [352, 196], [150, 74], [470, 158], [262, 134], [330, 118]];
    const m = [0, 1].map(k => this.mass.reduce((a, q) => a + q[k], 0) / this.mass.length); this.m = m;
  },
  schuh(teil, hoch = 1, st = 1) {
    // Halbschuh von der Seite, 330 lang, Sohle bei y = 0; hoch = wie weit der Schaft gewachsen ist
    const y = v => r1(-v * hoch), F = GRUEN;
    if (teil === "innen") return form(`M-160,${y(120)}Q-100,${y(144)} -36,${y(122)}L-30,${y(60)}H-160Z`, "url(#p45d-r)", 5);
    return form(`M-164,${y(18)}V${y(122)}Q-100,${y(96)} -34,${y(122)}Q10,${y(98)} 60,${y(84)}C130,${y(76)} 170,${y(56)} 168,${y(18)}Z`, F, 6) + form(`M-172,${y(22)}H176V0H-172Z`, WEISS, 6) + (hoch > .6 ? linie(`M-22,${y(114)}l24,${r1(30 * hoch)}M6,${y(104)}l24,${r1(30 * hoch)}M34,${y(94)}l22,${r1(28 * hoch)}`, 6) + linie(`M-108,${y(24)}V${y(66)}M96,${y(24)}Q92,${y(52)} 112,${y(72)}`, 4) : "");
  },
  zeige(f) {
    const { mass, m } = this; let o = "", vorn = "";
    const n = mass.length, X = i => 175 + i * 262, links = i => i % 2 ? -1 : 1;
    if (f < 128) {
      // Papierbahn mit Abdrücken, sie rücken zusammen und werden dabei gleich groß
      const fort = spur(f, [[104, 0], [118, 1]], faellt), bahn = (y => eck(-20, y, W + 40, 640, WEISS, 6) + linie(`M-20,${y + 26}H1940M-20,${y + 614}H1940`, 3.5))(120 - 900 * fort);
      o += bahn; const folge = [3, 1, 5, 6, 2, 0, 4];
      const alle = folge.map((i, k) => { const u = sanft(klemme((f - 30 - k * 3) / 26)), v = sanft(klemme((f - 74) / 16)); return { i, u, v }; });
      if (f < 104) for (const { i, u, v } of alle) { const [L, B] = [mische(mass[i][0], m[0], v), mische(mass[i][1], m[1], v)], x = mische(X(i), 960, u), y = 440; o += setz(x, y, sohle(L, B, v >= 1 ? 9 : 5, u > .02 ? "none" : WEISS, mische(links(i), 1, sanft(klemme((u - .3) / .5))) || 1), mische((zufall(i) - .5) * 14, 0, u)); }
      const p = klemme((f - 90) / 8);
      // Zeichen für den Durchschnitt
      if (p > 0) o += setz(1290, 440 - 900 * fort, kreis(0, 0, 70, "none", 20) + linie("M-74,86L74,-86", 20), 0, p < 1 ? sanft(p) * 1.08 : 1);
    }
    // der Umriss kippt auf den Boden, daraus wächst der Schuh
    if (f >= 104 && f < 122) { const u = sanft(klemme((f - 104) / 10)); o += setz(960, mische(440, 864, u), `<g transform="rotate(${r1(90 * u)})">${sohle(m[0] * mische(1, 1.1, u), m[1] * mische(1, .12, u), 9, "none")}</g>`); }
    const hoch = f < 114 ? 0 : f < 122 ? 1.12 * sanft((f - 114) / 8) : mische(1.12, 1, sanft(klemme((f - 122) / 6)));
    // Riesenfuß: kommt von oben, die Zehen gehen hinein, die Ferse bleibt draußen
    const G = 640, gk = f < 134 ? 0 : spur(f, [[134, 0], [148, 1]], faellt), ge = spur(f, [[168, 0], [182, 1]], faellt), dr = f >= 148 && f < 170 ? Math.abs(Math.sin((f - 148) * .42)) * 14 : 0;
    // kleiner Fuß: verschwindet im Schuh, schlappt damit und zieht wieder hinaus
    const kk = spur(f, [[178, 0], [190, 1]], faellt), schl = f >= 194 && f < 212 ? Math.abs(Math.sin((f - 194) * Math.PI / 9)) : 0, ke = spur(f, [[213, 0], [222, 1]], faellt);
    const presst = f >= 148 && f < 170 ? 1 - .10 * Math.abs(Math.sin((f - 148) * .42)) : 1, zittert = klingt(f, 148, 8, 6, 1.3) + klingt(f, 190, 7, 5, 1.5);
    const sx = 960 + zittert, mit = f < 168 ? 0 : f < 173 ? 1000 * ((f - 168) / 14) ** 2 : 128 * Math.max(0, 1 - ((f - 173) / 7) ** 2) + Math.max(0, klingt(f, 180, 14, 3, 1.1)), sy = 868 - 34 * schl - mit, sw = -7 * schl + (f < 173 ? .05 : .02) * mit;
    if (hoch > 0) o += setz(sx, sy, this.schuh("innen", hoch), sw, 1, presst);
    if (f >= 134 && f < 184) { const y = mische(-760, 0, gk) + dr - 1000 * ge; vorn = ""; o += setz(388, 446 + y, bein(G, 168, 0), 38); }
    if (f >= 178 && f < 224) { const y = mische(-900, 0, kk) - 980 * ke; o += setz(sx - 128, 836 + y - 34 * schl * 1.0, bein(126, 40)); }
    if (hoch > 0) o += setz(sx, sy, this.schuh("vorn", hoch), sw, 1, presst) + schlag(f - 148, 960, 800, 200, 9, Math.PI, PI2);
    // Schluss: beide stehen neben dem Schuh, er bleibt leer; die Zehen wippen
    const ga = fall(f, 200, 12, .05), ka = fall(f, 226, 11, .1), wipp = (ab, T) => f >= ab ? -11 * Math.max(0, Math.sin((f - ab) * PI2 / T)) : 0;
    if (f >= 200) o += setz(96, 890 - 1000 * (1 - ga), bein(G, 176, wipp(224, 16)));
    if (f >= 226) o += setz(1370, 890 - 1000 * (1 - ka), bein(150, 48, wipp(240, 12)));
    this.g.innerHTML = o + vorn;
  }
};

/* ---- 398 Schatzkarte mit Kaffeefleck ------------------------------------- */
const abdruck = (farbe = INK, w = 13) => linie("M58,14A60,60 0 1,1 50,-33M54,-24A60,60 0 0,1 58,2", w, farbe) + linie("M-31,-31L31,31M31,-31L-31,31", w + 1, farbe) + `<path d="M66,40q9,14 0,20q-9,-6 0,-20ZM-70,38q6,9 0,13q-6,-4 0,-13Z" fill="${farbe}"/>`;
const p45karte = {
  n: 262,
  baue(svg) {
    const g = this.g = buehne(svg, "p45k-r", ""); this.t = g.previousElementSibling;
    // Karte, liegt oben auf dem Bild; Küste, Berge, Palmen, Weg
    const K = [[1090, 96], [1836, 76], [1850, 862], [1470, 878], [1102, 868]], insel = [[1190, 330], [1260, 210], [1420, 180], [1560, 230], [1700, 200], [1770, 330], [1730, 470], [1766, 600], [1690, 740], [1540, 770], [1400, 720], [1270, 760], [1170, 640], [1210, 480]];
    let k = form(K.map(q => [q[0] + 18, q[1] + 18]), INK) + form(K, WEISS, 6) + form(kurve(insel, 1), PAPIER, 5) + linie(kurve(insel.map(([x, y]) => [mische(1470, x, 1.09), mische(480, y, 1.09)]), 1), 2.5, INK, 'stroke-dasharray="26 16"');
    k += linie("M1280,96V866M1465,86V876M1655,80V868", 2.5, INK, 'stroke-dasharray="3 10"');
    for (const [x, y] of [[1330, 330], [1392, 300], [1452, 338]]) k += form([[x - 46, y + 42], [x, y - 40], [x + 46, y + 42]], WEISS, 5) + linie([[x + 4, y - 24], [x + 20, y + 26]], 3);
    for (const [x, y] of [[1650, 330], [1700, 380]]) k += linie(`M${x},${y}q8,-34 0,-66`, 6) + linie(`M${x},${y - 66}q-26,-18 -40,8M${x},${y - 66}q26,-18 40,8M${x},${y - 66}q-10,-26 -30,-22M${x},${y - 66}q12,-26 32,-20`, 5);
    k += linie("M1262,420C1300,520 1420,420 1470,500S1380,600 1352,606", 9, INK, 'stroke-dasharray="20 20"') + setz(1262, 400, eck(-15, -15, 30, 30, INK, 2));
    this.k = `<g>${k}</g>`;
  },
  zeige(f) {
    const K = "p45-graeber", g = 1.12, OB = 330, T = 24, ENDE = 176;
    // Grube: jeder Spatenstich bringt sie ein Stück tiefer
    const st = Math.min(f, ENDE) / T, c = Math.floor(st), ph = st - c, tief = 150 + 62 * (Math.min(c, 7) + (c < 7 ? sanft(klemme((ph - .30) / .25)) : 0)), S = OB + tief, L = 300, Q = 740;
    // Erde mit Schichten, Steinen, Knochen und altem Rohr
    let o = form([[-10, OB], [L, OB], [L + 8, S], [Q - 8, S], [Q, OB], [1090, OB], [1090, 1090], [-10, 1090]], WEISS, 6);
    const lage = (y, d) => { let s = ""; for (const [a, b] of [[-10, S > y ? L : 2000], [S > y ? Q : 2000, 1064]]) if (a < b && a < 1064) for (let x = a; x < Math.min(b, 1064); x += 46) s += `M${r1(x)},${r1(y + 9 * Math.sin(x * .011 + d))}L${r1(Math.min(x + 46, Math.min(b, 1064)))},${r1(y + 9 * Math.sin(Math.min(x + 46, b) * .011 + d))}`; return linie(s, 3); };
    o += lage(470, 0) + lage(640, 2) + lage(820, 4);
    for (let i = 0; i < 46; i++) { const x = 20 + 1020 * zufall(i * 3 + 1), y = 370 + 690 * zufall(i * 7 + 2); if (x > L - 34 && x < Q + 20 && y < S + 24) continue; o += zufall(i) > .3 ? linie(`M${r1(x)},${r1(y)}h${r1(12 + 14 * zufall(i + 50))}`, 4) : form([[x, y], [x + 20, y - 12], [x + 38, y - 2], [x + 30, y + 14], [x + 6, y + 14]], "url(#p45k-r)", 4); }
    o += setz(150, 730, form("M-52,-9H46V9H-52Z", WEISS, 5) + form("M-52,-9q-26,-16 -22,8q-6,22 22,10ZM46,-9q26,-16 22,8q6,22 -22,10Z", WEISS, 5), -24) + setz(900, 560, eck(-90, -24, 180, 48, "url(#p45k-r)") + eck(-104, -32, 28, 64));
    // Gras an der Kante, Haufen aus Aushub
    o += [30, 90, 1010].map(x => linie(`M${x},${OB}l-10,-26m10,26l3,-34m-3,34l15,-22`, 4)).join("");
    const hf = klemme((c + ph) / 7.3), haufen = (x, b, h) => form(kurve([[x - b, OB + 2], [x - b * .55, OB - h * .55], [x - b * .1, OB - h], [x + b * .4, OB - h * .66], [x + b, OB + 2]]), "url(#p45k-r)", 5); o += haufen(156, 56 + 74 * hf, 26 + 130 * hf);
    // Figur mit Spaten
    const x = 565, Y = S + 4, graben = f < ENDE; let n, i;
    if (graben) { n = "graebt"; i = 8 * (ph < .32 ? 0 : ph < .56 ? sanft((ph - .32) / .24) : ph < .7 ? 1 : 1 - sanft((ph - .7) / .3)); i = Math.min(Math.round(i), 8); }
    else [n, i] = haltung([[ENDE, "steht", 0, 1.8], [186, "schaut", 0, 2], [214, "zuckt", 0, 1.8]], f);
    if (graben) {
      const e = i / 8, a = hand(K, n, i, x, Y, -g, 0), b = hand(K, n, i, x, Y, -g, 1), dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1, w = mische(118, 196, e) * Math.PI / 180, stich = ph < .32 ? 16 * Math.sin(Math.PI * ph / .32) : 0;
      const spaten = setz((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + stich, linie("M-78,0H112", 14) + linie("M-74,0H108", 5, WEISS) + linie("M-82,-17V17", 13) + form("M104,-26H150Q186,-20 196,0Q186,20 150,26H104Z", "url(#p45k-r)", 5) + (ph > .32 && ph < .56 ? form(kurve([[112, -28], [132, -56], [168, -48], [184, -20]]), WEISS, 5) : ""), w * 180 / Math.PI);
      o += fig(K, n, i, x, Y, -g) + spaten;
      // Erde fliegt im Bogen auf den Haufen
      const t = (ph - .54) / .42; if (t > 0 && t < 1) for (let j = 0; j < 6; j++) { const u = klemme(t * 1.4 - j * .075), X0 = x - 190, Y0 = Y - 215, X1 = 150 + (j - 3) * 24, Y1 = OB - 70 * hf - 20, hoch = 80 + 22 * j + Math.max(0, Y0 - OB) * .35; o += setz(mische(X0, X1, u), mische(Y0, Y1, u) - 4 * hoch * u * (1 - u), form([[-13, -8], [4, -14], [15, 0], [6, 12], [-11, 9]], j % 2 ? WEISS : "url(#p45k-r)", 4), 200 * u + j * 60); }
    } else {
      const k = fall(f, 188, 9, .1), an2 = f < 188 ? 104 : mische(104, 176, k); o += fig(K, n, i, x, Y, 1) + setz(mische(456, 512, k), mische(Y - 128, Y - 12, k), linie("M-78,0H112", 14) + linie("M-74,0H108", 5, WEISS) + linie("M-82,-17V17", 13) + form("M104,-26H150Q186,-20 196,0Q186,20 150,26H104Z", "url(#p45k-r)", 5), an2);
    }
    // Karte und Abdrücke; die Tasse von oben, der Henkel in der Hand
    o += this.k + setz(1300, 640, abdruck());
    const Z = [1590, 610], hin = spur(f, [[96, 0], [118, 1]], t => 1 - (1 - t) * (1 - t)), auf = spur(f, [[146, 0], [176, 1]]), ab2 = f < 118 ? 1 - hin : auf, tx = Z[0] + 470 * ab2, ty = Z[1] - 560 * ab2 + klingt(f, 118, 6, 3, 1.4), gr = 1 + .16 * Math.min(1, ab2 * 3);
    if (f >= 146) { const p = klemme((f - 158) / 7); o += setz(...Z, abdruck(INK, 22) + abdruck(GRUEN, 12), 24, f < 158 ? 1 : 1 + .22 * Math.sin(Math.PI * p)) + schlag(f - 160, Z[0], Z[1], 92, 9); }
    if (f >= 96 && f < 178) {
      const [h1, v1] = griff(1), schw = 4 * Math.sin(f * .5) * (f < 118 || f > 146 ? 1 : Math.exp(-(f - 118) / 8));
      o += setz(tx + 98 * gr, ty - 44 * gr, h1, -8, .9) + setz(tx, ty, linie("M52,-34L98,-62Q122,-60 116,-34L70,-6", 26) + linie("M52,-34L98,-62Q122,-60 116,-34L70,-6", 13, WEISS) + kreis(0, 0, 80, WEISS, 7) + kreis(0, 0, 63, "url(#p45k-r)", 5) + `<path d="${D(Array.from({ length: 16 }, (_, j) => [schw + 47 * Math.cos(j * PI2 / 16), 47 * Math.sin(j * PI2 / 16)]))}Z" fill="none" stroke="${INK}" stroke-width="3.5"/>`, 0, gr) + setz(tx + 98 * gr, ty - 44 * gr, v1, -8, .9);
    }
    this.g.innerHTML = o;
  }
};

/* ---- 403 Daumen auf der Waage -------------------------------------------- */
const p45daumen = {
  n: 250,
  baue(svg) { this.g = buehne(svg, "p45w-r", ""); },
  zeige(f) {
    // Kamera wandert um die Waage: w = Winkel, x' = x cos w + z sin w, z zählt nach hinten
    const w = 40 * sanft(klemme((f - 62) / 52)) * Math.PI / 180, C = Math.cos(w), S = Math.sin(w), NEIG = .20, cx = mische(960, 880, sanft(klemme((f - 62) / 52))), P = (x, y, z) => [cx + x * C + z * S, 800 - y - (z * C - x * S) * NEIG];
    const quader = (x, y, z, a, h, b, rechts = "url(#p45w-r)", vorn = WEISS, oben = WEISS, st = 5) => (S > .01 ? form([P(x + a, y, z), P(x + a, y, z + b), P(x + a, y + h, z + b), P(x + a, y + h, z)], rechts, st) : "") + form([P(x, y + h, z), P(x + a, y + h, z), P(x + a, y + h, z + b), P(x, y + h, z + b)], oben, st) + form([P(x, y, z), P(x + a, y, z), P(x + a, y + h, z), P(x, y + h, z)], vorn, st);
    // Daumen drückt bis T, dann zieht er weg und die Waage kippt nach links
    const T = 158, kipp = f < T + 4 ? .4 * Math.sin(f * .16) * Math.exp(-f / 40) : 13 * (1 - Math.exp(-(f - T - 4) / 9) * Math.cos((f - T - 4) * .36)), k = -kipp * Math.PI / 180;
    const BAL = 520, ARM = 410, ende = s => [s * ARM * Math.cos(k), BAL + s * ARM * Math.sin(k) * -1], sl = ende(-1), sr = ende(1);
    // Boden und Tisch
    let o = linie(`M-10,${r1(P(0, -150, 700)[1])}H1930`, 5) + `<rect x="-10" y="${r1(P(0, -150, 700)[1])}" width="1940" height="900" fill="${WEISS}"/>` + linie(`M-10,${r1(P(0, -150, 700)[1])}H1930`, 5);
    // Person hinter der Stellwand: von vorn ganz verdeckt
    const K = "p45-daumen", [n, i] = haltung([[0, "still"], [128, "ertappt", 0, 1.5], [186, "unschuld", 0, 1.8]], f), fuss = P(mische(575, 648, sanft(klemme((f - 126) / 12))), -150, 470), g = 1.62;
    if (S > .05) o += fig(K, n, i, fuss[0], fuss[1], g);
    // Stellwand mit Luke
    const wx = -640, wb = 1330, wz = 300, wh = 660, loch = [392, 90, 124, 190];
    if (S > .01) o += form([P(wx + wb, -150, wz), P(wx + wb, -150, wz + 40), P(wx + wb, wh, wz + 40), P(wx + wb, wh, wz)], "url(#p45w-r)");
    const rand = [P(wx, -150, wz), P(wx + wb, -150, wz), P(wx + wb, wh, wz), P(wx, wh, wz)], lo = [P(loch[0], loch[1], wz), P(loch[0], loch[1] + loch[3], wz), P(loch[0] + loch[2], loch[1] + loch[3], wz), P(loch[0] + loch[2], loch[1], wz)];
    o += form(rand, PAPIER) + form(lo, "url(#p45w-r)") + [-197, 247].map(x => linie([P(x, -150, wz), P(x, wh, wz)], 4)).join("");
    // Tisch
    o += [[-600, -230], [560, -230], [560, 190], [-600, 190]].map(([x, z]) => quader(x, -330, z, 34, 300, 34)).reverse().join("") + quader(-650, -34, -260, 1300, 34, 500);
    // Waage: Fuß, Säule
    o += quader(-130, 0, -90, 260, 34, 180) + quader(-24, 34, -24, 48, BAL - 20, 48);
    const schale = (e, s) => {
      const [x, y] = e, u = y - 400 + 40, b = 145, ecken4 = [[-b, -b], [b, -b], [b, b], [-b, b]].map(([a, c]) => [x + a, u + 14, c]); let q = "";
      q += ecken4.slice(2).map(c => linie([P(x, y, 0), P(...c)], 3.5)).join("") + quader(x - b, u, -b, 2 * b, 14, 2 * b);
      let l = "";
      if (s < 0) { l = [[-105, 40, 84, 70, 70], [0, 20, 100, 104, 80], [-60, -96, 104, 88, 80]].map(([a, c, br, h, t]) => { const m = P(x + a + br / 2, u + 14 + h + 16, c + t / 2); return quader(x + a, u + 14, c, br, h, t) + quader(x + a + br / 2 - 15, u + 14 + h, c + t / 2 - 15, 30, 22, 30, "url(#p45w-r)", WEISS, WEISS, 4); }).join(""); }
      else { l = quader(x - 112, u + 14, -70, 224, 196, 110); const d = [[-66, 48], [-22, 84], [22, 66], [66, 122]].map(([a, h]) => form([P(x + a - 14, u + 40, -70), P(x + a + 14, u + 40, -70), P(x + a + 14, u + 40 + h, -70), P(x + a - 14, u + 40 + h, -70)], INK, 2)).join(""); l += d + linie([P(x - 92, u + 38, -70), P(x + 92, u + 38, -70)], 5); }
      return { hinten: q, last: l, vorn: ecken4.slice(0, 2).map(c => linie([P(x, y, 0), P(...c)], 3.5)).join(""), u };
    };
    const li = schale(sl, -1), re = schale(sr, 1);
    // Arm durch die Luke, Daumen auf dem hinteren Rand der rechten Schale
    let arm = "";
    if (S > .01 && f < 184) {
      const weg0 = sanft(klemme((f - T) / 20)), y0 = (400 - 360 + 134) , D3 = P(sr[0] + 62, BAL - 360 + 16 + (f < T ? 0 : 60 * Math.sin(Math.PI * klemme((f - T) / 12))), 136 + 330 * weg0), A = P(sr[0] + 58, BAL - 360 + 78, 330 + 350 * weg0), druck = f < T ? 2.5 * Math.sin(f * .7) : 0;
      const v = [A[0] - D3[0], A[1] - D3[1]], q = [D3[0] + 8, D3[1] - 58 + druck];
      arm = `<clipPath id="p45w-c"><path d="${D([P(-900, -200, wz), P(-900, 900, wz), P(loch[0] + loch[2], 900, wz), P(loch[0] + loch[2], -200, wz)])}Z"/></clipPath><g clip-path="url(#p45w-c)">` + glied([[A[0] + 40, A[1] - 20], [q[0] + 24, q[1] - 14]], 62) + (weg0 > .3 ? "" : "</g>") + glied([[q[0] + 22, q[1] - 12], [q[0] + 24, q[1] - 11]], 78) + [0, 1, 2].map(j => glied([[q[0] + 46 - j * 4, q[1] - 34 + j * 22], [q[0] + 12 - j * 2, q[1] - 30 + j * 22]], 20)).join("") + finger3([[q[0] + 8, q[1] - 6], [q[0] - 14, q[1] + 16], [q[0] - 12, q[1] + 50]], 30) + (weg0 > .3 ? "</g>" : "");
    }
    o += li.hinten + li.last + li.vorn;
    o += re.hinten + arm + re.last + re.vorn;
    // Balken, Skala und Zeiger vorn an der Säule
    const quer = (a, b, h) => form([P(a[0], a[1] - h, -30), P(b[0], b[1] - h, -30), P(b[0], b[1] + h, -30), P(a[0], a[1] + h, -30)], WEISS, 6);
    if (S > .01) o += form([P(sr[0], sr[1] - 15, -30), P(sr[0], sr[1] - 15, 30), P(sr[0], sr[1] + 15, 30), P(sr[0], sr[1] + 15, -30)], "url(#p45w-r)");
    o += form([P(sl[0], sl[1] + 15, -30), P(sr[0], sr[1] + 15, -30), P(sr[0], sr[1] + 15, 30), P(sl[0], sl[1] + 15, 30)], WEISS, 5) + quer(sl, sr, 15);
    const sk = a => { const q = a * Math.PI / 180; return r => P(r * Math.sin(q), BAL + r * Math.cos(q) * 1, -34); }, bog = []; for (let a = -34; a <= 34; a += 4) bog.push(sk(a)(168)); const bi = []; for (let a = 34; a >= -34; a -= 4) bi.push(sk(a)(118));
    o += form([...bog, ...bi], WEISS, 5) + [-24, -16, -8, 0, 8, 16, 24].map(a => linie([sk(a)(a ? 146 : 136), sk(a)(168)], a ? 4 : 9)).join("");
    const za = f < T + 4 ? kipp * 1.4 : -kipp * 1.9, sp = sk(za)(160), b1 = P(-11, BAL, -36), b2 = P(11, BAL, -36); o += form([b1, sp, b2], GRUEN, 5) + `<ellipse cx="${r1(P(0, BAL, -38)[0])}" cy="${r1(P(0, BAL, -38)[1])}" rx="${r1(20 * C)}" ry="20" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    this.g.innerHTML = o;
  }
};

/* ---- 405 Thermometer am Ofen --------------------------------------------- */
const p45ofen = {
  n: 250,
  baue(svg) {
    // Kachelofen mit Rohr, Holzkorb und Feuerklappe; das Thermometer hängt gleich daneben
    let o = boden(872);
    for (const x of [860, 1120]) o += linie(`M${x},0V872`, 2.5, INK, 'stroke-dasharray="2 14"');
    o += form("M196,236V-20H264V236Z", WEISS) + linie("M196,60H264M196,150H264", 5) + eck(66, 232, 330, 34, WEISS, 6) + eck(90, 266, 282, 560, WEISS, 6) + eck(66, 822, 330, 66, "url(#p45o-r)", 6);
    for (let y = 266, k = 0; y < 560; y += 98, k++) for (let x = 0; x < 3; x++) o += eck(90 + x * 94, y, 94, 98, (x + k) % 2 ? "url(#p45o-r)" : WEISS, 4) + ((x + k) % 2 ? "" : linie(`M${137 + x * 94},${y + 26}l22,23l-22,23l-22,-23Z`, 3.5));
    o += eck(122, 590, 218, 190, WEISS, 7) + eck(146, 614, 170, 142, PAPIER, 5);
    // Thermometer mit Skala
    o += linie("M560,128V170", 5) + eck(468, 168, 184, 540, WEISS, 7);
    const zahl = (t, y) => `<text x="616" y="${y + 13}" font-family="Space Mono" font-weight="700" font-size="38" text-anchor="middle">${t}</text>`;
    for (let t = 0; t <= 6; t++) o += linie(`M548,${600 - t * 62}h${t % 2 ? 18 : 30}`, t % 2 ? 4 : 6);
    o += zahl(0, 600) + zahl(10, 476) + zahl(20, 352) + zahl(30, 228) + `<path d="M500,618V214Q520,192 540,214V618A38,38 0 1,1 500,618Z" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    this.g = buehne(svg, "p45o-r", o);
  },
  zeige(f) {
    const g = 1.55, Y = 900, AUF = 120; let o = "", vorn = "";
    // Feuer hinter der Klappe, drei Bilder je Wechsel; Wärme zieht zum Thermometer
    const t = Math.floor(f / 9), fl = [0, 1, 2, 3].map(i => { const x = 172 + i * 40, h = 58 + 52 * zufall(i * 5 + t * 3), n = 10 * (zufall(i + t) - .5); return form(`M${x - 22},752Q${x - 26},${r1(752 - h * .5)} ${r1(x + n)},${r1(752 - h)}Q${x + 26},${r1(752 - h * .5)} ${x + 22},752Z`, WEISS, 5); }).join("");
    o += fl + linie("M146,650H316M146,700H316", 7) + [330, 420, 510].map((y, i) => { const p = []; for (let k = 0; k <= 10; k++) p.push([404 + k * 5, y + 9 * Math.sin(k * .9 - f * .22 + i)]); return linie(kurve(p), 5); }).join("");
    // Säule steht bei dreißig, zittert kaum merklich
    const s = 230 + 2 * Math.sin(f * .3); o += `<path d="M510,626V${r1(s)}H530V626A28,28 0 1,1 510,626Z" fill="${GRUEN}" stroke="${INK}" stroke-width="4"/>`;
    // Fenster: draußen Schnee; die Flügel schlagen auf
    const [X0, X1, Y0, Y1] = [1290, 1760, 170, 690], auf = f < AUF ? 0 : Math.min(1, fall(f, AUF, 9, .06)), tief = Math.min(1, Math.max(0, (f - AUF) / 60));
    const flocke = (x, y, r, w) => setz(x, y, `<path d="M${-r},${-r}H${r}V${r}H${-r}Z" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`, w); let sch = "";
    for (let i = 0; i < 44; i++) { const v = 4.5 + 3 * zufall(i), y = Y0 + ((zufall(i + 90) * 560 + f * v) % 560) - 20, x = X0 + zufall(i + 200) * 470 + 14 * Math.sin(f * .07 + i); sch += flocke(x, y, 6 + 6 * zufall(i + 40), 45 * zufall(i) + f * 2); }
    o += `<defs><clipPath id="p45o-c"><rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}"/></clipPath></defs><g clip-path="url(#p45o-c)"><rect x="${X0}" y="${Y0}" width="470" height="520" fill="url(#p45o-r)"/>` +
      form("M1280,600Q1400,540 1530,590T1770,560V700H1280Z", WEISS, 5) + linie("M1380,566V470M1660,560V430", 7) + form("M1316,520L1380,390L1444,520Z", WEISS, 5) + form("M1590,490L1660,340L1730,490Z", WEISS, 5) + sch + "</g>" + `<rect x="${X0}" y="${Y0}" width="470" height="520" fill="none" stroke="${INK}" stroke-width="8"/>`;
    const fluegel = (x, dir) => { // Drehung um die Außenkante, nach innen (zum Betrachter)
      const w = auf * 112 * Math.PI / 180, b = 235 * Math.cos(w) * dir, d = 60 * Math.sin(w), Q = (u, v) => [x + b * u, mische(Y0 - d * u, Y1 + d * u, v)];
      const ra = (u0, v0, u1, v1) => [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)];
      return `<path d="${D(ra(0, 0, 1, 1))}Z${[[.1, .05, .9, .47], [.1, .53, .9, .95]].map(q => D(ra(...q)) + "Z").join("")}" fill-rule="evenodd" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>` + (auf < .1 ? linie([Q(.94, .5), Q(.94, .56)], 9) : "");
    };
    const fen = fluegel(X0, 1) + fluegel(X1, -1);
    const bank = eck(1262, 690, 526, 26, WEISS, 6), hauf = f > AUF + 8 ? form(kurve([[1280, 692], [1360, 692 - 34 * tief], [1480, 692 - 46 * tief], [1620, 692 - 30 * tief], [1770, 692]]), WEISS, 5) : "";
    // Figur: liest ab, schwitzt, holt den Hut hervor, geht zum Fenster, öffnet
    const x0 = 830, x1 = 1206, x = spur(f, [[78, x0], [106, x1]], gerade), zurueck = f >= 136 ? -96 * (1 - Math.exp(-(f - 136) / 14)) : 0; let k, n, i;
    if (f < 60) [k, n, i] = ["p45-ofen", ...haltung([[0, "liest", 0], [10, "liest", 0, 1.8], [30, "hitze", 0, 1.6], [46, "hut", 0], [50, "hut", 0, 2]], f)];
    else if (f < 78) [k, n, i] = ["p45-hut", "steht", (f - 66) / 2];
    else if (f < 106) [k, n, i] = ["p45-hut", "geht", schritt(x - x0, g)];
    else [k, n, i] = ["p45-hut", ...haltung([[106, "greift", 0, 2], [AUF + 4, "wind", 0, 1.6], [178, "friert", Math.floor((f - 178) / 3) % 3], [214, "sieht", Math.floor((f - 214) / 4) % 3]], f)];
    const X = f < 78 ? x0 : (f < 106 ? x : x1) + zurueck, zit = f >= 178 ? 2.2 * Math.sin(f * 2.1) : 0;
    // Schnee, der hereinweht: waagerecht, wird langsamer; auf Hut und Boden bleibt er liegen
    if (f >= AUF + 4) {
      const st = f < 176 ? 1 : Math.max(.25, 1 - (f - 176) / 40);
      for (let i = 0; i < 64; i++) { if (zufall(i + 7) > st) continue; const p = 26 + 26 * zufall(i), u = ((f - AUF - 4 + p * zufall(i + 11)) % p) / p, ab = f - AUF - 4 - u * p; if (ab < -.01) continue; const y0 = Y0 + 40 + 440 * zufall(i + 31), weit = 420 + 560 * zufall(i + 51); (zufall(i + 3) > .5 ? 0 : 1) ? vorn += flocke(1500 - weit * u * 1.15, y0 + 330 * u * u * (.5 + zufall(i)) + 16 * Math.sin(u * 9 + i), 7 + 7 * zufall(i + 71), f * 6 + i * 40) : o += ""; if (zufall(i + 3) > .5) o += flocke(1500 - weit * u, y0 + 300 * u * u + 16 * Math.sin(u * 9 + i), 6 + 5 * zufall(i + 71), f * 6 + i * 40); }
    }
    const lage = klemme((f - AUF - 24) / 60);
    if (lage > 0) vorn += form(kurve([[760, 1100], [900, 1100 - 70 * lage], [1080, 1100 - 176 * lage], [1330, 1100 - 158 * lage], [1560, 1100 - 196 * lage], [1780, 1100 - 170 * lage], [1960, 1100 - 150 * lage], [1960, 1110]]) + "Z", WEISS, 5);
    o += (f < AUF + 5 ? fen : "") + bank + hauf + (f >= AUF + 5 ? fen : "");
    o += fig(k, n, i, X + zit, Y, g);
    if (k === "p45-hut" && f >= 178) { const d = sanft(klemme((f - 178) / 26)); o += setz(X + zit + (n === "sieht" ? -4 : 0), Y - 322 * g + 10, form(kurve([[-60, 22], [-52, 14 - 26 * d], [-6, 8 - 48 * d], [44, 14 - 30 * d], [60, 22]]) + "Z", WEISS, 5)); }
    // Schweißtropfen vor dem Ofen
    if (f >= 28 && f < 50) for (const [a, b, c] of [[-1, 0, 0], [1, 5, 0], [-1, 11, 14]]) { const u = (f - 28 - b) / 11; if (u > 0 && u < 1) vorn += setz(x0 + a * (74 + 46 * u), Y - 440 + c + 60 * u * u, form("M0,-15Q11,2 0,9Q-11,2 0,-15Z", WEISS, 4.5), a * -20); }
    this.g.innerHTML = o + vorn;
  }
};

/* ---- 421 Gruppenfoto ----------------------------------------------------- */
const p45gruppe = {
  n: 250,
  baue(svg) {
    const baum = (x, y, g) => setz(x, y, linie("M0,0V-190", 24) + linie("M0,0V-190", 13, WEISS) + form(kurve([[-120, -190], [-150, -290], [-70, -400], [50, -410], [140, -310], [116, -200], [0, -160]], 1), WEISS, 6) + linie("M-60,-270q24,-26 50,-6M20,-330q26,-18 46,6M10,-230q24,-18 46,0", 4), 0, g);
    this.hinten = linie("M-10,770H1930", 5) + baum(120, 800, 1.15) + eck(396, 660, 350, 20) + eck(396, 610, 350, 20) + linie("M430,680V780M712,680V780", 9);
    this.g = buehne(svg, "p45g-r", `<rect x="-10" y="770" width="1940" height="330" fill="${WEISS}"/>` + this.hinten + linie("M1180,830h140M60,960h150M900,1010h210M1600,1000h180", 4));
  },
  zeige(f) {
    const g = 1.5, Y = 905, XA = 300, XC = 575, XB = 850, KX = 1330, KLICK = 112; let o = "", vorn = "";
    const P = "p45-foto", x = spur(f, [[30, XC], [88, 1530]], gerade);
    // Zeichen am Boden: hier stand jemand
    const kreuz = (farbe, w = 13) => linie("M-46,-17L46,17M46,-17L-46,17", w + 9) + linie("M-46,-17L46,17M46,-17L-46,17", w, farbe);
    o += setz(XC, 912, kreuz(WEISS, 11));
    const st = (k, t0) => haltung([[0, "steht"], [t0, "stellt", 0, 2]], f), [an_, ai] = st(0, 74), [bn, bi] = st(0, 82), schau = f < 40;
    o += fig("p45-gross", schau ? "foto" : an_, ai, XA, Y - 6, g * 1.04) ;
    const B = fig("p45-locken", schau ? "foto" : bn, bi, XB, Y, g);
    let n, i;
    if (f < 30) [n, i] = haltung([[0, "mitte"], [14, "merkt", 0, 2]], f);
    else if (f < 88) [n, i] = ["geht", schritt(x - XC, g * .97)];
    else [n, i] = haltung([[88, "kehrt", 0, 3], [97, "drueckt", 0, 1.8], [118, "haelt", 0, 2], [150, "stutzt", 0, 2], [186, "ich", 0, 2]], f);
    const ph = fig(P, n, i, x, Y, g * .97);
    // Kamera auf dem Stativ, von der Seite, Blick nach links
    const druck = f >= KLICK && f < KLICK + 5 ? 5 : 0, kam = (dx, dy) => setz(KX + dx, 520 + dy, linie("M0,60L-92,400M0,60L96,400M0,60L10,384", 15) + linie("M0,60L-92,400M0,60L96,400M0,60L10,384", 5, WEISS) + eck(-26, 50, 52, 30, INK) + eck(-70, -66, 140, 122, WEISS, 6) + eck(-70, -30, 140, 50, "url(#p45g-r)", 4) + eck(-112, -44, 44, 78, WEISS, 6) + eck(-134, -52, 24, 94, INK, 3) + eck(-34, -108, 68, 42, WEISS, 5) + eck(28, -82 + druck, 26, 16 - druck, INK, 2) + eck(70, -34, 18, 40, WEISS, 5));
    const ruettelt = klingt(f, KLICK, 5, 4, 1.6);
    // Reihenfolge: hinter der Kamera geht die Person vorbei
    o += B + (f < 88 && x > KX - 120 ? ph + kam(0, 0) : f < 88 ? ph + kam(0, 0) : kam(ruettelt, 0) + ph);
    // Blitz: Strahlen vom Aufsatz, kein Aufhellen des Bildes
    const b = f - KLICK; if (b >= 0 && b < 12) { let d = ""; for (let j = 0; j < 13; j++) { const a = Math.PI * (.52 + .96 * j / 12) , q = 70 + b * 24, l = (j % 2 ? 90 : 170) * (1 - b / 12); d += D([[KX - 20 + q * Math.cos(a), 430 + q * Math.sin(a)], [KX - 20 + (q + l) * Math.cos(a), 430 + (q + l) * Math.sin(a)]]); } vorn += linie(d, 9) + (b < 7 ? setz(KX - 34, 432, form(Array.from({ length: 16 }, (_, j) => { const r = (j % 2 ? 32 : 78) * (1 - b / 9), a = j * PI2 / 16; return [r * Math.cos(a), r * Math.sin(a)]; }), WEISS, 6)) : ""); }
    // Foto: kommt vorn aus der Kamera, wächst, dreht sich um
    if (f >= 122) {
      const u = sanft(klemme((f - 122) / 26)), dreh = klemme((f - 132) / 18), cos = Math.cos(Math.PI * (1 - sanft(dreh))), gr = mische(.12, 1, u), px = mische(KX - 150, 640, u), py = mische(540, 492, u) - 60 * Math.sin(Math.PI * u), win = mische(-30, -3, u), wackel = klingt(f, 148, 2.2, 6, .7);
      const innen = cos < 0 ? eck(-560, -400, 1120, 800, WEISS, 7) + eck(-500, -340, 1000, 680, "url(#p45g-r)", 4) :
        eck(-560, -400, 1120, 800, WEISS, 7) + `<clipPath id="p45g-c"><rect x="-512" y="-352" width="1024" height="610"/></clipPath><g clip-path="url(#p45g-c)"><rect x="-512" y="-352" width="1024" height="610" fill="${PAPIER}"/><g transform="translate(-592 -654) scale(1.03)"><rect x="-10" y="770" width="1940" height="330" fill="${WEISS}"/>${this.hinten}<g transform="translate(575 846) scale(1.5)">${kreuz(GRUEN)}</g>${fig("p45-gross", "foto", 0, XA - 16, 850, 1.62)}${fig("p45-locken", "foto", 0, XB + 16, 850, 1.56)}</g></g>` + eck(-512, -352, 1024, 610, "none", 5);
      vorn += `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(win + wackel)}) scale(${Math.round(gr * Math.max(.03, Math.abs(cos)) * 1000) / 1000} ${Math.round(gr * 1000) / 1000})">${innen}</g>`;
    }
    this.g.innerHTML = o + vorn;
  }
};

Object.assign(EFFEKTE, { p45zielscheibe, p45fernglas, p45sehtest, p45laterne, p45muetze, p45schuh, p45karte, p45daumen, p45ofen, p45gruppe });
}
