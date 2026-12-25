/* Paket 18: Bildfläche zerteilen. Bauweise siehe pipeline/LIESMICH.md.
   Alle Effekte zeichnen auf die Leinwand. Der erste Abschnitt ist aus Paket 17 übernommen. */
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
    else if (e.tagName === "circle" || e.tagName === "ellipse") { const rx = z("r") || z("rx"), ry = z("r") || z("ry"), n = Math.max(Math.min(Math.ceil(Math.max(rx, ry) * 0.7), 72), 10), p = []; for (let i = 0; i < n; i++) p.push(z("cx") + rx * Math.cos(i * PI2 / n), z("cy") + ry * Math.sin(i * PI2 / n)); t = [{ p, zu: true }]; }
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

/* ---- Hilfen dieses Pakets ------------------------------------------------ */
/* Formen einmal auf eine Leinwand legen; ohne Grund bleibt sie durchsichtig */
const karte = (formen, grund = true) => { const q = document.createElement("canvas"); q.width = W; q.height = H; const c = q.getContext("2d"); if (grund) leer(c); male(c, formen); return q; };
const normal = c => c.setTransform(1, 0, 0, 1, 0, 0);
const vieleck = (c, p) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); };
const kreis = (c, x, y, r, f, b = 0) => { c.beginPath(); c.arc(x, y, r, 0, PI2); c.fillStyle = f; c.fill(); if (b) { c.lineWidth = b; c.strokeStyle = INK; c.stroke(); } };
/* Gezackter Stern um (0, 0), i verändert die Zacken */
const stern = (n, r, tief, i) => Array.from({ length: n * 2 }, (_, k) => { const a = k * Math.PI / n, q = r * (k % 2 ? tief : 1) * (0.86 + 0.28 * zufall(k + i)); return [q * 1.45 * Math.cos(a), q * 0.95 * Math.sin(a)]; });
/* Große Hand auf der Leinwand: die Züge aus handZeichnen, ohne Umweg über Vielecke */
const malHand = (c, svg) => { for (const [, d, a] of svg.matchAll(/<path d="([^"]*)" ([^>]*)\/>/g)) { const p = new Path2D(d), wert = n => (a.match(new RegExp(`${n}="([^"]*)"`)) || [])[1], f = wert("fill"), l = wert("stroke"); if (f && f !== "none") { c.fillStyle = f; c.fill(p); } if (l) { c.strokeStyle = l; c.lineWidth = +wert("stroke-width"); c.lineJoin = c.lineCap = "round"; c.stroke(p); } } };
/* Stelle zwischen Zeigefinger- und Daumenkuppe im Handraum: Anker für alles, was dazwischen klemmt */
const kuppen = h => { const p = HAND.skelett(typeof h === "string" ? HAND.HALTUNGEN[h] : h, 1700).p; return p.zeigefinger.map((v, i) => (v + p.daumen[i]) / 2); };
/* Kleines Blatt Papier, frei gedreht */
const zettel = (c, x, y, a, b, g) => { const p = (u, v) => [x + g * (u * Math.cos(a) - v * Math.sin(a) * Math.cos(b)), y + g * 0.85 * (u * Math.sin(a) + v * Math.cos(a) * Math.cos(b))]; flaeche(c, [p(-30, -42), p(30, -42), p(30, 42), p(-30, 42)], WEISS, 3.8); for (const v of [-22, -6, 10]) linie(c, [p(-18, v), p(v > 0 ? 4 : 18, v)], 3); };

/* ---- 149 Gesprungene Scheibe --------------------------------------------- */
const scheibe = {
  n: 170, leinwand: true, vorlage: { bild: "p18-scheibe", zu: "quartier" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p18s"), z = zeichnung(s, 9999); this.nach = karte(zeichnung(szene(o.zu, "p18s2"), 9999));
    if (o.bild === this.vorlage.bild) { const F = mitFigur(z, "a", "p18-scheibe", s); this.b = [karte(F.mit(F.P.steht[0])), ...F.P.duckt.map(q => karte(F.mit(q)))]; } else this.b = [karte(z)];
    // Sprungnetz: Strahlen und Ringe um den Einschlag, beide unregelmäßig
    const m = this.m = [1130, 430], N = 15, R = [0, 62, 150, 290, 480, 760, 1150, 1700], P = (i, k) => { i = (i + N) % N; const a = (i + 0.5 * (zufall(i + 3) - 0.5)) * PI2 / N + 0.16 * (zufall(i * 7 + k) - 0.5), r = R[k] * (k ? 0.82 + 0.36 * zufall(i * 11 + k * 5) : 0); return [m[0] + r * Math.cos(a), m[1] + r * Math.sin(a)]; };
    this.strahl = Array.from({ length: N }, (_, i) => R.map((_, k) => P(i, k))); this.R = R; this.sch = [];
    for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < N; i++) {
      const p = k ? [P(i, k), P(i, k + 1), P(i + 1, k + 1), P(i + 1, k)] : [m, P(i, 1), P(i + 1, 1)], x = p.reduce((a, q) => a + q[0], 0) / p.length, y = p.reduce((a, q) => a + q[1], 0) / p.length;
      if (Math.max(...p.map(q => q[0])) < 0 || Math.min(...p.map(q => q[0])) > W || Math.max(...p.map(q => q[1])) < 0 || Math.min(...p.map(q => q[1])) > H) continue;
      this.sch.push({ p, x: Math.min(Math.max(x, 0), W), y: Math.min(Math.max(y, 0), H), ab: 58 + k * 6 + 22 * zufall(i * 3 + k * 17), w: (zufall(i + k * 9) - 0.5) * 0.11, vx: (x - m[0]) * 0.006 + (zufall(i * 5 + k) - 0.5) * 5 });
    }
  },
  zeige(f) {
    const c = this.c, T = 26, m = this.m, b = this.b[Math.min(Math.max(Math.floor((f - T) / 2) + 1, 0), this.b.length - 1)]; normal(c);
    if (f < T) c.drawImage(b, 0, 0);
    else {
      // Beim Aufschlag ruckt das Bild kurz
      const t = f - T, ruck = 9 * Math.exp(-t / 4) * Math.cos(t * 2);
      if (f < 58) c.drawImage(b, ruck, ruck * 0.5); else c.drawImage(this.nach, 0, 0);
      // Risse laufen los: erst die Strahlen, dann die Ringe
      if (f < 58) {
        const r = 1800 * weg(f, T, 22), ring = (f - T - 8) / 3; if (f < T + 1) kreis(c, ...m, 40, PAPIER);
        for (const s of this.strahl) { const p = [s[0]]; for (let k = 1; k < s.length; k++) { const u = (r - this.R[k - 1]) / (this.R[k] - this.R[k - 1]); if (u <= 0) break; p.push([mische(s[k - 1][0], s[k][0], Math.min(u, 1)), mische(s[k - 1][1], s[k][1], Math.min(u, 1))]); } linie(c, p, 5.5); }
        this.strahl.forEach((s, i) => { const n = this.strahl[(i + 1) % this.strahl.length]; for (let k = 1; k < s.length; k++) if (ring > k + zufall(i + k * 5) * 1.5) linie(c, [s[k], n[k]], 4); });
      } else for (const s of this.sch) {
        const u = Math.max(f - s.ab, 0), y = 0.95 * u * u; if (s.y + y > H + 700) continue;
        c.save(); c.translate(s.x + s.vx * u, s.y + y); c.rotate(s.w * u); c.translate(-s.x, -s.y); vieleck(c, s.p); c.save(); c.clip(); c.drawImage(b, 0, 0); c.restore(); c.lineWidth = 5; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.restore();
      }
    }
    // Der Stein: von vorn ins Bild, danach fällt er mit den ersten Scherben
    if (f >= 8 && f < 74) {
      const u = Math.min((f - 8) / (T - 8), 1), t = Math.max(f - T - 6, 0), x = mische(500, m[0], u), y = mische(1500, m[1], u) - 420 * Math.sin(Math.PI * u) + 1.1 * t * t, g = mische(4.4, 0.8, Math.pow(u, 0.6)), a = u * 5 + t * 0.09, K = [[-62, 8], [-44, -42], [4, -60], [52, -38], [66, 10], [34, 50], [-26, 54]], Q = (p) => [x + g * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), y + g * (p[0] * Math.sin(a) + p[1] * Math.cos(a))], M = Q([6, -10]);
      flaeche(c, K.map(Q), WEISS, 7); flaeche(c, [M, Q(K[4]), Q(K[5]), Q(K[6])], farbe(c, "url(raster)"), 5); flaeche(c, [M, Q(K[6]), Q(K[0]), Q(K[1])], WEISS, 5); linie(c, [M, Q(K[2])], 5);
    }
  }
};

/* ---- 161 Comic-Explosion ------------------------------------------------- */
const explosion = {
  n: 210, leinwand: true, vorlage: { bild: "p18-drucker", motiv: "drucker", zu: "p18-danach" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const eigen = this.eigen = o.bild === this.vorlage.bild, s = szene(o.bild, "p18e"), z = zeichnung(s, 9999), u = this.u = umfang(z, o.motiv); this.id = o.motiv; this.z = z;
    if (eigen) { this.F = mitFigur(z, "a", "p18-drucker", s); const t = szene(o.zu, "p18e2"), y = zeichnung(t, 9999), D = mitFigur(y, "a", "p18-danach", t); this.nach = [karte(D.mit(D.P.starr[0])), karte(D.mit(D.P.schaut[0]))]; }
    else this.nach = [karte(z.filter(q => q.id !== o.motiv))];
    this.b = karte(z.filter(q => q.id !== o.motiv && !(eigen && q.id === "a")));
    this.m = [u.x, u.y];
  },
  zeige(f) {
    const c = this.c, T = 56, m = this.m, bebt = f < 14 ? 0 : Math.min((f - 14) / 40, 1); normal(c);
    if (f < T + 8) {
      c.drawImage(this.b, 0, 0);
      const dick = 1 + 0.22 * bebt * bebt, x = bebt * 13 * Math.sin(f * 2.4), y = -bebt * 16 * Math.abs(Math.sin(f * 1.3)), un = this.u.unten;
      if (this.eigen) male(c, f < 20 ? this.F.P.steht[0] : reihe(this.F.P.sorgt, (f - 20) / 3));
      male(c, this.z.filter(q => q.id === this.id), (a, b) => { X = m[0] + (a - m[0]) * dick + x * (un - b) / Math.max(this.u.h, 1); Y = un + (b - un) * dick + y; });
      if (bebt > 0.15) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const X0 = m[0] + s * (this.u.b * 0.72 + 14 + (f % 6) * 3), Y0 = m[1] - 46 + i * 44; linie(c, [[X0, Y0], [X0 + s * (22 + 34 * bebt), Y0 - 10 + i * 10]], 7); }
    } else c.drawImage(this.nach[f > 150 && this.nach[1] ? 1 : 0], 0, 0);
    // Stern in Lagen, jede wächst etwas später; am Ende reißt er von innen auf
    if (f >= T && f < 116) {
      const auf = Math.pow(anteil(f, 96, 18), 1.7) * 1900, mx = mische(m[0], 960, weg(f, T, 10)), my = mische(m[1], 520, weg(f, T, 10));
      c.save(); if (auf > 0) { c.beginPath(); c.rect(-10, -10, W + 20, H + 20); stern(13, auf, 0.62, 50).forEach((q, i) => i ? c.lineTo(mx + q[0], my + q[1]) : c.moveTo(mx + q[0], my + q[1])); c.closePath(); c.clip("evenodd"); }
      const lage = (ab, r, n, i, f1, b) => { const g = weg(f, T + ab, 9) * (1 + 0.025 * Math.sin((f - T) * 0.25 + i)); if (g <= 0) return; const a = 0.05 * Math.sin((f - T) * 0.06 + i); flaeche(c, stern(n, r * g, 0.68, i).map(([x, y]) => [mx + x * Math.cos(a) - y * Math.sin(a), my + x * Math.sin(a) + y * Math.cos(a)]), farbe(c, f1), b); };
      lage(0, 1750, 16, 1, WEISS, 12); lage(2, 1010, 15, 20, "url(raster)", 11); lage(4, 700, 13, 40, WEISS, 13); lage(6, 510, 12, 60, PAPIER, 9);
      // Strahlen im äußeren Feld
      if (f > T + 5) for (let i = 0; i < 30; i++) { const a = i * PI2 / 30 + 0.1, r = 1080 + 130 * zufall(i), q = 150 + 260 * zufall(i + 7); linie(c, [[mx + r * Math.cos(a) * 1.1, my + r * Math.sin(a) * 0.75], [mx + (r + q) * Math.cos(a) * 1.1, my + (r + q) * Math.sin(a) * 0.75]], 9); }
      const g = weg(f, T + 7, 9) * (1 + 0.05 * Math.sin((f - T) * 0.5)); if (g > 0) { c.translate(mx, my); c.rotate(0.14); c.scale(g, g); flaeche(c, [[-74, -262], [82, -262], [38, 92], [-28, 92]], INK, 10); flaeche(c, [[-44, 142], [54, 142], [46, 234], [-50, 234]], INK, 10); }
      c.restore(); if (auf > 0 && auf < 1700) { c.beginPath(); stern(13, auf, 0.62, 50).forEach(q => c.lineTo(mx + q[0], my + q[1])); c.closePath(); c.lineWidth = 12; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); }
    }
    // Papier regnet nach
    if (f > 98) for (let i = 0; i < 16; i++) { const t = f - 98 - 40 * zufall(i), y = -90 + t * (7 + 5 * zufall(i + 30)), x = 180 + 1560 * zufall(i + 60) + 60 * Math.sin(t * 0.07 + i); if (t > 0 && y < 1180) zettel(c, x, y, 0.5 * Math.sin(t * 0.06 + i) + i, t * 0.08 + i, 1.05); }
  }
};

/* ---- 165 Lamellen -------------------------------------------------------- */
const lamellen = {
  n: 140, leinwand: true, vorlage: { bild: "keller", zu: "quartier" },
  baue(el, v, o) { this.c = el.getContext("2d"); this.b = [o.bild, o.zu].map((b, i) => karte(zeichnung(szene(b, "p18l" + i), 9999))); },
  zeige(f) {
    const c = this.c, N = 12, h = H / N, da = weg(f, 6, 14) - weg(f, 112, 14), AB = 36; normal(c);
    if (da <= 0) { c.drawImage(this.b[f < 60 ? 0 : 1], 0, 0); return; }
    c.fillStyle = farbe(c, "url(licht)"); c.fillRect(0, 0, W, H);
    const schnur = [330, 960, 1590]; schnur.forEach(x => linie(c, [[x, 0], [x, H]], 5));
    for (let i = 0; i < N; i++) {
      const t = f - AB - i * 1.8, a = Math.PI * haus(t / 30) + (t > 30 ? 0.16 * Math.exp(-(t - 30) / 6) * Math.sin((t - 30) * 0.7) : 0), C = Math.cos(a), hh = Math.max(Math.abs(C) * h, 0), y = (i + 0.5) * h, vorn = C > 0, S = Math.abs(Math.sin(a)), spalt = 4 * da;
      if (hh > 1) c.drawImage(this.b[vorn ? 0 : 1], 0, i * h, W, h, 0, y - hh / 2, W, hh);
      // Kante der Lamelle: zeigt sich, solange sie schräg steht
      const k = 15 * S; if (k > 0.6) { const e = vorn ? y + hh / 2 - k * 0.5 : y - hh / 2 - k * 0.5; c.fillStyle = WEISS; c.fillRect(-10, e, W + 20, k); c.lineWidth = 4; c.strokeStyle = INK; c.strokeRect(-10, e, W + 20, k); }
      c.lineWidth = spalt; c.strokeStyle = INK; c.beginPath(); c.moveTo(0, y - hh / 2); c.lineTo(W, y - hh / 2); c.moveTo(0, y + hh / 2); c.lineTo(W, y + hh / 2); c.stroke();
      if (S > 0.25) schnur.forEach(x => linie(c, [[x, y - hh / 2 - 5], [x, y + hh / 2 + 5]], 5 * S));
    }
    // Zugschnur mit Griff, daran zieht die Hand
    const zieht = weg(f, AB - 6, 40) - weg(f, 84, 14), y = mische(-260, 420, da) + 330 * zieht, x = 1500; linie(c, [[x, -10], [x, y]], 15); linie(c, [[x, -10], [x, y]], 6, WEISS); flaeche(c, [[x - 13, y], [x + 13, y], [x + 22, y + 86], [x - 22, y + 86]], WEISS, 7);
    const hin = weg(f, 14, 14) - weg(f, 82, 16); if (hin > 0) {
      // Die Faust schließt sich um die Schnur dicht über dem Griff, zieht und öffnet sich wieder
      const zu = weg(f, 24, 8) - weg(f, 80, 7), h = handZeichnen({ x: x + 620 * (1 - hin), y: y - 48 + 170 * (1 - hin), g: 0.62, haltung: handMischen("offen", "griff", zu), ansicht: "flaeche", dreh: -90 + 9 * zieht * hin, arm: 1500, an: "mitte" }); malHand(c, h.ganz);
      if (zu < 0.5) { linie(c, [[x, -10], [x, y]], 15); linie(c, [[x, -10], [x, y]], 6, WEISS); flaeche(c, [[x - 13, y], [x + 13, y], [x + 22, y + 86], [x - 22, y + 86]], WEISS, 7); }
    }
  }
};

/* ---- 166 Aufkleber abziehen ---------------------------------------------- */
const aufkleber = {
  n: 180, leinwand: true, vorlage: { bild: "p18-heute", zu: "p18-frueher" },
  baue(el, v, o) { this.c = el.getContext("2d"); this.b = [o.bild, o.zu].map((b, i) => karte(zeichnung(szene(b, "p18a" + i), 9999))); this.rest = Array.from({ length: 9 }, (_, i) => { const x = [90, 1810, 150, 1700, 860, 1830, 60, 1240, 420][i], y = [70, 110, 860, 780, 60, 480, 420, 910, 960][i], n = 9; return Array.from({ length: n }, (_, k) => { const a = k * PI2 / n, r = (34 + 38 * zufall(i * 9 + k)) * (0.8 + 0.5 * zufall(i)); return [x + r * 1.7 * Math.cos(a), y + r * 0.7 * Math.sin(a)]; }); }); },
  /* Hand an der Ecke e: Daumen auf der Rückseite des Blatts, die Finger darunter; zu = 0 offen, 1 gefasst */
  hand(e, zu) { return handZeichnen({ x: e[0] + 62, y: e[1] + 50, g: 0.74, haltung: handMischen("offen", "greift", 0.45 + 0.55 * zu), ansicht: [-15, -25, 0], dreh: 152, arm: 2800, an: "daumen", vor: ["daumen"] }); },
  zeige(f) {
    const c = this.c, n = [-0.86, -0.51], E = [W, H], L = (W * 0.86 + H * 0.51); normal(c);
    // Erst löst sich die Ecke, dann drei Züge
    const p = 150 * weg(f, 20, 16) + (0.3 * L - 150) * weg(f, 46, 26) + 0.28 * L * weg(f, 74, 24) + 0.44 * L * weg(f, 100, 30);
    if (p <= 0) { c.drawImage(this.b[0], 0, 0); } else {
      c.drawImage(this.b[1], 0, 0); this.rest.forEach((r, i) => { flaeche(c, r, WEISS, 3); linie(c, [[r[0][0] - 30, r[0][1]], [r[4][0] + 26, r[4][1]]], 2.4); });
      // d: Abstand von der Ecke entlang der Zugrichtung; bis p ist abgezogen
      const D = q => (q[0] - E[0]) * n[0] + (q[1] - E[1]) * n[1], teile = (poly, innen) => { const aus = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], da = D(a) - p, db = D(b) - p, ia = innen ? da >= 0 : da <= 0, ib = innen ? db >= 0 : db <= 0; if (ia) aus.push(a); if (ia !== ib) { const u = da / (da - db); aus.push([mische(a[0], b[0], u), mische(a[1], b[1], u)]); } }); return aus; };
      const blatt4 = [[0, 0], [W, 0], [W, H], [0, H]], klebt = teile(blatt4, true), ab = teile(blatt4, false), spiegel = q => { const d = 2 * (p - D(q)); return [q[0] + n[0] * d, q[1] + n[1] * d]; };
      if (klebt.length > 2) { c.save(); vieleck(c, klebt); c.clip(); c.drawImage(this.b[0], 0, 0); c.restore(); }
      const lose = ab.map(spiegel);
      if (lose.length > 2 && klebt.length > 0) {
        const e = spiegel(E), zu = weg(f, 20, 12), hand = f < 146 && this.hand(e, zu); if (hand) malHand(c, hand.ganz);
        flaeche(c, lose, WEISS); c.save(); vieleck(c, lose); c.clip();
        // Wölbung an der Knickkante: Raster, dann weiteres Raster
        const band = (a, b, art) => { const t = [-n[1], n[0]], o = [E[0] + n[0] * p, E[1] + n[1] * p], P = (d, s) => [o[0] + n[0] * d + t[0] * s, o[1] + n[1] * d + t[1] * s]; vieleck(c, [P(a, -3000), P(a, 3000), P(b, 3000), P(b, -3000)]); c.fillStyle = farbe(c, art); c.fill(); };
        band(16, 62, "url(raster)"); band(62, 128, "url(licht)"); c.restore(); vieleck(c, lose); c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); if (hand) malHand(c, hand.vorn);
      }
    }
// Die Hand kommt von oben am Rand herunter und schiebt die Finger unter die Ecke
    if (f >= 2 && p <= 0) { const u = weg(f, 2, 17); malHand(c, this.hand([E[0], mische(-420, E[1], u)], 0).ganz); }
  }
};

/* ---- 176 Bauklotzwelt ---------------------------------------------------- */
const bauklotz = {
  n: 210, leinwand: true, vorlage: { bild: "p18-bach", motiv: "haus" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s0 = szene(o.bild, "p18k"), z = zeichnung(s0, 9999), M = MASS[o.bild], eigen = o.bild === this.vorlage.bild, u = umfang(z, o.motiv); this.mit = karte(z);
    const hin = Math.min(...z.map((q, i) => q.id === o.motiv ? i : 1e9)); this.ohne = karte(z.filter(q => q.id !== o.motiv));
    // Grundfläche des Dings aus den Maßen, sonst aus seinem Umriss geschätzt
    const s = this.s = M ? M.s : 2.6, F = M && M.fuss[o.motiv] || (() => { const a = u.b / (48 * s); return [0, 0, 0, a, a, Math.max(u.h / s - 24 * a, 12)]; })(), g = document.createElementNS(NS, "g"); g.innerHTML = s0;
    if (M && M.fuss[o.motiv]) { const e = ding(g, o.motiv).firstElementChild, m = mal(matrix(weltIn(g).getAttribute("transform")), matrix(e.getAttribute("transform"))); this.o = [m[4], m[5]]; } else this.o = [u.x, u.unten - 24 * F[3] * s];
    const [, , , a, b, h] = F, q = this.q = Math.max(Math.cbrt(a * b * h / 25) / 6, 0.12), na = Math.max(Math.round(a / q), 2), nb = Math.max(Math.round(b / q), 2), nh = Math.max(Math.round(h / 25 / q), 2), qa = a / na, qb = b / nb, haus1 = [], giebel = nh > 3 ? Math.ceil(na / 2) : 0;
    for (let k = 0; k < nh; k++) for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const rand = k - (nh - giebel); if (rand >= 0 && (i <= rand - 1 || i >= na - rand)) continue; const innen = i > 0 && i < na - 1 && j > 0 && j < nb - 1 && k < nh - giebel - 1 && k > 0; if (!innen) haus1.push([i * qa, j * qb, k * q]); }
    // Brücke: Rampen, Bogen und Geländer, quer über den Bach oder an Stelle des Dings
    const L = 11, B = Math.min(Math.max(Math.floor((haus1.length - 22) / 19), 3), 8), hoch = [1, 2, 3, 4, 4, 4, 4, 4, 3, 2, 1], unter = [0, 0, 0, 2, 3, 3, 3, 2, 0, 0, 0], ziel = [], mr = eigen ? 5.1 - F[0] : a / 2, ml = eigen ? 7.7 - B * q / 2 - F[1] : b / 2;
    for (let i = 0; i < L; i++) for (let j = 0; j < B; j++) for (let k = Math.min(unter[i], hoch[i] - 1); k < hoch[i] + (j === 0 || j === B - 1 ? 1 : 0); k++) ziel.push([mr + (i - L / 2) * q, ml + (j - B / 2) * q, k * q]);
    // Übrige Klötze liegen als ordentlicher Stapel daneben
    const n = haus1.length; ziel.sort((x, y) => x[2] - y[2]); const rest = n - ziel.length; for (let i = 0; i < rest; i++) { const w = 4, k = Math.floor(i / (w * 6)), j = i % (w * 6); ziel.push([(eigen ? 6.6 : a + 1.4 * q) + (j % w) * q, (eigen ? 0.2 : -2 * q) + Math.floor(j / w) * q, k * q]); }
    haus1.sort((x, y) => x[2] - y[2]); this.k = haus1.map((p, i) => ({ p, z: ziel[i], da: 10 + 22 * p[2] / (nh * q) + 6 * zufall(i), ab: 52 + 30 * (1 - p[2] / (nh * q)) + 16 * zufall(i + 40), an: 104 + 52 * i / n + 4 * zufall(i + 9), w: [(zufall(i + 3) - 0.5) * 5 + mr * 0.7, (zufall(i + 71) - 0.5) * 5 + ml * 0.7] }));
    // Fehlen Klötze für die Brücke, kommen keine dazu: Die Brücke wird dann kürzer gebaut
    this.k.forEach((e, i) => { e.liegt = [e.w[0], e.w[1], 0]; e.i = i; });
  },
  zeige(f) {
    const c = this.c, s = this.s, q = this.q; normal(c); const alle = f >= 40; c.drawImage(alle ? this.ohne : this.mit, 0, 0); if (f < 10) return;
    const teile = [];
    for (const e of this.k) {
      if (f < e.da) continue;
      let [r, l, z] = e.p;
      const t1 = anteil(f, e.ab, 22), t2 = haus(anteil(f, e.an, 22));
      if (t1 > 0) { r = mische(e.p[0], e.liegt[0], t1); l = mische(e.p[1], e.liegt[1], t1); z = mische(e.p[2], 0, t1 * t1) + 1.7 * Math.sin(Math.PI * t1) + (t1 >= 1 ? 0.18 * Math.abs(Math.sin((f - e.ab - 22) * 0.5)) * Math.exp(-(f - e.ab - 22) / 5) : 0); }
      if (t2 > 0) { const [x, y, h] = e.z; r = mische(e.liegt[0], x, t2); l = mische(e.liegt[1], y, t2); z = mische(0, h, t2) + 3.2 * Math.sin(Math.PI * t2); }
      teile.push([r, l, z]);
    }
    teile.sort((a, b) => a[0] + a[1] + a[2] * 1.02 - b[0] - b[1] - b[2] * 1.02);
    const [ox, oy] = this.o, P = (r, l, z) => { const w = ipw(r, l, z * 25, s); return [ox + w[0], oy + w[1]]; }, b = Math.min(Math.max(q * s * 1.5, 1.6), 3.6), ra = farbe(c, "url(raster)");
    for (const [r, l, z] of teile) { const Q = q * 0.985; flaeche(c, [P(r, l + Q, z), P(r + Q, l + Q, z), P(r + Q, l + Q, z + Q), P(r, l + Q, z + Q)], ra, b); flaeche(c, [P(r + Q, l, z), P(r + Q, l + Q, z), P(r + Q, l + Q, z + Q), P(r + Q, l, z + Q)], WEISS, b); flaeche(c, [P(r, l, z + Q), P(r + Q, l, z + Q), P(r + Q, l + Q, z + Q), P(r, l + Q, z + Q)], WEISS, b); }
  }
};

/* ---- 210 Filmriss -------------------------------------------------------- */
const filmriss = {
  n: 220, leinwand: true, vorlage: { bild: "p18-film", motiv: "a" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const s = szene(o.bild, "p18f"), z = zeichnung(s, 9999), i = z.findIndex(q => q.id === o.motiv); this.id = o.motiv; this.eigen = o.bild === this.vorlage.bild;
    this.b = karte(z.filter(q => q.id !== o.motiv).slice(0, i)); this.v = karte(z.filter(q => q.id !== o.motiv).slice(i), false); this.f = z.filter(q => q.id === o.motiv); if (this.eigen) this.F = mitFigur(z, "a", "p18-film", s);
    this.q = document.createElement("canvas"); this.q.width = W; this.q.height = H; this.qc = this.q.getContext("2d");
    this.zack = Array.from({ length: 25 }, (_, k) => [-60 + k * 85, (k % 2 ? 34 : -30) + 34 * (zufall(k + 5) - 0.5)]);
  },
  zeige(f) {
    const c = this.c, RISS = 66, NEU = 142, film = weg(f, 16, 16) - weg(f, 178, 24), g = 1 - 0.2 * film, teil = 1130, takt = f < RISS ? f : f < NEU ? RISS : f - NEU + RISS, q = this.qc;
    // Das Filmbild selbst: Es läuft nur, solange der Streifen läuft
    normal(q); q.drawImage(this.b, 0, 0); if (this.eigen) { q.setTransform(1, 0, 0, 1, takt * 2.6, 0); male(q, this.F.P.geht[Math.floor(takt) % 24]); normal(q); } else male(q, this.f); q.drawImage(this.v, 0, 0);
    // Verrutschen: drei Rucke, beim Weiterlaufen ein ganzes Bild
    const ruck = 150 * weg(f, 36, 5) - 90 * weg(f, 45, 5) + 260 * weg(f, 54, 8), y = f < NEU ? ruck : ruck + (teil - 320) * weg(f, NEU, 26), y0 = f < NEU ? y : y;
    const spalt = 250 * (weg(f, RISS, 8) - weg(f, 100, 16)), schief = 0.075 * (weg(f, RISS, 8) - weg(f, 100, 16)), rest = 16 * weg(f, 100, 16);
    const mitte = 540, lauf = f >= NEU ? (teil - 320) * weg(f, NEU, 26) * g : 0;
    const streifen = (oben) => {
      // Schwarzer Rand mit Löchern, Bilder darüber und darunter
      c.fillStyle = INK; c.fillRect(-190, -3 * teil, W + 380, 7 * teil);
      for (let k = -2; k < 3; k++) { const Y0 = k * teil + y; if (Y0 > (f >= RISS && lauf < 1 && oben ? mitte + 80 : 1300) || Y0 + H < (f >= RISS && lauf < 1 && !oben ? mitte - 80 : -220)) continue; c.drawImage(this.q, 0, Y0); }
      for (let k = -14; k < 28; k++) { const Y0 = k * teil / 8 + (y % (teil / 8)) + 30; c.fillStyle = PAPIER; c.fillRect(-138, Y0, 78, 78); c.fillRect(W + 60, Y0, 78, 78); }
    };
    normal(c); c.fillStyle = PAPIER; c.fillRect(0, 0, W, H); if (film <= 0 && (f < 16 || f >= 202)) { c.drawImage(this.q, 0, 0); return; }
    const haelfte = (o) => {
      c.save(); c.translate(960 + (o ? -rest : 0), mitte + (o ? -spalt / 2 : spalt / 2)); c.scale(g, g); c.rotate(o ? -schief : schief * 0.8); c.translate(-960, -mitte);
      if (f >= RISS) { const n = this.zack.map(([x, w]) => [x * 1.24 - 240, mitte + 30 + w]); vieleck(c, o ? [...n, [2400, -1600], [-400, -1600]] : [...n, [2400, 2600], [-400, 2600]]); c.clip(); streifen(o); vieleck(c, o ? [...n, [2400, -1600], [-400, -1600]] : [...n, [2400, 2600], [-400, 2600]]); c.lineWidth = 16; c.strokeStyle = WEISS; c.lineJoin = "miter"; c.stroke(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
      else streifen(o);
      c.restore();
    };
    if (f < RISS) haelfte(true); else if (lauf < 1) { haelfte(false); haelfte(true); }
    else { c.save(); c.translate(960, mitte); c.scale(g, g); c.translate(-960, -mitte); streifen(true); c.restore(); }
    // Klebestreifen: klatscht auf, läuft dann mit dem Film aus dem Bild
    if (f >= 118 && lauf < 900) {
      const k = 1 + 0.9 * (1 - weg(f, 118, 9)), h = 74, Y0 = mitte + 26 + lauf, p = []; for (let i = 0; i <= 12; i++) p.push([i % 2 ? 1010 : 1034, -h + i * h / 6]); for (let i = 12; i >= 0; i--) p.push([i % 2 ? -1010 : -1034, -h + i * h / 6]);
      c.save(); c.translate(960, Y0); c.rotate(-0.035); c.scale(k * g, k * g); flaeche(c, p, farbe(c, "url(licht)"), 7); for (const [x, l] of [[-620, 150], [-120, 220], [480, 130]]) linie(c, [[x, -30], [x + l, -38]], 4); c.restore();
    }
  }
};

/* ---- 213 Fehldruck ------------------------------------------------------- */
const fehldruck = {
  n: 200, leinwand: true, vorlage: { bild: "p18-druck" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); const z = zeichnung(szene(o.bild, "p18d"), 9999), eins = (fn, grund) => { const q = document.createElement("canvas"); q.width = W; q.height = H; const c = q.getContext("2d"); c.fillStyle = grund; c.fillRect(0, 0, W, H); male(c, z.map(fn)); return q; }, gruen = q => /00ff9c/i.test(q.f), hell = q => q.f === "none" ? "none" : WEISS;
    // Vier Platten; verdeckte Teile bleiben auf jeder Platte verdeckt
    this.p = [eins(q => ({ ...q, l: "none", f: q.f === "none" ? "none" : /fffee5/i.test(q.f) ? PAPIER : WEISS }), PAPIER), eins(q => ({ ...q, l: "none", f: q.f.startsWith("url") ? q.f : hell(q) }), WEISS), eins(q => ({ ...q, l: gruen({ f: q.l }) ? "none" : q.l, f: q.f === INK || q.f === "#000000" ? INK : hell(q) }), WEISS), eins(q => ({ ...q, l: gruen({ f: q.l }) ? q.l : "none", f: gruen(q) ? q.f : hell(q) }), WEISS)];
    if (!z.some(q => gruen(q) || gruen({ f: q.l }))) this.p.pop();
    // Weiß wird durchsichtig: Die Platten liegen dann übereinander wie Druckfarben
    this.p.slice(1).forEach(q => { const c = q.getContext("2d"), d = c.getImageData(0, 0, W, H), a = d.data; for (let i = 0; i < a.length; i += 4) { a[i + 3] = 255 - a[i]; if (a[i + 1] > 128 && a[i] < 128) { a[i] = 0; a[i + 1] = 255; a[i + 2] = 156; } else a[i] = a[i + 1] = a[i + 2] = 0; } c.putImageData(d, 0, 0); });
    this.alles = karte(z);
  },
  zeige(f) {
    const c = this.c; normal(c); const weit = [0.8, 1, 0.45, 1.2], R = [[-1, 0.35, 0.014], [0.9, 0.75, -0.022], [0.12, -0.6, 0.006], [-0.6, -1, 0.03]];
    // Verrutscht in Stufen, sucht zweimal vergeblich, rastet dann ein
    const a = weg(f, 14, 8) * 0.6 + weg(f, 30, 8) * 0.4 - 0.45 * weg(f, 66, 12) + 0.35 * weg(f, 90, 10) - 0.9 * weg(f, 138, 9), an = a > 0.002;
    if (!an) { c.drawImage(this.alles, 0, 0); } else {
      const L = i => { const s = 118 * a * weit[i], d = 0.5 * Math.sin(i * 2 + a * 3) * a; return [R[i][0] * s + 18 * d, R[i][1] * s, R[i][2] * a]; };
      c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
      [0, 1, 3, 2].forEach(i => { if (!this.p[i]) return; const [x, y, w] = L(i); c.save(); c.translate(960 + x, 540 + y); c.rotate(w); c.translate(-960, -540); c.drawImage(this.p[i], 0, 0); c.restore(); });
      // Passkreuze an den Ecken, je Platte eines
      const zeigt = Math.min(a * 3, 1); for (const [X0, Y0] of [[110, 110], [1810, 110], [110, 840], [1810, 840]]) for (const i of [0, 1, 2]) { const [x, y] = L(i), r = 30, m = [X0 + x * 0.8, Y0 + y * 0.8], fa = INK, b = [2.5, 4, 7][i] * zeigt; linie(c, [[m[0] - r * 1.5, m[1]], [m[0] + r * 1.5, m[1]]], b, fa); linie(c, [[m[0], m[1] - r * 1.5], [m[0], m[1] + r * 1.5]], b, fa); c.beginPath(); c.arc(...m, r, 0, PI2); c.lineWidth = b; c.strokeStyle = fa; c.stroke(); }
    }
    // Einrasten: kurze Striche an den Bildecken
    const t = f - 146; if (t >= 0 && t < 14) for (const [X0, Y0, u, v] of [[110, 110, 1, 1], [1810, 110, -1, 1], [110, 840, 1, -1], [1810, 840, -1, -1]]) for (let i = 0; i < 3; i++) { const w = 0.25 + i * 0.53, r = 24 + t * 6, l = 46 * (1 - t / 14); linie(c, [[X0 + u * r * Math.cos(w), Y0 + v * r * Math.sin(w)], [X0 + u * (r + l) * Math.cos(w), Y0 + v * (r + l) * Math.sin(w)]], 8); }
  }
};

/* ---- 289 Naht platzt ----------------------------------------------------- */
const naht = {
  n: 200, leinwand: true, vorlage: { bild: "p18-naht" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); this.b = karte(zeichnung(szene(o.bild, "p18n"), 9999));
    this.st = Array.from({ length: 31 }, (_, i) => 30 + i * 62); this.w = [];
    for (let i = 0; i < 46; i++) { const x = (i / 45 - 0.5) * 2, r = 58 + 66 * zufall(i + 3); this.w.push([960 + x * 830, (zufall(i + 60) - 0.5) * 1.5, r, zufall(i + 90)]); } this.w.sort((a, b) => zufall(a[0]) - zufall(b[0]));
  },
  zeige(f) {
    const c = this.c, T = 74, y0 = x => 520 + 46 * Math.sin(x / 330 + 0.6), t = f - T, auf = t > 0 ? haus(t / 62) * 1 + 0.03 * Math.sin(f * 0.16) * anteil(t, 40, 30) : 0, zerrt = f > 44 && f < T ? (f - 44) / 30 : 0;
    // Öffnung: halbe Höhe an der Stelle x, dazu wölbt sich das Bild
    const weit = 160 + 800 * auf, off = x => { const u = Math.abs(x - 960) / weit; return u >= 1 ? 0 : 205 * auf * Math.pow(1 - u * u, 0.8) * (0.93 + 0.07 * Math.sin(x * 0.05)); }, beule = x => 13 * zerrt * Math.exp(-(((x - 960) / 420) ** 2)) * (1 + 0.3 * Math.sin(f * 1.7));
    normal(c); if (f < 8) { c.drawImage(this.b, 0, 0); return; }
    c.fillStyle = farbe(c, "url(raster)"); c.fillRect(0, 0, W, H);
    const B = 12; for (let x = 0; x < W; x += B) { const m = x + B / 2, y = Math.round(y0(m)), o = off(m), b = beule(m); c.drawImage(this.b, x, 0, B, y, x, 0, B, y - o - b); c.drawImage(this.b, x, y, B, H - y, x, y + o - b, B, H - y - o + b); }
    const kante = v => { const p = []; for (let x = 0; x <= W; x += 20) p.push([x, y0(x) + v * off(x) - beule(x)]); return p; }, naeht = weg(f, 8, 30) * W;
    // Füllung quillt hervor: erst die Umrisse, dann das Weiß, so entsteht ein einziger Bausch
    if (auf > 0.02) {
      const wo = this.w.map(([x, v, r, z]) => { const o = off(x), R = r * Math.min(o / 90, 1.35) * (1 + 0.03 * Math.sin(f * 0.13 + z * 9)); return [x + 14 * Math.sin(z * 30), y0(x) + v * o * 0.92, R]; }).filter(q => q[2] > 4);
      wo.forEach(([x, y, r]) => kreis(c, x, y, r + 7, INK)); wo.forEach(([x, y, r]) => kreis(c, x, y, r, WEISS));
      wo.forEach(([x, y, r], i) => { if (i % 2) return; const a = zufall(i) * 5; c.beginPath(); c.arc(x, y, r * 0.62, a, a + 1.5); c.lineWidth = 4; c.lineCap = "round"; c.strokeStyle = INK; c.stroke(); });
    }
    // Saum: Kante, Falz und Stiche
    const teil = p => p.filter(q => q[0] <= naeht); if (auf > 0) for (const v of [-1, 1]) linie(c, kante(v), 7); else linie(c, teil(kante(0)), 8);
    // Stiche wie auf einem Ball: zwei schräge Fäden treffen sich an der Kante
    this.st.forEach((x, i) => {
      if (x > naeht) return; const o = off(x), y = y0(x) - beule(x), platzt = o > 5;
      for (const v of [-1, 1]) {
        const w = 0.5 * Math.sin(f * 0.2 + i), Y0 = platzt ? y0(x) + v * o : y, p = platzt ? [[x - 20, Y0 + v * 44], [x, Y0 + v * 4], [x + 12 + 16 * w, Y0 - v * 26]] : [[x - 20, y + v * 44], [x + 6, y]];
        linie(c, p, 18); linie(c, p, 8, WEISS); kreis(c, x - 20, (platzt ? Y0 : y) + v * 46, 7, INK);
      }
      // Kleine Falten, solange die Naht spannt
      if (!platzt && zerrt > 0 && i % 2) for (const v of [-1, 1]) linie(c, [[x + 12, y + v * 58], [x + 18, y + v * (58 + 60 * zerrt * (0.6 + 0.6 * zufall(i)))]], 4);
    });
    // Flocken fliegen aus der Mitte
    if (t > 4) for (let i = 0; i < 22; i++) { const u = t - 4 - 22 * zufall(i), a = -Math.PI * (0.12 + 0.76 * zufall(i + 11)), v = 17 + 15 * zufall(i + 22), x = 960 + (zufall(i + 33) - 0.5) * 700 + Math.cos(a) * v * u, y = 500 + Math.sin(a) * v * u + 0.42 * u * u; if (u < 0 || y > H + 80) continue; const r = 13 + 17 * zufall(i + 44); kreis(c, x, y, r + 5, INK); kreis(c, x + r * 0.9, y + 5, r * 0.7 + 5, INK); kreis(c, x, y, r, WEISS); kreis(c, x + r * 0.9, y + 5, r * 0.7, WEISS); }
  }
};

/* ---- 290 Flicken --------------------------------------------------------- */
const flicken = {
  n: 250, leinwand: true, vorlage: { bild: "p18-flicken", zu: "buero" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); this.b = karte(zeichnung(szene(o.bild, "p18t"), 9999)); const q = karte(zeichnung(szene(o.zu, "p18t2"), 9999)); this.q = q;
    this.m = [1235, 560]; const bw = this.bw = 285, bh = this.bh = 205;
    this.loch = Array.from({ length: 22 }, (_, i) => { const a = i * PI2 / 22, r = (i % 2 ? 0.74 : 1) * (0.84 + 0.3 * zufall(i + 8)); return [205 * r * Math.cos(a), 135 * r * Math.sin(a)]; });
    // Flicken: Rechteck mit Zackenschnitt
    const p = this.rand = [], zz = (x0, y0, x1, y1, n, nx, ny) => { for (let i = 0; i < n; i++) p.push([mische(x0, x1, i / n) + (i % 2 ? nx : 0), mische(y0, y1, i / n) + (i % 2 ? ny : 0)]); }; zz(-bw, -bh, bw, -bh, 26, 0, -15); zz(bw, -bh, bw, bh, 18, 15, 0); zz(bw, bh, -bw, bh, 26, 0, 15); zz(-bw, bh, -bw, -bh, 18, -15, 0);
    // Stiche rundherum, im Uhrzeigersinn ab oben rechts
    const w = bw - 8, h = bh - 8, um = [[w, -h], [w, h], [-w, h], [-w, -h], [w, -h]], N = 26, ges = 4 * (w + h); this.st = [];
    for (let i = 0; i < N; i++) { let d = (i + 0.5) * ges / N; for (let k = 0; k < 4; k++) { const [a, b] = [um[k], um[k + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) { const u = d / l, n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; this.st.push({ x: mische(a[0], b[0], u), y: mische(a[1], b[1], u), n }); break; } d -= l; } }
  },
  zeige(f) {
    const c = this.c, [mx, my] = this.m, AB = 84, JE = 4.6, N = this.st.length; normal(c); c.drawImage(this.b, 0, 0); if (f < 10) return;
    // Das Loch reißt auf, Fetzen klappen nach außen
    const g = 0.45 * weg(f, 10, 8) + 0.55 * weg(f, 24, 9), w = -0.05, C = Math.cos(w), S = Math.sin(w);
    if (f < 78) { const p = this.loch.map(([x, y]) => [mx + x * g, my + y * g]); flaeche(c, p, farbe(c, "url(raster)"), 7); for (let i = 0; i < 22; i += 2) { const a = p[(i + 21) % 22], b = p[(i + 1) % 22], q = p[i], z = [q[0] + (q[0] - mx) * 0.26 * g, q[1] + (q[1] - my) * 0.32 * g]; flaeche(c, [[mische(a[0], q[0], 0.55), mische(a[1], q[1], 0.55)], z, [mische(b[0], q[0], 0.55), mische(b[1], q[1], 0.55)]], WEISS, 5); } }
    // Der Flicken segelt herein
    const u = weg(f, 46, 26), stufe = f >= 46, P = (x, y) => [mx + x * C - y * S, my + x * S + y * C];
    if (stufe) { const k = mische(2.1, 1, u), a = w + 0.7 * (1 - u), x = mx + 760 * (1 - u), y = my - 900 * (1 - u); c.save(); c.translate(x, y); c.rotate(a); c.scale(k, k); vieleck(c, this.rand); c.save(); c.clip(); c.fillStyle = PAPIER; c.fillRect(-400, -400, 800, 800); const q = 0.62; c.drawImage(this.q, -960 * q, -500 * q, W * q, H * q); c.restore(); c.lineWidth = 7; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke(); c.restore(); }
    // Nähen: Stich um Stich, die Nadel sticht ein und kommt wieder heraus
    const i = (f - AB) / JE, fertig = Math.min(Math.floor(i), N), O = (s, d) => P(s.x + s.n[0] * d - s.n[1] * d * 0.35, s.y + s.n[1] * d + s.n[0] * d * 0.35);
    for (let k = 0; k < fertig; k++) { const s = this.st[k]; linie(c, [O(s, -26), O(s, 30)], 17); linie(c, [O(s, -26), O(s, 30)], 8, WEISS); }
    const kommt = weg(f, AB - 20, 20), geht = weg(f, AB + N * JE + 4, 22);
    if (f > AB - 20 && geht < 1) {
      const j = Math.min(Math.max(i, 0), N - 0.01), k = Math.floor(j), t = j - k, a = this.st[k], b = this.st[(k + 1) % N], v = haus(Math.min(t * 1.4, 1)), A = O(a, 30), B = O(b, 30), hub = Math.sin(Math.PI * t), sp = [mische(A[0], B[0], v) + 46 * hub + 900 * (1 - kommt) + 900 * geht, mische(A[1], B[1], v) - 70 * hub - 500 * (1 - kommt) - 500 * geht], e = [sp[0] + 205, sp[1] - 118];
      // Faden vom letzten Stich zum Öhr
      if (fertig > 0) { const s = O(this.st[fertig - 1], 30), m = [(s[0] + e[0]) / 2 + 10, (s[1] + e[1]) / 2 + 150]; for (const [b1, q] of [[15, INK], [6, WEISS]]) { c.beginPath(); c.moveTo(...s); c.quadraticCurveTo(...m, ...e); c.lineWidth = b1; c.strokeStyle = q; c.lineCap = "round"; c.stroke(); } }
      // Stifthaltung: Nadel zwischen Zeigefinger und Daumen, der Daumen davor; das Handgelenk geht jeden Stich mit
      const h = handZeichnen({ x: mische(sp[0], e[0], 0.6), y: mische(sp[1], e[1], 0.6), g: 0.66, haltung: "stift", ansicht: "seite", dreh: -44 + 9 * hub, arm: 2400, an: kuppen("stift"), vor: ["daumen"] }); malHand(c, h.ganz);
      const nx = 0.5, ny = 0.866; flaeche(c, [sp, [e[0] + nx * 10, e[1] + ny * 10], [e[0] + 16, e[1] - 9], [e[0] - nx * 10, e[1] - ny * 10]], WEISS, 6);
      linie(c, [[e[0] - 14, e[1] + 8], [e[0] + 4, e[1] - 2]], 5); malHand(c, h.vorn);
    }
  }
};

/* ---- 291 Knopf hält alles ------------------------------------------------ */
/* Weite Haltung um den Rand des Knopfs */
const FASST = { f: [[30, 38, 20, 0], [26, 36, 20, -2], [24, 34, 20, -6], [24, 30, 20, -12]], d: [[40, 60], [30, 62], [14, 40]], h: [0, 0] };
const knopf = {
  n: 230, leinwand: true, vorlage: { bild: "p18-knopf" },
  baue(el, v, o) { this.c = el.getContext("2d"); this.b = karte(zeichnung(szene(o.bild, "p18b"), 9999)); },
  zeige(f) {
    const c = this.c, m = [960, 500], AB = 132, dreh = [[62, 0.9], [84, 0.9], [106, 1.1]].reduce((s, [a, w]) => s + w * weg(f, a, 13), 0), los = f - AB; normal(c); if (f < 8) { c.drawImage(this.b, 0, 0); return; }
    // Hälften: rücken auseinander, verziehen sich mit jeder Drehung, fallen und bleiben schief hängen
    const spalt = 26 * weg(f, 8, 14), w = 0.03 * dreh, zitter = f > 108 && f < AB ? 0.004 * Math.sin(f * 2.2) : 0, t = Math.max(los, 0), kipp = los > 0 ? 0.33 * (1 - Math.exp(-t / 16) * Math.cos(t * 0.19)) : 0;
    c.fillStyle = farbe(c, "url(licht)"); c.fillRect(0, 0, W, H);
    for (const s of [-1, 1]) {
      // Zackenrand, damit die Trennung wie ein Schnitt im Stoff aussieht
      const p = []; for (let i = 0; i <= 36; i++) p.push([960 - s * (i % 2 ? 0 : 16) , -30 + i * 32]);
      c.save(); if (los > 0) { const a = [960 + s * 930, 30]; c.translate(...a); c.rotate(-s * (kipp - w * Math.exp(-t / 6))); c.translate(-a[0], -a[1]); } else { c.translate(...m); c.rotate(s * (w + zitter)); c.translate(-m[0], -m[1]); }
      c.translate(s * spalt, 0); vieleck(c, [...p, [960 + s * 1500, 1200], [960 + s * 1500, -400]]); c.save(); c.clip(); c.fillStyle = PAPIER; c.fillRect(-600, -500, 3200, 2200); c.drawImage(this.b, 0, 0); c.restore(); c.lineWidth = 6; c.strokeStyle = INK; c.lineJoin = "round"; c.stroke();
      // Falten laufen auf den Knopf zu
      if (dreh > 0.2 && los <= 0) for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.42 + 0.12 * dreh, r0 = 150, r1 = 170 + 95 * dreh * (0.6 + 0.5 * zufall(i + s * 3 + 5)), A = [m[0] + s * r0 * Math.cos(a), m[1] + r0 * Math.sin(a)], E = [m[0] + s * r1 * Math.cos(a + 0.13), m[1] + r1 * Math.sin(a + 0.13)]; linie(c, [A, E], 5); }
      c.restore();
    }
    // Nagel oben außen: daran hängen die Hälften
    if (los > 0) for (const s of [-1, 1]) kreis(c, 960 + s * 930, 34, 17, INK);
    // Der Knopf: fällt auf die Naht, wird gedreht, springt ab
    const da = weg(f, 14, 14), gk = (da > 0 ? mische(3.4, 1, da) : 0) * (los > 0 ? 1 + 0.75 * Math.sin(Math.min(t / 34, 1) * Math.PI) : 1), kx = m[0] + (los > 0 ? 5.2 * Math.min(t, 62) : 0), boden = 860, y1 = m[1] - 30 * t + 1.02 * t * t, faellt = los > 0 && y1 < boden && t < 45, spaet = Math.max(t - 38, 0), ky = los <= 0 ? m[1] : faellt ? y1 : boden - 130 * Math.abs(Math.sin(spaet * 0.21)) * Math.exp(-spaet / 9), a = dreh * 1.5 + zitter * 30 + (los > 0 ? Math.min(t, 62) * 0.11 : 0);
    if (gk > 0) {
      c.save(); c.translate(kx, ky); c.scale(gk, gk); c.rotate(a); kreis(c, 0, 0, 118, WEISS, 9); kreis(c, 0, 0, 82, farbe(c, "url(raster)"), 6); kreis(c, 0, 0, 62, WEISS, 4);
      const L = [[-24, -24], [24, -24], [24, 24], [-24, 24]]; L.forEach(q => kreis(c, ...q, 13, INK));
      if (los <= 0 && f > 24) for (const [x, y] of [[0, 2], [1, 3]]) { linie(c, [L[x], L[y]], 17); linie(c, [L[x], L[y]], 8, WEISS); }
      c.restore();
    }
    // Fadenreste, sobald er reißt
    if (los > 0 && los < 40) for (let i = 0; i < 4; i++) { const b = i * 1.7 + 0.6, r = 40 + 9 * t, x = m[0] + r * Math.cos(b), y = m[1] + r * Math.sin(b) * 0.8 + 0.5 * t * t, p = [[x, y], [x + 26, y - 14], [x + 40, y + 12]]; linie(c, p, 14); linie(c, p, 6, WEISS); }
    // Die Hand dreht, lässt los, greift nach
    const hin = weg(f, 40, 18) - weg(f, AB + 2, 16); if (hin > 0) {
      // Finger oben am Rand, Daumen unten: Die Hand dreht sich um die Mitte des Knopfs, lockert sich und fasst neu
      const griff = [62, 84, 106].reduce((s, x) => s + weg(f, x, 13) - (x < 106 ? weg(f, x + 14, 8) : 0), 0), auf = Math.max(1 - weg(f, 52, 9), ...[75, 97].map(x => Math.sin(Math.PI * anteil(f, x, 9))), weg(f, AB, 5)), H = handMischen(FASST, "offen", 0.34 * auf);
      this.h = handZeichnen({ x: m[0] + 1000 * (1 - hin), y: m[1] + 520 * (1 - hin), g: 0.92, haltung: H, ansicht: "seite", dreh: -66 + 46 * griff, arm: 1900, an: kuppen(H) }); malHand(c, this.h.ganz);
    }
  }
};

/* ---- 301 Vervielfachtes Bild --------------------------------------------- */
const vielfach = {
  n: 270, leinwand: true, vorlage: { bild: "p18-vielfach", motiv: "a" },
  baue(el, v, o) {
    this.c = el.getContext("2d"); this.c.imageSmoothingQuality = "high"; const s = szene(o.bild, "p18v"), z = zeichnung(s, 9999), i = z.findIndex(q => q.id === o.motiv), rest = z.filter(q => q.id !== o.motiv); this.eigen = o.bild === this.vorlage.bild;
    this.h = karte(rest.slice(0, i)); this.v = karte(rest.slice(i), false); this.f = z.filter(q => q.id === o.motiv); if (this.eigen) this.P = mitFigur(z, "a", "p18-vielfach", s).P;
    // Verkleinerte Fassungen: sauberer und schneller als jedes Mal aus dem großen Bild
    this.klein = [2, 3].map(n => [this.h, this.v].map(b => { const q = document.createElement("canvas"); q.width = W / n; q.height = H / n; const c = q.getContext("2d"); c.imageSmoothingQuality = "high"; c.drawImage(b, 0, 0, W / n, H / n); return q; }));
  },
  zeige(f) {
    const c = this.c, n = 1 + weg(f, 22, 22) + weg(f, 74, 24), nah = weg(f, 206, 26), q = mische(1 / n, 1, nah), ox = -nah * W, oy = -nah * H, voll = f >= 22 && nah < 1; normal(c);
    // Im Takt heben alle die Hand; das mittlere Feld reißt ab Bild 118 immer wieder beide Arme hoch
    const TAKT = 32, t = (f - 40) % TAKT, runde = f >= 40 && f < 200, hebt = runde ? (t < 8 ? t / 8 : t < 18 ? 1 : t < 26 ? 1 - (t - 18) / 8 : 0) : 0, anders = f >= 118 && f < 246, jubelt = anders ? 0.5 - 0.5 * Math.cos((f - 118) * Math.PI / 14) : 0, ende = anders ? Math.min((f - 118) / 8, (246 - f) / 10, 1) : 0;
    const eins = Math.round(1 / q * 1000) / 1000;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      const x = i * W * q + ox, y = j * H * q + oy, mitte = i === 1 && j === 1; if (x >= W - 0.5 || y >= H - 0.5 || x + W * q <= 0.5 || y + H * q <= 0.5) continue;
      const k = eins === 2 ? this.klein[0] : eins === 3 ? this.klein[1] : [this.h, this.v];
      c.save(); c.beginPath(); c.rect(x, y, W * q, H * q); c.clip(); c.drawImage(k[0], x, y, W * q, H * q);
      let sprung = 0, z = this.f;
      if (this.eigen) { const P = this.P; if (mitte && anders) { z = reihe(P.jubel, Math.min(ende, 0.35 + 0.65 * jubelt) * 6 - 0.5); if (ende < 0.1) z = P.steht[0]; } else if (f >= 150 && f < 200) z = i === 0 ? P.schaut[0] : i === 2 ? P.schaut[1] : P.steht[0]; else z = hebt > 0.08 ? reihe(P.hebt, hebt * 6 - 0.5) : P.steht[0]; }
      else sprung = mitte && anders ? 0 : 60 * Math.sin(Math.PI * Math.min(hebt, 1) / 2);
      const kippt = !this.eigen && mitte && anders ? 0.35 * Math.sin((f - 118) * 0.18) * ende : 0;
      c.translate(x, y); c.scale(q, q); if (kippt) { const u = this.u || (this.u = umfang(this.f)); c.translate(u.x, u.unten); c.rotate(kippt); c.translate(-u.x, -u.unten); } c.translate(0, -sprung); male(c, z); c.restore();
      c.save(); c.beginPath(); c.rect(x, y, W * q, H * q); c.clip(); c.drawImage(k[1], x, y, W * q, H * q); c.restore();
    }
    if (voll) for (let i = 1; i < 3; i++) { const x = i * W * q + ox, y = i * H * q + oy, b = 9 * Math.min((f - 22) / 6, 1); if (x > 0 && x < W + 6) linie(c, [[x, 0], [x, H]], b); if (y > 0 && y < H + 6) linie(c, [[0, y], [W, y]], b); if (nah > 0) { const x0 = (i - 1 + 0) * W * q + ox; } }
  }
};

Object.assign(EFFEKTE, { scheibe, explosion, lamellen, aufkleber, bauklotz, filmriss, fehldruck, naht, flicken, knopf, vielfach });
}
