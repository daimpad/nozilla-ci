/* Paket 17: Bildfläche verzerren. Bauweise siehe pipeline/LIESMICH.md.
   Die Szene wird hier nicht als Bild verzerrt, sondern als Zeichnung: Jede Linie wird in kurze Stücke geteilt,
   jeder Punkt einzeln verschoben, dann wird neu gezeichnet. Linien bleiben scharf, das Raster bleibt ein Raster. */
"use strict";
{
/* ---- Zeichnung statt Bild ------------------------------------------------ */
const zahlen = t => (t.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) || []).map(Number);
const mal = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
function matrix(t) {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, art, w] of (t || "").matchAll(/(\w+)\(([^)]*)\)/g)) {
    const z = zahlen(w);
    if (art === "translate") m = mal(m, [1, 0, 0, 1, z[0], z[1] || 0]);
    else if (art === "scale") m = mal(m, [z[0], 0, 0, z[1] ?? z[0], 0, 0]);
    else if (art === "matrix") m = mal(m, z);
    else if (art === "rotate") { const a = z[0] * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), [x, y] = [z[1] || 0, z[2] || 0]; m = mal(m, [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]); }
  }
  return m;
}
/* Pfad in Punktzüge auflösen (M L H V Q C A Z, groß und klein) */
function zuege(d) {
  const aus = []; let p = [], x = 0, y = 0, x0 = 0, y0 = 0;
  const ab = zu => { if (p.length > 2) aus.push({ p, zu }); p = []; }, punkt = (a, b) => { p.push(a, b); x = a; y = b; };
  for (const [, c, rest] of d.matchAll(/([MLHVQCAZmlhvqcaz])([^MLHVQCAZmlhvqcaz]*)/g)) {
    const z = zahlen(rest), k = c === c.toLowerCase(), g = c.toUpperCase();
    if (g === "Z") { ab(true); x = x0; y = y0; continue; }
    const je = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6, A: 7 }[g];
    for (let i = 0; i + je <= z.length; i += je) {
      const w = z.slice(i, i + je), dx = k ? x : 0, dy = k ? y : 0;
      if (!p.length && !(g === "M" && !i)) p.push(x, y);
      if (g === "M" && !i) { ab(false); x0 = w[0] + dx; y0 = w[1] + dy; punkt(x0, y0); }
      else if (g === "M" || g === "L") punkt(w[0] + dx, w[1] + dy);
      else if (g === "H") punkt(w[0] + dx, y); else if (g === "V") punkt(x, w[0] + dy);
      else if (g === "Q") { const [a, b, e, f] = [w[0] + dx, w[1] + dy, w[2] + dx, w[3] + dy], X = x, Y = y, n = 8; for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; punkt(u * u * X + 2 * u * t * a + t * t * e, u * u * Y + 2 * u * t * b + t * t * f); } }
      else if (g === "C") { const q = w.map((v, j) => v + (j % 2 ? dy : dx)), X = x, Y = y, n = 12; for (let j = 1; j <= n; j++) { const t = j / n, u = 1 - t; punkt(u ** 3 * X + 3 * u * u * t * q[0] + 3 * u * t * t * q[2] + t ** 3 * q[4], u ** 3 * Y + 3 * u * u * t * q[1] + 3 * u * t * t * q[3] + t ** 3 * q[5]); } }
      else { const e = document.createElementNS(NS, "path"); e.setAttribute("d", `M${x},${y}A${w.slice(0, 5).join(" ")} ${w[5] + dx},${w[6] + dy}`); const l = e.getTotalLength(), n = 14; for (let j = 1; j <= n; j++) { const q = e.getPointAtLength(l * j / n); punkt(q.x, q.y); } }
    }
  }
  ab(false); return aus;
}
/* SVG-Text → Liste von Formen {t: Züge, f: Füllung, l: Linie, b: Breite, id}. „fein“: längstes Stück in Bildpunkten */
function zeichnung(svg, fein = 18) {
  const g = document.createElementNS(NS, "g"), aus = []; g.innerHTML = svg;
  // Ausschnitt einer Gruppe (Fensterlaibung) als Zug in Bildpunkten; der Bildrand selbst zählt nicht
  const ausschnitt = (ref, M) => {
    const v = ref && g.querySelector(ref.slice(4, -1) + " > polygon"); if (!v) return null;
    const p = zahlen(v.getAttribute("points")), q = [], n = p.length / 2;
    for (let i = 0; i < n; i++) for (let k = 0, j = (i + 1) % n; k < 8; k++) { const x = p[2 * i] + (p[2 * j] - p[2 * i]) * k / 8, y = p[2 * i + 1] + (p[2 * j + 1] - p[2 * i + 1]) * k / 8; q.push(M[0] * x + M[2] * y + M[4], M[1] * x + M[3] * y + M[5]); }
    return q;
  };
  const lies = (e, m, id, frei) => {
    if (["defs", "clipPath", "pattern", "mask"].includes(e.tagName)) return;
    const a = n => e.getAttribute(n), M = a("transform") ? mal(m, matrix(a("transform"))) : m; id = e.dataset?.id || id;
    frei = ausschnitt(a("clip-path"), M) || frei;
    if (e.tagName === "g") { [...e.children].forEach(c => lies(c, M, id, frei)); return; }
    let t = []; const z = n => +a(n) || 0;
    if (e.tagName === "polygon" || e.tagName === "polyline") t = [{ p: zahlen(a("points")), zu: e.tagName === "polygon" }];
    else if (e.tagName === "rect") { const [x, y, b, h] = [z("x"), z("y"), z("width"), z("height")]; if (b >= W && h >= H && a("fill") === PAPIER) return; t = [{ p: [x, y, x + b, y, x + b, y + h, x, y + h], zu: true }]; }
    else if (e.tagName === "line") t = [{ p: [z("x1"), z("y1"), z("x2"), z("y2")] }];
    else if (e.tagName === "circle" || e.tagName === "ellipse") { const rx = z("r") || z("rx"), ry = z("r") || z("ry"), n = Math.max(Math.min(Math.ceil(5 * Math.sqrt(Math.max(rx, ry) * Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2])))), 72), 10), p = []; for (let i = 0; i < n; i++) p.push(z("cx") + rx * Math.cos(i * PI2 / n), z("cy") + ry * Math.sin(i * PI2 / n)); t = [{ p, zu: true }]; }
    else if (e.tagName === "path") t = zuege(a("d"));
    else return;
    // in Bildpunkte umrechnen und fein teilen
    const mass = Math.sqrt(Math.abs(M[0] * M[3] - M[1] * M[2]));
    t = t.map(({ p, zu }) => {
      const q = [], n = p.length / 2;
      for (let i = 0; i < n; i++) {
        const X = M[0] * p[2 * i] + M[2] * p[2 * i + 1] + M[4], Y = M[1] * p[2 * i] + M[3] * p[2 * i + 1] + M[5]; q.push(X, Y);
        const j = (i + 1) % n; if (j === 0 && !zu) break;
        const X2 = M[0] * p[2 * j] + M[2] * p[2 * j + 1] + M[4], Y2 = M[1] * p[2 * j] + M[3] * p[2 * j + 1] + M[5], s = Math.ceil(Math.hypot(X2 - X, Y2 - Y) / fein);
        for (let k = 1; k < s; k++) q.push(X + (X2 - X) * k / s, Y + (Y2 - Y) * k / s);
      }
      return { p: new Float32Array(q), zu };
    });
    const f = a("fill") || INK, l = a("stroke") || "none";
    aus.push({ t, f: e.tagName === "line" ? "none" : f, l, b: (+(a("stroke-width") || 1)) * mass, ende: a("stroke-linecap") || "butt", ecke: a("stroke-linejoin") || "miter", strich: a("stroke-dasharray") ? zahlen(a("stroke-dasharray")).map(q => q * mass) : null, id, frei, r: [M[4], M[5]] });
  };
  // Linienattribute, die an einer Gruppe stehen, kommen in Szenen nicht vor
  [...g.children].forEach(c => lies(c, [1, 0, 0, 1, 0, 0], null));
  return aus;
}
const kacheln = {};
/* Raster der Szenen als Muster der Leinwand: „raster“ eng, „licht“ weit */
const farbe = (c, f, r = [0, 0]) => {
  if (!f.startsWith("url")) return f;
  const w = /licht/.test(f) ? 12 : 6;
  if (!kacheln[w]) { const k = kacheln[w] = document.createElement("canvas"); k.width = k.height = w * 4; const x = k.getContext("2d"); x.fillStyle = WEISS; x.fillRect(0, 0, w * 4, w * 4); x.fillStyle = INK; for (let i = 0; i < 16; i++) { x.beginPath(); x.arc((i % 4 + 0.5) * w, ((i >> 2) + 0.5) * w, 1.3, 0, PI2); x.fill(); } }
  const m = c["muster" + w] || (c["muster" + w] = c.createPattern(kacheln[w], "repeat"));
  m.setTransform(new DOMMatrix([1, 0, 0, 1, r[0] - w / 2, r[1] - w / 2]));          // Punkte liegen wie in der Szene
  return m;
};
let X = 0, Y = 0;                                              // Ergebnis der Abbildung, ohne für jeden Punkt eine Liste anzulegen
/* Formen zeichnen; ab(x, y, form) setzt X und Y */
function male(c, formen, ab, dick = 1) {
  for (const o of formen) {
    if (o.frei) { c.save(); c.beginPath(); for (let i = 0; i < o.frei.length; i += 2) { X = o.frei[i]; Y = o.frei[i + 1]; if (ab) ab(X, Y, o); c.lineTo(X, Y); } c.clip(); }
    c.beginPath();
    for (const { p, zu } of o.t) {
      for (let i = 0; i < p.length; i += 2) { X = p[i]; Y = p[i + 1]; if (ab) ab(X, Y, o); if (i) c.lineTo(X, Y); else c.moveTo(X, Y); }
      if (zu) c.closePath();
    }
    if (o.f !== "none") { c.fillStyle = farbe(c, o.f, o.r); c.fill(); }
    if (o.l !== "none") { c.strokeStyle = farbe(c, o.l); c.lineWidth = o.b * dick; c.lineCap = o.ende; c.lineJoin = o.ecke; c.setLineDash(o.strich || []); c.stroke(); }
    if (o.frei) c.restore();
  }
  c.setLineDash([]);
}
const leer = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPIER; c.fillRect(0, 0, W, H); };
/* Umfang der Formen mit einer Kennung */
function umfang(formen, id) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const o of formen) if (id === undefined || o.id === id) for (const { p } of o.t) for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); }
  return { x: (a + c) / 2, y: (b + d) / 2, b: c - a, h: d - b, links: a, rechts: c, oben: b, unten: d };
}
/* Figur mit wechselnder Pose: Formen der Szene ohne sie, davor, danach */
function mitFigur(formen, id, name, svg) {
  const i = formen.findIndex(o => o.id === id), rest = formen.filter(o => o.id !== id), g = document.createElementNS(NS, "g"); g.innerHTML = svg;
  const e = ding(g, id).firstElementChild, w = weltIn(g), M = mal(matrix(w.getAttribute("transform")), matrix(e.getAttribute("transform"))), P = {};
  for (const [k, l] of Object.entries(SPUR[name])) P[k] = l.map(s => { const z = zeichnung(`<g transform="matrix(${M.join(",")})">${s}</g>`); z.forEach(o => { o.id = id; }); return z; });
  return { P, mit: q => [...rest.slice(0, i), ...q, ...rest.slice(i)], fuss: [M[4], M[5]] };
}
const reihe = (liste, t) => liste[Math.min(Math.max(Math.floor(t), 0), liste.length - 1)];
const strich = (w = 3.8) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const linie = (c, p, b, farbe = INK, zu) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); if (zu) c.closePath(); c.lineWidth = b; c.strokeStyle = farbe; c.lineJoin = "round"; c.lineCap = "round"; c.stroke(); };
const flaeche = (c, p, f, b = 0) => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.closePath(); c.fillStyle = f; c.fill(); if (b) { c.lineWidth = b; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); } };

/* ---- 158 Druckwelle ------------------------------------------------------ */
const druckwelle = {
  n: 130, leinwand: true, vorlage: { bild: "p17-quartier", motiv: "a" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p17d"); this.z = zeichnung(s); this.eigen = o.bild === this.vorlage.bild; this.id = o.motiv;
    this.u = umfang(this.z, o.motiv); if (this.eigen) { this.i = this.z.findIndex(q => q.id === "a"); this.rest = this.z.filter(q => q.id !== "a"); }
  },
  zeige(f) {
    const c = this.c, T = 34, m = [this.u.x, this.u.unten - 6], t = f - T, wellen = [[t * 25, 96 * Math.exp(-t / 46)], [(t - 13) * 25, 52 * Math.exp(-t / 46)]].filter(w => w[0] > 0 && w[0] < 2300);
    const hoch = f < 16 ? 0 : f < T ? 210 * Math.sin(Math.PI * Math.min((f - 16) / (T - 16), 1)) : 0, platt = t >= 0 && t < 10 ? 0.16 * Math.sin(Math.PI * t / 10) : 0;
    const ab = (x, y, q) => {
      if (q.id === "a" && this.eigen) return;
      if (q.id === this.id) { Y = m[1] - (m[1] - y) * (1 - platt) - hoch; X = m[0] + (x - m[0]) * (1 + platt); return; }
      const dx = x - m[0], dy = (y - m[1]) * 2, r = Math.hypot(dx, dy) + 0.01; let g = 0;
      for (const [R, A] of wellen) { const e = (r - R) / 95; if (e * e < 9) g += A * Math.exp(-e * e); }
      if (g) { X = x + dx / r * g; Y = y + dy / r * g * 0.5 - g * 0.55; }
    };
    let z = this.z;
    if (this.eigen) { const q = zeichnung(this.stampft(f, T), 9999); q.forEach(o => { o.id = "a"; }); z = [...this.rest.slice(0, this.i), ...q, ...this.rest.slice(this.i)]; }
    leer(c);
    // Der Ring selbst: am Boden, unter den Dingen
    const erstes = z.findIndex(q => q.id); male(c, z.slice(0, erstes), ab);
    for (const [R, A] of wellen) for (const [d, b] of [[0, A / 11], [-30, A / 24]]) if (R + d > 20 && b > 0.8) { c.beginPath(); c.ellipse(m[0], m[1] - A * 0.4, R + d + A * 0.9, (R + d + A * 0.9) / 2, 0, 0, PI2); c.lineWidth = b; c.strokeStyle = INK; c.stroke(); }
    male(c, z.slice(erstes), ab);
  }
};

/* Anlauf aus den Knien, Sprung mit angezogenen Beinen, Landung tief in den Knien; danach schaut die Person der Welle nach */
druckwelle.stampft = function (f, T) {
  const g = this.u.h / 97.5, x = this.u.x, y = this.u.unten - 3.9 * g, ab = T - 30, u = Math.min(Math.max((f - ab) / 40, 0), .84), steht = { x, y, g, strich: 4, arme: [{ winkel: [12, 6] }, { winkel: [12, 6] }] };
  const ruhe = { ...steht, augen: "froh", mund: "froh", lid: MENSCH.lid(f, 3) };
  if (f <= ab) return MENSCH.zeichne(ruhe);
  const k = MENSCH.sprung(u, 30, { x, y, g }), sprung = { ...k, g, strich: 4, ...(f < T ? { augen: "kneifen", brauen: "tief", mund: "gepresst" } : { augen: "gross", brauen: "hoch", mund: "klein" }), lid: 0 };
  if (f < T + 12) return MENSCH.zeichne(sprung);
  // Aus der Hocke hoch, der Blick geht der Welle nach links und rechts hinterher
  const schaut = { ...steht, lid: 0, augen: "gross", brauen: "hoch", mund: "klein", seh: [Math.sin((f - T) * .11), .1], kopf: { neig: 7 * Math.sin((f - T) * .11) } };
  const auf = MENSCH.misch(sprung, schaut, MENSCH.weich((f - T - 12) / 12));
  return MENSCH.zeichne(f < 98 ? auf : { ...MENSCH.misch(schaut, { ...ruhe, lid: 0 }, MENSCH.weich((f - 98) / 12)), lid: MENSCH.lid(f, 3) });
};

/* ---- 160 Gummiband ------------------------------------------------------- */
const gummiband = {
  n: 200, leinwand: true, vorlage: { bild: "p17-rathaus", motiv: "rathaus" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p17g"); this.z = zeichnung(s, 12); this.id = o.motiv; this.u = umfang(this.z, o.motiv); this.eigen = o.bild === this.vorlage.bild;
    if (this.eigen) this.F = mitFigur(this.z, "a", "p17-gummi", s);
    // Höchster Punkt des Dings: dort greift die Hand zu
    this.top = [this.u.x, this.u.oben]; for (const q of this.z) if (q.id === o.motiv) for (const { p } of q.t) for (let i = 0; i < p.length; i += 2) if (p[i + 1] < this.u.oben + 1) this.top = [p[i], p[i + 1]];
    // Die große Hand kommt von rechts oben, Daumen und Zeigefinger fassen die Spitze; Stufen von offen bis zu
    this.hand = []; this.stufe = k => this.hand[k] || (this.hand[k] = (() => {
      const h = handZeichnen({ haltung: handMischen("greift", "offen", 0.42 * (1 - k / 6)), ansicht: [0, -78, 0], g: 0.74, dreh: -104, strich: 7 }), q = [0, 1].map(i => (h.p.zeigefinger[i] + h.p.daumen[i]) / 2);
      return zeichnung(`<g transform="translate(${r1(-q[0])} ${r1(-q[1])})">${h.ganz}</g>`, 9999);
    })());
  },
  zeige(f) {
    const c = this.c, u = this.u, LOS = 118, G = 20, h = Math.max(u.h, 1), max = Math.min(h * 0.62, 460), seit = Math.min(Math.max(W - 460 - this.top[0], -200), 330), nach = Math.max(max + 130 - this.top[1], 0);
    // In drei Zügen gedehnt, dann losgelassen: gedämpfte Schwingung
    const zieht = 0.36 * weg(f, 40, 20) + 0.34 * weg(f, 64, 18) + 0.3 * weg(f, 86, 20), t = f - LOS, frei = t >= 0;
    const S = frei ? Math.exp(-t / 13) * Math.cos(t * 0.72) * (t > 74 ? 0 : 1) : zieht, zitter = !frei && zieht > 0.9 ? 3 * Math.sin(f * 2.3) : 0;
    const ab = (x, y, q) => {
      if (q.id !== this.id) return;
      const a = Math.min(Math.max((u.unten - y) / h, 0), 1), k = a * a * (1.4 - 0.4 * a), eng = 1 - 0.42 * S * Math.sin(Math.PI * Math.min(a * 0.86, 1));
      X = u.x + (x - u.x) * eng + seit * S * k + zitter * a; Y = y - (S > 0 ? max : max * 0.42) * S * k;
    };
    leer(c); let z = this.z;
    // Das Bild fährt mit nach oben, damit die Hand sichtbar bleibt
    const fahrt = nach * (frei ? 1 - weg(f, LOS + 6, 30) : zieht); c.setTransform(1, 0, 0, 1, 0, fahrt);
    if (this.eigen) { const P = this.F.P; z = this.F.mit(f < 40 || f > 186 ? P.steht[0] : f < LOS - 4 ? P.schaut[0] : f < 150 ? reihe(P.duckt, (f - LOS + 4) / 2) : reihe(P.staunt, (f - 150) / 2)); }
    // Zuerst alles andere, das gedehnte Ding an seiner Stelle
    male(c, z, ab);
    const da = weg(f, 8, 26), fort = weg(f, LOS + 2, 26), hx = this.top[0] + (frei ? seit : seit * S) + zitter, hy = this.top[1] - (frei ? max : max * S) + (frei ? nach : fahrt);
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (da > 0 && fort < 1) { c.setTransform(1, 0, 0, 1, hx + 900 * (1 - da) + 900 * fort, hy - 6 - 520 * (1 - da) - 520 * fort); male(c, this.stufe(Math.round(6 * (weg(f, G + 8, 11) - weg(f, LOS - 1, 5))))); c.setTransform(1, 0, 0, 1, 0, 0); }
  }
};

/* ---- 162 Wasseroberfläche ------------------------------------------------ */
const wasser = {
  n: 200, leinwand: true, vorlage: { bild: "p17-wasser" },
  baue(el, v, o) { this.c = el.getContext("2d"); this.z = zeichnung(szene(o.bild, "p17o"), 14); this.u = umfang(this.z); },
  zeige(f) {
    const c = this.c, T = 26, m = [960, 560], t = f - T, V = 13, ab2 = Math.max(0, 1 - anteil(f, 120, 70)), A = t > 0 ? 34 * Math.exp(-t / 80) * ab2 : 0, L = 105, ruhig = t > 0 ? 5 * Math.min(t / 30, 1) * ab2 : 0;
    const ab = (x, y) => {
      if (t <= 0) return;
      const dx = x - m[0], dy = (y - m[1]) * 1.7, r = Math.hypot(dx, dy) + 0.01, vorn = t * V - r; if (vorn < 0) return;
      const e = Math.min(vorn / 60, 1) * (1 - 0.55 * Math.min(r / 1300, 1)), w = Math.sin(vorn * PI2 / L) * A * e;
      X = x + dx / r * w * 0.75 + ruhig * e * Math.sin(y * 0.045 + f * 0.13); Y = y + dy / r * w * 0.45 + w * 0.28;
    };
    leer(c); male(c, this.z, ab);
    // Glanzlinien auf den Kämmen, unterbrochen wie auf Wasser
    if (t > 0 && A > 1) for (let k = 0; k < 6; k++) { const r = t * V - k * L - L * 0.25; if (r < 14 || r > 1500) continue; for (let i = 0; i < 9; i++) { const a = i * PI2 / 9 + k * 0.7 + zufall(i + k * 13) * 0.4, b = 0.16 + 0.26 * zufall(i * 3 + k); c.beginPath(); c.ellipse(m[0], m[1], r, r / 1.7, 0, a, a + b); c.lineWidth = Math.max(A / 7, 1.4); c.strokeStyle = INK; c.lineCap = "round"; c.stroke(); } }
    // Der Tropfen fällt vom Betrachter weg auf die Fläche
    if (f >= 6 && f < T) { const u = (f - 6) / (T - 6), g = 5.2 * (1 - u) ** 1.5 + 0.45, y = m[1] - 540 * (1 - u * u); c.setTransform(g, 0, 0, g, m[0], y); c.beginPath(); c.moveTo(0, -46); c.bezierCurveTo(7, -26, 22, -14, 22, 3); c.arc(0, 3, 22, 0, Math.PI); c.bezierCurveTo(-22, -14, -7, -26, 0, -46); c.closePath(); c.fillStyle = WEISS; c.fill(); c.lineWidth = 6 / Math.sqrt(g); c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.beginPath(); c.arc(0, 3, 13, Math.PI * 0.62, Math.PI * 1.05); c.lineWidth = 4 / Math.sqrt(g); c.stroke(); c.setTransform(1, 0, 0, 1, 0, 0); }
    // Krone und Spritzer
    if (t >= 0 && t < 26) for (let i = 0; i < 9; i++) { const a = i * PI2 / 9 + 0.3, q = t / 26, x = m[0] + Math.cos(a) * (50 + 170 * q), y = m[1] + Math.sin(a) * (24 + 80 * q) - (300 + 90 * zufall(i)) * q * (1 - q), r = 15 * (1 - q * 0.6) * (0.6 + 0.6 * zufall(i + 5)); c.beginPath(); c.arc(x, y, r, 0, PI2); c.fillStyle = WEISS; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
  }
};

/* ---- 163 Strudel --------------------------------------------------------- */
const strudel = {
  n: 150, leinwand: true, vorlage: { bild: "buero", zu: "quartier" },
  baue(el, v, o) { this.c = el.getContext("2d"); this.z = [o.bild, o.zu].map((b, i) => zeichnung(szene(b, "p17s" + i), 11)); },
  zeige(f) {
    const c = this.c, T = 62, m = [960, 490], vor = f < T, u = vor ? Math.pow(anteil(f, 10, T - 10), 1.9) : 1 - Math.pow(anteil(f, T, 58), 0.42), dreh = 7.4 * u * (vor ? 1 : -1), g = 1 - 0.93 * Math.pow(u, 2.2);
    const ab = (x, y) => { const dx = x - m[0], dy = y - m[1], r = Math.hypot(dx, dy), k = Math.max(1 - r / 1250, 0), a = dreh * k * k + (vor ? 1 : -1) * 0.7 * u, C = Math.cos(a) * g, S = Math.sin(a) * g; X = m[0] + dx * C - dy * S; Y = m[1] + dx * S + dy * C; };
    leer(c);
    // Sogspur: Spirale aus Strichen, nur solange das Bild klein ist
    if (u > 0.25) { const q = (u - 0.25) / 0.75; for (let i = 0; i < 6; i++) { c.beginPath(); for (let j = 0; j <= 40; j++) { const t = j / 40, r = 40 + 900 * t * t, a = i * PI2 / 6 + f * 0.09 - 3.4 * (1 - t) * 1.2; c.lineTo(m[0] + r * Math.cos(a), m[1] + r * Math.sin(a) * 0.92); } c.setLineDash([46, 34]); c.lineDashOffset = f * 26; c.lineWidth = 5 * q; c.lineCap = "butt"; c.strokeStyle = INK; c.stroke(); } c.setLineDash([]); c.lineDashOffset = 0; }
    male(c, this.z[vor ? 0 : 1], u > 0 ? ab : null, 1 - 0.55 * u);
  }
};

/* ---- 164 Kaleidoskop ----------------------------------------------------- */
const kaleidoskop = {
  n: 230, leinwand: true, vorlage: { bild: "p17-buecherei" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const G = this.G = 1.5, q = document.createElement("canvas"); q.width = W * G; q.height = H * G; const c = q.getContext("2d"); c.fillStyle = PAPIER; c.fillRect(0, 0, W * G, H * G); c.scale(G, G);
    const z = zeichnung(szene(o.bild, "p17k"), 9999); male(c, z); this.b = q; const u = umfang(z); this.m = [Math.min(Math.max(u.x, 700), 1220), Math.min(Math.max(u.y, 420), 620)];
    // Dreiecke der ganzen Ebene: Spiegelung um die Mitte (960, 520), geordnet nach Abstand
    const S = this.S = 330, h = S * Math.sqrt(3) / 2, liste = new Map(), key = p => Math.round(p[0]) + "," + Math.round(p[1]);
    const start = [[0, 0], [S, 0], [S / 2, h]], offen = [{ e: start, tiefe: 0 }]; liste.set(key([S / 2, h / 3]), offen[0]);
    while (offen.length) { const d = offen.shift(); for (let k = 0; k < 3; k++) { const [A, B, C] = [d.e[k], d.e[(k + 1) % 3], d.e[(k + 2) % 3]], n = [A[0] + B[0] - C[0], A[1] + B[1] - C[1]], e = []; e[k] = A; e[(k + 1) % 3] = B; e[(k + 2) % 3] = n; const M = [(A[0] + B[0] + n[0]) / 3, (A[1] + B[1] + n[1]) / 3]; if (Math.hypot(...M) > 1300 || liste.has(key(M))) continue; const x = { e, tiefe: d.tiefe + 1, alt: [A, B, C] }; liste.set(key(M), x); offen.push(x); } }
    this.d = [...liste.values()];
  },
  zeige(f) {
    const c = this.c, G = this.G, S = this.S, h = S * Math.sqrt(3) / 2, an = weg(f, 14, 24) - weg(f, 194, 26), auf = f < 120 ? (f - 40) / 7.5 : (198 - f) / 5;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.b, 0, 0, W, H); if (an <= 0) return;
    // Quelle: ein Dreieck wandert über die Szene
    const w = (f - 40) * 0.006, da = MENSCH.weich(anteil(f, 56, 50)) * (1 - MENSCH.weich(anteil(f, 122, 74))), q = [this.m[0] - S / 2 + 70 * Math.sin(w * 1.5) * da, this.m[1] - h / 3 + 36 * Math.sin(w * 2.3) * da], dreh = 0.34 * w * da, Q = [[0, 0], [S, 0], [S / 2, h]].map(p => { const x = p[0] - S / 2, y = p[1] - h / 3; return [q[0] + S / 2 + x * Math.cos(dreh) - y * Math.sin(dreh), q[1] + h / 3 + x * Math.sin(dreh) + y * Math.cos(dreh)]; });
    // Bühne: das Muster dreht sich um die Mitte
    const plan = 0.22 * w * da, C = Math.cos(plan), N = Math.sin(plan), mitte = [mische(q[0], 960, weg(f, 40, 30) - weg(f, 188, 26)), mische(q[1], 520, weg(f, 40, 30) - weg(f, 188, 26))];
    const P = p => [mitte[0] + p[0] * C - p[1] * N, mitte[1] + p[0] * N + p[1] * C];
    const lage = (z, rand) => {
      const [a, b, d] = z.map(P), [A, B, D] = Q, n = (B[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (B[1] - A[1]);
      if (Math.max(a[0], b[0], d[0]) < -10 || Math.min(a[0], b[0], d[0]) > W + 10 || Math.max(a[1], b[1], d[1]) < -10 || Math.min(a[1], b[1], d[1]) > H + 10) return;
      const m11 = ((b[0] - a[0]) * (D[1] - A[1]) - (d[0] - a[0]) * (B[1] - A[1])) / n, m21 = ((d[0] - a[0]) * (B[0] - A[0]) - (b[0] - a[0]) * (D[0] - A[0])) / n, m12 = ((b[1] - a[1]) * (D[1] - A[1]) - (d[1] - a[1]) * (B[1] - A[1])) / n, m22 = ((d[1] - a[1]) * (B[0] - A[0]) - (b[1] - a[1]) * (D[0] - A[0])) / n;
      const x0 = Math.min(A[0], B[0], D[0]) - 3, y0 = Math.min(A[1], B[1], D[1]) - 3, b0 = Math.max(A[0], B[0], D[0]) + 3 - x0, h0 = Math.max(A[1], B[1], D[1]) + 3 - y0;
      c.save(); c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.fillStyle = PAPIER; c.fill(); c.lineWidth = 1.2; c.strokeStyle = PAPIER; c.stroke(); c.clip();
      c.transform(m11, m12, m21, m22, a[0] - m11 * A[0] - m21 * A[1], a[1] - m12 * A[0] - m22 * A[1]);
      c.drawImage(this.b, x0 * G, y0 * G, b0 * G, h0 * G, x0, y0, b0, h0); c.restore();
      if (rand) { c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath(); c.lineWidth = rand; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); }
    };
    for (const d of this.d) {
      const t = d.tiefe ? Math.min(Math.max(auf - d.tiefe + 1, 0), 1) : 1; if (t <= 0) continue;
      if (t >= 1 || !d.alt) { lage(d.e, 2.5); continue; }
      // klappt über die gemeinsame Kante um
      const [A, B, C0] = d.alt, k = haus(t), n = d.e.map(p => p === A || p === B ? p : [mische(C0[0], p[0], k), mische(C0[1], p[1], k)]); lage(n, 3.5);
    }
    const [a, b, d] = [[0, 0], [S, 0], [S / 2, h]].map(P); if (auf < 1.2) linie(c, [a, b, d], 11 * an, INK, true);
  }
};

/* ---- 169 Fischauge ------------------------------------------------------- */
const fischauge = {
  n: 180, leinwand: true, vorlage: { bild: "p17-telefon", motiv: "telefon" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p17f"); this.z = zeichnung(s, 12); this.id = o.motiv; this.u = umfang(this.z, o.motiv); this.eigen = o.bild === this.vorlage.bild;
    if (this.eigen) this.F = mitFigur(this.z, "a", "p17-telefon", s);
  },
  zeige(f) {
    // Drei Stöße, jeder wölbt das Bild weiter vor; dann fällt es zurück
    const c = this.c, u = this.u, st = [[18, 0.9], [58, 1.9], [98, 3.6]], RW = 960; let k = 0, laut = 0;
    st.forEach(([ab, w], i) => { const q = weg(f, ab, 14); k = mische(k, w, q); const t = f - ab; if (t > 4 && t < 30) laut = Math.max(laut, (1 - Math.abs(t - 17) / 13) * (0.6 + i * 0.25)); });
    k *= 1 - weg(f, 146, 24); const bebt = laut * Math.sin(f * 2.6);
    const m = [u.x + bebt * 7, u.y - u.h * 0.16], z0 = [mische(m[0], 960, Math.min(k / 3.6, 1) * 0.8), mische(m[1], 500, Math.min(k / 3.6, 1) * 0.8)];
    const ab = (x, y) => { const dx = x - m[0], dy = y - m[1], r = Math.hypot(dx, dy); if (r >= RW) { return; } const e = r / RW, h = (1 + k) / (1 + k * e), rest = 1 - e; X = m[0] + dx * h + (z0[0] - m[0]) * rest; Y = m[1] + dy * h + (z0[1] - m[1]) * rest; };
    leer(c); let z = this.z;
    if (this.eigen) { const P = this.F.P; z = this.F.mit(f < 52 ? P.steht[0] : f < 156 ? reihe(P.ohren, (f - 52) / 2) : reihe(P.ohren, 4 - (f - 156) / 2)); if (f > 168) z = this.F.mit(P.steht[0]); }
    male(c, z.filter(q => q.id !== this.id), k > 0.001 ? ab : null);
    male(c, z.filter(q => q.id === this.id), k > 0.001 ? ab : null, 1 + 0.3 * k);
    // Stoßlinien rund um das Ding
    if (laut > 0.05) { const R = (Math.max(u.b, u.h) * 0.62) * (1 + k) * 0.92 + 24, M = [z0[0], z0[1]]; for (let i = 0; i < 14; i++) { const a = i * PI2 / 14 + 0.2, l = 34 + 46 * laut; if (Math.sin(a) > 0.75) continue; linie(c, [[M[0] + R * Math.cos(a), M[1] + R * Math.sin(a) * 0.9], [M[0] + (R + l) * Math.cos(a), M[1] + (R + l) * Math.sin(a) * 0.9]], 18, WEISS); linie(c, [[M[0] + R * Math.cos(a), M[1] + R * Math.sin(a) * 0.9], [M[0] + (R + l) * Math.cos(a), M[1] + (R + l) * Math.sin(a) * 0.9]], 8); } }
  }
};

/* ---- 174 Plötzlich riesig ------------------------------------------------ */
const riesig = {
  n: 200, leinwand: true, vorlage: { bild: "p17-zimmer", motiv: "topf" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p17r"); this.z = zeichnung(s, 24); this.id = o.motiv; const u = this.u = umfang(this.z, o.motiv); this.eigen = o.bild === this.vorlage.bild;
    if (this.eigen) this.F = mitFigur(this.z, "a", "p17-zimmer", s);
    this.g = Math.max(Math.min(800 / u.h, 1500 / u.b), 1.6);     // Endgröße füllt das Bild
    const ids = [...new Set(this.z.map(q => q.id))].filter(i => i && i !== o.motiv); this.d = {}; ids.forEach(i => { this.d[i] = umfang(this.z, i); });
    // Die Bühne zerfällt in Stücke: Formen, die sich überdecken, fliegen gemeinsam (Feld aus 5 × 4)
    this.z.forEach(q => { if (q.id) return; const e = umfang([q]); q.m = [e.x, e.y]; q.s = Math.floor(e.x / 390) + 7 * Math.floor(e.y / 280); });
  },
  zeige(f) {
    const c = this.c, u = this.u, stufen = [[20, 0.2], [44, 0.42], [68, 0.68], [96, 1]], fuss = [u.x, u.unten], BUMM = 98; let k = 0;
    stufen.forEach(([ab, w]) => { const t = f - ab; if (t > 0) k = mische(k, w, weg(f, ab, 7)) + (t < 16 ? 0.045 * Math.exp(-t / 5) * Math.sin(t * 1.1) : 0); });
    k *= 1; const g = Math.pow(this.g, k), t = f - BUMM, r = u.h * g * 0.5, mitte = [fuss[0], fuss[1] - r * 0.8], sink = k > 0 ? (H - 110 - fuss[1]) * Math.max(k - 0.5, 0) * 1.1 : 0;
    const b = t > 0 ? t : 0;
    const ab = (x, y, q) => {
      if (q.id === this.id) { X = fuss[0] + (x - fuss[0]) * g + (960 - fuss[0]) * Math.max(k - 0.5, 0) * 1.4; Y = fuss[1] + (y - fuss[1]) * g + sink; return; }
      // Alles andere wird zur Seite gedrückt, Wände beulen aus
      const d = q.id ? this.d[q.id] : null, cx = d ? d.x : x, cy = d ? d.y : y, dx = cx - mitte[0], dy = (cy - mitte[1]) * 1.1, a = Math.hypot(dx, dy) + 0.01, R = r * (d ? 1.25 : 1.0), schub = Math.max(R - a, 0) * (d ? 1 : 0.42) * Math.min(k * 3, 1);
      X = x + dx / a * schub; Y = y + (d ? Math.max(dy, -40) : dy) / a * schub * 0.7;
      if (b) {                                                   // gesprengt: Stücke fliegen und drehen sich
        const e = d ? [d.x, d.y] : q.m, i = d ? d.x * 7 + d.y : q.s * 13, vx = (e[0] - 960) * 0.034 + (zufall(i) - 0.5) * 12, vy = (e[1] - 640) * 0.03 - 17 - 9 * zufall(i + 3), w = (zufall(i + 9) - 0.5) * 0.075 * b, ex = X - e[0], ey = Y - e[1];
        X = e[0] + ex * Math.cos(w) - ey * Math.sin(w) + vx * b; Y = e[1] + ex * Math.sin(w) + ey * Math.cos(w) + vy * b + 0.62 * b * b;
      }
    };
    leer(c); let z = this.z;
    if (this.eigen) { const P = this.F.P; z = this.F.mit(f < 22 ? P.steht[0] : f < 60 ? reihe(P.staunt, (f - 22) / 2) : reihe(P.weicht, (f - 60) / 2)); }
    const ruck = t > 0 ? 16 * Math.exp(-t / 5) * Math.sin(t * 2) : 0; c.setTransform(1, 0, 0, 1, ruck, ruck * 0.5);
    if (f > 19) { const a = z.filter(q => q.id !== this.id && !(t > 1 && !q.id && q.f === "none")), e = z.filter(q => q.id === this.id); if (t < 70) male(c, k > 0.35 ? a : z.filter(q => q.id !== this.id), ab); male(c, e, ab, 1 + 0.9 * k); }
    else male(c, z);
    // Stoßlinien beim Sprengen
    if (t > 0 && t < 12) for (let i = 0; i < 18; i++) { const a = i * PI2 / 18 + 0.1, q = 520 + t * 34, l = 150 * (1 - t / 12); linie(c, [[960 + q * Math.cos(a), 500 + q * Math.sin(a) * 0.75], [960 + (q + l) * Math.cos(a), 500 + (q + l) * Math.sin(a) * 0.75]], 11); }
  }
};

/* ---- 219 Gezeiten -------------------------------------------------------- */
const gezeiten = {
  n: 230, leinwand: true, vorlage: { bild: "p17-ebbe", zu: "p17-fund", motiv: "a" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); this.id = o.motiv; this.eigen = o.bild === this.vorlage.bild; const bild = s => { const q = document.createElement("canvas"); q.width = W; q.height = H; const c = q.getContext("2d"); leer(c); male(c, s); return q; };
    const s = szene(o.bild, "p17e"), a = zeichnung(s, 9999); this.vor = bild(a.filter(q => q.id !== o.motiv)); this.nach = bild(zeichnung(szene(o.zu, "p17e2"), 9999)); this.f = a.filter(q => q.id === o.motiv); this.u = umfang(a, o.motiv);
    if (this.eigen) { this.F = mitFigur(a, "a", "p17-flut", s); }
  },
  zeige(f) {
    const c = this.c, u = this.u, steigt = weg(f, 16, 88), faellt = weg(f, 122, 84), y0 = H + 130, hoch = 300, pegel = f < 122 ? mische(y0, hoch, steigt) : mische(hoch, y0, faellt), nach = f >= 113;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(nach ? this.nach : this.vor, 0, 0);
    // Wellen: runde Kämme, j ist die Lage (0 hinten); die vordere Lage läuft gegen die hintere
    const kamm = j => { const p = []; for (let x = -40; x <= W + 40; x += 14) p.push([x, NATUR.wellenhoehe(f * (j % 2 ? 1 : -1), x + 90 * j, { oben: pegel + j * 50 + 8 * Math.sin(f * 0.09 + j), welle: 17 + 3 * j, laenge: 330 - 30 * j, tempo: 1.5 })]); return p; };
    const schwimmt = !nach || !this.eigen, tief = u.y - u.h * 0.08, auftrieb = Math.min(pegel - 4 - tief, 0);
    // Die Figur (oder das Ding) steht, bis die Flut sie hebt, dann treibt sie an der Oberfläche
    const treibt = auftrieb < 0;
    const figur = () => { let q = this.f; if (this.eigen) { const P = this.F.P, l = Math.floor(f / 3) % 10; q = treibt ? P.paddelt[l < 5 ? l : 9 - l] : f < 26 ? P.steht[0] : reihe(P.sorgt, (f - 26) / 3); } c.setTransform(1, 0, 0, 1, treibt ? 14 * Math.sin(f * 0.1) : 0, auftrieb + (treibt ? 9 * Math.sin(f * 0.17) : 0)); male(c, q); c.setTransform(1, 0, 0, 1, 0, 0); };
    const flut = j => { const p = kamm(j), form = () => { c.beginPath(); p.forEach(q => c.lineTo(...q)); c.lineTo(W + 60, H + 60); c.lineTo(-60, H + 60); c.closePath(); }; form(); c.fillStyle = WEISS; c.fill(); for (const m of this.moire(f, j)) { form(); c.fillStyle = m; c.fill(); } linie(c, p, 6); };
    if (pegel < H + 120) flut(0);
    // Beim Zurückgehen setzt die Flut die Figur dort ab, wo sie auch in der neuen Szene steht
    if (!nach || treibt) figur();
    if (pegel < H + 120) flut(1);
  },
  /* Zwei Punktraster, leicht verdreht: das Moiré aus natur.js als Muster der Leinwand. Hinten feiner, vorn kräftiger */
  moire(f, j) {
    const c = this.c, a = 7, r = [1, 1.3][j], z = this.punkt || (this.punkt = {}), k = z[j] || (z[j] = (() => { const q = document.createElement("canvas"); q.width = q.height = a * 4; const x = q.getContext("2d"); x.scale(4, 4); x.arc(a / 2, a / 2, r, 0, PI2); x.fillStyle = INK; x.fill(); return [c.createPattern(q, "repeat"), c.createPattern(q, "repeat")]; })());
    k[0].setTransform(new DOMMatrix().scale(.25)); k[1].setTransform(new DOMMatrix().translate(-f * .09, 1.6 * Math.sin(f * .05)).rotate(2.4 + j).scale(1.035 / 4)); return k;
  }
};

/* ---- 228 Bügeleisen ------------------------------------------------------ */
const buegeleisen = {
  n: 230, leinwand: true, vorlage: { bild: "p17-amt" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); this.z = zeichnung(szene(o.bild, "p17b"), 16);
    const NX = this.NX = 13, NY = this.NY = 8, DX = this.DX = W / (NX - 2), DY = this.DY = H / (NY - 2); this.k = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const n = j * 20 + i; this.k.push([(i - 1 + 0.55 * (zufall(n + 3) - 0.5)) * DX, (j - 1 + 0.55 * (zufall(n + 77) - 0.5)) * DY, (zufall(n + 5) - 0.5) * 150, (zufall(n + 50) - 0.5) * 130]); }
    this.d = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const o = j * (NX + 1) + i, q = [o, o + 1, o + NX + 2, o + NX + 1]; if (zufall(o + 900) > 0.5) this.d.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else this.d.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]); }
    // Jeder Punkt gehört zu einem Dreieck; seine Anteile stehen fest, verschoben werden nur die Ecken
    const finde = (x, y) => { let best = null, wert = -1e9; for (const d of this.d) { const [A, B, C] = d.map(i => this.k[i]), n = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]), a = ((B[1] - C[1]) * (x - C[0]) + (C[0] - B[0]) * (y - C[1])) / n, b = ((C[1] - A[1]) * (x - C[0]) + (A[0] - C[0]) * (y - C[1])) / n, m = Math.min(a, b, 1 - a - b); if (m > wert) { wert = m; best = [...d, a, b]; if (m >= 0) break; } } return best; };
    for (const q of this.z) for (const t of q.t) { const n = t.p.length / 2; t.e = new Uint16Array(n * 3); t.w = new Float32Array(n * 2); for (let i = 0; i < n; i++) { const [a, b, c, u, w] = finde(t.p[2 * i], t.p[2 * i + 1]); t.e.set([a, b, c], 3 * i); t.w.set([u, w], 2 * i); } }
    // Bügeleisen von der Seite, Spitze nach rechts, Sohle auf y = 0
    const st = strich(8), P = `<path d="M-300,-160C-420,-190 -470,-60 -640,-120C-800,-180 -860,-60 -1200,-140" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="M-300,-160C-420,-190 -470,-60 -640,-120C-800,-180 -860,-60 -1200,-140" fill="none" stroke="${WEISS}" stroke-width="7" stroke-linecap="round"/>`;
    const eisen = `${P}<path d="M-250,-34L-250,-150C-250,-196 -200,-200 -130,-200L20,-196C120,-190 210,-120 258,-34Z" fill="${INK}"${st}/><path d="M-250,-34L-250,-84L212,-84C232,-68 246,-52 258,-34Z" fill="${WEISS}"${st}/><path d="M-262,-34H276C262,-14 244,0 216,0H-262Z" fill="${INK}"${st}/>
      <path d="M-206,-196V-290C-206,-322 -190,-330 -160,-330H-6C40,-330 62,-290 70,-190L22,-194C18,-250 8,-280 -20,-280H-140C-154,-280 -158,-274 -158,-262V-198Z" fill="${WEISS}"${st}/><circle cx="96" cy="-128" r="22" fill="${WEISS}"${st}/><path d="M96,-128V-146"${st}/>`;
    // Die große Hand umfasst den Griff von oben, der Arm läuft nach hinten oben aus dem Bild
    const hand = handZeichnen({ haltung: "griff", ansicht: "vorn", an: "griff", x: -76, y: -300, g: 0.82, dreh: 158, strich: 8 }).ganz;
    this.eisen = zeichnung(eisen + hand, 9999);
  },
  zeige(f) {
    // Erst zerknittert das Bild, dann drei Bahnen: hin, zurück, hin
    const c = this.c, kn = weg(f, 8, 16), BAHN = [330, 660, 1010], AB = [34, 88, 142], D = 50, x = i => { const t = anteil(f, AB[i], D), u = t * t * (3 - 2 * t); return i % 2 ? mische(2350, -430, u) : mische(-430, 2350, u); };
    let ex = -700, ey = BAHN[0], hin = 1; for (let i = 0; i < 3; i++) if (f >= AB[i] - 2) { ex = x(i); ey = BAHN[i]; hin = i % 2 ? -1 : 1; }
    // Wie weit jede Ecke noch verschoben ist
    const v = this.v || (this.v = new Float32Array(this.k.length * 2)), rest = this.rest || (this.rest = new Float32Array(this.k.length));
    this.k.forEach(([px, py, dx, dy], i) => { const b = py < 345 ? 0 : py < 675 ? 1 : 2, vorbei = b % 2 ? px - x(b) : x(b) - px, r = kn * (f < AB[b] ? 1 : 1 - Math.min(Math.max((vorbei + 120) / 260, 0), 1)); rest[i] = r; v[2 * i] = dx * r; v[2 * i + 1] = dy * r; });
    leer(c);
    for (const q of this.z) {
      c.beginPath();
      for (const { p, zu, e, w } of q.t) { for (let i = 0, n = p.length / 2; i < n; i++) { const a = e[3 * i], b = e[3 * i + 1], d = e[3 * i + 2], A = w[2 * i], B = w[2 * i + 1], C = 1 - A - B, X = p[2 * i] + v[2 * a] * A + v[2 * b] * B + v[2 * d] * C, Y = p[2 * i + 1] + v[2 * a + 1] * A + v[2 * b + 1] * B + v[2 * d + 1] * C; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } if (zu) c.closePath(); }
      if (q.f !== "none") { c.fillStyle = farbe(c, q.f); c.fill(); }
      if (q.l !== "none") { c.strokeStyle = farbe(c, q.l); c.lineWidth = q.b; c.lineCap = q.ende; c.lineJoin = q.ecke; c.setLineDash(q.strich || []); c.stroke(); }
    }
    c.setLineDash([]);
    // Knicke: Kanten der Dreiecke, dazu Punkte auf den Seiten, die im Schatten liegen
    const P = i => [this.k[i][0] + v[2 * i], this.k[i][1] + v[2 * i + 1]], punkte = this.punkte || (this.punkte = (() => { const k = document.createElement("canvas"); k.width = k.height = 14; const y = k.getContext("2d"); y.beginPath(); y.arc(7, 7, 1.9, 0, PI2); y.fill(); return c.createPattern(k, "repeat"); })());
    this.d.forEach((d, i) => { const r = Math.min(...d.map(j => rest[j])); if (r < 0.2) return; if (zufall(i + 31) < 0.3 * r) flaeche(c, d.map(P), punkte); if (zufall(i + 200) < 0.62) linie(c, [P(d[0]), P(d[1 + i % 2])], 3.2 * r + 0.6); });
    // Dampf
    const da = f >= AB[0] - 2 && f < AB[2] + D;
    if (da) for (let i = 0; i < 7; i++) { const q = ((f * 0.045 + i / 7) % 1), r = 12 + 34 * q, X = ex - hin * (180 + 210 * q + 40 * zufall(i)), Y = ey - 40 - 150 * q - 50 * zufall(i + 4); c.beginPath(); c.arc(X, Y, r * (1 - q * 0.35), 0, PI2); c.fillStyle = WEISS; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
    if (da) { c.setTransform(hin * 0.95, 0, 0, 0.95, ex, ey); male(c, this.eisen); c.setTransform(1, 0, 0, 1, 0, 0); }
  }
};

/* ---- 243 Kleiner Planet -------------------------------------------------- */
const planet = {
  n: 330, leinwand: true, vorlage: { bild: "p17-ort", motiv: "a" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p17p"), z = zeichnung(s, 12); this.id = o.motiv; this.boden = z.filter(q => !q.id);
    this.eigen = o.bild === this.vorlage.bild;
    const ids = [...new Set(z.map(q => q.id))].filter(i => i && i !== o.motiv); let d = ids.map(id => { const q = z.filter(e => e.id === id); return { id, z: q, u: umfang(q) }; });
    // Höchstens zwölf Dinge, die größten; von links nach rechts um den Umfang verteilt
    d = d.sort((a, b) => b.u.b * b.u.h - a.u.b * a.u.h); this.weg = d.slice(12); d = d.slice(0, 12).sort((a, b) => a.u.x - b.u.x);
    const R = this.R = 262, L = this.L = PI2 * R, hoch = Math.max(...d.map(q => q.u.h)), g = this.g = Math.min(1, 235 / hoch); let sum = 0; d.forEach(q => { sum += Math.max(q.u.b * g, 60); }); const eng = Math.min(1, (L - 90) / sum); let x = 0; const luft = (L - 90 - sum * eng) / d.length;
    d.forEach(q => { const b = Math.max(q.u.b * g, 60) * eng; q.x = x + b / 2 - (L - 90) / 2; q.g = Math.min(g, g * eng * 1.12); x += b + luft; }); this.d = d;
    this.fig = z.filter(q => q.id === o.motiv); this.fu = umfang(this.fig); if (this.eigen) { this.F = mitFigur(z, "a", "p17-lauf", s); this.schritt = 0; }
  },
  zeige(f) {
    const c = this.c, R = this.R, L = this.L, reihe1 = weg(f, 14, 34), rund = f < 58 ? 0 : 1 - Math.pow(1 - anteil(f, 58, 56), 2.2), T = 122, dreh = -PI2 * anteil(f, T, 200), geht = f >= T && f < T + 200, y0 = 700;
    // Krümmung wächst von 0 bis 1/R; der höchste Punkt bleibt stehen
    const kr = rund / R, oben = mische(y0, 560 - R, rund), P = (s, h) => { if (kr < 1e-5) { X = 960 + s; Y = oben - h; return; } const a = s * kr + (rund >= 1 ? dreh : 0), r = 1 / kr; X = 960 + (r + h) * Math.sin(a); Y = oben + r - (r + h) * Math.cos(a); };
    leer(c);
    if (reihe1 < 1) { c.setTransform(1, 0, 0, 1, 0, 1150 * reihe1 * reihe1); male(c, this.boden); c.setTransform(1, 0, 0, 1, 0, 0); }
    // Boden: Band mit Rasterkante, das sich zur Scheibe schließt
    if (reihe1 > 0) {
      const tief = mische(46, R, Math.pow(rund, 1.5)), halb = L / 2, p = [], n = 90, y = 700 * (1 - reihe1);
      c.setTransform(1, 0, 0, 1, 0, y);
      for (let i = 0; i <= n; i++) { P(-halb + L * i / n, 0); p.push([X, Y]); } const q = []; for (let i = n; i >= 0; i--) { P(-halb + L * i / n, -tief); q.push([X, Y]); }
      flaeche(c, [...p, ...q], rund >= 1 ? PAPIER : PAPIER); const kante = []; for (let i = n; i >= 0; i--) { P(-halb + L * i / n, -Math.min(tief, 30)); kante.push([X, Y]); }
      flaeche(c, [...p, ...kante], farbe(c, "url(raster)"));
      linie(c, p, 5); linie(c, kante, 4); if (rund < 1) { linie(c, [p[0], q[n]], 5); linie(c, [p[n], q[0]], 5); if (tief < R * 0.98) linie(c, q, 5); }
      // Steine im Inneren zeigen die Drehung
      for (let i = 0; i < 12; i++) { const s = -halb + L * (i + 0.5) / 12, h = -60 - 105 * zufall(i + 3); if (-h > tief - 14) continue; P(s, h); const X1 = X, Y1 = Y; P(s + 34, h); linie(c, [[X1, Y1], [X, Y]], 5); }
      c.setTransform(1, 0, 0, 1, 0, 0);
    }
    if (reihe1 < 1) for (const q of this.weg) { c.setTransform(1, 0, 0, 1, 0, 1150 * reihe1 * reihe1); male(c, q.z); c.setTransform(1, 0, 0, 1, 0, 0); }
    // Dinge: springen in die Reihe, dann stehen sie senkrecht auf der Rundung
    this.d.forEach((q, i) => {
      const t = weg(f, 14 + i * 1.6, 28), g = mische(1, q.g, t), u = q.u, sprung = 120 * Math.sin(Math.PI * Math.min(Math.max(t, 0), 1));
      if (f < 14) { male(c, q.z); return; }
      male(c, q.z, (x, y) => { const s = q.x + (x - u.x) * g, h = (u.unten - y) * g - 9; P(s, h); if (t < 1) { X = mische(x, X, t); Y = mische(y, Y, t) - sprung; } }, mische(1, 0.86, t));
    });
    // Die Figur geht oben auf der Stelle, der Planet dreht sich unter ihr
    const t = weg(f, 14, 30), fu = this.eigen ? this.F.fuss : [this.fu.x, this.fu.unten], g = mische(1, this.eigen ? 0.92 : Math.min(150 / this.fu.h, 1), t); let q = this.fig;
    if (this.eigen) { const K = this.F.P; q = f < 14 ? this.fig : geht ? K.geht[Math.floor(f - T) % 24] : f < T ? K.start[0] : K.steht[0]; }
    P(0, 0); if (rund >= 1) { X = 960; Y = oben; } const zx = mische(fu[0], 960, t), zy = mische(fu[1], oben + 7, t) - 150 * Math.sin(Math.PI * t);
    male(c, q, (x, y) => { X = zx + (x - fu[0]) * g; Y = zy + (y - fu[1]) * g; });
  }
};

Object.assign(EFFEKTE, { druckwelle, gummiband, wasser, strudel, kaleidoskop, fischauge, riesig, gezeiten, buegeleisen, planet });
}
