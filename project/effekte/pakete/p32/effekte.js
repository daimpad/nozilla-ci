/* Spezialeffekte, Paket 32: Ultraschall (173) und Süßer Brei (263). Aufbau: EFFEKTE.md, Bauweise */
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
/* Zwei Strichstärken im ganzen Bild: Umriss 4,5, innen 3,2. Feinere Linien (Fugen, Dielen) fallen auf Wunsch weg */
const AUSSEN = 4.5, INNEN = 3.2;
const linien = (svg, ohneFeine) => svg.replace(/<path [^>]*stroke-width="([\d.]+)"[^>]*\/>/g, (z, w) => ohneFeine && +w < 1.7 && z.includes('fill="none"') ? "" : z).replace(/stroke-width="([\d.]+)"/g, (z, w) => +w < 1.3 ? z : `stroke-width="${+w >= 2.45 ? AUSSEN : INNEN}"`);
const nummer = (k, name, i) => Math.min(Math.max(Math.floor(i), 0), SPUR[k][name].length - 1);
function figur(k, name, i = 0) {
  const j = nummer(k, name, i), s = k + "/" + name + j;
  if (!fertig.has(s)) fertig.set(s, SPUR[k][name][j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${w > 2.2 ? AUSSEN : INNEN}"`));
  return fertig.get(s);
}
const haende = (k, name, i = 0) => MASS[k][name][nummer(k, name, i)];
/* Ablauf einer Figur: Liste [ab, name, erstes Bild, Bilder je Schritt (negativ: rückwärts)] */
function haltung(plan, f) { let p = plan[0]; for (const q of plan) if (f >= q[0]) p = q; return [p[1], (p[2] || 0) + (p[3] ? (f - p[0]) / p[3] : 0)]; }


/* ---- Kleine Helfer ------------------------------------------------------ */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const strich = (d, w = 3.8, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const flaeche = (p, fill = WEISS, w = 3.8, farbe = INK) => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round"/>`;
const linie = (...p) => "M" + ecken(p).replace(/ /g, "L");
const kurve = p => { let d = "M" + ecken([p[0]]); for (let i = 1; i < p.length - 1; i++) d += `Q${ecken([p[i]])} ${ecken([i < p.length - 2 ? [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2] : p[i + 1]])}`; return d; };
const ohneBuehne = svg => svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));

/* ---- 173 Ultraschall ----------------------------------------------------
   Ein Schallkopf fährt auf der Mauerkrone entlang. Hinter seiner Linie ist die Wand durchsichtig: Leitungen, ein alter
   Server und jemand, der zwei Stecker von Hand zusammenhält. Lässt die Person los, geht im Raum der Bildschirm aus. */
const T = 0.25, HOCH = 100, HELL = PAPIER;
const p32schall = {
  n: 264,
  baue(svg) {
    const M = MASS["p32-raum"], s = this.s = M.s, [a, b] = [8, 6.4]; this.a = a; this.b = b;
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${linien(szene("p32-raum", "p32a"))}</g>`;
    ohneBuehne(svg);
    const w = weltIn(svg.lastElementChild), erstes = w.querySelector("[data-id]");
    // Die Wand in vertauschten Tönen: Türen und Schalter bleiben als Linien stehen
    const hilf = document.createElementNS(NS, "g"); hilf.innerHTML = umgekehrt(szene("p32-raum", "p32b"));
    const w2 = weltIn(hilf); [...w2.querySelectorAll("[data-id]")].forEach(d => d.remove());
    const muster = [...hilf.querySelectorAll("pattern")].map(p => p.outerHTML).join("");
    const L = (l, z) => ipw(T, l, z, s), R = (r, z) => ipw(r, T, z, s); this.L = L; this.R = R;
    // Leitungen: Rohr als Doppellinie, Kabel als einfache
    const rohr = (p, d = 15) => strich(linie(...p), d, HELL) + strich(linie(...p), d - 7, INK);
    const muffe = p => { const [x, y] = p; return `<circle cx="${r1(x)}" cy="${r1(y)}" r="11" fill="${INK}" stroke="${HELL}" stroke-width="4"/>`; };
    const kabel = (p, d = 4) => strich(kurve(p), d, HELL);
    let g = "";
    g += rohr([L(b, 91), L(T, 91), R(1.05, 91), R(1.05, 0)]) + rohr([L(3.75, 0), L(3.75, 78), L(1.6, 78), L(1.6, 91)]) + rohr([L(5.95, 8), L(4.4, 8), L(4.4, 0)], 13) + rohr([R(7.2, 0), R(7.2, 91), R(a, 91)]);
    g += [L(3.75, 78), L(1.6, 91), R(1.05, 91), L(3.75, 40), R(7.2, 91), L(1.6, 78)].map(muffe).join("");
    // Kabel von Schalter, Aushang und Schrank, sie laufen zusammen in den Server
    for (let i = 0; i < 5; i++) {
      const h = 66 - i * 7, q = i * 0.16;
      g += kabel([L(4.1, 38 + i * 3), L(3.5 - q, 36 + i * 6), L(2.9, h - 12 + 9 * zufall(i)), L(2.0, h + 6 * zufall(i + 9)), L(1.2, h - 8), L(T, h - 4 + i), R(0.7, h - 9), R(1.25, h - 6), R(1.62, h - 2)]);
    }
    g += kabel([L(4.3, 36), L(4.2, 24), L(3.2, 15), L(2.4, 20), L(1.5, 12), L(T, 16), R(0.9, 9), R(1.62, 14)]);
    // Der alte Server, eingemauert: Gehäuse auf der Wandebene
    const feld = (r0, z0, r1_, z1, fill = INK, d = 4) => flaeche([R(r0, z0), R(r1_, z0), R(r1_, z1), R(r0, z1)], fill, d, HELL);
    g += feld(1.62, 3, 2.98, 82, INK, 6) + feld(1.74, 66, 2.86, 77);
    for (let i = 0; i < 4; i++) g += feld(1.74, 26 + i * 10, 2.86, 33 + i * 10, INK, 3) + strich(linie(R(1.86, 29.5 + i * 10), R(2.3, 29.5 + i * 10)), 4, HELL) + strich(linie(R(2.62, 29.5 + i * 10), R(2.74, 29.5 + i * 10)), 6, HELL);
    // Klebeband über Kreuz, jemand hat ihn schon einmal repariert
    g += strich(linie(R(1.66, 12), R(2.94, 20)), 13, HELL) + strich(linie(R(1.66, 20), R(2.94, 12)), 13, HELL) + strich(linie(R(1.66, 12), R(2.94, 20)), 6, INK) + strich(linie(R(1.66, 20), R(2.94, 12)), 6, INK);
    // Die Nische mit der Person: zwei Pfosten, ein Querholz, Striche für die Tage, eine Tasse
    g += [[3.62, 3.78], [5.5, 5.66]].map(([u, v]) => feld(u, 0, v, 97)).join("") + feld(3.78, 90, 5.5, 97);
    for (let k = 0; k < 7; k++) { const r = 5.86 + (k % 2) * 0.62, z = 72 - Math.floor(k / 2) * 13; for (let i = 0; i < (k === 6 ? 3 : 4); i++) g += strich(linie(R(r + i * 0.11, z), R(r + i * 0.11, z + 8)), 3.5, HELL); if (k < 6) g += strich(linie(R(r - 0.07, z + 1), R(r + 0.42, z + 7)), 3.5, HELL); }
    const [tx, ty] = R(5.24, 3);
    g += `<path d="M${r1(tx + 12)},${r1(ty - 20)}h9v13h-9" fill="none" stroke="${HELL}" stroke-width="4"/><path d="M${r1(tx - 13)},${r1(ty - 26)}h26v24q-13,8 -26,0z" fill="${INK}" stroke="${HELL}" stroke-width="4"/>`;
    this.offen = neu(w, `<defs>${muster}<clipPath id="p32-c"><polygon/><polygon/></clipPath></defs><g clip-path="url(#p32-c)">${w2.innerHTML}${g}<g class="lampe"></g><g class="fig"></g><g class="schnur"></g><g class="echo"></g></g>`, erstes);
    [this.cl, this.cr] = this.offen.querySelectorAll("clipPath polygon");
    for (const k of ["lampe", "fig", "schnur", "echo"]) this[k] = this.offen.querySelector("." + k);
    const P = (r, l, z = 0) => ipw(r, l, z, s);
    // Das Netzkabel des Bildschirms: von der Tischkante über den Boden in die Steckdose, vor der Wand und vor dem Schallbild zu sehen
    const schlauch = d => strich(d, 14) + strich(d, 5.5, WEISS), D = [6.02, 6.62, 8, 26], rm = (D[0] + D[1]) / 2;
    this.dose = neu(w, flaeche([R(D[0], D[2]), R(D[1], D[2]), R(D[1], D[3]), R(D[0], D[3])], WEISS, AUSSEN), erstes);
    this.netz = neu(w, schlauch(kurve([P(5.3, 3.9, 21), P(5.75, 3.5, 6), P(5.7, 3.0, 0), P(5.55, 2.2, 0), P(6.1, 1.5, 0), P(rm, 0.95, 0), P(rm, 0.62, 3), P(rm, 0.6, 16)])) + kasten(rm - 0.13, T, 12, 0.26, 0.36, 9, s, WEISS), erstes);
    this.linie = neu(w, "", erstes);
    this.kopf = neu(w, "");
    // Bildschirm aus der zweiten Szene
    hilf.innerHTML = linien(szene("p32-raum-aus", "p32d"));
    this.an = ding(w, "bildschirm"); this.aus = this.an.parentNode.insertBefore(ding(hilf, "bildschirm"), this.an);
    this.vorn = neu(w, "");
    schiebe(this.vorn, ...P(6.1, 4.4));
    this.ort = R(4.64, 1);
    schiebe(this.fig, ...this.ort);
  },
  zeige(f) {
    const { a, b, L, R } = this, links = b - T, rechts = a - T, ganz = links + rechts;
    // 0 bis 1 über beide Wände, gleichmäßig wie ein Gerät, nur am Anfang und Ende weich
    const x = anteil(f, 26, 134), u = (x < 0.06 ? x * x / 0.12 : x > 0.94 ? 0.94 - (1 - x) * (1 - x) / 0.12 : x - 0.03) / 0.94 * ganz;
    const ul = Math.min(u, links), ur = Math.max(u - links, 0);
    this.cl.setAttribute("points", ecken([L(b, 0), L(b - ul, 0), L(b - ul, HOCH), L(b, HOCH)]));
    this.cr.setAttribute("points", ur > 0 ? ecken([R(T, 0), R(T + ur, 0), R(T + ur, HOCH), R(T, HOCH)]) : "");
    const ort = z => ur > 0 ? R(T + ur, z) : L(b - ul, z), an = f >= 18 && f < 166;
    // Linie und Schallkopf
    const senkt = 1 - weg(f, 8, 14), hebt = weg(f, 164, 14), [kx, ky] = ort(HOCH), dy = -520 * (senkt + hebt);
    const pl = [ort(0), ort(HOCH)];
    setze(this.linie, an && f >= 24 ? strich(linie(...pl), 20) + strich(linie(...pl), 9, WEISS) : "");
    setze(this.kopf, f < 8 || f > 180 ? "" : `<g transform="translate(${r1(kx)} ${r1(ky + dy)})">${strich("M0,-70C-6,-190 46,-260 30,-900", 15)}${strich("M0,-70C-6,-190 46,-260 30,-900", 6, WEISS)}<path d="M-20,-70h40l10,26l16,38h-92l16,-38z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-46,-6h92v14h-92z" fill="${INK}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`);
    // Nachhall hinter der Linie: kurze Striche, die mit dem Abstand seltener werden
    let e = "";
    if (an && f >= 24) for (let i = 0; i < 70; i++) {
      const t = Math.floor(f / 3), d = 2.6 * Math.pow(zufall(i + t * 71), 1.8) + 0.12, v = u - d, z = 4 + 92 * zufall(i * 3 + t * 13), b2 = 0.08 + 0.2 * zufall(i * 7 + t);
      if (v < b2) continue;
      const q = w => w <= links ? L(b - w, z) : R(T + w - links, z);
      if ((v <= links) === (v - b2 <= links)) e += linie(q(v), q(v - b2));
    }
    setze(this.echo, e ? strich(e, 4, HELL) : "");
    // Die Person hinter der Wand
    const los = f >= 194 && f < 214, K = "p32-wand";
    const [n, i] = haltung([[0, "haelt"], [100, "blinzelt"], [104, "haelt"], [150, "blinzelt"], [154, "haelt"], [176, "merkt", 0, 1.5], [192, "laesst", 0, 1.2], [210, "greift", 0, 1.2], [226, "froh", 0, 1.5], [246, "blinzelt"], [250, "froh", 3]], f);
    const bebt = f >= 182 && f < 192 ? 2.5 * Math.sin(f * 2.4) : 0;
    setze(this.fig, figur(K, n, i)); schiebe(this.fig, this.ort[0] + bebt, this.ort[1]);
    // Zwei Stecker: links der vom Server, rechts der zur Steckdose
    const h = haende(K, n, i), hand = h.map(q => [q[0] + bebt, q[1]]).sort((p, q) => p[0] - q[0]);
    const zu = !los, m = [(hand[0][0] + hand[1][0]) / 2, (hand[0][1] + hand[1][1]) / 2], [ox, oy] = this.ort;
    const A = zu ? [m[0] - 4, m[1]] : hand[0], B = zu ? [m[0] + 4, m[1]] : hand[1];
    const loc = p => [p[0] - ox, p[1] - oy], sr = loc(R(2.98, 14)), st = loc(R(6.02, 14)), Q = (p, dx, dz) => [p[0] + dx, p[1] + dz];
    const kab = p => strich(kurve(p), 14, INK) + strich(kurve(p), 5.5, WEISS);
    // außerhalb des Körpers hell auf der dunklen Wand, davor mit dunklem Rand
    const kl = zu ? [sr, Q(sr, 60, 56), Q(A, -100, 86), Q(A, -62, 6), Q(A, -26, 0)] : [sr, Q(sr, 26, 34), Q(A, -30, 104), Q(A, -72, 40), Q(A, -58, 2), Q(A, -26, 0)], kr = [Q(B, 26, 0), Q(B, 62, 6), Q(B, 96, 92), Q(st, -44, 26), st];
    const stecker = (p, seite) => `<g transform="translate(${r1(p[0])} ${r1(p[1])}) scale(${seite} 1)"><path d="M-30,-13h22v-5h8v36h-8v-5h-22z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>${seite > 0 && !zu ? `<path d="M2,-9h16M2,9h16" stroke="${HELL}" stroke-width="6" fill="none"/>` : ""}</g>`;
    setze(this.schnur, `<g transform="translate(${r1(ox)} ${r1(oy)})">${kab(kl)}${kab(kr)}${stecker(A, 1)}${stecker(B, -1)}${los && f < 200 ? strich(`M${r1(m[0] - 14)},${r1(m[1] - 34)}l-10,-20M${r1(m[0] + 14)},${r1(m[1] - 34)}l10,-20M${r1(m[0])},${r1(m[1] - 40)}v-24`, 5, INK) : ""}</g>`);
    // Die Lampe des Servers
    setze(this.lampe, flaeche([R(1.86, 68.5), R(2.14, 68.5), R(2.14, 74.5), R(1.86, 74.5)], los ? INK : GRUEN, 3, HELL) + strich(linie(R(2.3, 71.5), R(2.74, 71.5)), 4, HELL));
    zeig(this.an, !los); zeig(this.aus, los);
    // Vorn: arbeitet, stutzt, dreht sich um
    const [vn, vi] = haltung([[0, "steht"], [198, "dreht", 0, 3], [207, "staunt", 0, 1.5], [228, "schaut"]], f);
    setze(this.vorn, figur("p32-vorn", vn, vi));
  }
};

/* ---- 263 Süßer Brei -----------------------------------------------------
   Eine zähe Masse: Scheiben von unten nach oben, erst alle mit dickem Rand, dann alle weiß. So bleibt nur der Umriss. */
const gerichtet = p => { let q = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q += a[0] * b[1] - b[0] * a[1]; } return q < 0 ? [...p].reverse() : p; };
function rundum(p) { let d = ""; p = gerichtet(p); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; d += (i ? "Q" + ecken([a]) + " " : "M") + ecken([m]); } const a = p[0], b = p[1]; return d + "Q" + ecken([a]) + " " + ecken([[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]) + "Z"; }
const vereint = (d, w = AUSSEN) => d ? `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${2 * w}" stroke-linejoin="round"/><path d="${d}" fill="${WEISS}"/>` : "";
/* Guss: Die Masse läuft an einer Kante herab wie Zuckerguss, in einem Zug gezeichnet.
   ort(t) gibt für t von 0 bis 1 den Bildpunkt auf der Kante, tief(q, t) die Länge nach q Bildpunkten Weg. Ergebnis: Stücke [oben, unten] */
function guss(ort, tief, n = 160) {
  const teile = []; let q = 0, alt = null, stueck = null;
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = ort(t), h = tief(q += alt ? Math.hypot(x - alt[0], y - alt[1]) : 0, t); alt = [x, y];
    if (h > 0) { if (!stueck) teile.push(stueck = [[], []]); stueck[0].push([x, y]); stueck[1].push([x, y + h]); if (i === 0) stueck[0].an = 1; if (i === n) stueck[0].zu = 1; } else stueck = null;
  }
  return teile.filter(k => k[0].length > 2);
}
const pf = l => "M" + l.map(q => `${r1(q[0])},${r1(q[1])}`).join("L");
/* Kante deckt weiß ab, nur der untere Rand bekommt eine Linie: So rundet sich die Masse über die Kante */
const gussbild = teile => teile.map(([o, u]) => `<path d="${pf([...o.map(q => [q[0], q[1] - 7]), ...[...u].reverse()])}Z" fill="${WEISS}"/>` + strich(pf([...(o.an ? [o[0]] : []), ...u, ...(o.zu ? [o[o.length - 1]] : [])]), AUSSEN)).join("");
/* Tropfen einer Kante: unregelmäßig verteilt, jeder mit eigener Breite, Länge und eigenem Beginn; unten rund, dazwischen weich gekehlt */
function tropfen(lang, keim, abstand, kurz, weit) {
  const l = []; let q = abstand * (.3 + .4 * zufall(keim));
  for (let i = 0; q < lang; i++) { const z = zufall(keim + i * 7 + 3); l.push({ q, b: abstand * (.26 + .1 * zufall(keim + i * 5 + 1)), h: mische(kurz, weit, i % 3 === 1 ? .55 + .45 * z : .4 * z), ab: zufall(keim + i * 3 + 2) }); q += abstand * (.72 + .6 * zufall(keim + i * 11 + 4)); }
  return (x, u) => l.reduce((h, t) => { const d = Math.abs(x - t.q) / t.b; return d > 1.9 ? h : h + t.h * MENSCH.weich((u - .35 * t.ab) / .65) * Math.exp(-Math.pow(d, 3.6)); }, 0);
}
/* Fladen am Boden: Mitte [r, l], Halbmesser R mit Wellen, Höhe Z, Unterkante z0, in den Grenzen g = [r0, l0, r1, l1] */
function fladen(s, [mr, ml], R, Z, z0, g, keim = 0, f = 0) {
  if (R <= 0.05) return "";
  const N = 88, ringe = [0, 0.5, 0.82, 1].map(t => {
    const ein = Math.min(R * 0.5, Z / 34) * (1 - Math.sqrt(1 - t * t * 0.98)), p = [];
    for (let i = 0; i < N; i++) {
      const w = PI2 * i / N, r = R * (1 + 0.13 * Math.sin(3 * w + keim) + 0.08 * Math.sin(5 * w + keim * 2.3 + f * 0.02) + 0.05 * Math.sin(8 * w - keim)) - ein;
      p.push(ipw(Math.min(Math.max(mr + r * Math.cos(w), g[0]), g[2]), Math.min(Math.max(ml + r * Math.sin(w), g[1]), g[3]), z0 + Z * t, s));
    }
    return p;
  });
  const d = ringe.map(p => "M" + ecken(gerichtet(p)).replace(/ /g, "L") + "Z");
  for (let k = 0; k < 3; k++) for (let i = 0; i < N; i++) { const h = (i + 1) % N, a = ringe[k], b = ringe[k + 1]; if (Math.hypot(a[i][0] - a[h][0], a[i][1] - a[h][1]) > 1) d.push("M" + ecken(gerichtet([a[i], a[h], b[h], b[i]])).replace(/ /g, "L") + "Z"); }
  return d.join("");
}
/* Blasen auf der Oberfläche: wachsen, platzen, kommen woanders wieder */
function blasen(f, n, ort, gross = 1) {
  let g = "";
  for (let i = 0; i < n; i++) {
    const takt = 34 + Math.floor(zufall(i + 3) * 26), t = f + zufall(i) * takt, runde = Math.floor(t / takt), u = t / takt - runde, p = ort(zufall(i * 5 + runde * 31), zufall(i * 11 + runde * 17));
    if (!p) continue;
    const r = gross * (10 + 13 * zufall(i * 3 + runde)) * haus(Math.min(u / 0.5, 1)), [x, y] = p;
    if (r < 5) continue;
    if (u < 0.8) g += `<path d="M${r1(x - r)},${r1(y)}A${r1(r)},${r1(r)} 0 0 1 ${r1(x + r)},${r1(y)}Q${r1(x)},${r1(y + r * 0.7)} ${r1(x - r)},${r1(y)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${AUSSEN}"/>` + (r > 13 ? strich(`M${r1(x + r * .28)},${r1(y - r * .62)}A${r1(r * .66)},${r1(r * .66)} 0 0 1 ${r1(x + r * .62)},${r1(y - r * .22)}`, INNEN) : "");
    else g += strich(`M${r1(x - r * 0.8)},${r1(y - 6)}l-8,-11M${r1(x)},${r1(y - r * 0.6)}v-13M${r1(x + r * 0.8)},${r1(y - 6)}l8,-11`, INNEN);
  }
  return g;
}
const ALLES = "-4000,-4000 4000,-4000 4000,4000 -4000,4000";
/* Was in der Masse steht, zeigt nur, was über ihre Oberfläche ragt */
function versinkt(c, [r, l, z, a, b], Z, s) {
  if (Z <= z + 0.6) { c.setAttribute("points", ALLES); return ""; }
  const A = ipw(r, l + b, Z, s), V = ipw(r + a, l + b, Z, s), B = ipw(r + a, l, Z, s);
  c.setAttribute("points", ecken([[A[0] - 300, -4000], [A[0] - 300, A[1]], A, V, B, [B[0] + 300, B[1]], [B[0] + 300, -4000]]));
  return linie(A, V, B);
}
/* Was rund in der Masse steht: Ausschnitt oberhalb der Fläche, vorn mit einem Bogen, und die Linie dazu */
const bogen = (x, y, b, e = b * .42) => [...Array(17)].map((_, i) => { const w = Math.PI * i / 16; return [x + b * Math.cos(w), y + e * Math.sin(w)]; });
const ueber = (x, y, b, e) => ecken([[x - 500, -3000], [x + 500, -3000], [x + 500, y], ...bogen(x, y, b, e), [x - 500, y]]);
const kragen = (x, y, b, e = b * .42) => strich(pf(bogen(x, y, b, e)), AUSSEN);
/* Topf, Mitte des Bodens bei (0, 0); h Höhe, b halbe Breite */
const TOPF = [62, 78];
const weich = (f, ab, n) => MENSCH.weich((f - ab) / n);
function topf(b, h) {
  const e = b / 2, henkel = v => `<path d="M${v * b},${-h + 18}h${v * 22}v18h${-v * 22}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`;
  return henkel(-1) + henkel(1) + `<path d="M${-b},${-h}V0A${b},${e} 0 0 0 ${b},0V${-h}A${b},${e} 0 0 0 ${-b},${-h}Z" stroke="${INK}" stroke-width="${AUSSEN}"/><path d="M${-b + 13},${-h + 42}V-2M${-b + 3},${-h + 4}A${b - 3},${e - 2} 0 0 0 ${b - 3},${-h + 4}" stroke="${WEISS}" stroke-width="${INNEN}" fill="none"/>`;
}
const deckel = b => { const B = b + 4, e = b / 2 + 2; return `<path d="M${-B},0A${B},${e} 0 0 0 ${B},0C${b * .95},${-b * .42} ${b * .45},${-b * .56} 0,${-b * .56}S${-b * .95},${-b * .42} ${-B},0Z" stroke="${INK}" stroke-width="${AUSSEN}" stroke-linejoin="round"/><path d="M${-B + 5},5A${B - 4},${e - 3} 0 0 0 ${B - 5},5M${-b * .62},${-b * .2}Q${-b * .4},${-b * .38} ${-b * .12},${-b * .42}" fill="none" stroke="${WEISS}" stroke-width="${INNEN}"/><circle cy="${r1(-b * .56 - 9)}" r="10" fill="${INK}"/>`; };
const SCHNITT = 132;
const p32brei = {
  n: 306,
  baue(svg) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g>${linien(szene("p32-kueche", "p32k"), true)}</g><g>${linien(szene("p32-platz", "p32p"), true)}</g>`;
    ohneBuehne(svg);
    [this.kueche, this.platz] = [...svg.children].slice(1);
    // Küche
    const Mk = MASS["p32-kueche"], k = this.sk = Mk.s, wk = weltIn(this.kueche), alle = [...wk.querySelectorAll("[data-id]")].filter(d => d.parentNode === wk);
    this.bodenK = neu(wk, "", alle[0]);
    const clip = (w, d, id, F) => { const c = neu(w, `<clipPath id="${id}"><polygon points="${ALLES}"/></clipPath>`, w.firstChild).querySelector("polygon"); d.setAttribute("clip-path", `url(#${id})`); return [c, F, d, neu(w, "", d.nextSibling)]; };
    this.dk = alle.map((d, i) => clip(wk, d, "p32kc" + i, Mk.fuss[d.dataset.id]));
    const tisch = ding(wk, "tisch"), nach = tisch.nextSibling;
    this.tischbrei = neu(wk, "", nach);
    this.platte = neu(wk, "", nach); const [pr, pl] = [3.2, 3.05];
    this.platte.innerHTML = kasten(pr, pl, 24, 1.0, 1.0, 4, k, INK) + flaeche([ipw(pr + 1, pl + 0.7, 25, k), ipw(pr + 1, pl + 0.42, 25, k), ipw(pr + 1, pl + 0.42, 27.4, k), ipw(pr + 1, pl + 0.7, 27.4, k)], GRUEN, INNEN);
    this.topf = neu(wk, "", nach); this.mitte = ipw(pr + 0.5, pl + 0.5, 28, k);
    this.zutisch = clip(wk, this.platte, "p32kp", [2.7, 3.0, 24, 2, 1.1]); this.zutopf = clip(wk, this.topf, "p32kt", [2.7, 3.0, 24, 2, 1.1]);
    this.koch = neu(wk, ""); this.kochort = ipw(5.35, 2.5, 0, k); this.kochclip = clip(wk, this.koch, "p32kk", [5.0, 2.2, 0, 0.7, 0.7]);
    this.vornK = neu(wk, "");
    // Platz
    const Mp = MASS["p32-platz"], p = this.sp = Mp.s, wp = weltIn(this.platz), al = [...wp.querySelectorAll("[data-id]")].filter(d => d.parentNode === wp);
    const nachHaus = ding(wp, "haus").nextSibling;
    this.wandP = neu(wp, "", nachHaus); this.bodenP = neu(wp, "", nachHaus);
    this.dp = al.filter(d => d.dataset.id !== "haus").map((d, i) => clip(wp, d, "p32pc" + i, Mp.fuss[d.dataset.id]));
    this.gast = neu(wp, ""); this.gastclip = clip(wp, this.gast, "p32pg", null);
    this.vornP = neu(wp, "");
  },
  zeige(f) { zeig(this.kueche, f < SCHNITT); zeig(this.platz, f >= SCHNITT); this.platz.setAttribute("transform", "translate(0 24)"); if (f < SCHNITT) this.innen(f); else this.draussen(f - SCHNITT); },
  innen(f) {
    const s = this.sk, [bt, ht] = TOPF, [mx, my] = this.mitte;
    // Topf: klappert, dann hebt der Brei den Deckel
    const quillt = weg(f, 22, 30), rueck = f > 8 && f < 26 ? Math.sin(f * 2.1) * Math.min((f - 8) / 5, 2.4) : 0, dom = 66 * quillt + 12 * Math.sin(f * 0.16) * quillt;
    const Z = 44 * Math.pow(anteil(f, 64, 68), 1.25), R = 0.5 + 8.4 * Math.pow(anteil(f, 60, 70), 1.1), da = f >= 60;
    let d = "";
    if (quillt > 0) {
      const b = bt + 5 * quillt, e = b / 2, rand = t => { const w = Math.PI * (1 - t); return [b * Math.cos(w), -ht + e * Math.sin(w)]; };
      if (!this.tp) this.tp = tropfen(260, 5, 44, 18, 82);
      const [[, u]] = guss(rand, (q, t) => .5 + (9 + this.tp(q, weg(f, 24, 40))) * quillt * Math.min(1, 6 * t + .25, 6 * (1 - t) + .25), 90);
      d = `<path d="${pf(u)}C${b + 6},${r1(-ht - dom * 1.25)} ${-b - 6},${r1(-ht - dom * 1.25)} ${-b},${r1(-ht)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${AUSSEN}" stroke-linejoin="round"/>`;
    }
    setze(this.topf, `<g transform="translate(${r1(mx + rueck * 0.6)} ${r1(my)})">${topf(bt, ht)}${d}<g transform="translate(${r1(quillt * 6)} ${r1(-ht - dom * 0.86 - Math.abs(rueck) * 3)}) rotate(${r1(rueck * 1.5 + quillt * (-9 + 4 * Math.sin(f * 0.13)))})">${deckel(bt)}</g>${f < 30 ? strich([-26, 4, 30].map((x, i) => { const u = (f / 26 + i / 3) % 1; return `M${x},${r1(-ht - 54 - u * 30)}q10,-10 0,-20q-10,-10 0,-20`; }).join(""), INNEN) : ""}</g>`);
    // Auf der Tischplatte, dann über beide vorderen Kanten
    const g = [2.7, 3.0, 4.7, 4.1], rt = 1.75 * weg(f, 36, 34), ti = f >= 36 ? fladen(s, [3.7, 3.55], rt, 4.5, 24, g, 2, f) : "", kante = t => t < .645 ? [2.7 + 2 * t / .645, 4.1] : [4.7, 4.1 - 1.1 * (t - .645) / .355];
    if (!this.tt) this.tt = tropfen(420, 13, 48, 24, 92);
    setze(this.tischbrei, vereint(ti) + (ti && Z < 26 ? gussbild(guss(t => ipw(...kante(t), 28, s), (q, t) => { const [r, l] = kante(t), a = Math.min(Math.max((rt * .8 - Math.hypot(r - 3.7, l - 3.55)) / .5, 0), 1); return a > 0 ? 4 * s + a * (8 + this.tt(q, weg(f, 50, 40))) : 0; }, 130)) : ""));
    // Am Boden: erst ein Fladen, dann der ganze Raum
    const G = [T, T, 6, 6];
    setze(this.bodenK, da ? vereint(fladen(s, [3.7, 3.7], R, Math.max(Z, 3), 0, G, 0.7, f)) + blasen(f, 7, (a, b) => { const r = T + 0.4 + a * 5, l = T + 0.4 + b * 5; return Math.hypot(r - 3.7, l - 3.7) < R * 0.78 ? ipw(r, l, Math.max(Z, 3), s) : null; }) : "");
    const hoehe = ([r, l, , a, b]) => { const e = R * 0.86 - Math.hypot(r + a / 2 - 3.7, l + b / 2 - 3.7); return da ? Math.max(Z, 3) * Math.min(Math.max(e / 0.7, 0), 1) : 0; };
    for (const [c, F, el, saum] of this.dk) { const h = hoehe(F), l = versinkt(c, F, h, s), da = h < F[2] + F[5]; zeig(el, da); setze(saum, l && da && el.dataset.id !== "tisch" ? strich(l, AUSSEN) : ""); }
    versinkt(this.zutisch[0], [3.2, 3.05, 24, 1, 1], Z, s); zeig(this.platte, Z < 27.5);
    const spiegel = ipw(3.7, 3.55, Math.max(Z, 28), s)[1], imBrei = Z > 26;
    this.zutopf[0].setAttribute("points", imBrei ? ueber(mx, spiegel, bt + 10, bt / 2 + 5) : ALLES);
    zeig(this.tischbrei, Z < 25);
    // Über die Vorderkanten der Bühne
    let v = "";
    const da2 = (r, l) => Math.min(Math.max((R * 0.76 - Math.hypot(r - 3.7, l - 3.7)) / 2.6, 0), 1);
    const Zf = Math.max(Z, 3), vorn = t => t < .5 ? [T + (6 - T) * 2 * t, 6] : [6, 6 - (6 - T) * (2 * t - 1)];
    if (!this.tv) this.tv = tropfen(1150, 31, 74, 22, 150);
    if (da) v = gussbild(guss(t => ipw(...vorn(t), Zf, s), (q, t) => { const a = da2(...vorn(t)); return a > 0 ? Zf * s + a * 14 + a * this.tv(q, weg(f, 74, 56)) : 0; }, 420));
    const [kx, ky] = this.kochort, kh = hoehe([5.0, 2.2, 0, 0.7, 0.7]) * s, g3 = 2.68;
    // Koch: erschrickt, wehrt ab, dreht sich ratlos um, ruft um Hilfe
    const bl = 270 + 90 * weich(f, 90, 14), auf = weich(f, 116, 9), H = [[0, 1, { arme: [{}, {}], mund: "laecheln" }], [26, 7, { arme: [{ winkel: [34, 92], hand: "offen" }, { winkel: [44, 84], hand: "offen" }], lehne: -6, augen: "gross", brauen: "hoch", mund: "o" }], [54, 9, { arme: [{ winkel: [62, 88], hand: "offen" }, { winkel: [72, 80], hand: "offen" }], lehne: -8, augen: "gross", brauen: "sorge", mund: "welle" }],
      [84, 8, { arme: [{}, {}], lehne: 0, augen: "gross", brauen: "sorge", mund: "gerade" }], [100, 9, { arme: [{ winkel: [30, 112], hand: "offen" }, { winkel: [30, 112], hand: "offen" }], lehne: 0, augen: "punkt", brauen: "sorge", mund: "gerade" }]];
    let kp = { wer: "kochmuetze", g: g3, x: kx, y: ky, blick: bl, strich: AUSSEN, beine: MENSCH.stand(kx, ky, bl, g3), lid: MENSCH.lid(f, 3), huefte: [0, 0], lehne: 0, kopf: {} };
    for (const [ab, n, h] of H) if (f >= ab) kp = MENSCH.misch({ arme: [{}, {}], ...kp }, { ...kp, ...h }, weich(f, ab, n));
    if (auf > 0) { const w = 10 * Math.sin((f - 116) * .8); kp = MENSCH.misch(kp, { ...kp, arme: [{ winkel: [112 + w, 50], hand: "offen" }, { winkel: [112 - w, 50], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "staunen", kopf: { neig: 0 } }, auf); }
    setze(this.koch, MENSCH.zeichne(kp)); this.kochclip[0].setAttribute("points", kh > 2 ? ueber(kx, ky - kh, 62) : ALLES);
    setze(this.vornK, (kh > 2 ? kragen(kx, ky - kh, 62) : "") + (imBrei ? kragen(mx, spiegel, bt + 10, bt / 2 + 5) : "") + v);
  },
  draussen(f) {
    const s = this.sp, r = 3.02, P = (l, z) => ipw(r, l, z, s), G = [3.02, T, 9, 8], tuer = [3.3, 5.85];
    const Z = 4 + 21 * Math.pow(anteil(f, 40, 84), 1.1), R = 9.6 * Math.pow(anteil(f, 26, 100), 0.9), R2 = 6 * Math.pow(anteil(f, 62, 60), 0.9);
    // Fenster füllen sich, dann läuft es über die Bänke; die Tür gibt nach
    let d = "", glas = "";
    [[1.3, 2.15, 16], [2.55, 3.4, 9], [3.8, 4.65, 4]].forEach(([l0, l1, ab], i) => {
      const voll = weg(f, ab, 22), h = 40 * voll, y = 36 + h, w = 2.4 * Math.sin(f * 0.2 + i);
      if (voll > 0) glas += flaeche([P(l1 - 0.03, 36.6), P(l0 + 0.03, 36.6), P(l0 + 0.03, Math.min(y + w, 75.6)), P((l0 + l1) / 2, Math.min(y - w * 0.6, 75.6)), P(l1 - 0.03, Math.min(y + w, 75.6))], WEISS, INNEN);
      const q = weg(f, ab + 14, 12), aus = weg(f, ab + 18, 50); if (!this.tf) this.tf = [0, 1, 2].map(k => tropfen(90, 41 + 9 * k, 34, 22, 74));
      if (q > 0) d += gussbild(guss(t => ipw(r + .12 * q, mische(l1, l0, t), 37, s), (x, t) => q * Math.min(1, 5 * t + .3, 5 * (1 - t) + .3) * (12 + this.tf[i](x, aus)), 60));
    });
    // Die Tür gibt nach: dahinter ist es schwarz, der Brei quillt heraus
    const auf = weg(f, 22, 16), kuppe = [[6.44, 4], [6.46, 30], [6.38, 50], [6.16, 63], [5.86, 67], [5.55, 62], [5.32, 48], [5.24, 28], [5.26, 4]].map(([l, z]) => ipw(r + .5 * auf * (1 - z / 90), l, 4 + (z - 4) * auf, s));
    const tb = auf > 0 ? flaeche([P(6.5, 4), P(6.5, 78), P(5.2, 78), P(5.2, 4)], INK, AUSSEN) + vereint(rundum([...kuppe, ipw(r + 1.0 * auf, 5.2, 1, s), ipw(r + 1.3 * auf, 5.85, 0, s), ipw(r + 1.0 * auf, 6.5, 1, s)])) : "";
    const pocht = f > 8 && f < 24 ? 3 * Math.sin(f * 2.2) : 0;
    setze(this.wandP, glas + d + tb + (pocht ? strich(linie(ipw(r, 5.0, 84, s), ipw(r, 4.86, 92, s)) + linie(ipw(r, 6.7, 78, s), ipw(r, 6.86, 85, s)) + linie(ipw(r, 6.72, 40, s), ipw(r, 6.95, 42, s)), AUSSEN) : ""));
    const da = f >= 26, b = da ? fladen(s, tuer, R, Z, 0, G, 1.9, f) + (R2 > 0.1 ? fladen(s, [3.2, 2.8], R2, Z, 0, G, 4.2, f) : "") : "";
    setze(this.bodenP, da ? vereint(b) + blasen(f, 8, (x, y) => { const a = 3.5 + x * 5, l = 0.5 + y * 7; return Math.hypot(a - tuer[0], l - tuer[1]) < R * 0.78 ? ipw(a, l, Z, s) : null; }) : "");
    const hoehe = ([x, l, , a, w]) => { const m = [x + a / 2, l + w / 2], e = Math.max(R * 0.86 - Math.hypot(m[0] - tuer[0], m[1] - tuer[1]), R2 * 0.86 - Math.hypot(m[0] - 3.2, m[1] - 2.8)); return da ? Z * Math.min(Math.max(e / 0.8, 0), 1) : 0; };
    for (const [c, F] of this.dp) versinkt(c, F, hoehe(F), s);
    let v = "";
    const da2 = (x, l) => Math.min(Math.max((R * 0.76 - Math.hypot(x - tuer[0], l - tuer[1])) / 3, 0), 1);
    const vorn = t => t < .4 ? [3.02 + 5.98 * t / .4, 8] : [9, 8 - (8 - T) * (t - .4) / .6];
    if (!this.tv2) this.tv2 = tropfen(1100, 57, 62, 18, 128);
    if (da) v = gussbild(guss(t => ipw(...vorn(t), Z, s), (q, t) => { const a = da2(...vorn(t)); return a > 0 ? Z * s + a * 14 + a * this.tv2(q, weg(f, 58, 74)) : 0; }, 420));
    // Gast: lehnt sich zurück, zuckt mit den Schultern, holt den Löffel heraus
    const [gx, gy] = ipw(7.2, 5.7, 0, s), g3 = 1.95, gh = hoehe([6.85, 5.35, 0, 0.7, 0.7]) * s, oben = gy - gh, bl = 270 + 90 * weich(f, 90, 14);
    let q = { wer: "bommel", g: g3, x: gx, y: gy, blick: bl, strich: AUSSEN, beine: MENSCH.stand(gx, gy, bl, g3), lid: MENSCH.lid(f, 9), huefte: [0, 0], lehne: 0, kopf: {}, arme: [{}, {}], mund: "laecheln" };
    for (const [ab, n, h] of [[24, 8, { arme: [{ winkel: [52, 92], hand: "offen" }, { winkel: [62, 84], hand: "offen" }], lehne: -9, augen: "gross", brauen: "hoch", mund: "o" }], [82, 9, { arme: [{}, {}], lehne: 0, augen: "gross", brauen: "sorge", mund: "klein" }], [98, 8, { arme: [{ winkel: [30, 114], hand: "offen" }, { winkel: [30, 114], hand: "offen" }], lehne: 0, augen: "punkt", brauen: "hoch", mund: "gerade" }], [110, 8, { arme: [{}, {}], lehne: 0, augen: "punkt", brauen: "keine", mund: "klein" }]]) if (f >= ab) q = MENSCH.misch(q, { ...q, ...h }, weich(f, ab, n));
    let loeffel = "";
    if (f >= 116) {
      // Der Löffel taucht ein, geht zum Mund und wieder hinab
      const t = f < 124 ? 0 : (f - 124) % 34, hebt = f < 124 ? 0 : MENSCH.weich(t / 12) * (1 - MENSCH.weich((t - 17) / 9)), ein = weich(f, 116, 7), am = hebt > .9;
      const st = MENSCH.stelle(q), i = st.schulter[0][0] > st.schulter[1][0] ? 0 : 1, my = st.kopf[1] + 6.5 * g3, spitze = [mische(gx + 74, gx + 4, hebt), mische(oben + 6, my, hebt) - 10 * Math.sin(Math.PI * hebt)];
      const H = [mische(gx + 46, gx + 42, hebt), mische(oben - 26, my + 20, hebt)], dx = spitze[0] - H[0], dy = spitze[1] - H[1], L = Math.hypot(dx, dy) || 1, e = [dx / L, dy / L], S = [H[0] + e[0] * 42, H[1] + e[1] * 42], dreh = r1(Math.atan2(dy, dx) * 180 / Math.PI);
      const stiel = pf([[H[0] - e[0] * 16, H[1] - e[1] * 16], S]), voll = t > 0 && t < 13;
      loeffel = strich(stiel, 10) + strich(stiel, 3, WEISS) + `<g transform="translate(${r1(S[0])} ${r1(S[1])}) rotate(${dreh})"><ellipse rx="14" ry="9" fill="${WEISS}" stroke="${INK}" stroke-width="${AUSSEN}"/></g>` + (voll ? `<path d="M${r1(S[0] - 13)},${r1(S[1] - 1)}q2,-15 13,-15t13,15z" fill="${WEISS}" stroke="${INK}" stroke-width="${AUSSEN}" stroke-linejoin="round"/>` : "");
      const arme = [{}, {}]; arme[i] = { zu: H, hand: "greift", haelt: true };
      q = { ...MENSCH.misch(q, { ...q, arme }, ein), ...(am ? { augen: "zu", mund: "o" } : f >= 124 && t >= 17 ? { augen: "froh", mund: Math.floor(t / 5) % 2 ? "gepresst" : "laecheln" } : {}) }; if (ein >= 1) q.arme = arme;
      if (ein < 1) loeffel = "";
    }
    setze(this.gast, MENSCH.zeichne({ ...q, ding: loeffel }));
    setze(this.vornP, (gh > 2 ? kragen(gx, oben, 46) : "") + v);
    this.gastclip[0].setAttribute("points", gh > 2 ? ueber(gx, oben, 46) : ALLES);
  }
};

Object.assign(EFFEKTE, { p32schall, p32brei });
}
