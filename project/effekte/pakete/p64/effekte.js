/* Paket 64: Kamerafahrten und Räume. Bauweise siehe EFFEKTE.md.
   Jedes Motiv ist ein räumlicher Ort: x nach rechts, y nach oben, z vom Betrachter weg; eine Figur ist rund 97 Einheiten hoch.
   auge()   Kamera mit Ort, Drehung, Neigung und Rollen
   Welt     sammelt Flächen und Körper, zerlegt sie in einen Baum (BSP) und malt sie für jede Kamera in der richtigen Reihenfolge:
            Was davor steht, verdeckt, auch wenn sich Dinge ineinander schieben. Personen und Sonderformen hängen als Punkte darin. */
"use strict";
{
const RAD = Math.PI / 180, plus = (a, b, t = 1) => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t], mal = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => a.map((v, i) => mische(v, b[i], t)), klemm = (v, a, b) => Math.min(Math.max(v, a), b), weich = t => { t = klemm(t, 0, 1); return t * t * (3 - 2 * t); };
const stift = (w, farbe = INK) => ` stroke="${farbe}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
const zahl = v => r1(klemm(v, -9e4, 9e4)), pfad = l => { let d = ""; for (let i = 0; i < l.length; i++) d += (i ? "L" : "M") + zahl(l[i][0]) + "," + zahl(l[i][1]); return d; };

/* ---- Kamera ---- F Brennweite in Bildpunkten, mass: Bildpunkte je Einheit, bei denen ein Umriss 5 dick ist */
function auge({ ort, dreh = 0, neig = 0, roll = 0, ziel, oben = [0, 1, 0] }, { F = 1300, mass = 4, nah = 6, mx = 960, my = 540 } = {}) {
  const sy = Math.sin(dreh * RAD), cy = Math.cos(dreh * RAD), sp = Math.sin(neig * RAD), cp = Math.cos(neig * RAD), cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD);
  const t = ziel ? eins(plus(ziel, ort, -1)) : [sy * cp, sp, cy * cp], r0 = ziel ? eins(kreuz(oben, t)) : [cy, 0, -sy], u0 = ziel ? kreuz(t, r0) : [-sy * sp, cp, -cy * sp], r = [0, 1, 2].map(i => r0[i] * cr + u0[i] * sr), u = [0, 1, 2].map(i => u0[i] * cr - r0[i] * sr);
  const v = p => { const d = [p[0] - ort[0], p[1] - ort[1], p[2] - ort[2]]; return [mal(d, r), mal(d, u), mal(d, t)]; }, q = e => { const m = F / e[2]; return [mx + e[0] * m, my - e[1] * m, m]; };
  return { ort, t, r, u, F, nah, v, q, p: p => q(v(p)), tief: p => v(p)[2], w: (m, w = 5) => w * klemm((m / mass) ** .4, .3, 1.5),
    linie(l, w = 5, farbe = INK) { let d = "", m = 0, an = false; const a = l.map(v); for (let i = 1; i < a.length; i++) { let A = a[i - 1], C = a[i], weg = false, neuA = false, neuC = false;
      for (const [x, y, z, e] of [[0, 0, 1, nah], [1, 0, 4, 0], [-1, 0, 4, 0], [0, 1, 4, 0], [0, -1, 4, 0]]) { const g = A[0] * x + A[1] * y + A[2] * z - e, h = C[0] * x + C[1] * y + C[2] * z - e; if (g <= 0 && h <= 0) { weg = true; break; } if (g <= 0) { A = mix(A, C, g / (g - h)); neuA = true; } else if (h <= 0) { C = mix(A, C, g / (g - h)); neuC = true; } }
      if (weg) { an = false; continue; } const P = this.q(A), Q = this.q(C); m = Math.max(m, Math.min(P[2], 40), Math.min(Q[2], 40)); d += (an && !neuA ? "" : `M${zahl(P[0])},${zahl(P[1])}`) + `L${zahl(Q[0])},${zahl(Q[1])}`; an = !neuC; } return d ? `<path d="${d}" fill="none"${stift(this.w(m, w), farbe)}/>` : ""; } };
}
const blicke = (ort, ziel, mehr = {}) => { const d = plus(ziel, ort, -1); return { ort, dreh: Math.atan2(d[0], d[2]) / RAD, neig: Math.atan2(d[1], Math.hypot(d[0], d[2])) / RAD, ...mehr }; };
/* weiche Bahn durch Stützstellen [Bild, Wert]; Werte sind Zahlen oder Listen. Ohne Halt an den Stützstellen, in Ruhe an den Enden (ausser offen) */
function bahn(f, l, offen = false) {
  const n = l.length - 1, lis = Array.isArray(l[0][1]), W = i => lis ? l[i][1] : [l[i][1]], aus = v => lis ? v : v[0]; if (f <= l[0][0]) return l[0][1]; if (f >= l[n][0]) return l[n][1];
  let i = 0; while (f > l[i + 1][0]) i++; const h = l[i + 1][0] - l[i][0], u = (f - l[i][0]) / h;
  const st = (j, k) => { if (!j || j === n) return offen ? (j ? (W(n)[k] - W(n - 1)[k]) / (l[n][0] - l[n - 1][0]) : (W(1)[k] - W(0)[k]) / (l[1][0] - l[0][0])) : 0; const p = (W(j)[k] - W(j - 1)[k]) / (l[j][0] - l[j - 1][0]), q = (W(j + 1)[k] - W(j)[k]) / (l[j + 1][0] - l[j][0]); return p * q <= 0 ? 0 : 2 * p * q / (p + q); };
  const h1 = 2 * u ** 3 - 3 * u * u + 1, h2 = u ** 3 - 2 * u * u + u, h3 = -2 * u ** 3 + 3 * u * u, h4 = u ** 3 - u * u;
  return aus(W(i).map((v, k) => h1 * v + h2 * h * st(i, k) + h3 * W(i + 1)[k] + h4 * h * st(i + 1, k)));
}

/* ---- Welt ---- */
const EPS = .02;
/* ein Vieleck an der Ebene (n, d) teilen: [vorn, hinten]; k Kanten: true gezeichnet, false nicht, [n, d] nur als Umriss gegen die Nachbarfläche */
function teile(p, k, n, d) {
  const a = p.map(q => mal(q, n) - d), V = [], KV = [], H = [], KH = [];
  p.forEach((q, i) => { const j = (i + 1) % p.length, A = a[i], C = a[j], e = k[i], vor = A > EPS, hin = A < -EPS, vor2 = C > EPS, hin2 = C < -EPS;
    if (!hin) { V.push(q); KV.push(hin2 && !vor ? false : e); } if (!vor) { H.push(q); KH.push(vor2 && !hin ? false : e); }
    if (vor && hin2 || hin && vor2) { const s = mix(q, p[j], A / (A - C)); V.push(s); KV.push(vor ? false : e); H.push(s); KH.push(hin ? false : e); } });
  return [V.length > 2 ? [V, KV] : null, H.length > 2 ? [H, KH] : null];
}
const teileLinie = (l, n, d) => { const V = [], H = []; for (let i = 1; i < l.length; i++) { const A = l[i - 1], C = l[i], a = mal(A, n) - d, c = mal(C, n) - d; if (a >= -EPS && c >= -EPS) V.push([A, C]); else if (a <= EPS && c <= EPS) H.push([A, C]); else { const s = mix(A, C, a / (a - c)); (a > 0 ? V : H).push([A, s]); (a > 0 ? H : V).push([s, C]); } } return [V, H]; };
class Welt {
  constructor() { this.l = []; this.punkte = []; this.T = p => p; this.baum = undefined; }
  /* alles, was tun() anlegt, wird verschoben, um die Hochachse gedreht (dreh wie bei der Kamera) und vergrößert; oder T: eigene Abbildung */
  bei({ ort = [0, 0, 0], dreh = 0, mass = 1, T }, tun) { const alt = this.T, c = Math.cos(dreh * RAD) * mass, s = Math.sin(dreh * RAD) * mass, neuT = T || (p => [ort[0] + p[0] * c + p[2] * s, ort[1] + p[1] * mass, ort[2] - p[0] * s + p[2] * c]); this.T = p => alt(neuT(p)); tun(this); this.T = alt; return this; }
  /* p Ecken; innen: Punkt hinter der Fläche (dann nur von vorn zu sehen), sonst beidseitig; deko: [{ p, zu, fuell, w }] auf der Fläche */
  flaeche(p, { fuell = WEISS, w = 5, kanten, innen, deko = [], rueck, rang } = {}) {
    if (rang === undefined) { const q = p[0], a = kreuz(plus(p[1], q, -1), plus(p[2], q, -1)); rang = Math.abs(a[1]) > .8 * Math.hypot(...a) ? 1 : 0; }   /* liegende Flächen teilen den Raum zuletzt, sonst schneiden sie Personen durch */
    p = p.map(this.T); let n = [0, 0, 0]; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; n = plus(n, [(a[1] - b[1]) * (a[2] + b[2]), (a[2] - b[2]) * (a[0] + b[0]), (a[0] - b[0]) * (a[1] + b[1])]); } n = eins(n); let d = mal(n, p[0]);
    if (innen && mal(n, this.T(innen)) > d) { n = n.map(v => -v); d = -d; }
    this.l.push({ p, n, d, k: kanten || p.map(() => true), fuell, w, beid: !innen, rueck, rang, deko: deko.map(e => ({ zu: false, w: 3, ...e, p: e.p.map(this.T) })) }); this.baum = undefined; return this;
  }
  /* Quader; seiten: v vorn (kleines z), h hinten, l, r, o oben, u unten. fuell und deko je Seite; deko in Maßen der Seite, u nach rechts und v nach oben, von außen gesehen */
  quader(X, Y, Z, { fuell = WEISS, seite = {}, deko = {}, ohne = "u", w = 5, rang } = {}) {
    const m = [(X[0] + X[1]) / 2, (Y[0] + Y[1]) / 2, (Z[0] + Z[1]) / 2], b = X[1] - X[0], h = Y[1] - Y[0], t = Z[1] - Z[0];
    const S = { v: [b, h, (u, v) => [X[0] + u, Y[0] + v, Z[0]]], h: [b, h, (u, v) => [X[1] - u, Y[0] + v, Z[1]]], r: [t, h, (u, v) => [X[1], Y[0] + v, Z[0] + u]], l: [t, h, (u, v) => [X[0], Y[0] + v, Z[1] - u]], o: [b, t, (u, v) => [X[0] + u, Y[1], Z[0] + v]], u: [b, t, (u, v) => [X[0] + u, Y[0], Z[1] - v]] };
    for (const s in S) if (!ohne.includes(s)) { const [B, C, q] = S[s]; this.flaeche([q(0, 0), q(B, 0), q(B, C), q(0, C)], { fuell: seite[s] || fuell, innen: m, w, rang, deko: (deko[s] || []).map(e => ({ ...e, p: e.p.map(a => q(a[0], a[1])) })) }); }
    return this;
  }
  /* Prisma über einem Vieleck in der Bodenebene [x, z], von y0 bis y1; rund: Kanten der Seiten nur als Umriss */
  saeule(g, y0, y1, { fuell = WEISS, deckel = fuell, boden = false, rund = false, w = 5, dekoO = [], oben = g, rang } = {}) {
    const n = g.length, mx = g.reduce((a, q) => a + q[0], 0) / n, mz = g.reduce((a, q) => a + q[1], 0) / n, m = [mx, (y0 + y1) / 2, mz], a = this.l.length;
    for (let i = 0; i < n; i++) { const p = g[i], q = g[(i + 1) % n], P = oben[i], Q = oben[(i + 1) % n]; this.flaeche([[p[0], y0, p[1]], [q[0], y0, q[1]], [Q[0], y1, Q[1]], [P[0], y1, P[1]]], { fuell, innen: m, w, rang }); }
    if (rund) for (let i = 0; i < n; i++) { const e = this.l[a + i], v = this.l[a + (i + n - 1) % n], z = this.l[a + (i + 1) % n]; e.k = [true, [z.n, z.d], true, [v.n, v.d]]; }
    this.flaeche(oben.map(q => [q[0], y1, q[1]]), { fuell: deckel, innen: m, w, rang, deko: dekoO }); if (boden) this.flaeche(g.map(q => [q[0], y0, q[1]]), { fuell, innen: m, w, rang }); return this;
  }
  walze(x, z, r, y0, y1, o = {}) { const n = o.n || 14, kr = R => Array.from({ length: n }, (_, i) => [x + R * Math.cos(i * PI2 / n), z + R * Math.sin(i * PI2 / n)]); return this.saeule(kr(r), y0, y1, { rund: true, ...o, oben: kr(o.r2 ?? r) }); }
  /* unsichtbare Fläche durch drei Punkte: teilt den Raum zuerst, damit sich zwei Gruppen nicht gegenseitig zerschneiden */
  trenne(a, b, c) { return this.flaeche([a, b, c], { w: 0, fuell: "none", rang: -1 }); }
  linie(p, w = 5, farbe = INK) { p = p.map(this.T); const m = mix(p[0], p[p.length - 1], .5); this.punkte.push([m, K => K.linie(p, w, farbe)]); return this; }
  /* Sonderform: male(K) gibt SVG; ort bestimmt, was davor und dahinter liegt */
  ding(ort, male) { this.punkte.push([this.T(ort), male]); return this; }
  person(ort, q) { const T = this.T, o = T(ort); this.punkte.push([plus(o, q.hoch || [0, 1, 0], 12), K => mensch(K, o, { ...q, T })]); return this; }
  bauen() { this.baum = knoten(this.l); return this; }
  malen(K, mehr = []) {
    if (this.baum === undefined) this.bauen(); const aus = [], c = K.ort, seite = (n, d) => n[0] * c[0] + n[1] * c[1] + n[2] * c[2] - d;
    const eine = e => { const s = seite(e.n, e.d); if (s <= 0 && !e.beid) return; aus.push(zeichneFlaeche(K, e, s > 0, seite)); };
    const lauf = (k, pk) => { if (!k) { if (pk.length) for (const [, q] of pk.map(q => [K.tief(q[0]), q]).sort((a, b) => b[0] - a[0])) if (K.tief(q[0]) > K.nah * .5 || q[2]) aus.push(q[1](K)); return; } const s = seite(k.n, k.d) > 0, A = [], B = []; for (const q of pk) (mal(q[0], k.n) - k.d > 0 ? A : B).push(q); lauf(s ? k.h : k.v, s ? B : A); k.l.forEach(eine); lauf(s ? k.v : k.h, s ? A : B); };
    lauf(this.baum, [...this.punkte, ...mehr]); return aus.join("");
  }
}
function knoten(l) {
  if (!l.length) return null; let wert = 1e9, e = l[0]; const rang = Math.min(...l.map(q => q.rang)), wahl = l.filter(q => q.rang === rang), st = Math.max(1, Math.floor(wahl.length / 9));
  for (let i = 0; i < wahl.length; i += st) { const e1 = wahl[i]; let v = 0, h = 0, t = 0; for (const q of l) { let a = false, b = false; for (const p of q.p) { const s = mal(p, e1.n) - e1.d; if (s > EPS) a = true; else if (s < -EPS) b = true; } if (a && b) t++; else if (a) v++; else if (b) h++; } const g = t * 6 + Math.abs(v - h); if (g < wert) { wert = g; e = e1; } }
  const eben = [], V = [], H = [];
  for (const q of l) { let a = false, b = false; for (const p of q.p) { const s = mal(p, e.n) - e.d; if (s > EPS) a = true; else if (s < -EPS) b = true; } if (q === e || !a && !b) eben.push(q); else if (!b) V.push(q); else if (!a) H.push(q); else { const [x, y] = teile(q.p, q.k, e.n, e.d), dv = [], dh = []; for (const z of q.deko) { if (z.zu) { const [m, o] = teile(z.p, z.k || z.p.map(() => true), e.n, e.d); if (m) dv.push({ ...z, p: m[0], k: m[1] }); if (o) dh.push({ ...z, p: o[0], k: o[1] }); } else { const [m, o] = teileLinie(z.p, e.n, e.d); m.forEach(s => dv.push({ ...z, p: s })); o.forEach(s => dh.push({ ...z, p: s })); } } if (x) V.push({ ...q, p: x[0], k: x[1], deko: dv }); if (y) H.push({ ...q, p: y[0], k: y[1], deko: dh }); } }
  return { n: e.n, d: e.d, l: eben, v: knoten(V), h: knoten(H) };
}
/* Fläche malen: an der Bildebene beschneiden, Füllung, dann nur die Kanten, die zu sehen sind */
function zeichneFlaeche(K, e, vorn, seite) {
  const zug = (p, k, zu, fuell, w) => {
    /* an der Bildebene und weit außerhalb des Bilds beschneiden */
    let a = p.map((q, i) => [K.v(q), k ? k[i] : true]); let m = 0;
    for (const [x, y, z, d] of [[0, 0, 1, K.nah], [1, 0, 4, 0], [-1, 0, 4, 0], [0, 1, 4, 0], [0, -1, 4, 0]]) { const g = a.map(([q]) => q[0] * x + q[1] * y + q[2] * z - d); if (g.every(e => e > 0)) continue; const n = [];
      a.forEach(([q, kk], i) => { const j = (i + 1) % a.length; if (g[i] > 0) n.push([q, kk]); if (g[i] > 0 !== g[j] > 0) n.push([mix(q, a[j][0], g[i] / (g[i] - g[j])), g[i] > 0 ? false : kk]); }); a = n; if (a.length < 3) return ""; }
    const P = a.map(([q, kk]) => [K.q(q), kk]);
    if (P.length < 3) return ""; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [q] of P) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); m += Math.min(q[2], 30) / P.length; }
    if (x1 < -30 || x0 > W + 30 || y1 < -30 || y0 > H + 30 || (x1 - x0 < 1.2 && y1 - y0 < 1.2)) return "";
    /* Schnittkanten zwischen zwei Teilen einer Fläche werden in der Farbe der Fläche geschlossen */
    const b = w ? K.w(m, w) : 0, alle = b && P.every(q => q[1] === true), d = pfad(P.map(q => q[0])) + "Z"; if (alle) return `<path d="${d}" fill="${fuell}"${stift(b)}/>`;
    let naht = "", s = "", g = ""; P.forEach(([q, kk], i) => { const l = pfad([q, P[(i + 1) % P.length][0]]); if (kk === false) naht += l; else if (b) { if (Array.isArray(kk) && !(seite(kk[0], kk[1]) <= 0)) { naht += l; return; } if (typeof kk === "number") { if (kk > .02) g += `<path d="${l}" fill="none"${stift(b * kk)}/>`; else naht += l; } else s += l; } });
    return (fuell === "none" ? "" : `<path d="${d}" fill="${fuell}"/>` + (naht ? `<path d="${naht}" fill="none" stroke="${fuell}" stroke-width="1.6"/>` : "")) + g + (s ? `<path d="${s}" fill="none"${stift(b)}/>` : "");
  };
  let g = zug(e.p, e.k, true, !vorn && e.rueck || e.fuell, e.w); if (!g && e.fuell !== "none" || !vorn && e.rueck) return g;
  for (const z of e.deko) g += z.zu ? zug(z.p, z.k, true, z.fuell || "none", z.w) : K.linie(z.p, z.w, z.farbe || INK);
  return g;
}
/* zwei Raster als Grau: hell und dunkel; R(id) heller Ton, D(id) dunkler */
const grund = (id, mehr = "") => `<defs>${RASTER(id)}<pattern id="${id}d" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="1.5" cy="1.5" r="1.7"/><circle cx="4.5" cy="4.5" r="1.7"/></pattern>${mehr}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g>`;

/* ---- Personen im Raum ----
   ort der Füße; blick in der Welt: 0 schaut zu kleinem z, 90 nach +x, 180 in die Tiefe. hoch: Richtung nach oben (Würfel).
   Punkte mit drei Werten in arme.zu, beine.fuss, sitz sind Orte der Welt. Von schräg oben wird die Figur kürzer. */
function mensch(K, ort, q) {
  if (K.tief(ort) < 30) return ""; const up = q.hoch || [0, 1, 0], T = q.T || (p => p), [x, y, g] = K.p(ort).map((e, i) => i === 2 ? e * (q.mass || 1) : e), [X, Y] = K.p(plus(ort, up, 40 * (q.mass || 1))), L = Math.hypot(X - x, Y - y), kurz = klemm(L / (40 * g), .35, 1.08), w = Math.atan2(X - x, y - Y);
  if (x < -90 * g || x > W + 90 * g || y < -40 * g || y - 110 * g > H + 40 * g) return "";
  const c = Math.cos(-w), s = Math.sin(-w), um = p => { const e = p.length > 2 ? K.p(T(p)) : p, dx = e[0] - x, dy = e[1] - y; return [x + dx * c - dy * s, y + (dx * s + dy * c) / kurz]; };
  let zu = plus(K.ort, ort, -1); zu = eins(plus(zu, up, -mal(zu, up))); const re = kreuz(zu, up), b = (q.blick || 0) * RAD, vor = q.vor3 || [Math.sin(b), 0, -Math.cos(b)], th = Math.atan2(mal(vor, re), mal(vor, zu)) / RAD, seit = kreuz(up, vor);
  const glied = a => a && ({ ...a, ...(a.zu ? { zu: um(a.zu) } : {}), ...(a.fuss ? { fuss: um(a.fuss) } : {}), ...(a.von ? { von: glied(a.von), nach: glied(a.nach) } : {}) });
  const a = { ...q, x, y, g, blick: ((th + (q.wende || 0)) % 360 + 360) % 360, strich: K.w(g), arme: (q.arme || [{}, {}]).map(glied), ...(q.sitz ? { sitz: um(q.sitz) } : {}) }; delete a.T;
  a.beine = q.beine ? q.beine.map(glied) : [1, -1].map(v => ({ fuss: um0(plus(ort, seit, v * 7.5 * (q.mass || 1))) })); function um0(p) { const e = K.p(p), dx = e[0] - x, dy = e[1] - y; return [x + dx * c - dy * s, y + (dx * s + dy * c) / kurz]; }
  if (typeof q.ding === "function") a.ding = q.ding(MENSCH.stelle({ ...a, ding: "" }), g); if (typeof q.vorn === "function") a.vorn = q.vorn(MENSCH.stelle({ ...a, ding: "", vorn: "" }), g);
  const svg = MENSCH.zeichne(a); return Math.abs(w) < .004 && Math.abs(kurz - 1) < .01 ? svg : `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w / RAD)}) scale(1 ${Math.round(kurz * 1000) / 1000}) translate(${r1(-x)} ${r1(-y)})">${svg}</g>`;
}
/* Gehen im Raum: von, bis (gerade) oder pfad(s) → { ort, vor, hoch } mit lang; die Füße stehen in der Welt. Gibt Angaben für person() */
function geht(f, { von, bis, pfad, lang, ab = 0, takt = 13, lauf = false, schritt = lauf ? 30 : 19, hoch = [0, 1, 0] }) {
  if (!pfad) { const d = plus(bis, von, -1), v = eins(d); lang = Math.hypot(...d); pfad = s => ({ ort: plus(von, v, s), vor: v, hoch }); }
  const G = MENSCH.gang(f, { von: [0, 0], bis: [lang, 0], ab, g: 1, takt, lauf, schritt, blick: 90 }), hier = pfad(G.x + 7 * klemm((G.lehne || 0) / 13, 0, 1)), an = (r, a, s, h) => plus(plus(plus(r.ort, r.vor, a), kreuz(r.hoch, r.vor), s), r.hoch, h);
  const beine = G.beine.map((b, i) => ({ fuss: an(pfad(b.fuss[0]), 0, i ? -7 : 7, Math.max(0, -b.fuss[1] - (i ? 3 : 0))), winkel: b.winkel })), hy = (G.huefte || [0, 0])[1];
  const arme = G.arme.map((q, i) => { const [a, b] = q.winkel || [0, 0], v = 15.6 * Math.sin(a * RAD) + 17 * Math.sin((a + b) * RAD), h = 56.5 - 15.6 * Math.cos(a * RAD) - 17 * Math.cos((a + b) * RAD) - hy; return { zu: an(hier, v + 28 * Math.sin((G.lehne || 0) * RAD), i ? -17 : 17, h), hand: q.hand }; });
  return { ort: hier.ort, vor3: hier.vor, hoch: hier.hoch, beine, arme, huefte: G.huefte, lehne: G.lehne, s: G.x, da: f >= ab + G.dauer, ende: ab + G.dauer, an: (a, s, h) => an(hier, a, s, h) };
}
const setze = (g, svg) => { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } };
/* Film: male(f) gibt [Kamera, Welt, weitere Punkte, davor] oder fertiges SVG */
const film = (id, n, male, mehr = "", varianten) => ({ n, ...(varianten ? { varianten } : {}), baue(svg, v) { this.v = v; svg.innerHTML = grund(id, mehr); this.g = svg.querySelector("rect ~ g"); this.S = {}; }, zeige(f) { setze(this.g, male.call(this, f, `url(#${id})`, `url(#${id}d)`, this.S)); } });
/* gemerkt: feste Welten nur einmal bauen */
const welt3 = tun => { const w = new Welt(); tun(w); return w; }, fest = (S, name, tun) => S[name] || (S[name] = welt3(tun).bauen());
/* Bewegliches: eigene kleine Welt als Punkt in einer grossen */
const teil = (ort, tun) => [ort, K => welt3(tun).malen(K)];
const lin = (p, w = 3) => ({ p, w }), feld = (x, y, b, h, fuell = "none", w = 3) => ({ p: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], zu: true, fuell, w });

/* ---- Papierflieger ---- Spitze nach vor, hoch nach oben; Länge l */
function flieger(W1, ort, vor, hoch, l, siegel = 0) {
  vor = eins(vor); const re = eins(kreuz(hoch, vor)), up = kreuz(vor, re), P = (a, b, c) => plus(plus(plus(ort, vor, a * l), re, b * l), up, c * l), sp = P(.55, 0, 0), hi = P(-.45, 0, 0);
  for (const s of [-1, 1]) { W1.flaeche([sp, P(-.45, s * .06, .03), P(-.45, s * .36, .1)], { w: 5, deko: [lin([P(.3, s * .035, .015), P(-.4, s * .2, .062)], 2.5), ...(s > 0 && siegel ? [{ p: Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12; const u = -.27 + .075 * Math.cos(a), v = .2 + .06 * Math.sin(a); return P(u, v, .03 + (v - .06) * .07 / .3); }), zu: true, fuell: GRUEN, w: 3 }] : [])] }); W1.flaeche([sp, P(-.45, s * .06, .03), P(-.45, 0, -.17)], { w: 5 }); }
  return W1;
}

/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* ---- 616 Flug mit dem Antrag ---- */
/* Fassungen eines Motivs, das aus einem Baustein mit fertigem Ablauf entsteht: mach(v) liefert je Fassung ein eigenes Motiv; ohne Angabe gilt die erste */
const fassungen = (varianten, mach) => { const F = Object.fromEntries(Object.keys(varianten).map(v => [v, mach(v)])), erste = Object.values(F)[0]; return { n: erste.n, varianten, baue(el, v) { this.e = Object.create(F[v] || erste); this.e.baue(el); }, zeige(f) { this.e.zeige(f); } }; };
const p64TEXTE = { ablage: "ABLAGE" };
const p64flug = { ...fassungen({ briefkasten: "Landet im eigenen Briefkasten", ablage: "Landet in der Ablage, in der schon andere liegen", bericht: "Landet in einem aufgeschlagenen Bericht" }, art => film("p64fl", 270, function (f, R, D, S) {
  // In den Fassungen ablage und bericht endet der Flug nach dem Stempel auf einem Schreibtisch im selben Büro
  const buero = art !== "briefkasten", LAND = buero ? 186 : 234;
  const w = fest(S, "w", w => {
    /* Straße vor dem Amt, Fassade mit Tür, Briefschlitz und offenem Fenster */
    const wand = (a, b, c, d, k, deko = []) => w.flaeche([[a, c, 0], [b, c, 0], [b, d, 0], [a, d, 0]], { kanten: k, deko: deko.map(e => ({ ...e, p: e.p.map(q => [q[0], q[1], 0]) })) }), fe = (x, y) => [feld(x, y, 74, 92, R, 4), lin([[x + 37, y], [x + 37, y + 92]], 3)], N = [false, false, false, false], S0 = [46, 70, 90], F0 = [728, 866, 240, 350];
    wand(-260, -60, 0, 470, [true, false, true, true], [...fe(-220, 60), ...fe(-220, 260)]); wand(60, F0[0], 0, 470, [true, false, true, false], [...fe(150, 60), ...fe(330, 60), ...fe(510, 60), ...fe(150, 260), ...fe(330, 260), ...fe(510, 260)]);
    wand(F0[0], F0[1], 0, F0[2], [true, false, true, false], fe(760, 60)); wand(F0[0], F0[1], F0[3], 470, [true, false, true, false]); wand(F0[1], 1080, 0, 470, [true, true, true, false], [...fe(935, 60), ...fe(935, 260)]); wand(-60, 60, 176, 470, [true, false, true, false], [feld(-38, 262, 76, 92, R, 4)]);
    /* Weg, Straße, Bäume und die Häuser gegenüber */
    w.flaeche([[-420, 0, -470], [1080, 0, -470], [1080, 0, -2], [-420, 0, -2]], { innen: [0, -9, 0], rang: -1, w: 4, deko: [...Array.from({ length: 14 }, (_, k) => ({ p: [[-320 + k * 100, 0, -470], [-320 + k * 100, 0, -2]], w: 1.8 })), ...[1, 2, 3].map(k => ({ p: [[-420, 0, -470 + k * 117], [1080, 0, -470 + k * 117]], w: 1.8 }))] });
    w.flaeche([[-420, -8, -640], [1080, -8, -640], [1080, -8, -474], [-420, -8, -474]], { innen: [0, -99, 0], w: 4, fuell: R, deko: Array.from({ length: 11 }, (_, k) => ({ p: [[-380 + k * 136, -8, -562], [-310 + k * 136, -8, -562], [-310 + k * 136, -8, -552], [-380 + k * 136, -8, -552]], zu: true, fuell: WEISS, w: 2.5 })) });
    [[-380, 190, 300], [-150, 210, 230], [110, 240, 330], [390, 200, 260], [640, 230, 350], [910, 170, 280]].forEach(([x, b, h], i) => { w.quader([x, x + b], [-8, h], [-820, -650], { seite: { r: R, l: R }, deko: { h: Array.from({ length: 6 }, (_, k) => feld(b * (.12 + .29 * (k % 3)), 60 + Math.floor(k / 3) * 100, b * .17, 58, zufall(k + i * 7) > .5 ? D : WEISS, 3)) } }); const I = [x + b / 2, h + 10, -735], q = h + 84; w.flaeche([[x - 10, h, -640], [x + b + 10, h, -640], [x + b + 10, q, -735], [x - 10, q, -735]], { innen: I, fuell: D }).flaeche([[x - 10, h, -830], [x + b + 10, h, -830], [x + b + 10, q, -735], [x - 10, q, -735]], { innen: I, fuell: D }).flaeche([[x + b + 10, h, -640], [x + b + 10, h, -830], [x + b + 10, q, -735]], { innen: I, fuell: R }).flaeche([[x - 10, h, -640], [x - 10, h, -830], [x - 10, q, -735]], { innen: I, fuell: R }); });
    for (const [x, z] of [[300, -420], [560, -425], [820, -420], [-330, -200]]) w.ding([x, 100, z], K => { if (K.tief([x, 100, z]) < 40) return ""; const [a, b] = K.p([x, 0, z]), [c, d, m] = K.p([x, 128, z]); return `<path d="M${zahl(a)},${zahl(b)}L${zahl(c)},${zahl(d)}"${stift(11 * m)}/><path d="M${zahl(a)},${zahl(b)}L${zahl(c)},${zahl(d)}" fill="none"${stift(Math.max(11 * m - 2 * K.w(m), .1), WEISS)}/>` + [[-26, 6, 30], [24, 10, 32], [0, -22, 34]].map(([u, v, r]) => `<circle cx="${zahl(c + u * m)}" cy="${zahl(d + v * m)}" r="${zahl(r * m)}" fill="#fff"${stift(K.w(m) * 2)}/>`).join("") + [[-26, 6, 30], [24, 10, 32], [0, -22, 34], [0, 4, 22]].map(([u, v, r]) => `<circle cx="${zahl(c + u * m)}" cy="${zahl(d + v * m)}" r="${zahl(r * m)}" fill="#fff"/>`).join(""); });
    /* Türblatt mit Schlitz */
    wand(-60, 60, 0, S0[1], [true, true, false, true], [feld(-42, 10, 36, 50), feld(6, 10, 36, 50)]); wand(-60, 60, S0[2], 176, [false, true, true, true], [feld(-42, 104, 84, 58), { p: bogen(50, 96, 3.6, 3.6, 0, 360, 8), zu: true, fuell: INK, w: 1 }]); wand(-60, -S0[0], S0[1], S0[2], [false, true, false, true]); wand(S0[0], 60, S0[1], S0[2], [false, true, false, true]);
    w.linie([[-S0[0], S0[1], -.5], [S0[0], S0[1], -.5]], 5).linie([[-S0[0], S0[2], -.5], [S0[0], S0[2], -.5]], 5);
    w.quader([-86, 86], [0, 8], [-46, -2], { w: 4 });
    for (const [a, b, c, d] of [[728, 240, 728, 350], [866, 240, 866, 350], [728, 240, 866, 240], [728, 350, 866, 350]]) w.flaeche([[a, b, 0], [c, d, 0], [c, d, 16], [a, b, 16]], { w: 4 });
    /* Treppenhaus */
    w.flaeche([[-90, 0, 8], [90, 0, 8], [90, 0, 90], [-90, 0, 90]], { w: 4, fuell: WEISS });
    for (let k = 0; k < 10; k++) { const z = 90 + k * 32, y = k * 20; w.flaeche([[-90, y, z], [90, y, z], [90, y + 20, z], [-90, y + 20, z]], { innen: [0, y, z + 9], w: 4, fuell: R }); w.flaeche([[-90, y + 20, z], [90, y + 20, z], [90, y + 20, z + 32], [-90, y + 20, z + 32]], { innen: [0, y, z + 9], w: 4 }); }
    const LZ = [410, 640]; w.flaeche([[-90, 200, LZ[0]], [90, 200, LZ[0]], [90, 200, LZ[1]], [-90, 200, LZ[1]]], { innen: [0, 0, 500], w: 4 });
    w.flaeche([[-90, 0, 8], [-90, 0, 90], [-90, 200, 410], [-90, 200, 640], [-90, 400, 640], [-90, 400, 8]], { innen: [-99, 200, 300], w: 4, deko: [feld(0, 0, 0, 0)].slice(1).concat([{ p: [[-90, 92, 60], [-90, 92, 100], [-90, 292, 420], [-90, 292, 600]], w: 6 }, { p: [[-90, 200, 160], [-90, 200, 230], [-90, 262, 230], [-90, 262, 160]], zu: true, fuell: R, w: 4 }]) });
    w.flaeche([[90, 0, 8], [90, 0, 90], [90, 200, 410], [90, 400, 410], [90, 400, 8]], { innen: [99, 200, 300], w: 4, deko: [{ p: [[90, 92, 60], [90, 92, 100], [90, 282, 405]], w: 6 }] });
    w.flaeche([[-90, 200, 640], [1060, 200, 640], [1060, 400, 640], [-90, 400, 640]], { innen: [500, 300, 649], w: 4, deko: [{ p: [[-40, 250, 640], [40, 250, 640], [40, 340, 640], [-40, 340, 640]], zu: true, fuell: R, w: 4 }, ...[0, 1, 2].flatMap(k => [{ p: [[250 + k * 230, 270, 640], [390 + k * 230, 270, 640], [390 + k * 230, 360, 640], [250 + k * 230, 360, 640]], zu: true, fuell: WEISS, w: 4 }, { p: [[320 + k * 230, 270, 640], [320 + k * 230, 360, 640]], w: 3 }])] });
    /* Büro: Boden, Schreibtische, Regal */
    w.flaeche([[90, 200, 16], [1060, 200, 16], [1060, 200, 640], [90, 200, 640]], { innen: [500, 0, 300], rang: -1, w: 4, deko: Array.from({ length: 7 }, (_, k) => ({ p: [[90, 200, 100 + k * 78], [1060, 200, 100 + k * 78]], w: 1.8 })) });
    w.flaeche([[1060, 200, 16], [1060, 200, 640], [1060, 400, 640], [1060, 400, 16]], { innen: [1069, 300, 300], w: 4 });
    for (const [x, z] of [[230, 520], [420, 520], [610, 520], [330, 400], [540, 400]]) { w.quader([x - 58, x + 58], [238, 243], [z - 28, z + 28], { w: 4 }); for (const a of [-55, 50]) for (const b of [-25, 20]) w.quader([x + a, x + a + 5], [200, 238], [z + b, z + b + 5], { w: 3 }); const n = Math.floor(x / 10); w.quader([x - 48, x - 18], [243, 247 + 12 * zufall(n)], [z - 14, z + 16], { w: 4, deko: { v: [1, 2].map(k => lin([[0, k * 5], [30, k * 5]], 1.6)).slice(0, Math.floor(12 * zufall(n) / 5)) } }).quader([x + 8, x + 44], [250, 270], [z + 17, z + 21], { w: 4, deko: { v: [feld(3, 3, 30, 14, INK)] } }).quader([x + 22, x + 30], [243, 250], [z + 17, z + 21], { w: 3 }); }
    w.quader([980, 1056], [200, 330], [420, 620], { deko: { l: [0, 1, 2].flatMap(r => [lin([[0, 43 * r], [200, 43 * r]], 4), ...Array.from({ length: 12 }, (_, k) => feld(6 + k * 16, 43 * r + 3, 12, 26 + 8 * zufall(k + r * 13), zufall(k * 7 + r) > .6 ? R : WEISS, 3))]) } });
    /* Schreibtisch am Fenster: Ablage mit älteren Fliegern oder ein aufgeschlagener Bericht */
    if (buero) {
      const X = 806, Z = 318, t = 243; w.quader([X - 74, X + 74], [238, t], [Z - 40, Z + 40], { w: 4 }); for (const a of [-71, 66]) for (const b of [-37, 32]) w.quader([X + a, X + a + 5], [200, 238], [Z + b, Z + b + 5], { w: 3 });
      if (art === "ablage") {
        w.quader([X - 40, X + 40], [t, t + 3], [Z - 28, Z + 28], { w: 4 }).quader([X - 40, X - 37], [t + 3, t + 20], [Z - 28, Z + 28], { w: 4 }).quader([X + 37, X + 40], [t + 3, t + 20], [Z - 28, Z + 28], { w: 4 }).quader([X - 37, X + 37], [t + 3, t + 20], [Z - 28, Z - 25], { w: 4 }).quader([X - 37, X + 37], [t + 3, t + 20], [Z + 25, Z + 28], { w: 4 });
        for (const [x, y, z, a, b] of [[-14, 14, -6, 40, .3], [16, 17, 4, 250, -.3], [-8, 22, 8, 160, .2], [18, 25, -8, 320, .25]]) flieger(w, [X + x, t + y, Z + z], [Math.cos(a * RAD), .06, Math.sin(a * RAD)], eins([b, 1, 0]), 34);
      } else {
        w.quader([X - 58, X + 58], [t, t + 2], [Z - 36, Z + 36], { w: 4, fuell: INK });
        for (const q of [-1, 1]) { const P = (u, v) => [X + q * u, t + 3 + 5 * Math.sin(Math.PI * Math.min(u / 54, 1) ** .6) , Z - v], U = [0, 7, 16, 30, 54]; for (let i = 0; i < 4; i++) w.flaeche([P(U[i], -33), P(U[i + 1], -33), P(U[i + 1], 33), P(U[i], 33)], { w: 4, innen: [X, 0, Z], kanten: q > 0 ? [true, i === 3, true, i === 0] : [true, i === 3, true, i === 0], deko: i === 3 ? (q < 0 ? [22, 14, 6, -2, -10, -18, -26].map(v => ({ p: [P(32, v), P(48, v)], w: 3 })) : [[33, 12], [38, 22], [43, 34], [48, 48]].map(([u, h]) => ({ p: [P(u, -24), P(u + 3.4, -24), P(u + 3.4, -24 + h), P(u, -24 + h)], zu: true, fuell: INK, w: 2 }))) : i === 2 && q < 0 ? [22, 14, 6, -2, -10, -18].map(v => ({ p: [P(18, v), P(30, v)], w: 3 })) : i === 2 ? [{ p: [P(18, -24), P(30, -24)], w: 3 }] : [] }); }
      }
    }
    /* der eigene Briefkasten */
    const bx = [-178, -128], bz = [-347, -313]; w.quader([-157, -149], [0, 48], [-334, -326], { w: 4 }); const g = bogen(-330, 72, 17, 17, 0, 180, 8); const pr = [[bz[1], 48], ...g, [bz[0], 48]];
    for (let i = 0; i < pr.length; i++) { const p = pr[i], q = pr[(i + 1) % pr.length], rund = i > 0 && i < pr.length - 2; w.flaeche([[bx[0], p[1], p[0]], [bx[1], p[1], p[0]], [bx[1], q[1], q[0]], [bx[0], q[1], q[0]]], { innen: [-150, 66, -330], kanten: [!rund || i === 1, true, !rund, true], rueck: INK }); }
    w.flaeche(pr.map(p => [bx[0], p[1], p[0]]), { rueck: INK });
    w.flaeche([[-128, 48, -347], [-128, 48, -313], [-104, 40, -313], [-104, 40, -347]], { w: 4 });
  });
  /* Bahn des Fliegers */
  const FL = buero ? [[14, [-52, 92, -366]], [30, [-22, 94, -190]], [45, [0, 80, 0]], [58, [0, 96, 120]], [76, [0, 226, 330]], [88, [26, 276, 452]], [100, [130, 274, 506]], [115, [400, 261, 510]], [132, [590, 274, 500]], [150, [742, 290, 452]], [168, [812, 280, 388]], [LAND, art === "ablage" ? [806, 275, 322] : [800, 256, 322]]] : [[14, [-52, 92, -366]], [30, [-22, 94, -190]], [45, [0, 80, 0]], [58, [0, 96, 120]], [76, [0, 226, 330]], [88, [26, 276, 452]], [100, [130, 274, 506]], [115, [400, 261, 510]], [132, [590, 270, 500]], [144, [716, 290, 440]], [153, [790, 296, 300]], [165, [798, 296, 0]], [176, [752, 270, -160]], [189, [590, 200, -290]], [206, [300, 104, -334]], [220, [60, 74, -330]], [234, [-131, 69, -330]]];
  const ort = e => bahn(e, FL, true), vor = e => eins(plus(ort(Math.min(e + 1, LAND)), ort(Math.min(e, LAND - 1) - 1), -1)), neig = e => { const a = vor(Math.max(e - 6, 15)), b = vor(Math.min(e + 6, LAND - 1)); return klemm(kreuz(a, b)[1] * 1.5, -.9, .9); };
  const stoss = f >= 116 ? 3.2 * Math.exp(-(f - 116) / 5) * Math.sin((f - 116) * .9) : 0;
  let P = f < 14 ? ort(14) : ort(f), V = f < 15 ? eins([.12, .1, 1]) : vor(Math.min(f, LAND - 2)); const hd = f < 14 ? bahn(f, [[0, [-60, 80, -378]], [7, [-66, 82, -392]], [13, [-54, 88, -368]]]) : P; if (f < 14) P = plus(hd, [0, 3, 3]);
  const mehr = [], ri = eins(kreuz([0, 1, 0], V)), nk = neig(f) * (buero ? 1 - weich((f - 166) / 18) : 1), hoch = eins(plus([0, Math.cos(nk), 0], ri, Math.sin(nk))), innen = !buero && f >= 226 ? weich((f - 226) / 8) : 0;
  if (f < LAND - 12) mehr.push([plus(P, V, -4), K => { const w2 = new Welt(); flieger(w2, plus(P, [0, stoss * 1.4 - innen * 2, 0]), V, hoch, 38, f >= 116 ? 1 : 0); return w2.malen(K); }]);
  /* Antragsteller am Briefkasten */
  if (f < 60 || f > 178 && !buero) { const o = f < 60 ? [-92, 0, -396] : [-92, 0, -396], arm = f < 14 ? { zu: hd, hand: "faust" } : f < 40 ? { von: { zu: [-54, 88, -368], hand: "offen" }, nach: { winkel: [4, 14] }, t: weich((f - 18) / 16) } : { winkel: [4, 14] }, fr = weich((f - 236) / 10);
    mehr.push([plus(o, [0, 14, 0]), K => mensch(K, o, f < 60 ? { blick: 150, wer: "dutt", arme: [{ winkel: [4, 14] }, arm] } : { blick: mische(100, 136, weich((f - 212) / 20)), wer: "dutt", lid: MENSCH.lid(f, 3), augen: f > 206 ? "gross" : "punkt", brauen: f > 236 ? "hoch" : "keine", mund: f > 238 ? "staunen" : "ruhig", arme: [{ winkel: [4, 14] }, { von: { winkel: [4, 14] }, nach: { winkel: [44, 96], hand: "offen" }, t: fr }], kopf: { neig: 9 * fr } })]); }
  /* im Büro: eine sieht hoch, einer stempelt im Vorbeiflug */
  if (f > 84 && f < (buero ? 210 : 160)) { const a = [246, 200, 566], b = [430, 200, 560], ph = bahn(f, [[92, 0], [110, 1], [113, 1], [116, 0], [124, .55], [134, .1]]), z = mix([402, 265, 512], [420, 296, 528], ph);
    mehr.push([plus(a, [0, 14, 0]), K => mensch(K, a, { mass: 1.2, blick: mische(-30, 50, weich((f - 98) / 12)), wer: "lockenmaehne", augen: "gross", mund: f > 100 ? "staunen" : "ruhig", kopf: { neig: -5 }, arme: [{ winkel: [30, 60] }, { winkel: [30, 60] }] })]);
    mehr.push([plus(b, [0, 14, 0]), K => mensch(K, b, { mass: 1.2, blick: mische(-24, 34, weich((f - 112) / 12)), wer: "runde-brille", mund: "ruhig", arme: [{ winkel: [24, 50] }, { zu: plus(z, [0, 11, 2]), hand: "faust", haelt: true }] })]);
    mehr.push([plus(z, [0, 2, -3]), K => { const w2 = new Welt(); w2.walze(z[0], z[2], 11, z[1] - 3, z[1] + 2, { n: 12, w: 4 }).walze(z[0], z[2], 4, z[1] + 2, z[1] + 16, { n: 8, w: 4 }); return w2.malen(K); }]); }
  /* Kamera: hängt hinter dem Flieger */
  const kf = bahn(f, [[26, 14], [44, 35], [60, 51], [90, 81], [165, 157], [206, 197], [236, 212], [252, 213]]), start = 1 - weich((f - 6) / 34), auf = bahn(f, [[30, 16], [47, 3], [56, 1], [66, 12], [90, 18], [156, 15], [168, 4], [180, 6], [196, 24], [232, 34]]);
  let o = plus(ort(Math.max(kf, 14)), [0, auf, 0]), z = plus(ort(bahn(f, [[14, 20], [60, 64], [165, 170], [210, 216], [232, 230]])), [0, 4, 0]); o = mix(o, [28, 124, -600], start); z = mix(z, [-14, 92, -120], start); const e = weich((f - 206) / 34); z = mix(z, [-122, 66, -345], e); o = mix(o, [40, 128, -432], e);
  // Büro: Die Kamera folgt bis zum Tisch und bleibt schräg über ihm stehen
  if (buero && f > 100) { const u = weich((f - 146) / 46), k2 = bahn(f, [[90, 81], [150, 139], [186, 166]]); o = mix(plus(ort(k2), [0, 14, 0]), art === "ablage" ? [788, 334, 462] : [806, 352, 444], u); z = mix(plus(ort(bahn(f, [[100, 104], [150, 156], [180, LAND]])), [0, 4, 0]), [806, art === "ablage" ? 255 : 246, art === "ablage" ? 318 : 322], u); }
  const rollt = buero ? 1 - weich((f - 146) / 30) : 1 - e;
  let welt1 = w; if (f >= LAND - 12) { welt1 = new Welt(); flieger(welt1, plus(P, [0, -innen * 2, 0]), V, hoch, 38, 1); welt1.l = w.l.concat(welt1.l); welt1.punkte = w.punkte; }
  if (art === "ablage" && f > 150) mehr.push([[806, 253, 347], K => { const [x, y, m] = K.p([806, 252, 346.4]); return K.tief([806, 252, 346]) < 40 ? "" : wort(p64TEXTE.ablage, x, y, r1(13 * m)); }]);
  return welt1.malen(auge({ ort: o, ziel: z, roll: -nk * 16 * rollt * (f < 40 ? 0 : 1) }, { F: 1000, mass: 3.4, nah: 3 }), mehr);
})), TEXTE: p64TEXTE };

/* ---- 617 Immer weiter hinaus ---- */
const p64hinaus = film("p64hi", 240, function (f, R, D, S) {
  const SB = 64, SH = 36, M = [0, 78, 0], D0 = 1300 * SB / W, D1 = 7600, u = f / 240;
  const w = fest(S, "w", w => {
    /* Zimmer: innen hohl, vorn das offene Fenster */
    const zv = -270, zh = 70, X = 185, F = [64, 36, 124];
    const innen = (p, deko) => w.flaeche(p, { innen: [p[0][0] * 1.4, p[0][1] * 1.2 - 40, p[0][2]], w: 4, deko });
    w.flaeche([[-X, 0, zv], [X, 0, zv], [X, 0, zh], [-X, 0, zh]], { innen: [0, -9, 0], w: 4, rang: -1, deko: [-120, -60, 0, 60, 120].map(x => lin([[x, 0, zv], [x, 0, zh]], 2)) });
    w.flaeche([[-X, 0, zh], [X, 0, zh], [X, 190, zh], [-X, 190, zh]], { innen: [0, 90, zh + 9], w: 4, deko: [{ p: [[-150, 92, zh], [-88, 92, zh], [-88, 144, zh], [-150, 144, zh]], zu: true, fuell: WEISS, w: 4 }, { p: [[-142, 100, zh], [-124, 122, zh], [-114, 110, zh], [-104, 126, zh], [-96, 100, zh]], zu: true, fuell: R, w: 3 }] });
    for (const s of [-1, 1]) w.flaeche([[s * X, 0, zv], [s * X, 0, zh], [s * X, 190, zh], [s * X, 190, zv]], { innen: [s * (X + 9), 90, 0], w: 4 });
    w.flaeche([[-X, 190, zv], [X, 190, zv], [X, 190, zh], [-X, 190, zh]], { innen: [0, 199, 0], w: 4 });
    w.quader([-80, 80], [42, 47], [-26, 34]); for (const [x, z] of [[-78, -24], [72, -24], [-78, 26], [72, 26]]) w.quader([x, x + 6], [0, 42], [z, z + 6], { w: 4 });
    w.quader([-8, 8], [47, 60], [2, 8], { w: 4 }).quader([-18, 18], [47, 49], [-6, 14], { w: 4 }).quader([-34, 34], [58, 98], [.6, 7], { fuell: INK }); w.walze(-56, -8, 6, 47, 60, { n: 10, w: 4 });
    w.quader([112, 176], [0, 120], [30, 68], { deko: { v: [0, 1, 2].flatMap(r => [lin([[0, 40 * r], [64, 40 * r]], 4), ...[0, 1, 2, 3, 4].map(k => feld(5 + k * 11, 40 * r + 3, 9, 24 + 8 * zufall(k + r * 7), zufall(k * 3 + r) > .55 ? R : WEISS, 3))]) } });
    /* Haus: Wand mit Loch, ein Stockwerk darunter, Dach darüber */
    const Y0 = -210, Y1 = 205, XH = 200, ZH = 84, zz = zv - 14, wand = (a, b, c, d, k, deko = []) => w.flaeche([[a, c, zz], [b, c, zz], [b, d, zz], [a, d, zz]], { innen: [0, 50, zz + 9], fuell: WEISS, kanten: k, deko: deko.map(e => ({ ...e, p: e.p.map(q => [q[0], q[1], zz]) })) });
    wand(-XH, -F[0], F[1], F[2], [false, false, false, true]); wand(F[0], XH, F[1], F[2], [false, true, false, false]); wand(-XH, XH, F[2], Y1, [false, true, true, true]);
    wand(-XH, XH, Y0, F[1], [true, true, false, true], [feld(-36, Y0, 72, 128, D, 4), feld(-150, -120, 70, 78, D, 4), feld(80, -120, 70, 78, D, 4), lin([[-XH, -12], [XH, -12]], 3)]);
    for (const [a, b, c, d] of [[-F[0], F[1], F[0], F[1]], [F[0], F[1], F[0], F[2]], [F[0], F[2], -F[0], F[2]], [-F[0], F[2], -F[0], F[1]]]) w.flaeche([[a, b, zz], [c, d, zz], [c, d, zv], [a, b, zv]], { w: 4 });
    for (const s of [-1, 1]) w.quader(s < 0 ? [-F[0] - 58, -F[0] - 2] : [F[0] + 2, F[0] + 58], [F[1] - 2, F[2] + 2], [zz - 5, zz], { fuell: GRUEN, w: 4, deko: { v: [1, 2, 3, 4, 5].map(k => lin([[8, k * 15], [48, k * 15]], 3)) } });
    for (const s of [-1, 1]) w.flaeche([[s * XH, Y0, zz], [s * XH, Y0, ZH], [s * XH, Y1, ZH], [s * XH, Y1, zz]], { innen: [0, 0, -100], fuell: R }); w.flaeche([[-XH, Y0, ZH], [XH, Y0, ZH], [XH, Y1, ZH], [-XH, Y1, ZH]], { innen: [0, 0, 0] });
    const dach = (x0, x1, z0, z1, y, h, ue = 16) => { const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, I = [xm, y + h * .2, zm]; w.flaeche([[x0 - ue, y, z0 - ue], [x1 + ue, y, z0 - ue], [x1 - (x1 - x0) * .2, y + h, zm], [x0 + (x1 - x0) * .2, y + h, zm]], { innen: I, fuell: D }).flaeche([[x0 - ue, y, z1 + ue], [x1 + ue, y, z1 + ue], [x1 - (x1 - x0) * .2, y + h, zm], [x0 + (x1 - x0) * .2, y + h, zm]], { innen: I, fuell: D }).flaeche([[x1 + ue, y, z0 - ue], [x1 + ue, y, z1 + ue], [x1 - (x1 - x0) * .2, y + h, zm]], { innen: I, fuell: R }).flaeche([[x0 - ue, y, z0 - ue], [x0 - ue, y, z1 + ue], [x0 + (x1 - x0) * .2, y + h, zm]], { innen: I, fuell: R }).flaeche([[x0 - ue, y, z0 - ue], [x1 + ue, y, z0 - ue], [x1 + ue, y, z1 + ue], [x0 - ue, y, z1 + ue]], { innen: [xm, y + 9, zm], fuell: WEISS }); };
    dach(-XH, XH, zz, ZH, Y1, 130);
    /* Stadt: Häuser in Blöcken, vor unserem Haus ein breiter Platz und eine Allee */
    const PX = 2350, PZ = 1900; const strassen = []; for (const x of [-1770, -1190, -610, 610, 1190, 1770]) strassen.push({ p: [[x - 34, Y0, -PZ], [x + 34, Y0, -PZ], [x + 34, Y0, PZ], [x - 34, Y0, PZ]], zu: true, fuell: R, w: 2.4 });
    w.flaeche([[-PX, Y0, -PZ], [PX, Y0, -PZ], [PX, Y0, PZ], [-PX, Y0, PZ]], { innen: [0, -999, 0], rang: -1, deko: [...strassen, ...[-900, -330, 330, 900].map(z => ({ p: [[-PX, Y0, z - 30], [PX, Y0, z - 30], [PX, Y0, z + 30], [-PX, Y0, z + 30]], zu: true, fuell: R, w: 2.4 }))] });
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) { if (i === 0 && j <= 0) continue; const n = i * 13 + j * 7 + 90; for (let k = 0; k < 2; k++) {
      const cx = i * 580 + (k ? 125 : -125) + (i === 0 ? 0 : 0), cz = j * 600 + (zufall(n + k) - .5) * 60, b = 78 + 34 * zufall(n * 2 + k), t = 110 + 60 * zufall(n * 3 + k), h = 190 + 420 * zufall(n * 5 + k) ** 1.6, st = Math.max(2, Math.round(h / 100)), fe = (B, s) => Array.from({ length: st * 3 }, (_, q) => { const r = Math.floor(q / 3), c = q % 3; return feld(B * (.14 + c * .27), 30 + r * ((h - 40) / st), B * .17, 44, zufall(q + n * 9 + s + k) > .6 ? D : WEISS, 2.4); });
      w.quader([cx - b, cx + b], [Y0, Y0 + h], [cz - t, cz + t], { seite: { l: R, r: R }, ohne: "uo", w: 4, deko: { v: fe(2 * b, 1), r: fe(2 * t, 2), l: fe(2 * t, 3) } });
      if (zufall(n * 7 + k) > .4) dach(cx - b, cx + b, cz - t, cz + t, Y0 + h, 90, 10); else w.quader([cx - b, cx + b], [Y0 + h, Y0 + h + 16], [cz - t, cz + t], { w: 4 }); } }
    /* Bäume an der Allee */
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) w.ding([s * 330, Y0 + 60, -430 - k * 260], K => { const [x, y, m] = K.p([s * 330, Y0 + 130, -430 - k * 260]), [a, b] = K.p([s * 330, Y0, -430 - k * 260]); return m <= 0 || m * 60 > 3000 ? "" : `<path d="M${zahl(a)},${zahl(b)}L${zahl(x)},${zahl(y)}"${stift(K.w(m) * 1.4)}/><circle cx="${zahl(x)}" cy="${zahl(y)}" r="${zahl(62 * m)}" fill="${WEISS}"${stift(K.w(m))}/>`; });
    /* Alles steht als Modell auf einem Tisch */
    w.quader([-PX - 60, PX + 60], [Y0 - 70, Y0 - 1], [-PZ - 60, PZ + 60], { rang: 0, seite: { v: R } }); w.quader([-PX - 420, PX + 420], [Y0 - 190, Y0 - 71], [-PZ - 330, PZ + 330]); for (const x of [-PX - 340, PX + 160]) w.quader([x, x + 180], [Y0 - 2300, Y0 - 190], [-PZ - 250, -PZ - 70]);
  });
  const lage = v => { const d = D0 * Math.exp(Math.log(D1 / D0) * v), el = 33 * weich((v - .5) / .5) * RAD; return [auge({ ort: [M[0], M[1] + Math.sin(el) * d, M[2] - Math.cos(el) * d], neig: -el / RAD }, { F: 1300, mass: 1300 / d * mische(1, 7, weich((v - .3) / .7)), nah: 6 }), d]; };
  /* Zeit t: das Bild auf dem Bildschirm ist dieselbe Welt, eine Runde weiter */
  const leute = t => {
    const kl = [66, 0, -52], gr = [1450, -210 - 1850, 2350];
    return [[plus(kl, [0, 14, 0]), K => mensch(K, kl, { blick: 212, wer: "dutt", lid: MENSCH.lid(t, 3), arme: [{ winkel: [4, 14] }, { winkel: [4, 14] }], kopf: { neig: 3 } })],
      [plus(gr, [0, 400, 0]), K => mensch(K, gr, { mass: 38, blick: 18, wer: "dutt", lid: MENSCH.lid(t, 3), arme: [{ winkel: [10, 40] }, { zu: [960, -140, 1500], hand: "locker" }], mund: "froh", seh: [-.5, .8], vor: .25 })]];
  };
  const [K, d] = lage(u), [E] = lage(1), ecken = [[-SB / 2, SH / 2], [SB / 2, SH / 2], [SB / 2, -SH / 2], [-SB / 2, -SH / 2]].map(([x, y]) => K.p([M[0] + x, M[1] + y, M[2]])), skala = K.p(M)[2] * SB / W;
  const schirm = [[0, M[1], .3], () => { if (skala < .004) return ""; const N = { ...E, q: e => { const [px, py, m] = E.q(e), [x, y] = K.p([M[0] + (px - 960) / W * SB, M[1] - (py - 540) / W * SB, M[2]]); return [x, y, m * skala]; }, w: (m, b = 5) => E.w(m / skala, b) * skala }; N.p = p => N.q(N.v(p)); const pf = pfad(ecken) + "Z"; return `<clipPath id="p64hi-s"><path d="${pf}"/></clipPath><path d="${pf}" fill="${PAPIER}"/><g clip-path="url(#p64hi-s)">${skala > .02 ? w.malen(N, leute(f + 240)) : ""}</g><path d="${pf}" fill="none"${stift(K.w(K.p(M)[2]))}/>`; }];
  return w.malen(K, [...leute(f), schirm]);
});

/* ---- 618 Nur von hier ein Haus ---- */
const p64haus = film("p64ha", 243, function (f, R, D, S) {
  /* Das Haus gibt es nur als Bild vom Standpunkt P aus; jeder Splitter liegt auf den Sehstrahlen, aber in eigener Tiefe und Neigung */
  const P = [0, 165, -760], TIEFE = 760, da = 168, nah = weich((f - da + 22) / 22);
  const teile = S.teile || (S.teile = (() => {
    const l = [], q = (p, fuell, innen = [], deko = []) => l.push({ p, fuell, innen, deko });
    /* Bildmaße um die Blickmitte: x nach rechts, y nach oben */
    const fe = (x, y, b = 44, h = 56) => [feld(x, y, b, h, WEISS, 4), lin([[x + b / 2, y], [x + b / 2, y + h]], 3), lin([[x, y + h / 2], [x + b, y + h / 2]], 3)], sf = (x, y) => { const v = u => [x + u * 40, y - u * 9], z = (a, b) => [v(a)[0], v(a)[1] + b]; return [{ p: [z(0, 0), z(1, 1), z(1, 50), z(0, 54)], zu: true, fuell: WEISS, w: 4 }, lin([z(.5, 0), z(.5, 52)], 3)]; };
    q([[-250, -190], [-120, -190], [-150, -20], [-250, 10]], WEISS, [1, 2], fe(-228, -128));
    q([[-250, 10], [-150, -20], [-110, 100], [-250, 100]], WEISS, [0, 1], fe(-222, 28));
    q([[-150, -20], [20, 0], [10, 100], [-110, 100]], WEISS, [0, 1, 3], fe(-86, 28));
    q([[-120, -190], [-104, -190], [-104, -60], [-40, -60], [-40, -7], [-150, -20]], WEISS, [1, 2, 3, 4, 5]);
    q([[-104, -190], [-40, -190], [-40, -60], [-104, -60]], GRUEN, [], [{ p: bogen(-54, -128, 4, 4, 0, 360, 8), zu: true, fuell: INK, w: 1 }]);
    q([[-40, -190], [70, -190], [70, -40], [20, 0], [-40, -7]], WEISS, [2, 3, 4], fe(-8, -128));
    q([[70, -40], [70, 100], [10, 100], [20, 0]], WEISS, [2, 3]);
    q([[70, -190], [165, -155], [150, 0], [70, -40]], R, [1, 2], sf(90, -110)); q([[165, -155], [260, -120], [260, 95.7], [185, 97.6], [150, 0]], R, [3, 4], sf(205, -68)); q([[70, -40], [150, 0], [185, 97.6], [70, 100]], R, [0, 1], sf(92, 42));
    q([[-290, 100], [-130, 100], [-120, 150], [-120, 235], [-215, 235]], D, [1, 2]); q([[-130, 100], [95, 100], [30, 165], [-120, 150]], D, [2, 3]); q([[-120, 150], [30, 165], [20, 235], [-120, 235]], D, [0, 3]);
    q([[95, 100], [285, 95], [205, 170], [60, 135]], WEISS, [2], [lin([[118, 122], [232, 118]], 3), lin([[128, 142], [212, 146]], 3)]); q([[60, 135], [205, 170], [140, 232], [20, 235], [30, 165]], WEISS, [0], [lin([[62, 176], [160, 188]], 3), lin([[48, 206], [140, 212]], 3)]);
    q([[-70, 236], [-70, 300], [-20, 300], [-20, 236]], WEISS); q([[-80, 300], [-10, 300], [-10, 318], [-80, 318]], WEISS);
    return l.map((e, i) => {
      const mx = e.p.reduce((a, v) => a + v[0], 0) / e.p.length, my = e.p.reduce((a, v) => a + v[1], 0) / e.p.length, tief = .74 + 1.15 * ((i * .618 + .13) % 1), a = (zufall(i * 3 + 1) - .5) * .0052, b = (zufall(i * 3 + 2) - .5) * .0052;
      const raum = v => { const s = tief / (1 + a * (v[0] - mx) + b * (v[1] - my)); return [P[0] + v[0] * s, P[1] + (v[1] - 10) * s, P[2] + TIEFE * s]; };
      return { p: e.p.map(raum), fuell: e.fuell, k: e.p.map((_, j) => e.innen.includes(j)), deko: e.deko.map(d => ({ ...d, p: d.p.map(raum) })) };
    });
  })());
  const w = new Welt(); teile.forEach(e => w.flaeche(e.p, { fuell: e.fuell, w: 5, kanten: e.k.map(i => i ? 1 - nah : 1), deko: e.deko, rang: 0 }));
  /* Der Stuhl steht schon da, wo man das Haus sieht */
  const sx = 104, sz = P[2] + 425; w.bei({ ort: [sx, 0, sz], dreh: 0 }, w => { for (const [x, z] of [[-17, -15], [14, -15], [-17, 14], [14, 14]]) w.quader([x, x + 4], [0, 32], [z, z + 4], { w: 4 }); w.quader([-19, 20], [32, 37], [-17, 20]).quader([-19, -15], [37, 78], [-17, -13], { w: 4 }).quader([16, 20], [37, 78], [-17, -13], { w: 4 }).quader([-19, 20], [60, 78], [-18, -14]); });
  /* Die Figur irrt erst zwischen den Splittern umher und stellt sich dann an den Stuhl */
  const G = geht(f, { von: [sx + 330, 0, sz + 30], bis: [sx + 54, 0, sz - 6], ab: da - 74, takt: 10, schritt: 24 }), steht = f >= G.ende, u = weich((f - G.ende) / 14);
  const los = f < 92 ? { ort: [60, 0, -40], blick: mische(20, -60, weich((f - 20) / 14)) + mische(0, 120, weich((f - 58) / 16)), arme: [{ winkel: [4, 14] }, { winkel: [62, 138], hand: "offen" }], kopf: { neig: -10 } } : null;
  const q = los || (steht ? { ort: G.ort, blick: mische(270, 192, u), arme: [{ winkel: [4, 14] }, { von: { winkel: [4, 14] }, nach: { zu: [sx + 18, 77, sz - 15], hand: "locker" }, t: weich((f - G.ende - 8) / 14) }], kopf: { neig: -6 * u } } : { ...G, blick: 270 });
  if (f < 88 || f > da - 76) w.person(q.ort, { ...q, wer: "lockenmaehne", lid: MENSCH.lid(f, 2), augen: "gross", mund: "ruhig" });
  /* Kamera: kreist um die Splitter und kommt genau am Standpunkt an */
  const t = klemm(f / da, 0, 1), e = t < .75 ? t * 1.115 : 1 - (1 - t) ** 2 * 2.62 * (1 + (1 - t) * .0), wk = mische(-235, 0, Math.min(e, 1)), mitte = [0, P[1], 0], rr = TIEFE * (1 + .5 * Math.sin(Math.min(t, 1) * Math.PI) ** .8 + .5 * (1 - t) ** 2), hoch = 90 * Math.sin(t * Math.PI * 2) * (1 - t);
  const ort = f >= da ? P : [mitte[0] + Math.sin(wk * RAD) * rr, P[1] + hoch, mitte[2] - Math.cos(wk * RAD) * rr], K = auge({ ort, ziel: mitte }, { F: 1300, mass: 1.7 }); K.w = (m, b = 5) => b < 4 ? 3.5 : 5;   /* die Splitter liegen verschieden tief, das Haus soll trotzdem mit einem Strich gezeichnet sein */
  return w.malen(K);
});

/* ---- 619 Flug über die Platine ---- */
const p64platine = film("p64pl", 252, function (f, R, D, S) {
  const PF = [[0, -200], [0, 430], [130, 560], [130, 930], [-90, 1150], [-90, 1560], [0, 1650], [0, 1905]], len = PF.slice(1).map((p, i) => Math.hypot(p[0] - PF[i][0], p[1] - PF[i][1])), LG = len.reduce((a, b) => a + b, 0), ZT = 1910;
  const auf = s => { s = klemm(s, 0, LG); let i = 0; while (i < len.length - 1 && s > len[i]) s -= len[i++]; return mix(PF[i], PF[i + 1], s / len[i]); }, glatt = s => { let a = [0, 0]; for (let k = -5; k <= 5; k++) { const p = auf(s + k * 24); a = [a[0] + p[0] / 11, a[1] + p[1] / 11]; } return a; };
  const w = fest(S, "w", w => {
    const X = 420, weiss = (p, b = 5) => ({ p: p.map(q => [q[0], 0, q[1]]), w: b, farbe: WEISS }), l = [];
    /* Leiterbahnen: die Hauptbahn und Abzweige, immer in 45 Grad */
    l.push(weiss(PF, 16));
    for (const s of [-1, 1]) for (let k = 0; k < 11; k++) { const z = -120 + k * 185, x0 = auf(0)[0], xh = PF.reduce((a, p, i) => i && z >= PF[i - 1][1] && z <= p[1] ? mische(PF[i - 1][0], p[0], (z - PF[i - 1][1]) / (p[1] - PF[i - 1][1])) : a, x0), xa = xh + s * 62; l.push(weiss([[xh, z], [xa, z + 62], [xa + s * 70, z + 62], [xa + s * 130, z + 122], [s * X, z + 122]], 5)); l.push(weiss([[xa + s * 26, z - 40], [xa + s * 26, z + 40], [xa + s * 60, z + 74]], 4)); }
    w.flaeche([[-X, 0, -300], [X, 0, -300], [X, 0, 2050], [-X, 0, 2050]], { innen: [0, -9, 0], rang: -1, fuell: D, deko: l }); w.quader([-X, X], [-22, -.5], [-300, 2050], { ohne: "uo" });
    /* Bauteile stehen wie Häuser links und rechts der Bahn */
    const chip = (x, z, b, t, h) => { for (let k = 0; k < Math.floor(t / 26); k++) for (const s of [-1, 1]) { const zz = z - t / 2 + 14 + k * 26, x1 = x + s * b / 2, x2 = x1 + s * 13; w.quader([Math.min(x1, x2), Math.max(x1, x2)], [0, h * .45], [zz, zz + 9], { w: 3 }); } w.quader([x - b / 2, x + b / 2], [6, h], [z - t / 2, z + t / 2], { ohne: "", seite: { l: R, r: R }, deko: { o: [feld(12, 12, b - 24, t - 24, WEISS, 3), { p: bogen(28, 28, 8, 8, 0, 360, 12), zu: true, fuell: D, w: 3 }] } }); };
    const elko = (x, z, r, h) => w.walze(x, z, r, 0, h, { w: 5, dekoO: [lin([[x - r * .6, h, z], [x + r * .6, h, z]], 4), lin([[x, h, z - r * .6], [x, h, z + r * .6]], 4)] }).walze(x, z, r + 2.5, h * .86, h * .93, { w: 4, fuell: R });
    const wid = (x, z, q) => { const Q = (a, b, y0, y1, c, o) => q ? w.quader([x + a, x + b], [y0, y1], [z - c, z + c], o) : w.quader([x - c, x + c], [y0, y1], [z + a, z + b], o); Q(-30, 30, 7, 27, 10, { ohne: "" }); for (const [a, b] of [[-20, -14], [-7, -1], [14, 20]]) Q(a, b, 6, 28, 11, { fuell: D, ohne: "", w: 3 }); Q(-42, -39, 0, 18, 1.5, { w: 3 }); Q(39, 42, 0, 18, 1.5, { w: 3 }); };
    const spule = (x, z) => { for (let k = 0; k < 6; k++) w.walze(x, z, 27, 6 + k * 13, 15 + k * 13, { w: 4 }); w.walze(x, z, 17, 0, 96, { fuell: R }); };
    elko(-96, 60, 34, 130); chip(150, 70, 130, 200, 40); elko(-190, 150, 42, 190); wid(-90, 210, 0); elko(84, 262, 26, 96); chip(-150, 340, 120, 160, 46); wid(78, 372, 0); elko(230, 330, 40, 170); spule(-70, 520); elko(40, 640, 30, 118);
    chip(250, 700, 150, 220, 52); wid(-10, 740, 1); chip(-130, 760, 150, 220, 42); elko(56, 850, 26, 150); wid(206, 868, 0); elko(-10, 985, 32, 132); spule(210, 1010); elko(-160, 960, 44, 210); chip(110, 1190, 150, 170, 60); elko(-180, 1180, 34, 110); wid(-20, 1290, 0); elko(20, 1390, 38, 180); chip(-240, 1380, 160, 230, 46); wid(-160, 1480, 0); spule(-20, 1520); chip(150, 1540, 180, 160, 50); elko(-180, 1610, 36, 150); elko(110, 1700, 30, 104); elko(-130, 1750, 30, 128); chip(260, 1760, 140, 160, 60); chip(-280, 1790, 130, 170, 50);
    /* Am Ende der Bahn: eine Wand mit Tür */
    const Z = ZT + 12, T = 38, H1 = 124; w.quader([-150, -T], [0, 236], [Z, Z + 16]).quader([T, 150], [0, 236], [Z, Z + 16]).quader([-T, T], [H1, 236], [Z, Z + 16]); w.flaeche([[-90, 0, Z + 80], [90, 0, Z + 80], [90, 160, Z + 80], [-90, 160, Z + 80]], { fuell: INK, w: 0 });
  });
  const da = 150, pz = bahn(f, [[0, 260], [20, 330], [118, LG - 200], [da, LG]]), steigt = weich((f - da) / 14), GO = [0, 176, ZT + 6], mehr = [];
  /* Impuls: ein grünes Stück Leitung, das der Kamera vorausläuft */
  if (steigt < 1) mehr.push([plus([auf(pz)[0], 14, auf(pz)[1]], [0, 0, 0]), K => { const p = []; for (let k = 0; k <= 12; k++) { const s = pz - 120 * (1 - steigt) * (1 - k / 12), q = auf(s); if (steigt === 0 || k === 12) p.push([q[0], .6, q[1]]); } p.push([p[p.length - 1][0], .6 + steigt * 150, ZT * 0 + p[p.length - 1][2] + (steigt ? 5 : 0)]); const e = K.p(p[p.length - 1]); return K.linie(p, 30) + K.linie(p, 20, GRUEN) + `<circle cx="${zahl(e[0])}" cy="${zahl(e[1])}" r="${zahl(11 * e[2])}" fill="${GRUEN}"${stift(K.w(e[2]))}/>`; }]);
  /* Klingel über der Tür */
  const la = f - da - 13, laut = la > 0 && la < 40, zi = laut ? Math.sin(la * 2.2) * 2.2 : 0;
  mehr.push([GO, K => { const H0 = 126, kr = (x, y, r, fu) => { const [a, b, m] = K.p([GO[0] + x, GO[1] + y, GO[2]]); return `<circle cx="${zahl(a)}" cy="${zahl(b)}" r="${zahl(r * m)}" fill="${fu}"${stift(K.w(m))}/>`; }; let g = K.linie([[0, H0, GO[2]], GO], 5) + kr(zi, 0, 27, WEISS) + kr(zi, 0, 9, la > 0 ? GRUEN : WEISS) + K.linie([[40, GO[1] + 24, GO[2]], [28 + Math.abs(zi) * 1.6, GO[1] + 9, GO[2]]], 7) + kr(27 + Math.abs(zi) * 1.6, 8, 5, INK); if (laut && Math.floor(la / 3) % 2 === 0) for (const s of [-1, 1]) for (const a of [-32, 0, 32]) if (s < 0 || a < -10) g += K.linie([39, 52].map(r => [s * r * Math.cos(a * RAD), GO[1] - r * Math.sin(a * RAD), GO[2]]), 6); return g; }]);
  /* Tür geht nach innen auf, draußen steht jemand mit einem Paket */
  const auf1 = bahn(f, [[182, 0], [206, 104], [216, 98], [224, 100]]), Z = ZT + 12; mehr.push([[-30, 60, Z - 3 - (auf1 > 1 ? 12 : 0)], K => { const c = Math.cos(auf1 * RAD), s = Math.sin(auf1 * RAD), w2 = new Welt(); w2.bei({ T: p => [-38 + p[0] * c + p[2] * s, p[1], Z + 2 - p[0] * s + p[2] * c] }, w => w.quader([0, 76], [0, 124], [0, 5], { ohne: "", deko: { v: [feld(12, 66, 52, 44), feld(12, 12, 52, 42), { p: bogen(68, 60, 3.4, 3.4, 0, 360, 8), zu: true, fuell: INK, w: 1 }], h: [feld(12, 66, 52, 44), feld(12, 12, 52, 42)] } })); return w2.malen(K); }]);
  if (f > 180) { const o = [4, 0, Z + 44], wk = weich((f - 206) / 12); mehr.push([plus(o, [0, 14, 0]), K => mensch(K, o, { blick: 6, wer: "bommelmuetze", lid: MENSCH.lid(f, 4), mund: f > 204 ? "froh" : "ruhig", arme: [{ winkel: [26, 78], hand: "locker", haelt: true }, { von: { winkel: [6, 18] }, nach: { winkel: [128 + 12 * Math.sin(f / 3.6) * (1 - weich((f - 236) / 10)), 34] }, t: wk, hand: "offen" }], ding: (st, g) => { const h = st.haende[0]; return `<path d="M${r1(h[0] - 9 * g)},${r1(h[1] - 13 * g)}h${r1(27 * g)}v${r1(20 * g)}h${r1(-27 * g)}Z" fill="#fff"${stift(5)}/><path d="M${r1(h[0] + 1 * g)},${r1(h[1] - 13 * g)}v${r1(20 * g)}m${r1(7 * g)},0v${r1(-20 * g)}" fill="none"${stift(3.5)}/>`; } })]); }
  /* Kamera: Tiefflug auf der Bahn, legt sich in die Kurven, steigt vor der Tür */
  const ks = bahn(f, [[0, -40], [20, 80], [118, LG - 470], [da, LG - 330], [190, LG - 262], [232, LG - 226]]), o = glatt(ks), v = glatt(ks + 200), q = glatt(ks + 330), end = weich((f - 120) / 50), kurve = (q[0] - v[0]) - (v[0] - o[0]);
  const ort = [o[0], bahn(f, [[0, 210], [44, 62], [120, 50], [170, 92], [232, 100]]), o[1]], ziel = mix([v[0], bahn(f, [[0, 20], [44, 34]]), v[1]], [0, 112, ZT], end);
  return w.malen(auge({ ort, ziel, roll: klemm(kurve * -.11, -14, 14) * (1 - end) }, { F: 1050, mass: 3.4 }), mehr);
});

/* ---- 620 Tabelle wird Stadt ---- */
/* Ziffern als Striche: Kasten 1 breit, 1,6 hoch, Mitte im Ursprung */
const bogen = (x, y, rx, ry, a, b, n = 9) => Array.from({ length: n + 1 }, (_, i) => { const w = mische(a, b, i / n) * RAD; return [x + rx * Math.cos(w), y + ry * Math.sin(w)]; });
const ZIFFER = [[bogen(0, 0, .5, .8, 90, 450, 18)], [[[-.35, .45], [.1, .8], [.1, -.8]]], [[...bogen(0, .35, .48, .45, 170, -35, 9), [-.5, -.8], [.5, -.8]]], [[...bogen(-.03, .4, .45, .4, 150, -90, 9), ...bogen(-.03, -.4, .5, .4, 90, -150, 9)]], [[[.2, -.8], [.2, .8], [-.5, -.3], [.5, -.3]]],
  [[[.42, .8], [-.36, .8], [-.42, .1], ...bogen(0, -.28, .48, .52, 125, -140, 10)]], [[[.3, .8], [-.3, .15], ...bogen(0, -.32, .48, .48, 150, -210, 14)]], [[[-.5, .8], [.5, .8], [-.12, -.8]]], [bogen(0, .4, .4, .4, -90, 270, 14), bogen(0, -.4, .5, .4, 90, 450, 14)], [[[-.3, -.8], [.3, -.15], ...bogen(0, .32, .48, .48, -30, 330, 14)]]];
const ziffer = (z, x, y, h, w = 6) => ZIFFER[z].map(l => lin(l.map(p => [x + p[0] * h / 1.6, y + p[1] * h / 1.6]), w));
const p64tabelle = film("p64ta", 237, function (f, R, D) {
  const B = 230, G = [[3, 7, 2, 5, 8], [6, 4, 9, 3, 6], [2, 8, 7, 6, 4], [5, 3, null, 8, 2]], sp = 5, ze = 4, X = i => (i - 2.5) * B, Z = j => (j - 2) * B, rand = 34, w = new Welt();
  /* Das Blatt mit den Zellen; die Kopfzeile bleibt flach */
  const zellen = []; for (let j = 0; j <= ze; j++) zellen.push(lin([[0, j * B], [sp * B, j * B]], 4)); for (let i = 0; i <= sp; i++) zellen.push(lin([[i * B, 0], [i * B, ze * B + 90]], 4));
  const an = haus(klemm((f - 182) / 12, 0, 1)); if (an > 0) { const m = [2.5 * B, 0.5 * B], h = (B / 2 - rand) * an; zellen.push(feld(m[0] - h, m[1] - h, 2 * h, 2 * h, GRUEN, 5)); }
  for (let i = 0; i < sp; i++) zellen.push(feld(i * B + 46, ze * B + 34, 138, 24, R, 3));
  w.trenne([0, 0, 0], [1, 0, 0], [0, 0, 1]); w.quader([X(0), X(sp)], [-14, 0], [Z(0), Z(ze) + 90], { deko: { o: zellen }, seite: { r: R } });
  /* jede Zahl wird ein Haus; die Zahl steht auf dem Dach */
  for (let j = 0; j < ze; j++) for (let i = 0; i < sp; i++) {
    const q = G[j][i]; if (q === null) continue; const zr = ze - 1 - j, x0 = X(i) + rand, z0 = Z(zr) + rand, b = B - 2 * rand, ab = 34 + (Math.abs(i - 2) + Math.abs(zr - 1.5)) * 5, t = klemm((f - ab) / 34, 0, 1), h = q * 44 * (t < 1 ? haus(t) + .07 * Math.sin(t * PI2 * 1.2) * (1 - t) * (t > .25 ? 1 : 0) : 1);
    if (h < 1) { w.flaeche([[x0, .3, z0], [x0 + b, .3, z0], [x0 + b, .3, z0 + b], [x0, .3, z0 + b]], { innen: [x0, -9, z0], w: 0, fuell: "none", deko: ziffer(q, 0, 0, 96, 8).map(l => ({ ...l, p: l.p.map(p => [x0 + b / 2 + p[0], .3, z0 + b / 2 + p[1]]) })) }); continue; }
    const fenster = s => { const l = []; for (let k = 0; k < q; k++) { const y = h - 44 * (k + 1) + 8; if (y < (k === q - 1 ? 2 : -30)) continue; for (let m = 0; m < 3; m++) { if (k === q - 1 && m === 1) { l.push(feld(b / 2 - 15, 0, 30, Math.min(38, y + 32), R, 3)); continue; } if (y > 0) l.push(feld(20 + m * 46, y, 28, 24, zufall(i * 91 + j * 17 + k * 5 + m + s * 7) > .72 ? D : "#fff", 3)); } } return l; };
    w.quader([x0, x0 + b], [0, h], [z0, z0 + b], { seite: { r: R, l: "#fff" }, deko: { o: ziffer(q, b / 2, b / 2, 96, 8), v: fenster(1), r: fenster(2), l: fenster(3), h: fenster(4) } });
  }
  /* Die Figur kommt die Straße entlang und bleibt vor dem leeren Feld stehen */
  const ab = 70, S = geht(f, { von: [X(1) + 75, 0, Z(1)], bis: [0, 0, Z(1)], ab, takt: 10, schritt: 26 }), da = S.ende, wohin = f > da + 4;
  let q = { ...S, blick: 90 };
  if (f >= da) { const kr = weich((f - da - 26) / 14); q = { blick: mische(90, 12, weich((f - da) / 12)), arme: [{ winkel: [4, 14] }, kr > 0 ? { von: { winkel: [4, 14] }, nach: { winkel: [62, 138] }, t: kr, hand: "offen" } : { winkel: [4, 14] }] }; }
  w.person(S.ort, { ...q, wer: "dutt", lid: MENSCH.lid(f, 3), kopf: { neig: 7 * weich((f - da - 10) / 12) }, augen: wohin ? "gross" : "punkt", brauen: wohin ? "hoch" : "keine", mund: f > da + 20 ? "schief" : "ruhig" });
  /* Kamera: senkrecht darüber, dann kippt sie und fährt vor der ersten Reihe mit, bis die Lücke kommt */
  const hx = bahn(f, [[70, X(1) + 20], [da, 0]]), t1 = weich((f - 22) / 66), hin = [hx * .9, 62 - 26 * weich((f - 84) / 90), Z(1) - 30], r = mische(1375, bahn(f, [[86, 760], [da + 6, 590], [da + 40, 455]]), t1), nw = mische(90, bahn(f, [[86, 30], [da, 14], [da + 40, 15]]), t1), dr = bahn(f, [[22, 0], [88, 26], [da, -10], [da + 40, -12]]);
  const z0 = [0, 0, 45], ziel = mix(z0, hin, t1), c = Math.cos(nw * RAD), K = auge({ ort: [ziel[0] - Math.sin(dr * RAD) * c * r, ziel[1] + Math.sin(nw * RAD) * r, ziel[2] - Math.cos(dr * RAD) * c * r], dreh: dr, neig: -nw }, { F: 1300, mass: 2.4 });
  return w.malen(K);
});

/* ---- 621 Murmelbahn durchs Amt ---- */
const p64murmel = film("p64mu", 273, function (f, R, D, S) {
  const r = 11;
  const B = S.B || (S.B = (() => {
    /* Bahn als Punkte: gerade Stücke sind Lineale, Bögen sind gebogene Schienen */
    const bogenB = (m, ra, a, b, y0, y1) => Array.from({ length: 13 }, (_, i) => { const w = mische(a, b, i / 12) * RAD; return [m[0] + ra * Math.cos(w), mische(y0, y1, i / 12), m[1] + ra * Math.sin(w)]; });
    const teil1 = [[[0, 430, -40], [0, 392, 380]], bogenB([150, 380], 150, 180, 90, 392, 374), [[150, 374, 530], [420, 344, 530]], bogenB([420, 400], 130, 90, 0, 344, 328), [[550, 328, 400], [550, 308, 262]]];
    const teil2 = [[[550, 96, 20], [550, 78, -190]], [[550, 78, -190], [550, 66, -350]], bogenB([420, -350], 130, 0, -90, 66, 52), [[420, 52, -480], [262, 40, -480]]];
    const zug = t => t.flat().filter((p, i, a) => !i || Math.hypot(...plus(p, a[i - 1], -1)) > .5), roll = (t, v0, ab) => { const p = zug(t), y0 = p[0][1], aus = []; let i = 0, u = 0; for (let n = 0; n < 400 && i < p.length - 1; n++) { const l = Math.hypot(...plus(p[i + 1], p[i], -1)), q = mix(p[i], p[i + 1], u / l); aus.push(q); u += Math.sqrt(v0 * v0 + 3.1 * (y0 - q[1])) * weich((n + ab) / 10); while (i < p.length - 1) { const m = Math.hypot(...plus(p[i + 1], p[i], -1)); if (u < m) break; u -= m; i++; } } return aus; };
    const ruhe = Array.from({ length: 16 }, () => teil1[0][0]), a = roll(teil1, 3, 1), stufen = [[550, 308, 262], [550, 252, 196], [550, 192, 136], [550, 132, 76], [550, 96, 14]], hops = []; stufen.slice(1).forEach((q, i) => { const p = stufen[i], n = i ? 11 : 8, h = i ? 20 : 2; for (let k = 1; k <= n; k++) { const t = k / n; hops.push([p[0], mische(p[1], q[1], t * t) + (i ? 4 * h * t * (1 - t) : 0) + (i ? (mische(p[1], q[1], t) - mische(p[1], q[1], t * t)) * -.0 : 0), mische(p[2], q[2], t)]); } });
    const b = roll(teil2, 9.6, 30), alle = [...ruhe, ...a, ...hops, ...b]; let wg = 0; const weg = alle.map((p, i) => i ? wg += Math.hypot(...plus(p, alle[i - 1], -1)) : 0); return { teil1, teil2, alle, weg, luecke: ruhe.length + a.length + hops.length + b.findIndex(p => p[2] < -176), schluss: alle.length, hops0: ruhe.length + a.length };
  })());
  const schiene = (w, p, lineal, ende = [true, true]) => { const n = p.length, seite = p.map((q, i) => { const d = eins(plus(p[Math.min(i + 1, n - 1)], p[Math.max(i - 1, 0)], -1)), s = eins(kreuz([0, 1, 0], d)); return s; }), P = (i, s, h) => plus(plus(p[i], seite[i], s), [0, 1, 0], h);
    for (let i = 0; i < n - 1; i++) { const k0 = i === 0 && ende[0], k1 = i === n - 2 && ende[1], l = Math.hypot(...plus(p[i + 1], p[i], -1)), deko = lineal ? Array.from({ length: Math.floor(l / 9) }, (_, k) => { const t = (k + .6) * 9 / l, a = mix(P(i, 14, 0), P(i + 1, 14, 0), t), b = mix(P(i, k % 5 ? 9 : 4, 0), P(i + 1, k % 5 ? 9 : 4, 0), t); return { p: [a, b], w: 2.6 }; }) : [lin([mix(P(i, -9, 0), P(i + 1, -9, 0), .5), mix(P(i, 9, 0), P(i + 1, 9, 0), .5)], 2.6)];
      w.flaeche([P(i, -15, 0), P(i + 1, -15, 0), P(i + 1, 15, 0), P(i, 15, 0)], { kanten: [true, k1, true, k0], deko, rueck: R, w: 4, rang: 1 }); for (const s of [-15, 15]) w.flaeche([P(i, s, -5), P(i + 1, s, -5), P(i + 1, s, 8), P(i, s, 8)], { kanten: [true, k1, true, k0], w: 4, rang: n > 2 ? 2 : 0 }); } };
  const w = fest(S, "w", w => {
    w.quader([-150, 760], [-26, 0], [-680, 660], { rang: 0, seite: { v: R } });
    w.trenne([0, 0, 0], [1, 0, 0], [0, 0, 1]); B.teil1.forEach((p, i) => schiene(w, p, i % 2 === 0)); schiene(w, B.teil2[0], true); schiene(w, B.teil2[2], false); schiene(w, B.teil2[3], true);
    for (const [x, z] of [[0, 380], [0, -350], [0, 200]]) w.trenne([x, 0, z], [x + 1, 0, z], [x, 1, z]); for (const x of [150, 420]) w.trenne([x, 0, 0], [x, 0, 1], [x, 1, 0]);
    /* Stützen: Aktenstapel, Ordner, Schubladen */
    const stapel = (x, z, h, n) => { let y = 0, k = 0; while (y < h - 4) { const d = Math.min(h - y, 26 + 16 * zufall(n + k)), a = (zufall(n * 3 + k) - .5) * 18; w.bei({ ort: [x, y, z], dreh: a }, w => k % 2 ? w.quader([-46, 46], [0, d], [-34, 34], { w: 4, rang: 3, deko: { v: [feld(12, d * .2, 34, d * .6, WEISS, 3), { p: bogen(74, d / 2, 6, 6, 0, 360, 9), zu: true, fuell: WEISS, w: 3 }] }, seite: { v: R, h: R } }) : w.quader([-44, 44], [0, d], [-32, 32], { w: 4, rang: 3, deko: { v: [1, 2, 3, 4].map(q => lin([[0, d * q / 5], [88, d * q / 5]], 1.5)), h: [1, 2, 3, 4].map(q => lin([[0, d * q / 5], [88, d * q / 5]], 1.5)), l: [1, 2, 3, 4].map(q => lin([[0, d * q / 5], [64, d * q / 5]], 1.5)), r: [1, 2, 3, 4].map(q => lin([[0, d * q / 5], [64, d * q / 5]], 1.5)) } })); y += d; k++; } };
    stapel(0, 20, 418, 1); stapel(0, 340, 390, 30); stapel(120, 500, 372, 60); stapel(330, 530, 348, 90); stapel(520, 470, 328, 120); stapel(550, -140, 76, 150); stapel(540, -400, 58, 200); stapel(380, -480, 44, 230);
    /* Schrank mit Schubladen, jede weiter offen als die darüber; oben stehen Karteikarten */
    w.quader([486, 614], [0, 300], [236, 330], { w: 5 }); [[252, 160], [192, 100], [132, 40]].forEach(([y, z]) => w.quader([492, 608], [y - 54, y], [z, 236], { w: 4, deko: { v: [feld(40, 18, 36, 18, WEISS, 3), lin([[48, 8], [68, 8]], 5)], o: Array.from({ length: Math.floor((236 - z) / 9) }, (_, k) => lin([[8, 5 + k * 9], [108, 5 + k * 9]], 2)) } }));
    /* Zielkorb */
    w.quader([150, 262], [0, 6], [-524, -436], { w: 4 }).quader([146, 150], [0, 34], [-526, -434], { w: 4 }).quader([150, 262], [0, 34], [-528, -524], { w: 4 }).quader([150, 262], [0, 34], [-436, -432], { w: 4 }).quader([258, 262], [0, 22], [-524, -436], { w: 4 });
    /* das fehlende Stück liegt zerbrochen darunter */
    for (const [x, z, a, l] of [[590, -250, 24, 60], [520, -290, -50, 52]]) w.bei({ ort: [x, 0, z], dreh: a }, w => w.quader([-15, 15], [0, 4], [-l / 2, l / 2], { w: 4, rang: 3, deko: { o: Array.from({ length: Math.floor(l / 9) }, (_, k) => lin([[24, 5 + k * 9], [30, 5 + k * 9]], 2.4)) } }));
  });
  const n = B.alle.length, i = Math.min(f, n - 1), rest = Math.max(0, f - n + 1); let M = B.alle[i], fw = B.weg[i];
  if (rest > 0) { const t = klemm(rest / 7, 0, 1), aus = 62 * (1 - Math.exp(-rest / 7)); M = [262 - aus, Math.max(6, 40 - 34 * t * t) + (rest > 7 ? Math.abs(Math.sin((rest - 7) * .5)) * 7 * Math.exp(-(rest - 7) / 5) : 0), -480]; fw += aus; }
  const vr = eins(plus(B.alle[Math.min(i + 2, n - 1)], B.alle[Math.max(Math.min(i, n - 3) - 2, 0)], -1)), mitte = plus(M, [0, 1, 0], r);
  const mehr = [[mitte, K => { const [x, y, m] = K.p(mitte), h = eins([vr[0], 0, vr[2]]), ph = fw / r; let g = `<circle cx="${zahl(x)}" cy="${zahl(y)}" r="${zahl(r * m)}" fill="${GRUEN}"${stift(K.w(m, 6))}/>`; const zk = eins(plus(K.ort, mitte, -1)), q = eins(kreuz([0, 1, 0], h)); for (let k = 0; k < 3; k++) { const a = ph + k * PI2 / 3, d = plus(plus(h.map(e => e * Math.sin(a) * .92), [0, 1, 0], Math.cos(a) * .92), q, .38 * (k - 1)), s = mal(d, zk); if (s < .25) continue; const [a1, b1] = K.p(plus(mitte, d, r * .8)), wi = Math.atan2(b1 - y, a1 - x) / RAD; g += `<ellipse cx="${zahl(a1)}" cy="${zahl(b1)}" rx="${zahl(r * .27 * m * s)}" ry="${zahl(r * .27 * m)}" transform="rotate(${r1(wi)} ${zahl(a1)} ${zahl(b1)})" fill="#fff"/>`; } return g; }]];
  /* Die Hand hält ein Lineal in die Lücke */
  let welt1 = w;
  const L = B.luecke, da = weich((f - L + 24) / 18);
  if (da > 0) { const G2 = B.teil2[1], lauf = f - L, last = lauf > 0 && lauf < 16 ? -5 * Math.sin(lauf / 16 * Math.PI) : 0, vs = [260 * (1 - da), -46 * (1 - da) + last, 0], p = [plus(G2[0], [0, .5, 4]), plus(G2[1], [0, .5, -4])].map(q => plus(q, vs)), mi = plus(mix(p[0], p[1], .5), [17, -2, 0]);
    /* Lineal und Bahn werden zusammen sortiert, damit die Murmel darüber rollt */
    welt1 = new Welt(); schiene(welt1, p, true); welt1.l = w.l.concat(welt1.l); const geht = weich((f - L - 16) / 16); if (geht < 1) mehr.push([plus(mi, [geht * 420, -9, 0]), K => { const [x, y, m] = K.p(plus(mi, [geht * 420, -20 * geht, 0])); return handZeichnen({ haltung: "greift", ansicht: "ruecken", x, y, g: .17 * m, dreh: 96, an: "daumen", strich: K.w(m, 6), arm: 2400 }).ganz; }]); }
  if (f > 190) { const o = [196, 0, -386]; mehr.push([plus(o, [0, 14, 0]), K => mensch(K, o, { blick: 18, wer: "lockenmaehne", lid: MENSCH.lid(f, 2), mund: rest > 6 ? "froh" : "ruhig", augen: rest > 4 ? "froh" : "gross", arme: [{ winkel: [20, 50] }, { winkel: [20, 50] }], kopf: { neig: 6 } })]); }
  /* Kamera: erst die ganze Bahn, dann hinter der Murmel her */
  const an = e => { let a = [0, 0, 0]; for (let k = -6; k <= 6; k++) a = plus(a, B.alle[klemm(Math.round(e + k * 2), 0, n - 1)], 1 / 13); return a; }, h0 = an(f - 15), v0 = an(f + 9), ri = eins(plus(v0, h0, -1));
  const hb = Math.sin(klemm((i - B.hops0 + 14) / 46, 0, 1) * Math.PI); let o = plus(plus(h0, [ri[0], 0, ri[2]], -56 + 34 * hb), [0, 74 + 34 * hb, 0]), z = plus(v0, [0, -4, 0]); const st = 1 - weich((f - 4) / 30), en = weich((f - n + 26) / 40);
  o = mix(o, [-470, 640, -640], st); z = mix(z, [270, 190, 60], st); o = mix(o, [330, 250, -800], en); z = mix(z, [330, 34, -400], en);
  const zk = plus(o, mitte, -1); mehr[0][0] = plus(mitte, eins([zk[0], 0, zk[2]]), r);   /* die Murmel liegt auf dem Stück, das ihr zum Betrachter hin am nächsten ist */
  return welt1.malen(auge({ ort: o, ziel: z }, { F: 1150, mass: 3.4 }), mehr);
});

/* ---- 622 Den Aktenturm hinauf ---- */
const p64turm = film("p64tu", 246, function (f, R, D, S) {
  const LAGE = 58, N = 25, oben = N * LAGE, breit = i => 150 - 2.2 * i, dr = i => (zufall(i * 5 + 1) - .5) * 26 + i * 7, vx = i => (zufall(i * 5 + 2) - .5) * 26, vz = i => (zufall(i * 5 + 3) - .5) * 26;
  /* Absätze, auf denen jemand steht: hier ragt ein Ordner weit heraus. Richtung in Grad um den Turm */
  const abs = [[4, 28], [11, 318], [13, 336]], ort = (g, r, y) => [Math.sin(g * RAD) * r, y, -Math.cos(g * RAD) * r];
  const w = fest(S, "w", w => {
    w.quader([-240, 240], [-16, 0], [-240, 240], { w: 5, deko: { o: [40, 60, 80, 100, 120].map(k => ({ p: bogen(240, 240, 110 + k, 110 + k, 0, 360, 24), w: 2 })) }, seite: { v: R } });
    for (let i = 0; i < N; i++) { const b = breit(i), t = b * .78, y = i * LAGE, art = i % 5 === 2 ? 1 : i % 7 === 4 ? 2 : 0;
      w.bei({ ort: [vx(i), y, vz(i)], dreh: dr(i) }, w => {
        const blatt = l => Array.from({ length: 5 }, (_, k) => lin([[4, 9 + k * 9], [l - 4, 9 + k * 9]], 1.6));
        const ruecken = [feld(14, 10, 44, 38, WEISS, 3), lin([[22, 34], [50, 34]], 3), lin([[22, 24], [44, 24]], 3), { p: bogen(2 * b - 34, 29, 11, 11, 0, 360, 12), zu: true, fuell: WEISS, w: 4 }];
        if (art === 0) w.quader([-b, b], [0, 5], [-t, t], { w: 4 }).quader([-b + 6, b - 5], [5, LAGE - 5], [-t + 5, t - 5], { w: 4, deko: { v: blatt(2 * b - 11), h: blatt(2 * b - 11), r: blatt(2 * t - 10) } }).quader([-b, b], [LAGE - 5, LAGE], [-t, t], { w: 4 }).quader([-b - 4, -b + 6], [0, LAGE], [-t, t], { w: 4, deko: { l: ruecken.map(e => ({ ...e, p: e.p.map(q => [q[0] * t / b, q[1]]) })) } });
        else if (art === 1) w.quader([-b, b], [0, LAGE], [-t, t], { deko: { v: ruecken, h: ruecken }, seite: { v: R, h: R }, w: 4 });
        else w.quader([-b, b], [0, LAGE], [-t, t], { w: 4, deko: { v: [feld(b - 46, 14, 92, 30, WEISS, 3), feld(b - 14, 4, 28, 7, D, 3)], h: [feld(b - 46, 14, 92, 30, WEISS, 3)], r: [feld(12, 8, 2 * t - 24, 42, WEISS, 3), lin([[t - 16, 30], [t + 16, 30]], 5)], l: [feld(12, 8, 2 * t - 24, 42, WEISS, 3), lin([[t - 16, 30], [t + 16, 30]], 5)] } });
      }); }
    for (const [i] of abs) w.trenne([0, i * LAGE, 0], [1, i * LAGE, 0], [0, i * LAGE, 1]);
    for (const [i, g] of abs) w.bei({ ort: ort(g, 170, i * LAGE - 12), dreh: -g }, w => w.quader([-88, 88], [0, 12], [-56, 60], { w: 4, ohne: "", seite: { v: R } }));
    /* Basislager: Zelt und Fähnchen auf dem ersten Absatz */
    const [zi, zg] = abs[0]; w.bei({ ort: ort(zg, 170, zi * LAGE), dreh: -zg }, w => {
      const h = 78, q = 44; for (const s of [-1, 1]) w.flaeche([[-6 + s * q, 0, -46], [-6, h, -46], [-6, h, 34], [-6 + s * q, 0, 34]], { rueck: R });
      w.flaeche([[-6 - q, 0, 34], [-6 + q, 0, 34], [-6, h, 34]]); w.flaeche([[-6 - q, 0, -46], [-6 - 12, 0, -46], [-6, h, -46]]); w.flaeche([[-6 + q, 0, -46], [-6 + 16, 0, -46], [-6, h, -46]]);
      w.linie([[-78, 0, -40], [-78, 60, -40]], 4); w.flaeche([[-78, 60, -40], [-50, 52, -40], [-78, 42, -40]], { fuell: D, w: 3 }); });
    /* Gipfel: ein Schreibtisch mit Lampe. Die unsichtbare Fläche trennt ihn vom Turm */
    w.trenne([-1, oben + .1, 0], [1, oben + .1, 0], [0, oben + .1, 1]);
    w.bei({ ort: [0, oben, 0], dreh: 0 }, w => { w.quader([-52, 52], [38, 43], [-34, 14]); for (const [x, z] of [[-50, -32], [45, -32], [-50, 8], [45, 8]]) w.quader([x, x + 5], [0, 38], [z, z + 5], { w: 4 }); w.quader([-14, 20], [43, 44.5], [-28, -4], { w: 4, rang: 2, deko: { o: [lin([[5, 19], [27, 19]], 2.5), lin([[5, 15], [22, 15]], 2.5), { p: [[14, 3], [30, 3], [30, 10], [14, 10]], zu: true, fuell: GRUEN, w: 3 }] } });
      w.quader([-48, -34], [43, 54], [-20, -4], { w: 4, rang: 2 }).quader([-46, -36], [54, 62], [-18, -6], { w: 4, rang: 2 }); w.linie([[40, 43, 0], [44, 72, 4], [28, 86, -4]], 5); w.walze(26, -6, 11, 74, 87, { r2: 5, n: 10, w: 4, boden: true, rang: 2, fuell: INK }); });
  });
  /* Kamera: Schraube um den Turm */
  const da = 196, t = klemm(f / da, 0, 1), s = t < .5 ? 2 * t * t * .5 + t * .5 : 1 - (1 - t) ** 2 * 1 - (1 - t) * .5, u = mische(t, s, .7), gr = mische(62, -360, u), hoehe = mische(120, oben + 74, bahn(t, [[0, 0], [.12, .06], [.5, .47], [.62, .57], [1, 1]])), rr = bahn(f, [[0, 760], [40, 620], [130, 560], [da, 470], [da + 34, 222]]);
  const ziel = [0, hoehe - 12 * t, 0], K = auge({ ort: plus(ort(gr, rr, hoehe), [0, 1, 0], bahn(f, [[0, 60], [110, 10], [160, -10], [da + 10, 58], [da + 34, 66]])), ziel, roll: 5 * Math.sin(t * Math.PI) }, { F: 1300, mass: 2.4 });
  const mehr = [], p = (o, q) => mehr.push([plus(o, [0, 1, 0], 14), K => mensch(K, o, q)]);
  if (f < 80) { const [i, g] = abs[0], o = ort(g + 23, 196, i * LAGE); p(o, { blick: g + mische(-60, 60, weich((f - 8) / 26)), wer: "bommelmuetze", lid: MENSCH.lid(f, 6), arme: [{ winkel: [4, 14] }, { von: { winkel: [4, 14] }, nach: { winkel: [118 + 14 * Math.sin(f / 4.2), 32], hand: "offen" }, t: weich((f - 16) / 12) }], mund: "froh" }); }
  if (f > 50 && f < 175) { /* Seilschaft: oben zieht eine Person, unten stemmt sich eine zweite an der Wand hoch */
    const [i1, g1] = abs[1], [i2, g2] = abs[2], zug = .5 + .5 * Math.sin(f / 7), hoch = 14 + 7 * zug, A = ort(g2, 196, i2 * LAGE), B0 = ort(g1, 206, i1 * LAGE), B1 = B0;
    const h1 = plus(ort(g2 - 14, 206, i2 * LAGE), [0, 1, 0], 44 + 6 * zug), h2 = plus(ort(g1 + 9, 200, i1 * LAGE), [0, 1, 0], 74);
    p(A, { blick: g2 - 82, wer: "runde-brille", arme: [{ zu: h1, hand: "faust" }, { zu: plus(h1, [0, 1, 0], -7), hand: "faust" }], lehne: -8 - 6 * zug, mund: "gepresst", brauen: "tief", augen: "punkt" });
    p(B1, { blick: g1 + 100, wer: "lockenmaehne", arme: [{ zu: h2, hand: "faust" }, { zu: plus(h2, [0, 1, 0], 9), hand: "faust" }], kopf: { neig: -14 }, mund: "gerade", augen: "gross" });
    const kn = ort(g2 - 24, 224, i2 * LAGE + 2); mehr.push([kn, K => K.linie([h1, kn, h2], 5)]); }
  if (f > 130) { const k = f - da, sieht = weich((k - 2) / 10), ruhig = 1 - weich((k + 8) / 8), st = [-3 + 3.4 * Math.sin(f / 2.3) * ruhig, oben + 51, -4 + 1.4 * Math.sin(f / 3.1) * ruhig], hd = mix(st, [-27, oben + 66, -2], weich((k - 4) / 12));
    p([4, oben, 26], { blick: 0, wer: "dutt", lid: k < 0 ? .5 : MENSCH.lid(f, 8), kopf: { neig: 0, dy: mische(3, 0, sieht) }, augen: k > 3 ? "gross" : "punkt", seh: k > 3 ? [0, 0] : [-.2, .9], brauen: k > 3 ? "hoch" : "keine", mund: k > 5 ? "staunen" : "ruhig", arme: [{ zu: hd, hand: "faust", haelt: true }, { winkel: [30, 50] }], ding: (s, g) => { const h = s.haende[0]; return `<path d="M${r1(h[0] + 6 * g)},${r1(h[1] - 14 * g)}L${r1(h[0] - 1.5 * g)},${r1(h[1] + 6.5 * g)}" fill="none"${stift(3.4 * g)}/>`; } }); }
  /* Wolken: ab der Hälfte wird die Luft dünn */
  for (let i = 0; i < 15; i++) { const g = i * 137, y = 760 + i * 52 + 30 * zufall(i), r = 250 + 90 * zufall(i + 9), o = ort(g + f * .12, r, y); if (y > oben + 20 || Math.hypot(...plus(o, K.ort, -1)) < 300) continue; mehr.push([o, K => { const [x, z, m] = K.p(o); return NATUR.wolke(zahl(x), zahl(z), (110 + 60 * zufall(i + 3)) * m, { form: i % 3, strich: K.w(m) }); }]); }
  return w.malen(K, mehr);
});

/* ---- 623 Fahrt durchs Ohr ---- */
const p64ohr = film("p64oh", 264, function (f, R, D, S) {
  const griff = this.v === "handgriff", OHR = [-3, 80, 0], REIN = 62, RAUS = 172;
  /* Die Fahrt läuft gleichmäßig im Maßstab: u wächst beim Hineinfahren und nimmt beim Hinausfahren wieder ab; bei u = 0 füllt der Gehörgang das Bild */
  const u = f < 118 ? bahn(f, [[0, -1], [16, -1], [REIN, 0], [92, .72], [116, 1]]) : bahn(f, [[132, 1], [152, .72], [RAUS, 0], [204, -.86], [222, -.9]]), drin = u > 0;
  /* ---- im Kopf ---- z läuft in den Kopf hinein, der Gang endet bei z = 420 im Archiv */
  const innen = (v, k1) => {
    const w = fest(S, "w", w => {
      const ring = (z, r, i) => Array.from({ length: 14 }, (_, k) => { const a = k * PI2 / 14; return [Math.cos(a) * r + 26 * Math.sin(z / 95), 100 + Math.sin(a) * r * .92 + 12 * Math.sin(z / 70), z]; });
      for (let i = 0; i < 9; i++) { const z0 = -20 + i * 50, z1 = z0 + 50, a = ring(z0, i ? 88 - i * 1.5 : 96), b = ring(z1, 88 - (i + 1) * 1.5); for (let k = 0; k < 14; k++) { const j = (k + 1) % 14; w.flaeche([a[k], a[j], b[j], b[k]], { fuell: i % 2 ? R : D, w: 4, kanten: [true, false, true, false] }); } }
      /* rundes Archiv: zwölf Regale im Bogen, Fächer mit Kästen */
      const Q = 300, m = [0, 720], NN = 14; const ecke = i => { const a = mische(-128, 128, i / NN) * RAD; return [m[0] + Math.sin(a) * Q, m[1] + Math.cos(a) * Q]; };
      w.flaeche(Array.from({ length: 20 }, (_, i) => [m[0] + Q * 1.04 * Math.cos(i * PI2 / 20), 0, m[1] + Q * 1.04 * Math.sin(i * PI2 / 20)]), { innen: [0, -9, 720], w: 4, rang: -1, deko: [60, 120, 180, 240].map(r => ({ p: Array.from({ length: 21 }, (_, i) => [m[0] + r * Math.cos(i * PI2 / 20), 0, m[1] + r * Math.sin(i * PI2 / 20)]), w: 2 })) });
      for (let i = 0; i < NN; i++) { const a = ecke(i), b = ecke(i + 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = (x, y) => [mische(a[0], b[0], x / l), y, mische(a[1], b[1], x / l)], dk = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) { if (i === 7 && r === 4 && c === 0) continue; const x = 4 + c * (l - 6) / 4, y = 8 + r * 43, bb = (l - 6) / 4 - 3; dk.push({ p: [P(x, y), P(x + bb, y), P(x + bb, y + 36), P(x, y + 36)], zu: true, fuell: zufall(i * 31 + r * 7 + c) > .78 ? R : WEISS, w: 3.4 }, { p: [P(x + bb * .3, y + 24), P(x + bb * .7, y + 24)], w: 3 }, { p: [P(x + bb * .4, y + 11), P(x + bb * .6, y + 11)], w: 5 }); } w.flaeche([P(0, 0), P(l, 0), P(l, 312), P(0, 312)], { w: 5, deko: dk, kanten: [true, false, true, false] }); }
      /* Tritt mit Podest */
      for (let k = 0; k < 5; k++) w.quader([-92 + k * 30, -62 + k * 30], [0, 24 + k * 24], [905, 955], { w: 4 }); w.quader([58, 122], [0, 120], [905, 955], { w: 4, deko: { v: [lin([[0, 60], [64, 60]], 4)] } }); w.linie([[-92, 74, 903], [28, 170, 903], [122, 192, 903], [122, 120, 903]], 5);
      /* Stapel auf dem Boden, Stehlampe */
      w.quader([-200, -140], [0, 40], [820, 870], { w: 4, deko: { v: [1, 2, 3].map(k => lin([[0, k * 10], [60, k * 10]], 2)) } }).quader([-194, -150], [40, 64], [826, 864], { w: 4 }).quader([170, 220], [0, 30], [760, 800], { w: 4 });
    });
    const mehr = [], o = [86, 120, 930], fund = f >= 112, dre = weich((f - 112) / 12), such = [[70, [66, 204, 968]], [82, [106, 214, 968]], [90, [96, 178, 968]], [100, [44, 206, 968]], [110, [36, 201, 962]]], hd = bahn(f, such);
    const zeigt = plus(o, [-2, 37, -30]), karte = f < 100 ? null : mix([30, 200, 960], zeigt, weich((f - 104) / 18)), dk = -Math.cos(Math.PI * weich((f - 106) / 14));
    mehr.push([plus(o, [0, 14, 0]), K => mensch(K, o, { mass: .92, blick: mische(180, 366, dre), wer: "dutt", lid: MENSCH.lid(f, 7), augen: "gross", mund: "froh", kopf: { neig: 0 }, arme: karte ? [-1, 1].map(k => ({ zu: mix(k < 0 ? hd : plus(hd, [4, -8, 0]), plus(karte, [k * dk * 14, -5, 0]), weich((f - 100) / 5)), hand: "faust" })) : [{ zu: hd }, { winkel: [10, 30] }] })]);
    if (karte) mehr.push([plus(karte, [0, 0, -6]), K => { const [x, y, g] = K.p(karte), t = klemm((f - 104) / 16, 0, 1), b = 30 * g * mische(.55, 1.1, t) * Math.max(.12, Math.abs(Math.cos(Math.PI * weich((f - 106) / 14)))), h = 40 * g * mische(.55, 1.1, t), s = b / (30 * g); return `<g transform="translate(${zahl(x)} ${zahl(y)}) scale(${r1(g * 100) / 100})"><g transform="scale(${Math.round(s * 1000) / 1000} ${Math.round(h / g / 40 * 1000) / 1000})"><path d="M-15,-20H15V20H-15Z" fill="${GRUEN}"${stift(K.w(g) / g)}/>${f > 112 && griff ? `<path d="M-3,15V4L-9,-7" fill="none"${stift(3.4)}/><circle cx="-9.4" cy="-9" r="3.6" fill="#fff"${stift(1.1)}/><path d="M-10,15H5V9H-10Z" fill="#fff"${stift(1.1)}/><path d="M-3,-14Q7,-13 9.4,-2M9.8,-1.6l-5,-2.6M9.8,-1.6l2.6,-5" fill="none"${stift(1.5)}/>` : f > 112 ? `<circle cx="0" cy="3" r="10.5" fill="#fff"${stift(1)}/><path d="M-10.6,-1C-10,-14 10,-14 10.6,-1Z" fill="#fff"${stift(1)}/><circle cx="0" cy="-13.4" r="3" fill="#fff"${stift(1)}/><circle cx="-3.4" cy="4" r="1.3"/><circle cx="3.4" cy="4" r="1.3"/><path d="M-3.6,8.4Q0,11 3.6,8.4" fill="none"${stift(1)}/>` : ""}</g></g>`; }]);
    const cz = bahn(v, [[0, -92], [.35, 150], [.72, 420], [1, 640]]), K = auge({ ort: [26 * Math.sin(cz / 95) * (1 - weich((v - .5) * 3)) + 60 * weich((v - .6) / .4), 100 + bahn(v, [[0, 0], [.5, 10], [1, 62]]), cz], ziel: [mische(20 * Math.sin((cz + 120) / 95), 64, weich((v - .3) / .5)), bahn(v, [[0, 100], [.6, 130], [1, 166]]), cz + 300] }, { F: 1150, mass: 3 });
    return w.malen(k1 ? k1(K) : K, mehr);
  };
  if (drin) return innen(u);
  /* ---- draußen ---- zwei Menschen begegnen sich, und der Name fällt nicht ein */
  const t = -u, zur = f > 118, weg = mische(0, zur ? 1 : 1, t), dist = 15.5 + 9 * Math.exp(weg * Math.log(zur ? 25 : 23)) , licht = f > 188, auf = weich((f - 188) / 10);
  const dr = 0, mit = mix([OHR[0], OHR[1], 0], [34, 55, 0], weich((t - .35) / .6)), ort = [mit[0] + Math.sin(dr * RAD) * dist, mit[1] + 14 * weich(t * 1.4 - .4), -Math.cos(dr * RAD) * dist], K = auge({ ort, ziel: mit }, { F: 1300, mass: 4.2 });
  const gruss = 1 - weich((f - 20) / 14), druck = weich((f - 192) / 14), hand = [34, 54 + 3.4 * Math.sin((f - 206) / 2.6) * weich((f - 206) / 5) * (1 - weich((f - 226) / 12)), 0];   /* beide geben die rechte Hand: links ist es der nahe Arm, rechts der ferne */
  const A = mensch(K, [0, 0, 0], { blick: 90, wer: griff ? "schirmmuetze" : "", lid: MENSCH.lid(f, 3), augen: licht ? "froh" : "punkt", brauen: licht ? "hoch" : f > 6 ? "sorge" : "keine", mund: licht ? "lachen" : "schief", seh: licht ? [0, 0] : [.2, -.8], kopf: { neig: 0 }, arme: [{ von: { winkel: [4, 14] }, nach: griff ? { winkel: [54, 92 + 5 * Math.sin(f / 4)], hand: "zeigen" } : { zu: hand, hand: "offen" }, t: druck, ...(griff && druck > .4 ? { hand: "zeigen" } : {}) }, { von: { winkel: [44, 128], hand: "offen" }, nach: { winkel: [4, 14] }, t: auf }] });
  const BB = mensch(K, [69, 0, 0], { blick: 270, wer: griff ? "pferdeschwanz" : "bommelmuetze", lid: MENSCH.lid(f, 9), mund: licht && f > 196 ? "lachen" : "froh", augen: "punkt", arme: [{ von: { winkel: [4, 14] }, nach: griff ? { winkel: [4, 14] } : { zu: plus(hand, [1, -1, 0]), hand: "offen" }, t: druck }, griff ? { winkel: [4, 14] } : { von: { winkel: [4, 14] }, nach: { winkel: [96 + 9 * Math.sin(f / 4) * gruss, 34], hand: "offen" }, t: gruss }] });
  /* das Ohr: Muschel mit zwei Bögen, in der Mitte der Gehörgang; dreht sich mit dem Kopf */
  const [x, y, g] = K.p([OHR[0], OHR[1], -15]), c = Math.cos(dr * RAD), q = (a, b) => `${zahl(x + a * g * c)},${zahl(y - b * g)}`, lw = K.w(g, 5), rho = 1.55 * g;
  let ohr = `<path d="M${q(2.8, 1.2)}C${q(3.6, 5.6)} ${q(-1, 7.6)} ${q(-3.6, 5)}C${q(-6, 2.4)} ${q(-4.2, -1.4)} ${q(-2.4, -3.4)}C${q(-1, -5)} ${q(1.4, -5.6)} ${q(2, -3.4)}C${q(2.3, -2.2)} ${q(1.4, -1.6)} ${q(2.6, -.9)}Z" fill="#fff"${stift(lw)}/><path d="M${q(1.6, 3.2)}C${q(.6, 5.4)} ${q(-2.8, 4.8)} ${q(-3.2, 2)}C${q(-3.4, .2)} ${q(-2.2, -1.2)} ${q(-1.5, -2.6)}" fill="none"${stift(lw * .8)}/>`;
  ohr += `<clipPath id="p64oh-g"><ellipse cx="${zahl(x)}" cy="${zahl(y)}" rx="${zahl(rho * c)}" ry="${zahl(rho)}"/></clipPath><ellipse cx="${zahl(x)}" cy="${zahl(y)}" rx="${zahl(rho * c)}" ry="${zahl(rho)}" fill="${D}"/>`;
  if (rho > 40) { const s = rho / 1110; ohr += `<g clip-path="url(#p64oh-g)">${innen(0, E => { const N = { ...E, q: e => { const [a, b, m] = E.q(e); return [x + (a - 960) * s * c, y + (b - 540) * s, m * s]; }, w: (m, b = 5) => E.w(m / s, b) * s }; N.p = p => N.q(N.v(p)); return N; })}</g>`; }
  ohr += `<ellipse cx="${zahl(x)}" cy="${zahl(y)}" rx="${zahl(rho * c)}" ry="${zahl(rho)}" fill="none"${stift(lw * .8)}/>`;
  return BB + A + ohr;
}, "", { standard: "ein Name fällt ein", handgriff: "ein Handgriff fällt ein" });

/* ---- 624 Würfel mit sechs Zimmern ---- */
const p64wuerfel = film("p64wu", 258, function (f, R, D, S) {
  const A = 88, V = PI2 / 4 * A, LANG = 6 * V;
  /* Ein Weg über alle sechs Seiten, auf jeder ein Viertelbogen von Kante zu Kante, abwechselnd nach rechts und nach links */
  const N = S.N || (S.N = (() => { const l = []; let up = [0, 1, 0], v = [1, 0, 0]; for (let i = 0; i < 6; i++) { const s = kreuz(up, v).map(e => i % 2 ? -e : e); l.push({ up, v, s }); [up, v] = [s, up.map(e => -e)]; } return l; })());
  const roh = s => { s = (s % LANG + LANG) % LANG; const i = Math.min(Math.floor(s / V), 5), { up, v, s: q } = N[i], w = (s - i * V) / A, c = Math.cos(w), t = Math.sin(w); return { ort: [0, 1, 2].map(k => up[k] * A - v[k] * A * (1 - t) + q[k] * A * (1 - c)), vor: [0, 1, 2].map(k => v[k] * c + q[k] * t), hoch: up }; };
  /* an den Kanten richtet sich der Körper weich um */
  const pfad = s => { const a = roh(s), l = [-24, -16, -8, 0, 8, 16, 24].map(e => roh(s + e).hoch), h = eins(l.reduce((p, e) => plus(p, e), [0, 0, 0])); return { ort: a.ort, hoch: h, vor: eins(plus(a.vor, h, -mal(a.vor, h))) }; };
  const w = fest(S, "w", w => {
    const flur = [[], [], [], [], [], []], E = 2 * A;
    for (let k = 1; k < 6; k++) { flur[0].push(lin([[k * E / 6, 0], [k * E / 6, E]], 1.8), lin([[0, k * E / 6], [E, k * E / 6]], 1.8)); flur[2].push(lin([[k * E / 6, 0], [k * E / 6, E]], 2)); if (k < 5) flur[4].push(feld(k * E / 5 - 9, k % 2 ? 60 : 96, 18, 18, R, 0)); flur[5].push(lin([[0, k * E / 6], [E, k * E / 6]], 1.8)); }
    N.forEach(({ up, v, s }, i) => w.bei({ T: p => [0, 1, 2].map(k => v[k] * p[0] - s[k] * p[2] + up[k] * (A + p[1])) }, w => {
      w.flaeche([[-A, 0, -A], [A, 0, -A], [A, 0, A], [-A, 0, A]], { innen: [0, -A, 0], w: 6, rang: -1, deko: flur[i].map(e => ({ ...e, p: e.p.map(q => [q[0] - A, 0, q[1] - A]) })) });
      const schublade = (x, y, b, h) => [feld(x, y, b, h, WEISS, 3), lin([[x + b * .35, y + h / 2], [x + b * .65, y + h / 2]], 4)];
      if (i === 0) { w.quader([18, 78], [0, 38], [14, 32], { deko: { v: [feld(6, 6, 22, 26), feld(32, 6, 22, 26)] } }).quader([14, 82], [38, 42], [10, 36]); w.quader([20, 32], [42, 50], [20, 30], { seite: { v: R } }); }
      if (i === 1) for (const z of [30, 66]) { const reihen = o => [0, 1, 2].flatMap(r => [lin([[0, 24.6 * r], [84, 24.6 * r]], 3), ...Array.from({ length: 9 }, (_, k) => zufall(k + r * 9 + z + o) > .15 ? feld(4 + k * 8.6, 24.6 * r + 2, 7, 13 + 6 * zufall(k * 3 + r + o), zufall(k + r * 5 + 3 + o) > .6 ? R : WEISS, 2.4) : null).filter(Boolean)]); w.quader([-6, 78], [0, 74], [z, z + 16], { deko: { v: reihen(0), h: reihen(40) } }); }
      if (i === 2) { w.quader([0, 74], [30, 34], [26, 62]); for (const [x, z] of [[2, 28], [68, 28], [2, 56], [68, 56]]) w.quader([x, x + 4], [0, 30], [z, z + 4], { w: 3 }); w.quader([24, 56], [38, 62], [50, 54], { deko: { v: [feld(3, 3, 26, 18, INK)] } }).quader([36, 44], [34, 38], [50, 54]).quader([24, 54], [34, 36], [32, 42], { w: 3 }).walze(40, 78, 11, 0, 24, { n: 10 }); }
      if (i === 3) { for (const x of [-14, 18, 50]) w.quader([x, x + 24], [20, 24], [50, 72]).quader([x, x + 24], [24, 50], [70, 74]).quader([x + 2, x + 5], [0, 20], [52, 55], { w: 3 }).quader([x + 19, x + 22], [0, 20], [52, 55], { w: 3 }); }
      if (i === 4) { w.quader([4, 60], [0, 46], [34, 72], { deko: { v: [...schublade(6, 4, 44, 12), ...schublade(6, 19, 44, 12)] } }).quader([2, 62], [46, 54], [32, 74], { seite: { v: R } }).quader([62, 80], [28, 31], [40, 66], { w: 3 }).quader([64, 78], [31, 38], [43, 63], { w: 3, deko: { v: [lin([[0, 2], [14, 2]], 1.5), lin([[0, 4.5], [14, 4.5]], 1.5)] } }); }
      if (i === 5) { for (const x of [-10, 24]) w.quader([x, x + 30], [0, 66], [44, 76], { deko: { v: [0, 1, 2].flatMap(r => schublade(3, 3 + r * 21, 24, 18)) } }); w.walze(72, 58, 9, 0, 15, { n: 10, r2: 11 }); w.ding([72, 30, 58], K => { const T0 = (p => [0, 1, 2].map(k => v[k] * p[0] - s[k] * p[2] + up[k] * (A + p[1]))); let g = ""; for (let b = 0; b < 7; b++) { const a = b * PI2 / 7, l = 17 + 6 * zufall(b), P = [0, .5, 1].map(t => [72 + Math.cos(a) * l * t, 14 + 34 * Math.sin(t * 2.2) * (1 - t * .35), 58 + Math.sin(a) * l * t]), Q = P.map(p => K.p(T0(p))), n = [Q[2][1] - Q[0][1], Q[0][0] - Q[2][0]], m = 4 * Q[1][2] / (Math.hypot(...n) || 1); g += `<path d="M${zahl(Q[0][0])},${zahl(Q[0][1])}Q${zahl(Q[1][0] + n[0] * m)},${zahl(Q[1][1] + n[1] * m)} ${zahl(Q[2][0])},${zahl(Q[2][1])}Q${zahl(Q[1][0] - n[0] * m)},${zahl(Q[1][1] - n[1] * m)} ${zahl(Q[0][0])},${zahl(Q[0][1])}Z" fill="#fff"${stift(K.w(Q[1][2], 3.5))}/>`; } return g; }); }
    }));
  });
  const ab = 22, s0 = V * .82, G = geht(f, { pfad: s => pfad(s0 + s), lang: LANG, ab, takt: 8, lauf: true, schritt: 37 }), da = G.ende, laeuft = f >= ab && f < da;
  const T = N[0], amt = plus([0, 1, 2].map(k => T.v[k] * 48 - T.s[k] * 54), T.up, A), zug = Math.max(0, f - da);
  /* der Zettel in der vorderen Hand */
  const zettel = seite => (st, g) => { const h = st.haende[seite], q = [[-9, -25], [10, -25], [10, 3], [-9, 3]]; return `<path d="${pfad2(q.map(e => [h[0] + e[0] * g, h[1] + e[1] * g]))}" fill="${GRUEN}"${stift(4)}/><path d="M${r1(h[0] - 5 * g)},${r1(h[1] - 19 * g)}h${r1(10 * g)}M${r1(h[0] - 5 * g)},${r1(h[1] - 13 * g)}h${r1(8 * g)}" fill="none"${stift(3)}/>`; }, pfad2 = l => pfad_(l) + "Z", pfad_ = l => { let d = ""; l.forEach((p, i) => d += (i ? "L" : "M") + r1(p[0]) + "," + r1(p[1])); return d; };
  const vorn = G.an(24, 13, 50 + (laeuft ? 1.5 * Math.sin(f * PI2 / 7) : 0));
  const wer = { ...G, vor3: G.vor3, wer: "dutt", lid: MENSCH.lid(f, 5), arme: [{ zu: vorn, hand: "faust", haelt: true }, laeuft ? G.arme[1] : { winkel: [4, 14] }], ding: zettel(0), augen: zug > 4 ? "gross" : "punkt", brauen: zug > 4 ? "hoch" : "keine", mund: zug > 14 ? "schief" : laeuft ? "ruhig" : "froh" };
  if (!laeuft && !zug) wer.beine = undefined; if (zug) wer.beine = undefined;
  const P1 = [plus(G.ort, G.hoch, 14), K => mensch(K, G.ort, wer)];
  const winkt = f < ab + 12 ? 1 : 0, zeig = Math.max(winkt * weich((f + 6) / 10), weich((f - da - 16) / 12)), P2 = [plus(amt, T.up, 14), K => mensch(K, amt, { hoch: T.up, vor3: eins([0, 1, 2].map(k => T.s[k] * .8 - T.v[k] * .6)), wer: "runde-brille", lid: MENSCH.lid(f, 9), arme: [{ winkel: [20, 60] }, { von: { winkel: [20, 60] }, nach: { winkel: [96, 6] }, t: zeig, hand: "zeigen" }], mund: "ruhig", augen: "punkt" })];
  /* Kamera: bleibt über der Figur, der Würfel dreht sich unter ihr weg */
  let h = [0, 0, 0], v = [0, 0, 0]; for (let e = -9; e <= 9; e++) { const r = roh(s0 + G.s + e * 9), g = 1 - Math.abs(e) / 10; h = plus(h, r.hoch, g); v = plus(v, kreuz(r.hoch, r.vor), g); } h = eins(h); v = eins(plus(v, h, -mal(v, h)));
  const weit = bahn(f, [[0, 330], [24, 340], [62, 440], [180, 440], [da + 10, 360], [da + 40, 300]]), ziel = plus([0, 0, 0], h, bahn(f, [[0, 104], [60, 40], [180, 40], [da + 30, 112]])), rich = eins(plus(h.map(e => e * .62), v, 1)), K = auge({ ort: plus(ziel, rich, weit), ziel, oben: h, roll: 7 * Math.sin(f / 31) * weich(f / 40) * (1 - weich((f - 200) / 30)) }, { F: 1300, mass: 2.6 });
  return w.malen(K, [P1, P2]);
});

/* ---- 625 Auf dem Kassenband ---- */
const p64kasse = film("p64ka", 246, function (f, R, D) {
  const w = new Welt(), v = bahn(f, [[0, 0], [30, 95], [120, 420], [158, 505], [170, 512]]), T = 640 - v;   /* so weit steht das Tor noch vor uns */
  const B = 74, tor = z => z - T, rest = 40;
  /* Band: die Rippen liegen still, denn wir fahren mit. Der Kassentisch zieht vorbei */
  const ri = []; for (let z = -20; z < 760; z += 30) ri.push(lin([[-B, .2, z], [B, .2, z]], 2.4));
  w.flaeche([[-B, 0, -80], [B, 0, -80], [B, 0, T + 190], [-B, 0, T + 190]], { innen: [0, -9, 0], fuell: R, w: 4, deko: ri.filter(e => e.p[0][2] < T + 188) });
  for (const s of [-1, 1]) { const x0 = s < 0 ? -B - 16 : B, x1 = x0 + 16; w.quader([x0, x1], [-60, 12], [-80, T + 190], { deko: s > 0 ? {} : {} }); for (let k = -3; k < 12; k++) { const z = T + 160 - k * 90; if (z > -60 && z < T + 180) w.quader([x0 + 4, x1 - 4], [12, 15], [z, z + 12], { w: 3 }); } }
  /* Tor mit Lesestrahl und Bildschirm */
  const dinge = [[150, "schuh"], [262, "buch"], [374, "milch"]], pieps = z => { for (let g = Math.floor(f); g > f - 16 && g >= 0; g--) { const Tg = 640 - bahn(g, [[0, 0], [30, 95], [120, 420], [158, 505], [170, 512]]), Tv = 640 - bahn(g - 1, [[0, 0], [30, 95], [120, 420], [158, 505], [170, 512]]); if (Tv > z && Tg <= z) return f - g; } return -1; };
  let zeit = -1, was = ""; for (const [z, n] of dinge) { const p = pieps(z); if (p >= 0) { zeit = p; was = n; } } const ich = f - 186; if (ich >= 0) { zeit = ich; was = "ich"; }
  const blitz = zeit >= 0 && zeit < 7;
  w.quader([-B - 22, -B], [0, 132], [T, T + 26]).quader([B, B + 22], [0, 132], [T, T + 26]).quader([-B - 22, B + 22], [132, 150], [T, T + 26]);
  w.quader([-B - 1, B + 1], blitz ? [118, 128] : [121, 126], [T + 9, T + 14], { fuell: GRUEN, ohne: "", w: blitz ? 5 : 3 });
  const bild = []; const M = [84, 50];
  if (was === "schuh") bild.push({ p: [[52, 32], [52, 62], [72, 62], [82, 48], [116, 42], [116, 32]], zu: true, fuell: WEISS, w: 5 });
  if (was === "buch") bild.push(feld(62, 28, 44, 48, WEISS, 5), lin([[72, 28], [72, 76]], 4));
  if (was === "milch") bild.push({ p: [[64, 26], [104, 26], [104, 60], [94, 76], [74, 76], [64, 60]], zu: true, fuell: WEISS, w: 5 }, lin([[64, 60], [104, 60]], 4));
  if (was === "ich" && ich > 8) { const g = haus(klemm((ich - 8) / 12, 0, 1)); bild.push(lin([...bogen(0, 14, 16, 16, 170, -50, 12), [0, -8], [0, -14]].map(p => [M[0] + p[0] * g, M[1] + 2 + p[1] * g]), 11), { p: bogen(M[0], M[1] - 27 * g, 3.8 * g, 3.8 * g, 0, 330, 10), zu: true, fuell: WEISS, w: 0 }), bild[0].farbe = WEISS; }
  if (was && was !== "ich" && zeit > 4) bild.push({ ...lin([[126, 52], [134, 44], [150, 66]], 7), farbe: WEISS });
  w.bei({ T: p => [p[0], 156 + p[1] * .97 - (p[2] - T) * .0, p[2]] }, w => { w.quader([-14, 14], [-8, 4], [T + 6, T + 20]); w.quader([-88, 88], [0, 106], [T + 2, T + 16], { deko: { v: [feld(8, 8, 160, 90, WEISS, 4)] }, seite: { r: R } }); w.flaeche([[-80, 8, T + 1], [80, 8, T + 1], [80, 98, T + 1], [-80, 98, T + 1]], { fuell: INK, w: 4, deko: bild.map(e => ({ ...e, p: e.p.map(q => [q[0] - 84, q[1] + 2, T + 1]) })) }); });
  /* Milch, Buch, Schuh fahren vor uns */
  const vb = z => z + 4 * Math.max(0, f - 150), sicht = z => vb(z) < T + 170;   /* hinter dem Tor laufen sie weiter zum Packtisch */
  if (sicht(374)) w.bei({ ort: [-24, 0, vb(374)], dreh: -18 }, w => { const g = 20; w.quader([-g, g], [0, 58], [-g, g], { deko: { v: [feld(6, 14, 28, 24, R), lin([[6, 46], [34, 46]])], r: [lin([[6, 46], [34, 46]])] }, ohne: "uo" }); const o = 58, h = 78; w.flaeche([[-g, o, -g], [g, o, -g], [g, h, 0], [-g, h, 0]], { innen: [0, 50, 0] }).flaeche([[g, o, g], [-g, o, g], [-g, h, 0], [g, h, 0]], { innen: [0, 50, 0] }).flaeche([[g, o, -g], [g, o, g], [g, h, 0]], { innen: [0, 50, 0] }).flaeche([[-g, o, -g], [-g, o, g], [-g, h, 0]], { innen: [0, 50, 0] }).quader([-g, g], [h, h + 9], [-1.5, 1.5], { w: 4 }); });
  if (sicht(262)) w.bei({ ort: [30, 0, vb(262)], dreh: 24 }, w => { w.quader([-34, 34], [0, 4], [-24, 24], { w: 4 }).quader([-31, 31], [4, 17], [-23, 22], { seite: { v: R, r: R }, w: 3 }).quader([-34, 34], [17, 21], [-24, 24], { w: 4, deko: { o: [feld(14, 12, 40, 22, WEISS, 3)] } }).quader([-35, -31], [0, 21], [-24, 24], { w: 4 }); });
  if (sicht(150)) w.ding([-16, 14, vb(150) - 34], K => { const [x, y, m] = K.p([-16, 0, vb(150)]), g = m * .78, s = K.w(m), q = d => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${zahl(x + a * g)},${zahl(y - b * g)}`), pf = (d, fuell, k = 1) => `<path d="${q(d)}" fill="${fuell}"${stift(s * k)}/>`;
    return pf("M-62,8C-64,20 -58,29 -42,33C-28,37 -18,44 -8,55L30,60C36,58 40,60 43,63C47,52 48,30 48,8Z", WEISS) + pf("M-8,55L30,60C36,58 40,60 43,63C38,53 30,49 20,49C8,49 0,50 -8,55Z", D, .8) + pf("M-62,10C-55,16 -47,20 -42,33", "none", .8) + pf("M24,8C24,22 30,30 47,33", "none", .8) + [[-34, 36], [-25, 40], [-16, 46]].map(([a, b]) => pf(`M${a},${b}L${a + 11},${b - 11}`, "none", 1)).join("") + pf("M-64,0C-66,6 -64,10 -60,10L46,10C50,10 51,4 49,0Z", R); });
  /* Kassenkraft: steht hinter dem Tisch und beugt sich über uns */
  const beugt = bahn(f, [[122, 4], [164, 50], [204, 50], [230, 30]]), a = beugt * RAD, ho = eins([-Math.sin(a), Math.cos(a), 0]), kopf = bahn(f, [[122, [215, 72, T - 60]], [164, [44, 104, T - 46]], [204, [44, 104, T - 46]], [230, [104, 92, T - 40]]]), kf = plus(kopf, ho, -143);
  const denkt = weich((f - 206) / 14), such = f > 176 && f < 200;
  if (T < 620) w.punkte.push([[B + 60, 60, T - 50], K => mensch(K, kf, { hoch: ho, mass: 1.75, blick: mische(270, 322, weich((f - 124) / 30)) + 14 * denkt, wer: "runde-brille", lid: MENSCH.lid(f, 4), augen: f > 150 && f < 208 ? "gross" : "punkt", brauen: denkt > .5 ? "skeptisch" : such ? "hoch" : "keine", mund: denkt > .5 ? "schief" : f > 140 ? "gerade" : "ruhig", seh: f < 204 ? [0, .3] : [-.6, -.8], arme: [{ winkel: [10, 30] }, { von: { winkel: [10, 30] }, nach: { winkel: [55, 135], hand: "offen" }, t: denkt }] })]);
  const K = auge({ ort: [0, 40 + bahn(f, [[0, 34], [120, 20], [170, 0], [200, 0], [232, 24]]), bahn(f, [[0, -30], [200, -30], [236, -120]])], dreh: bahn(f, [[0, 3], [60, -3], [120, 0], [168, 9], [204, 9], [234, 4]]), neig: bahn(f, [[0, -2], [110, 3], [166, 25], [202, 26], [234, 23]]), roll: bahn(f, [[0, 0], [130, 0], [166, -4], [204, -4], [234, 0]]) }, { F: 1000, mass: 3 });
  return w.malen(K);
});
Object.assign(EFFEKTE, { p64flug, p64hinaus, p64haus, p64platine, p64tabelle, p64murmel, p64turm, p64ohr, p64wuerfel, p64kasse });
}
