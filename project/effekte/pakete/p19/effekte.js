/* ============================================================================
   Paket 19: Material eines Dings. Zehn Entwürfe, Prototyp, nicht Teil des CI.
   Jeder Effekt verformt ein beliebiges Ding (o.motiv) in einer beliebigen Szene (o.bild).
============================================================================ */
"use strict";
{
/* ---- Hilfen: Figurenbilder, Körper im Raum, kleine Zeichen --------------- */
/* SPUR[name][bild][i] liegt gepackt vor (figurenbau.py, klein), hier wieder als SVG */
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
/* dick: Faktor für den Umriss, damit er zu den Strichen daneben passt */
function figur(k, name, i = 0, dick = 1.4) {
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j + "x" + dick;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * dick)}"`));
  return fertig.get(s);
}
const hand = (k, name, i, seite) => { const l = MASS[k].h[name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)]; return seite === "l" ? [h[0], h[1]] : [h[2], h[3]]; };
/* Bild einer Folge: ab Bild „ab“ alle zwei Bilder eines weiter, am Ende stehen */
const lauf = (f, ab, je = 2) => Math.max((f - ab) / je, 0);
/* Doppelschritt: Weg in Bodeneinheiten der Szene, Zahl der Bilder je Schleife */
const SCHRITT = 0.864;
const schritt = (weit, n = 12) => ((weit / SCHRITT % 1 + 1) % 1) * n;
function setze(g, svg) { if (g._s !== svg) { g._s = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const attr = (el, o) => { for (const k in o) el.setAttribute(k, typeof o[k] === "number" ? r1(o[k]) : o[k]); };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 3.8, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const blase = (x, y, a, b) => `<path d="M0,0L${r1(x - a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 1 ${r1(x - a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
/* Strahlen um einen Punkt: Aufschlag, Knall */
const strahlen = (x, y, r0, r2, n, w = 8, von = 0, bis = PI2) => { let d = ""; for (let i = 0; i < n; i++) { const a = von + (bis - von) * i / (bis - von >= PI2 ? n : Math.max(n - 1, 1)); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return strich(d, w); };
const LICHT = id => `<pattern id="${id}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><circle cx="3" cy="3" r="1.1"/><circle cx="9" cy="9" r="1.1"/></pattern>`;
const papierbild = (id, innen = "") => `<defs>${RASTER(id)}${LICHT(id + "l")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
/* Reihe von Wegpunkten [Bild, Wert]: dazwischen auf der Hauskurve */
const bahn = (f, p) => { let v = p[0][1]; for (let i = 1; i < p.length; i++) if (f >= p[i - 1][0]) v = mische(p[i - 1][1], p[i][1], haus((f - p[i - 1][0]) / (p[i][0] - p[i - 1][0]))); return v; };

/* Körper im Raum: Punkte (r, l, z) wie auf der Bühne, eine Bodeneinheit ist 29,4 z hoch.
   Eine Lage ist eine Funktion Punkt -> Punkt, so lassen sich Körper drehen, legen und stauchen. */
const ZE = 29.4;
const HIER = p => p;
const lageNach = (r, l, z) => p => [p[0] + r, p[1] + l, p[2] + z];
/* um die senkrechte Achse durch (r, l) drehen */
const lageDreh = (r, l, w) => { const c = Math.cos(w), s = Math.sin(w); return p => [r + (p[0] - r) * c - (p[1] - l) * s, l + (p[0] - r) * s + (p[1] - l) * c, p[2]]; };
const kette = (...L) => p => L.reduce((q, f) => f(q), p);
const quaderF = (r, l, z, a, b, h) => { const e = (i, j, k) => [r + i * a, l + j * b, z + k * h]; return {
  links: [e(0, 1, 0), e(1, 1, 0), e(1, 1, 1), e(0, 1, 1)], rechts: [e(1, 1, 0), e(1, 0, 0), e(1, 0, 1), e(1, 1, 1)], oben: [e(0, 1, 1), e(1, 1, 1), e(1, 0, 1), e(0, 0, 1)],
  hinten: [e(1, 0, 0), e(0, 0, 0), e(0, 0, 1), e(1, 0, 1)], seite: [e(0, 0, 0), e(0, 1, 0), e(0, 1, 1), e(0, 0, 1)], unten: [e(0, 0, 0), e(1, 0, 0), e(1, 1, 0), e(0, 1, 0)] }; };
/* Ein Körper: Flächen { name: Punkte }, zeichnung { name: [Linienzüge in u, v der Fläche] }, farben { name: Füllung }.
   Gibt { t: Tiefe, svg }. Linke Flächen tragen das Raster. */
function koerper(F, P, lage, raster, o = {}) {
  let svg = "", t = 0, n = 0;
  const w = o.strich || 3.8;
  for (const k in F) {
    const q = F[k].map(lage), p = q.map(x => P(...x));
    q.forEach(x => { t += x[0] + x[1] + x[2] / 36; n++; });
    let A = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; A += a[0] * b[1] - b[0] * a[1]; });
    if (A >= -0.5) continue;                                   // abgewandt
    const u = [0, 1, 2].map(i => (q[1][i] - q[0][i]) / (i === 2 ? ZE : 1)), v = [0, 1, 2].map(i => (q[2][i] - q[1][i]) / (i === 2 ? ZE : 1));
    const N = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    // äußere Normale zeigt zum Betrachter; oben ist, was mehr nach oben als zur Seite schaut
    const vz = N[0] + N[1] + N[2] * 0.8 > 0 ? 1 : -1, oben = Math.abs(N[2]) > Math.hypot(N[0], N[1]), links = !oben && N[1] * vz > N[0] * vz;
    const f = o.farben && o.farben[k] !== undefined ? o.farben[k] : links ? raster : WEISS;
    svg += vieleck(p, f, w);
    if (o.zeichnung && o.zeichnung[k]) for (const z of o.zeichnung[k]) {
      const pp = z.p.map(([a, b]) => P(...lage([0, 1, 2].map(i => F[k][0][i] + (F[k][1][i] - F[k][0][i]) * a + (F[k][3][i] - F[k][0][i]) * b))));
      svg += z.f ? vieleck(pp, z.f, z.w || w * 0.7) : `<polyline points="${ecken(pp)}" fill="none" stroke="${INK}" stroke-width="${z.w || w * 0.7}"/>`;
    }
  }
  return { t: t / Math.max(n, 1), svg };
}
const quader = (P, lage, raster, m, o) => koerper(quaderF(...m), P, lage, raster, o);
const sortiert = l => l.sort((a, b) => a.t - b.t).map(x => x.svg).join("");
const blick = (s, x, y) => (r, l, z = 0) => [x + s * 24 * (r - l), y + s * (12 * (r + l) - z)];

/* Leerer Raum wie in den Orten: Boden, linke Wand (r = 0), rechte Wand (l = 0) */
function raum(P, a, b, h, raster, o = {}) {
  const p = (...q) => q.map(x => P(...x)), D = 0.35;
  let g = vieleck(p([-D, b, -12], [a, b, -12], [a, b, 0], [-D, b, 0]), raster) + vieleck(p([a, -D, -12], [a, b, -12], [a, b, 0], [a, -D, 0]));
  g += vieleck(p([0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]), PAPIER);
  if (o.dielen !== false) { let d = ""; for (let i = 1; i < b; i++) d += `M${ecken(p([0, i, 0]))}L${ecken(p([a, i, 0]))}`; g += strich(d, 1.5); }
  g += vieleck(p([0, 0, 0], [0, b, 0], [0, b, h], [0, 0, h]), PAPIER) + vieleck(p([0, 0, 0], [a, 0, 0], [a, 0, h], [0, 0, h]), o.wand || raster.replace(")", "l)"));
  g += vieleck(p([-D, b, -12], [0, b, -12], [0, b, h], [-D, b, h]), raster) + vieleck(p([a, -D, -12], [a, 0, -12], [a, 0, h], [a, -D, h]));
  g += vieleck(p([-D, -D, h], [a, -D, h], [a, 0, h], [0, 0, h], [0, b, h], [-D, b, h]));
  return g;
}

/* ---- Stoff: ein Ding als Punktlisten, die sich verformen lassen ----------
   stoff(svg, id) liest die Zeichnung des Dings in den Koordinaten der Weltgruppe. */
function stoff(svg, id, fein = 9) {
  const g = viele(svg, id), w = g[0].parentNode, inv = w.getCTM().inverse(), formen = [];
  for (const el of g.flatMap(q => [...q.querySelectorAll("polygon,polyline,path,ellipse,circle,rect,line")])) {
    if (el.closest("defs,clipPath,mask,pattern")) continue;
    const m = inv.multiply(el.getCTM()), t = el.tagName, a = n => +el.getAttribute(n) || 0, zu = !["polyline", "line"].includes(t);
    let teile = [];
    if (t === "polygon" || t === "polyline") { const v = el.getAttribute("points").trim().split(/[\s,]+/).map(Number), p = []; for (let i = 0; i < v.length; i += 2) p.push([v[i], v[i + 1]]); teile = [{ p, zu }]; }
    else if (t === "line") teile = [{ p: [[a("x1"), a("y1")], [a("x2"), a("y2")]], zu }];
    else if (t === "rect") { const x = a("x"), y = a("y"), b = a("width"), h = a("height"); teile = [{ p: [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], zu }]; }
    else if (t === "ellipse" || t === "circle") { const p = [], rx = a("rx") || a("r"), ry = a("ry") || a("r"); for (let i = 0; i < 40; i++) p.push([a("cx") + rx * Math.cos(PI2 * i / 40), a("cy") + ry * Math.sin(PI2 * i / 40)]); teile = [{ p, zu, rund: true }]; }
    else teile = pfadpunkte(el.getAttribute("d"));
    for (const q of teile) {
      const p = q.p.map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]), r = [];
      p.forEach((u, i) => { const v = p[i + 1] || (q.zu ? p[0] : null); r.push(u); if (!v) return; const n = Math.floor(Math.hypot(v[0] - u[0], v[1] - u[1]) / fein); for (let j = 1; j < n; j++) r.push([mische(u[0], v[0], j / n), mische(u[1], v[1], j / n)]); });
      q.p = r;
    }
    const st = n => el.getAttribute(n) ?? (el.parentNode.getAttribute && el.parentNode.getAttribute(n));
    formen.push({ teile, fill: teile.some(t => t.zu) ? st("fill") || "#000" : st("fill") || "none", stroke: st("stroke") || "none", w: +(st("stroke-width") || 0), rest: ["fill-rule", "stroke-linecap", "stroke-linejoin"].map(n => st(n) ? ` ${n}="${st(n)}"` : "").join("") });
  }
  const alle = formen.flatMap(f => f.teile.flatMap(t => t.p)), xs = alle.map(p => p[0]), ys = alle.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const S = { g, w, formen, alle, x0, x1, y0, y1, b: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  S.voll = formen.filter(f => f.fill !== "none");
  S.innen = (x, y) => S.voll.some(f => { let c = false; for (const t of f.teile) for (let i = 0, j = t.p.length - 1; i < t.p.length; j = i++) { const a = t.p[i], b = t.p[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; });
  S.d = (f, v) => f.teile.map(t => { let s = ""; for (const p of t.p) { const q = v ? v(p[0], p[1]) : p; s += (s ? "L" : "M") + r1(q[0]) + "," + r1(q[1]); } return s + (t.zu ? "Z" : ""); }).join("");
  /* Zeichnung mit Verformung v(x, y) -> [x, y]; o.fuell(fill), o.nur(form, i), o.dick */
  S.svg = (v, o = {}) => formen.map((f, i) => o.nur && !o.nur(f, i) ? "" : `<path d="${S.d(f, v)}" fill="${o.fuell ? o.fuell(f.fill) : f.fill}" stroke="${f.stroke}" stroke-width="${f.w * (o.dick || 1)}"${f.rest}/>`).join("");
  /* Umriss als eine Fläche: für clipPath */
  S.umriss = v => S.voll.map(f => `<path d="${S.d(f, v)}"${f.rest.includes("evenodd") ? ' clip-rule="evenodd"' : ""}/>`).join("");
  /* dünne Dinge (Stangen, Räder): Umriss samt Strichen für Masken */
  S.maske = (v, mehr = 0) => formen.map(f => `<path d="${S.d(f, v)}" fill="${f.fill === "none" ? "none" : "#fff"}" stroke="#fff" stroke-width="${(f.w || 0) + mehr}"${f.rest}/>`).join("");
  S.da = an => g.forEach(q => zeig(q, an));
  /* Mitte der Standfläche: Schwerpunkt der untersten Punkte */
  const unten = alle.filter(p => p[1] > y1 - 0.12 * S.h); S.fx = (Math.min(...unten.map(p => p[0])) + Math.max(...unten.map(p => p[0]))) / 2;
  /* Ecken der Standfläche eines kantigen Dings: links, vorn, rechts */
  const eck = (rang) => alle.reduce((a, p) => rang(p) > rang(a) ? p : a);
  S.vorn = eck(p => p[1] - 1e-4 * Math.abs(p[0] - S.cx)); S.links = eck(p => p[1] - 3 * p[0]); S.rechts = eck(p => p[1] + 3 * p[0]);
  return S;
}
function pfadpunkte(d) {
  const aus = []; let x = 0, y = 0, q = null;
  for (const [, c, r] of d.matchAll(/([A-Za-z])([^A-Za-z]*)/g)) {
    const v = (r.match(/-?\d*\.?\d+/g) || []).map(Number), C = c.toUpperCase(), rel = c !== C, n = { M: 2, L: 2, H: 1, V: 1, Q: 4, C: 6 }[C];
    if (C === "Z") { if (q) q.zu = true; continue; }
    for (let i = 0; i < v.length; i += n) {
      const k = v.slice(i, i + n); if (rel) k.forEach((_, j) => { k[j] += C === "V" || (C !== "H" && j % 2) ? y : x; });
      if (C === "M" && i === 0) { q = { p: [[k[0], k[1]]], zu: false }; aus.push(q); [x, y] = k; continue; }
      if (C === "H") k.push(y); if (C === "V") k.unshift(x);
      if (C === "Q" || C === "C") for (let j = 1; j <= 10; j++) { const t = j / 10, s = 1 - t, b = C === "Q" ? [s * s, 2 * s * t, t * t] : [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t], P = [[x, y]]; for (let e = 0; e < k.length; e += 2) P.push([k[e], k[e + 1]]); (q.rund = true, q).p.push([0, 1].map(e => b.reduce((sum, u, z) => sum + u * P[z][e], 0))); }
      else q.p.push(k.slice(-2));
      [x, y] = k.slice(-2);
    }
  }
  return aus;
}
/* weiche geschlossene Kurve durch Punkte */
function rundum(p) {
  const n = p.length, q = i => p[(i + n) % n]; let d = "M" + ecken([p[0]]);
  for (let i = 0; i < n; i++) { const [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; d += "C" + ecken([[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], c]); }
  return d + "Z";
}
/* ruhiges Rauschen zwischen -1 und 1 */
const wog = (x, s = 0) => (Math.sin(x * 1.7 + s * 2.3) + Math.sin(x * 3.1 + s * 5.1 + 1) * 0.6 + Math.sin(x * 5.3 + s * 1.3 + 2) * 0.3) / 1.9;
const dichter = (id, r, e = 6) => `<pattern id="${id}" width="${e}" height="${e}" patternUnits="userSpaceOnUse"><rect width="${e}" height="${e}" fill="#fff"/><circle cx="${e / 2}" cy="${e / 2}" r="${r}"/></pattern>`;
/* Szene und Ding aufbauen: Ersatz für das Ding an derselben Stelle der Zeichenfolge, Boden davor, Luft darüber */
function aufbau(svg, o, pre) {
  svg.innerHTML = szene(o.bild, pre);
  // Die Szene endet sonst hart an der Freizone und schneidet der Platte die vordere Ecke ab
  svg.querySelector("g[clip-path]")?.removeAttribute("clip-path");
  const S = stoff(svg, o.motiv), letzte = S.g[S.g.length - 1];
  S.boden = neu(S.w, "", S.g[0]); S.neu = neu(S.w, "", letzte.nextSibling); S.luft = neu(S.w, "");
  return S;
}

/* ---- 150 Schmelzen ------------------------------------------------------ */
const schmelzen = {
  n: 210, vorlage: { bild: "p19-tisch", motiv: "tresor", unter: "tisch" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19m"), M = MASS[o.bild], t = M && M.fuss[o.unter];
    // Lache in der Ebene, auf der das Ding steht; auf einem Tisch bleibt sie auf der Platte und läuft über die Kante
    this.m = [S.fx, S.y1 - 0.1 * S.b]; this.R = t ? S.b * 0.62 : Math.sqrt(S.b * S.h) * 0.62;
    if (t) {
      const s = M.s, z = t[2] + t[5], e = (r, l) => ipw(r, l, z, s), P = [e(t[0], t[1]), e(t[0] + t[3], t[1]), e(t[0] + t[3], t[1] + t[4]), e(t[0], t[1] + t[4])];
      this.platte = P; const K = (a, b, u) => [mische(a[0], b[0], u), mische(a[1], b[1], u)];
      // Fäden über die beiden vorderen Kanten: Ort, Breite, Beginn, Länge
      this.faden = [[K(P[3], P[2], 0.42), 30, 78, 0.92], [K(P[3], P[2], 0.78), 22, 92, 0.55], [K(P[2], P[1], 0.26), 32, 84, 0.8], [K(P[2], P[1], 0.5), 20, 100, 0.42]];
      this.tief = 24 * s;
      this.vorDemTisch = neu(S.w, "", viele(svg, o.unter).slice(-1)[0].nextSibling);
      S.w.insertBefore(this.vorDemTisch, S.luft);
    }
  },
  zeige(f) {
    const S = this.S, zur = weg(f, 176, 26), T = f < 176 ? f : 176, u = anteil(T, 10, 104) * (1 - zur), an = u > 0;
    S.da(!an); zeig(S.neu, an); zeig(S.boden, an);
    if (this.vorDemTisch) zeig(this.vorDemTisch, an);
    if (!an) return;
    const { cx, y1, h, b } = S, sack = u * u * (3 - 2 * u), [mx, my] = this.m;
    // jede Spalte sinkt verschieden schnell, unten läuft die Form breit, oben neigt sie sich
    const v = (x, y) => {
      const q = (y1 - y) / h, s = (x - cx) / b, tempo = 1.12 + 0.2 * wog(s * 1.9 + 0.6, 1), k = Math.max(1 - Math.pow(sack, 0.9) * tempo * 1.04, 0.04);
      const breit = 1 + sack * (1 - sack) * (1 - q) * 1.5 - 0.35 * sack * sack - 0.6 * Math.pow(sack, 6), haengt = 0.1 * h * Math.sin(Math.PI * Math.min(sack * 1.25, 1)) * wog(s * 2.4 + q, 3) + 1.5 * h * sack * (1 - sack) * 4 * s * s * q * q * k;
      return [cx + (x - cx) * breit + sack * (1 - sack) * b * 0.6 * q * q + 9 * sack * wog(q * 6, 2), y1 - q * h * k - sack * sack * S.b * 0.12 + haengt * (q > 0.05 ? 1 : 0) - (1 - Math.min(q * 4, 1)) * 0];
    };
    const R = this.R * weg(u * 100, 18, 78), p = [];
    for (let i = 0; i < 22; i++) { const a = PI2 * i / 22, r = R * (1 + 0.13 * wog(a * 1.0 + 1, 4) * Math.sin(a / 2)); p.push([mx + r * Math.cos(a), my + r * Math.sin(a) * 0.5]); }
    const lache = R > 4 ? `<path d="${rundum(p)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : "";
    setze(S.boden, lache + (R > this.R * 0.6 ? `<path d="M${r1(mx - R * 0.72)},${r1(my + R * 0.1)}q${r1(R * 0.12)},${r1(R * 0.2)} ${r1(R * 0.42)},${r1(R * 0.24)}" fill="none" stroke="${INK}" stroke-width="3"/>` : ""));
    zeig(S.neu, u < 0.93);
    S.neu.innerHTML = u < 0.93 ? S.svg(v, { dick: 1 - 0.55 * sack }) : "";
    if (!this.faden) return;
    let g = ""; const boden = [];
    for (const [q, w, ab, l] of this.faden) {
      const L = this.tief * l * anteil(T, ab, 62) ** 0.8 * (1 - zur), B = w * (1 + 0.1 * Math.sin(L / 20));
      if (L < 16) continue;
      const y = q[1] - 8, k = Math.min(L, w * 0.75);
      g += `<path d="M${r1(q[0] - B * 0.95)},${r1(y)}C${r1(q[0] - B * 0.45)},${r1(y + 6)} ${r1(q[0] - B * 0.32)},${r1(y + L * 0.5)} ${r1(q[0] - B * 0.42)},${r1(y + L)}A${r1(B * 0.44)},${r1(k * 0.7)} 0 0 0 ${r1(q[0] + B * 0.42)},${r1(y + L)}C${r1(q[0] + B * 0.32)},${r1(y + L * 0.5)} ${r1(q[0] + B * 0.45)},${r1(y + 6)} ${r1(q[0] + B * 0.95)},${r1(y)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
      // Tropfen lösen sich und machen unten kleine Lachen
      for (const z of [0, 1]) { const t = T - ab - 30 - z * 22, fall = t * t * 1.5, y2 = y + L + 14 + fall, zb = q[1] + this.tief; if (t > 0 && y2 < zb && !zur) g += `<path d="M${r1(q[0])},${r1(y2 - 16)}q13,17 0,25q-13,-8 0,-25Z" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }
      const kl = weg(T, ab + 30 + Math.sqrt(this.tief * (1 - l * 0.6) / 1.5), 40) * (1 - zur) * w * 1.7; if (kl > 3) boden.push([q[0], q[1] + this.tief + 6, kl]);
    }
    setze(this.vorDemTisch, boden.map(([x, y, r]) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * 0.45)}" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`).join("") + g);
  }
};

/* ---- 151 Versteinern ---------------------------------------------------- */
const versteinern = {
  n: 210, vorlage: { bild: "p19-pflanze", motiv: "pflanze" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19v"), { x0, x1, y0, y1, b, h } = S, G = 'clipPathUnits="userSpaceOnUse"';
    // zwei dichtere Raster: was hell war, wird grau, was grau war, dunkler
    svg.insertAdjacentHTML("afterbegin", `<defs>${dichter("p19v-hell", 1.75)}${dichter("p19v-dunkel", 2.35)}<clipPath id="p19v-u" ${G}>${S.umriss()}</clipPath><clipPath id="p19v-weich" ${G}><path/></clipPath><clipPath id="p19v-hart" ${G}><path/></clipPath></defs>`);
    const fuell = c => c === "none" || c === "#000000" || c === INK ? c : c.startsWith("url") ? "url(#p19v-dunkel)" : "url(#p19v-hell)";
    // Risse: gezackte Wege durch das Ding
    let r = ""; for (let i = 0; i < 6; i++) { let x = x0 + b * (0.1 + 0.8 * zufall(i + 2)), y = y0 + h * (0.02 + 0.55 * zufall(i * 3 + 5)); r += `M${r1(x)},${r1(y)}`; for (let j = 0; j < 5; j++) { x += b * 0.11 * (zufall(i * 9 + j) - 0.5) * 2; y += h * (0.05 + 0.07 * zufall(i * 7 + j)); r += `L${r1(x)},${r1(y)}`; } }
    this.stein = S.svg(null, { fuell }); this.riss = `<g clip-path="url(#p19v-u)"><path class="riss" d="${r}" pathLength="100" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="bevel"/></g>`;
    [this.weich, this.hart] = ["p19v-weich", "p19v-hart"].map(k => svg.querySelector(`#${k} path`));
    S.neu.innerHTML = `<g clip-path="url(#p19v-hart)">${this.stein}${this.riss}</g><g clip-path="url(#p19v-weich)"><g></g></g>`;
    this.lebt = S.neu.querySelectorAll("g[clip-path] > g"); this.lebt = this.lebt[this.lebt.length - 1];
    // Bruchstücke: verzogenes Gitter, jedes Stück ein Ausschnitt des Steins
    const NX = 5, NY = 6, kn = (i, j) => [x0 - 8 + (b + 16) * (i + (i > 0 && i < NX ? 0.62 * (zufall(i * 11 + j * 5) - 0.5) : 0)) / NX, y0 - 8 + (h + 16) * (j + (j > 0 && j < NY ? 0.62 * (zufall(i * 3 + j * 17 + 9) - 0.5) : 0)) / NY];
    let clips = "", stk = ""; this.st = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const p = [kn(i, j), kn(i + 1, j), kn(i + 1, j + 1), kn(i, j + 1)], c = [0, 1].map(k => p.reduce((s, q) => s + q[k], 0) / 4);
      if (!p.concat([c]).some(q => S.innen(mische(c[0], q[0], 0.8), mische(c[1], q[1], 0.8)))) continue;
      const k = this.st.length, faellt = j < 3 + (zufall(i + 40) > 0.5 ? 1 : 0);
      clips += `<clipPath id="p19v-s${k}" ${G}><polygon points="${ecken(p)}"/></clipPath>`;
      // jedes Stück mit eigener Bruchkante: Umriss des Stücks, auf das Ding beschränkt
      stk += `<g><g clip-path="url(#p19v-s${k})">${this.stein}<g clip-path="url(#p19v-u)">${strich(r, 5)}<polygon points="${ecken(p)}" fill="none" stroke="${INK}" stroke-width="5"/></g></g></g>`;
      this.st.push({ c, faellt, ab: 128 + 7 * j + 14 * zufall(k + 4), dreh: (zufall(k + 9) - 0.5) * 260, zx: S.fx + (c[0] - S.fx) * 1.25 + (zufall(k + 21) - 0.5) * b * 1.15, zy: y1 - h * 0.02 + (zufall(k + 33) - 0.35) * b * 0.24 });
    }
    svg.querySelector("defs").insertAdjacentHTML("beforeend", clips);
    this.bruch = neu(S.w, stk, S.luft); this.stuecke = [...this.bruch.children];
    this.krumen = neu(S.w, "", S.luft);
  },
  zeige(f) {
    const S = this.S, an = f > 0, bricht = f >= 128, { y0, y1, h, x0, x1, b } = S;
    S.da(!an); zeig(S.neu, an && !bricht); zeig(this.bruch, bricht); zeig(this.krumen, bricht);
    if (!an) return;
    if (!bricht) {
      // Front des Steins steigt; darüber wiegt sich das Ding noch, darunter ist es erstarrt
      const u = anteil(f, 26, 70), yf = mische(y1 + 6, y0 - 20, u), zack = x => 10 * wog(x / b * 9, 2), linie = []; for (let i = 0; i <= 20; i++) { const x = x0 - 60 + (b + 120) * i / 20; linie.push([x, yf + zack(x) * (u > 0 && u < 1 ? 1 : 0)]); }
      this.hart.setAttribute("d", `M${ecken(linie)}L${r1(x1 + 60)},${r1(y1 + 80)}L${r1(x0 - 60)},${r1(y1 + 80)}Z`); this.weich.setAttribute("d", `M${ecken(linie)}L${r1(x1 + 60)},${r1(y0 - 200)}L${r1(x0 - 60)},${r1(y0 - 200)}Z`);
      const A = 0.075 * b * Math.min(f / 10, 1), hf = Math.max((yf - y0) / h, 0);
      this.lebt.innerHTML = hf > 0 ? S.svg((x, y) => { const q = Math.max((yf - y) / h, 0); return [x + A * 2.2 * q * Math.sin(f * 0.24 + q * 1.4), y]; }) : "";
      const rs = S.neu.querySelector(".riss"), z = anteil(f, 92, 32); zeig(rs, z > 0); attr(rs, { "stroke-dasharray": `${r1(100 * z)} 200` });
    } else {
      let k = "";
      this.st.forEach((s, i) => {
        const t = f - s.ab, g = this.stuecke[i];
        if (!s.faellt || t <= 0) { g.setAttribute("transform", ""); return; }
        const weite = s.zy - s.c[1], T = Math.sqrt(Math.max(weite, 1) / 0.95), u = Math.min(t / T, 1), nach = t - T, hopp = nach > 0 && nach < 9 ? 16 * Math.sin(Math.PI * nach / 9) : 0;
        const x = (s.zx - s.c[0]) * u, y = weite * u * u - hopp;
        g.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) rotate(${r1(s.dreh * u)} ${r1(s.c[0])} ${r1(s.c[1])}) scale(1)`);
        for (let j = 0; j < 3; j++) { const q = Math.min(t / (T * 1.1), 1), zx = s.zx + (zufall(i * 5 + j) - 0.5) * b * 0.9, zy = s.zy + 10 + 20 * zufall(i + j * 7), g2 = 5 + 8 * zufall(i * 3 + j); k += `<rect x="${r1(mische(s.c[0], zx, q))}" y="${r1(mische(s.c[1], zy, q * q))}" width="${r1(g2)}" height="${r1(g2 * 0.7)}" fill="url(#p19v-hell)" stroke="${INK}" stroke-width="2.5"/>`; }
      });
      setze(this.krumen, k);
    }
  }
};

/* ---- 152 Aufblasen und platzen ------------------------------------------ */
const aufblasen = {
  n: 180, vorlage: { bild: "p19-koffer", motiv: "koffer" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19b"); this.o = [S.cx, S.cy];
    // Abstand des Umrisses je Richtung
    const R = this.R = []; for (let i = 0; i < 72; i++) { const a = PI2 * i / 72; let r = 0; for (let q = 4; q < S.b + S.h; q += 5) if (S.innen(S.cx + q * Math.cos(a), S.cy + q * Math.sin(a))) r = q; R.push(Math.max(r, 12)); }
    for (const [x, y] of S.alle) { const i = Math.round(Math.atan2(y - S.cy, x - S.cx) / PI2 * 72 + 72) % 72; R[i] = Math.max(R[i], Math.hypot(x - S.cx, y - S.cy)); }
    // geglättet, damit stark gegliederte Dinge beim Aufblasen keine Falten schlagen
    const roh = [...R]; for (let i = 0; i < 72; i++) { let s = 0, g = 0; for (let j = -2; j <= 2; j++) { const w = 3 - Math.abs(j); s += w * Math.max(roh[(i + j + 72) % 72], roh[i] * 0.6); g += w; } R[i] = s / g; }
    this.rad = w => { const q = ((w / PI2 * 72) % 72 + 72) % 72, i = Math.floor(q); return mische(R[i], R[(i + 1) % 72], q - i); };
  },
  zeige(f) {
    const S = this.S, KN = 112, an = f > 6 && f < 176, { cx, cy, y1, b, h } = S; S.da(!an); zeig(S.neu, an); zeig(S.boden, an);
    if (!an) { setze(S.luft, ""); return; }
    const G = Math.sqrt(b * h), gross = 0.92 * G;
    if (f < KN) {
      // fünf Pumpstöße, dann steht der Ballon zitternd still
      let u = 0; for (let i = 0; i < 5; i++) { const t = (f - 8 - i * 17) / 13; u += t <= 0 ? 0 : t >= 1 ? 0.2 : 0.2 * (haus(t) + 0.35 * Math.sin(Math.PI * t) * (1 - t)); }
      const zitt = f > 92 ? 0.018 * Math.sin(f * 2.1) * (f - 92) / 12 : 0, r = mische(0.62 * G, gross, u), ax = r * (1.04 + zitt), ay = r * (0.96 - zitt), oy = mische(cy, y1 - ay * 0.97, u);
      const v = (x, y) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); if (d < 0.01) return [cx, oy]; const w = Math.atan2(dy, dx), q = Math.min(d / this.rad(w), 1.12), e = Math.pow(q, mische(1, 0.86, u)) ; const zx = Math.cos(w) * ax * e, zy = Math.sin(w) * ay * e; return [cx + mische(dx, zx, Math.min(u * 1.05, 1)), oy + mische(dy, zy, Math.min(u * 1.05, 1))]; };
      const glanz = u > 0.45 ? `<path d="M${r1(cx - ax * 0.78)},${r1(oy - ay * 0.2)}A${r1(ax * 0.8)},${r1(ay * 0.8)} 0 0 1 ${r1(cx - ax * 0.3)},${r1(oy - ay * 0.74)}M${r1(cx - ax * 0.16)},${r1(oy - ay * 0.8)}l${r1(ax * 0.07)},${r1(-ay * 0.015)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` : "";
      S.neu.innerHTML = S.svg(v, { dick: 1 + 0.35 * u }) + glanz; setze(S.luft, "");
      return;
    }
    // Knall, dann der schlaffe Rest: flattert herunter und legt sich in Falten
    const t = f - KN, oy = y1 - gross * 0.93, fall = Math.min(t / 26, 1), zur = weg(f, 162, 14);
    const lappen = (x, y) => { const s = (x - cx) / b, q = (y1 - y) / h, flach = mische(0.26, 1, zur), welle = (1 - zur) * (12 * wog(s * 4 + q * 2, 5) + (1 - fall) * 34 * Math.sin(s * 7 + t * 0.5)); return [cx + (x - cx) * mische(1.28, 1, zur) + (1 - zur) * (0.42 * (q - 0.4) * b + 14 * wog(q * 3 + s, 6)), mische(y1 - 0.05 * h, y1, zur) - q * h * flach + (x - cx) * 0 + welle * 0.9 - (1 - fall * fall) * (y1 - oy)]; };
    S.neu.innerHTML = t < 3 ? "" : S.svg(lappen);
    if (t < 9) {
      let d = "", e = []; const a = 0.55 + 0.6 * Math.min(t / 4, 1);
      for (let i = 0; i < 26; i++) { const w = PI2 * i / 26 + 0.1, r = gross * (i % 2 ? 1.02 : 1.42 + 0.22 * zufall(i)) * a; e.push([cx + r * Math.cos(w), oy + r * Math.sin(w)]); }
      setze(S.luft, vieleck(e, WEISS, 9) + (t > 1 ? strahlen(cx, oy, gross * 1.62 * a, gross * 1.95 * a, 13, 9) : ""));
    } else {
      // Fetzen segeln davon
      let g = ""; for (let i = 0; i < 10; i++) { const w = PI2 * i / 10 + 0.3, q = Math.min((t - 6) / 40, 1), r = gross * (1 + 0.75 * (1 - (1 - q) ** 2)) , x = cx + r * Math.cos(w) * 1.15, y = Math.min(oy + r * Math.sin(w) + 420 * q * q, y1 + 40 * zufall(i)); if (q < 1) g += `<path d="M-16,-6q14,-14 30,-4q-2,16 -14,20q-14,0 -16,-16Z" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(t * 9 * (i % 2 ? 1 : -1) + i * 40)})" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`; }
      setze(S.luft, g);
    }
  }
};

/* ---- 153 Plattgedrückt --------------------------------------------------- */
const platt = {
  n: 210, vorlage: { bild: "p19-sofa", motiv: "sofa" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19p");
    // der Tresor: Grundfläche 0,75 × 1,0 im Maß 4, vordere untere Ecke auf die des Dings
    const g = this.g = Math.max(S.b * 1.45 / (24 * 1.75 * 4), 0.5); this.tr = neu(S.luft, `<g transform="scale(${g.toFixed(3)}) translate(${r1(-4 * 24 * (0.75 - 1) / 2)} ${r1(-4 * 12 * 1.75 * 0.5)})">${TEILE["p19-tresor"].replaceAll("server-raster", "p19p-raster")}</g>`);
    if (!svg.querySelector("#p19p-raster")) svg.insertAdjacentHTML("afterbegin", `<defs>${RASTER("p19p-raster")}</defs>`);
    this.staub = neu(S.luft, "", this.tr);
    // Pappfigur: weißer Rand um den ganzen Umriss
    const rand = (w, c) => S.formen.map(f => `<path d="${S.d(f)}" fill="${c}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`).join("");
    this.papp = neu(S.luft, rand(30, INK) + rand(21, WEISS) + S.svg(), this.staub);
    this.fuss = [S.fx, S.y1 - S.b * 0.22];
  },
  zeige(f) {
    const S = this.S, AUF = 26, HEB = 62, { cx, y1, b, h } = S, [fx, fy] = this.fuss, oben = -1500;
    const drauf = f >= AUF && f < HEB; S.da(f < AUF); zeig(S.neu, false);
    // Tresor fällt, federt einmal nach und wird wieder hochgezogen
    const fall = anteil(f, 10, AUF - 10), t = f - AUF, hopp = t > 2 && t < 14 ? -42 * Math.sin(Math.PI * (t - 2) / 12) : 0, ty = f < HEB ? oben * (1 - fall * fall) + hopp : oben * anteil(f, HEB, 34) ** 1.6;
    zeig(this.tr, f > 10 && f < HEB + 34); schiebe(this.tr, fx, fy + ty);
    setze(this.staub, t >= 0 && t < 12 ? [-1, 1].flatMap(s => [0, 1, 2].map(i => { const r = b * (0.95 + 0.05 * t + 0.2 * i), y = fy + 10 - 34 * i + b * 0.1; return strich(`M${r1(fx + s * r)},${r1(y)}l${r1(s * (50 - t * 3))},${r1(-12 * i)}`, 8); })).join("") : "");
    // Pappe: liegt auf dem Boden, eine Bö hebt sie an, sie segelt in Bögen davon
    const liegt = f >= AUF; zeig(this.papp, liegt && f < 200); if (!liegt) return;
    const u = anteil(f, 100, 100), s = 0.35 * u + 0.65 * u * u, w = u * 11, hebt = weg(f, 92, 18), ra = 0.24 * Math.sin(w) * Math.min(u * 6, 1) - 0.1 * hebt;
    // Blattvektoren: liegend ist die Höhe des Dings zum Boden gekippt
    const kipp = mische(0.34, 0.62 + 0.36 * Math.cos(w * 0.9 + 2.4), hebt), quer = mische(0.62, 0.32 * Math.sin(w * 0.8), hebt), zit = f > 84 && f < 100 ? 0.03 * Math.sin(f * 1.6) : 0;
    const c = Math.cos(ra), n = Math.sin(ra), x = fx + s * 1500 + 120 * Math.sin(w) * Math.min(u * 3, 1), y = fy + b * 0.1 - 60 * hebt - s * 560 + 90 * Math.sin(w * 0.9 + 0.6) * Math.min(u * 3, 1);
    const A = [c, n], B = [-quer * c - kipp * n, -quer * n + kipp * c + zit];          // B zeigt nach unten im Blatt
    this.papp.setAttribute("transform", `matrix(${A[0].toFixed(3)} ${A[1].toFixed(3)} ${B[0].toFixed(3)} ${B[1].toFixed(3)} ${r1(x)} ${r1(y)}) translate(${r1(-cx)} ${r1(-y1 + 0.42 * h)})`);
  }
};

/* ---- 246 Teleport ------------------------------------------------------- */
const teleport = {
  n: 180, vorlage: { bild: "p19-fahrrad", motiv: "fahrrad", fehlt: [0.5, 0, 1, 0.95], nach: [1.5, -3.6] },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19t"), G = 'clipPathUnits="userSpaceOnUse"', M = MASS[o.bild], { x0, x1, y0, y1, b, h } = S;
    // Ziel: in der Musterszene ein Ort auf dem Boden, sonst neben dem Ding, dort, wo mehr Platz ist
    const [ox] = versatz(S.w), rechts = ox + S.cx < 960 ? 1 : -1;
    this.z = M && o.nach ? ipw(0, o.nach[1], 0, M.s) : [rechts * b * 1.35, rechts * b * 0.3 * 0];
    const fe = o.fehlt || this.vorlage.fehlt, weg_ = f => { const p = f.teile.flatMap(t => t.p), x = p.reduce((s, q) => s + q[0], 0) / p.length, y = p.reduce((s, q) => s + q[1], 0) / p.length, u = (x - x0) / b, w = (y - y0) / h, br = Math.max(...p.map(q => q[0])) - Math.min(...p.map(q => q[0])); return br < 0.62 * b && u > fe[0] && u < fe[2] && w > fe[1] && w < fe[3]; };
    // zum fehlenden Teil gehört nur, was ganz in seinem Feld liegt
    const F = S.formen.filter(weg_), gross = f => { const p = f.teile.flatMap(t => t.p); return Math.max(...p.map(q => q[1])) - Math.min(...p.map(q => q[1])); }, rund = F.filter(f => f.teile.some(t => t.rund)), kern = (rund.length ? rund : F).slice().reverse().sort((a, b) => Math.round(gross(b) / 8) - Math.round(gross(a) / 8)).slice(0, 1), los = kern.length ? F.filter(f => { const R = kern.flatMap(q => q.teile.flatMap(t => t.p)), a = Math.min(...R.map(q => q[0])) - 4, c = Math.max(...R.map(q => q[0])) + 4, d = Math.min(...R.map(q => q[1])) - 4, e = Math.max(...R.map(q => q[1])) + 4; return f.teile.every(t => t.p.every(q => q[0] >= a && q[0] <= c && q[1] >= d && q[1] <= e)); }) : [];
    this.los = new Set(los);
    svg.insertAdjacentHTML("afterbegin", `<defs><clipPath id="p19t-a" ${G}><rect x="-3000" width="6000" height="3000"/></clipPath><clipPath id="p19t-b" ${G}><rect x="-3000" y="-3000" width="6000"/></clipPath></defs>`);
    [this.ca, this.cb] = svg.querySelectorAll("defs clipPath rect");
    S.neu.innerHTML = `<g clip-path="url(#p19t-a)">${S.svg()}</g>`;
    const umr = los.map(f => `<path d="${S.d(f)}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="12 10"/>`)[0] || "";
    this.dort = neu(S.w, `<g><g clip-path="url(#p19t-b)">${S.svg(null, { nur: f => !this.los.has(f) })}</g></g>`, S.luft); this.umr = neu(this.dort.firstChild, umr);
    // Zeilen: auf jeder Höhe die Strecken im Umriss, dünne Dinge über ihre Punkte
    const N = this.N = Math.min(Math.round(h / 13), 34); this.zeilen = [];
    const fern = f => f.teile.flatMap(t => t.p);
    for (let i = 0; i < N; i++) { const y = y0 + h * (i + 0.5) / N, an = []; for (let x = x0; x <= x1; x += 5) an.push(S.innen(x, y)); for (const f of S.formen) for (const p of fern(f)) if (Math.abs(p[1] - y) < h / N * 0.6) { const k = Math.round((p[0] - x0) / 5); if (an[k] === false) an[k] = true; } const st = []; let a = -1; an.forEach((q, k) => { if (q && a < 0) a = k; if (a >= 0 && (!q || k === an.length - 1)) { st.push([x0 + a * 5, x0 + k * 5]); a = -1; } }); this.zeilen.push({ y, st }); }
    this.linien = neu(S.luft, "");
    this.stand = [S.links[0], S.links[1]];
  },
  zeige(f) {
    const S = this.S, AB = 16, JE = 1.5, FLUG = 20, { y0, y1, h } = S, N = this.N, an = f >= AB; S.da(!an); zeig(S.neu, an); zeig(this.dort, an);
    const ende = AB + N * JE + FLUG;
    const front = (t) => y0 - 12 + (h + 24) * Math.min(Math.max(t / N, 0), 1);
    const u1 = front((f - AB) / JE), u2 = front((f - AB - FLUG) / JE); attr(this.ca, { y: u1 }); attr(this.cb, { height: 3000 + u2 }); zeig(S.neu, an && u1 < y1 + 11);
    let d = "", punkt = "";
    this.zeilen.forEach((z, i) => {
      const t = f - AB - i * JE; if (t <= 0 || t >= FLUG) return;
      const q = haus(t / FLUG) * 0.5 + 0.5 * t / FLUG, dehn = 1 + 1.1 * Math.sin(Math.PI * t / FLUG), bo = -90 * Math.sin(Math.PI * q) * (1 - i / N);
      for (const [a, b] of z.st) { const m = (a + b) / 2, k = Math.max((b - a) / 2, 7) * dehn; d += `M${r1(m - k + this.z[0] * q)},${r1(z.y + this.z[1] * q + bo)}H${r1(m + k + this.z[0] * q)}`; }
    });
    setze(this.linien, d ? strich(d, 5) : "");
    // drüben fehlt ein Teil: Das Ding kippt und bleibt schief stehen
    const k = f - ende - 14, w = k <= 0 ? 0 : k < 9 ? (k / 9) ** 2 : 1 - 0.22 * Math.abs(Math.sin((k - 9) * 0.42)) * Math.exp(-(k - 9) / 7), [px, py] = this.stand;
    this.dort.setAttribute("transform", `translate(${r1(this.z[0])} ${r1(this.z[1])})`);
    this.dort.firstChild.setAttribute("transform", `rotate(${r1((this.los.size ? 11 : 0) * w)} ${r1(px)} ${r1(py)})`);
    zeig(this.umr, k > 26 && Math.floor((k - 26) / 12) % 2 === 0 || k > 74);
  }
};

/* ---- 294 Aufkeimen ------------------------------------------------------ */
const keimen = {
  n: 180, vorlage: { bild: "p19-rathaus", motiv: "rathaus" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19k"); this.m = [(S.links[0] + S.rechts[0]) / 2, (S.links[1] + S.rechts[1]) / 2 ]; this.m[1] = Math.min(this.m[1], S.y1 - 6);
    this.blatt = neu(S.w, "", S.luft);
  },
  zeige(f) {
    const S = this.S, fertig = f >= 132; S.da(fertig); zeig(S.neu, !fertig && f > 34); zeig(this.blatt, f < 176);
    const { y1, h, b } = S, [mx, my] = this.m, g = weg(f, 34, 74), sf = f * 0.19, biegt = (1 - weg(f, 84, 46)) * 0.2 * b;
    // Höhe eilt voraus, die Breite folgt von unten nach oben; die Krone bleibt am längsten eine Knospe
    const breit = q => { const t = anteil(f, 52 + 34 * q, 38), s = haus(t); return mische(0.05 + 0.13 * Math.max(q - 0.72, 0) / 0.28 * weg(f, 40, 20), 1, s) + 0.1 * Math.sin(Math.PI * t) * (1 - t); };
    const feder = f > 96 && f < 132 ? 1 + 0.05 * Math.sin((f - 96) * 0.35) * (132 - f) / 36 : 1;
    const hoch = Math.max(g, 0.02) * feder;
    const spitze = q => biegt * q * q * Math.sin(sf);
    const stamm = q => [mx + spitze(q), my - (my - S.y0) * hoch * q];
    if (!fertig && f > 34) {
      const v = (x, y) => { const q = (my - y) / (my - S.y0), k = Math.max(q, 0), w = breit(k); return [mx + (x - mx) * w + spitze(k), q >= 0 ? my - (my - y) * hoch - (1 - w) * 0 : my + (y - my) * w]; };
      S.neu.innerHTML = S.svg(v);
    }
    // Punkt am Boden, Krumen, zwei Keimblätter
    const p = weg(f, 6, 10), auf = weg(f, 26, 26), ab = anteil(f, 128, 40), gr = b * 0.17;
    let s = "";
    if (f < 128) { const r = 9 * p * (1 - weg(f, 60, 20)); if (r > 0.4) s += `<ellipse cx="${r1(mx)}" cy="${r1(my)}" rx="${r1(r * 1.6)}" ry="${r1(r * 0.8)}"/>`; }
    if (f > 24 && f < 44) s += [0, 1, 2, 3, 4, 5].map(i => { const t = (f - 24) / 20, w = (i - 2.5) * 34; return `<rect x="${r1(mx + w * t * 1.7 - 5)}" y="${r1(my - 160 * t * (1 - t) * (0.7 + 0.6 * zufall(i)) - 5)}" width="11" height="8"/>`; }).join("");
    for (const seite of [-1, 1]) {
      const q = 0.16 + 0.05 * seite, [x, y] = f < 128 ? stamm(q) : [mx + 0, my - (my - S.y0) * q], w0 = b * 0.5 * Math.max(breit(q) - 0.05, 0), G = gr * auf * (1 - 0.0 * ab), fx = x + seite * w0, fallt = ab * ab;
      const dreh = seite * (-34 + 22 * Math.sin(sf) * (1 - weg(f, 84, 40))) + seite * 70 * ab, X = fx + seite * 70 * ab + 26 * Math.sin(ab * 9), Y = y + (my + b * 0.14 - y) * fallt;
      if (G > 2 && f < 176) s += `<path d="M0,0C${r1(seite * G * 0.25)},${r1(-G * 0.62)} ${r1(seite * G * 0.95)},${r1(-G * 0.62)} ${r1(seite * G * 1.35)},0C${r1(seite * G * 0.95)},${r1(G * 0.34)} ${r1(seite * G * 0.3)},${r1(G * 0.3)} 0,0ZM${r1(seite * G * 0.1)},0Q${r1(seite * G * 0.6)},${r1(-G * 0.16)} ${r1(seite * G * 1.05)},${r1(-G * 0.02)}" transform="translate(${r1(X)} ${r1(Y)}) rotate(${r1(dreh)})" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    }
    setze(this.blatt, s);
  }
};

/* ---- 295 Verwelken ------------------------------------------------------ */
const welken = {
  n: 192, vorlage: { bild: "p19-wegweiser", motiv: "wegweiser" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19w");
    // ein Teil, das abfällt: die größte Fläche in der oberen Hälfte samt dem, was auf ihr liegt
    const kasten_ = f => { const p = f.teile.flatMap(t => t.p), x = p.map(q => q[0]), y = p.map(q => q[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; };
    const K = new Map(S.formen.map(f => [f, kasten_(f)])), fl = k => (k[2] - k[0]) * (k[3] - k[1]);
    const oben = S.voll.filter(f => { const k = K.get(f); return (k[1] + k[3]) / 2 < S.y0 + 0.62 * S.h && fl(k) < 0.3 * S.b * S.h && fl(k) > 0.004 * S.b * S.h; }).sort((a, b) => K.get(b)[3] - K.get(a)[3]), gr = oben[0];
    this.teil = new Set(); this.k = gr ? K.get(gr) : [S.cx, S.cy, S.cx, S.cy];
    if (gr) S.formen.forEach(f => { const k = K.get(f), g = this.k; if (k[0] >= g[0] - 3 && k[1] >= g[1] - 3 && k[2] <= g[2] + 3 && k[3] <= g[3] + 3) this.teil.add(f); });
    this.stueck = neu(S.w, S.svg(null, { nur: f => this.teil.has(f) }), S.luft);
    // Achse: Mitte des Fußes
    this.ax = S.fx;
  },
  zeige(f) {
    const S = this.S, zur = weg(f, 168, 20), T = Math.min(f, 168), u = weg(T, 10, 110) * 0.85 + 0.15 * anteil(T, 10, 130), k = u * (1 - zur) + 0.02 * Math.sin(T * 0.18) * Math.min(T / 20, 1) * (1 - zur), an = f > 0 && zur < 1; S.da(!an); zeig(S.neu, an);
    const { y1, h, b } = S, ax = this.ax, dick = h > 1.4 * b, B = dick ? 2.75 : 1.15, L = h * (1 - 0.1 * k);
    // Rückgrat: Winkel nimmt nach oben zu; Punkte liegen quer dazu
    const N = 40, R = [[ax, y1, 0]]; for (let i = 1; i <= N; i++) { const q = (i - 0.5) / N, w = B * k * Math.pow(Math.max(q - 0.12, 0) / 0.88, 1.5), [x, y] = R[i - 1]; R.push([x + Math.sin(w) * L / N, y - Math.cos(w) * L / N, w]); }
    const v = (x, y) => {
      const q = Math.min(Math.max((y1 - y) / h, 0), 1) * N, i = Math.min(Math.floor(q), N - 1), t = q - i, p = [0, 1, 2].map(j => mische(R[i][j], R[i + 1][j], t)), dx = x - ax, w = p[2];
      // was seitlich absteht, hängt zusätzlich nach unten
      const haengt = 0.5 * k * Math.abs(dx) * Math.min(Math.abs(dx) / (0.35 * b), 1) * Math.min((y1 - y) / (0.3 * h), 1), e = dx * (1 - 0.18 * k * Math.min(Math.abs(dx) / (0.5 * b), 1));
      return [p[0] + e * Math.cos(w), p[1] + e * Math.sin(w) + haengt];
    };
    if (!an) { zeig(this.stueck, false); return; }
    const AB = 104, los = f >= AB && zur === 0 && this.teil.size; S.neu.innerHTML = S.svg(v, { nur: x => !(los && this.teil.has(x)) });
    zeig(this.stueck, !!los);
    if (los) {
      // das Teil trudelt zu Boden
      const K = this.k, m = [(K[0] + K[2]) / 2, (K[1] + K[3]) / 2], uu = T; const a = v(...m), t = Math.min((T - AB) / 30, 1), zy = y1 + 0.1 * b, y = mische(a[1], zy, t * t), w = 26 + 150 * t + (t < 1 ? 0 : 0), x = a[0] + 60 * Math.sin(t * 5) * (1 - t) + (dick ? -0.85 : 0.8) * b * t;
      const fl = mische(1, 0.42, t);
      this.stueck.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) scale(1 ${fl.toFixed(3)}) rotate(${r1(w)}) translate(${r1(-m[0])} ${r1(-m[1])})`);
    }
  }
};

/* ---- 296 Pusteblume ----------------------------------------------------- */
const pusteblume = {
  n: 210, vorlage: { bild: "p19-haus", motiv: "haus" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19u"), { x0, x1, y0, y1, b, h } = S, E = Math.max(Math.sqrt(b * h / 75), 13);
    svg.insertAdjacentHTML("afterbegin", `<defs><clipPath id="p19u-c" clipPathUnits="userSpaceOnUse"><path/></clipPath></defs>`); this.c = svg.querySelector("#p19u-c path");
    S.neu.innerHTML = `<g clip-path="url(#p19u-c)">${S.svg()}</g>`;
    // Zellen des Dings, jede wird ein Schirmchen; der Wind kommt von links
    this.E = E; this.z = [];
    for (let j = 0; j * E < h + E; j++) for (let i = 0; i * E < b + E; i++) {
      const x = x0 - 4 + i * E, y = y0 - 4 + j * E, da = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]].some(([p, q]) => S.innen(x + p * E, y + q * E)), k = this.z.length;
      this.z.push({ x, y, da, ab: 56 + 58 * (i * E / b) + 26 * zufall(k), g: 0.75 + 0.5 * zufall(k + 7), hoch: 120 + 720 * zufall(k + 13), weit: 1100 + 900 * zufall(k + 29), n: 80 + 40 * zufall(k + 3), s: zufall(k + 51) * 6 });
    }
    this.fig = o.bild === "p19-haus" ? neu(S.w, "", S.g[0]) : null; this.mund = null; if (this.fig) { const p = ipw(1.2, 2.7, 0, MASS[o.bild].s); schiebe(this.fig, ...p); this.mund = [p[0] + 100, p[1] - 285]; }
    this.wind = neu(S.luft, ""); this.flug = neu(S.luft, "");
  },
  zeige(f) {
    const S = this.S, E = this.E, an = f > 0 && f < 206; S.da(!an); zeig(S.neu, an);
    if (this.fig) setze(this.fig, figur("p19-pust", ...(f < 16 ? ["steht", 0] : f < 44 ? ["holt", lauf(f, 16, 3)] : f < 124 ? ["blaest", Math.min(lauf(f, 44), 4)] : f < 134 ? ["blaest", Math.max(4 - lauf(f, 124), 0)] : f < 176 ? ["froh", Math.min(lauf(f, 134), 5)] : f < 188 ? ["froh", 5 - lauf(f, 176)] : ["steht", 0]), 1.5));
    if (!an) { setze(this.flug, ""); setze(this.wind, ""); return; }
    const kehrt = weg(f, 184, 20); let c = "", g = "";
    this.z.forEach((z, i) => {
      const t = f - z.ab; if (t <= 0 || (kehrt > 0 && (this.z.length - i) / this.z.length < kehrt)) { c += `M${r1(z.x)},${r1(z.y)}h${r1(E + 0.7)}v${r1(E + 0.7)}h${r1(-E - 0.7)}Z`; return; }
      if (!z.da || t >= z.n) return;
      const u = t / z.n, q = u * u * 0.55 + u * 0.45, x = z.x + E / 2 + z.weit * q, y = z.y + E / 2 - z.hoch * q + 26 * Math.sin(t * 0.16 + z.s) * Math.min(u * 4, 1), auf = Math.min(t / 10, 1), a = E * z.g, w = 0.35 * Math.sin(t * 0.14 + z.s) + 0.3, X = r1(Math.sin(w) * a * 1.5 * auf), Y = r1(-Math.cos(w) * a * 1.5 * auf);
      // Samen unten, Stiel, Schirm aus fünf Strahlen
      let d = `M0,0L${X},${Y}`; for (let j = -2; j <= 2; j++) d += `M${X},${Y}l${r1(Math.sin(w + j * 0.52) * a * auf)},${r1(-Math.cos(w + j * 0.52) * a * auf)}`;
      g += `<g transform="translate(${r1(x)} ${r1(y)})"><path d="${d}"/><rect x="${r1(-a * 0.2)}" y="${r1(-a * 0.2)}" width="${r1(a * mische(0.7, 0.26, auf))}" height="${r1(a * mische(0.7, 0.4, auf))}" fill="${WEISS}"/></g>`;
    });
    this.c.setAttribute("d", c || "M0,0");
    setze(this.flug, g ? `<g fill="none" stroke="${INK}" stroke-width="2.6">${g}</g>` : "");
    // Striche des Atems
    let d = ""; const M = this.mund || [S.x0 - 0.7 * S.b, S.cy - 0.1 * S.h], Z = [S.x0 + 0.3 * S.b, S.cy - 0.05 * S.h];
    if (f > 50 && f < 124) for (let i = 0; i < 5; i++) { const t = ((f - 50 + i * 7) % 24) / 24, q = Math.min(t + 0.16, 1), w = (i - 2) * 0.13 * S.h, e = k => ecken([[mische(M[0], Z[0], k), mische(M[1], Z[1], k) + w * Math.pow(k, 0.8)]]); d += `M${e(t)}L${e(q)}`; }
    setze(this.wind, d ? strich(d, 5, ' stroke-linecap="round"') : "");
  }
};

/* ---- 297 Jahresringe ---------------------------------------------------- */
const ringe = {
  n: 210, vorlage: { bild: "p19-server", motiv: "server" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19j"), dz = 0.42 * S.h, G = 'clipPathUnits="userSpaceOnUse"', { links: A, vorn: B, rechts: C } = S;
    // Schnittfläche: die Standfläche, um dz gehoben
    const q = this.q = [A, B, C, [A[0] + C[0] - B[0], A[1] + C[1] - B[1]]].map(([x, y]) => [x, y - dz]), X = 400;
    const steig = (p, r) => (r[1] - p[1]) / (r[0] - p[0] || 1), sl = steig(q[0], q[1]), sr = steig(q[1], q[2]), linie = `${r1(q[0][0] - X)},${r1(q[0][1] - X * sl)} ${ecken([q[0], q[1], q[2]])} ${r1(q[2][0] + X)},${r1(q[2][1] + X * sr)}`;
    svg.insertAdjacentHTML("afterbegin", `<defs><clipPath id="p19j-u" ${G}><polygon points="${linie} 3000,3000 -3000,3000"/></clipPath><clipPath id="p19j-s" ${G}>${S.umriss()}</clipPath><clipPath id="p19j-f" ${G}><polygon points="${ecken(q)}"/></clipPath><clipPath id="p19j-o" ${G}><polygon points="${linie} 3000,-3000 -3000,-3000"/></clipPath></defs>`);
    S.neu.innerHTML = `<g clip-path="url(#p19j-u)">${S.svg()}</g><g><g clip-path="url(#p19j-f)">${S.formen.map(f => `<path d="${S.d(f)}" stroke="${INK}" stroke-width="12"/>`).join("")}</g><g clip-path="url(#p19j-s)"></g></g><g><g clip-path="url(#p19j-o)">${S.svg()}</g><polyline points="${ecken([q[0], q[1], q[2]])}" fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g>`;
    [, this.schnitt, this.deckel] = S.neu.children; this.schnitt = this.schnitt.lastChild; this.klinge = neu(S.luft, "");
    // Ringe: vom Kern nach außen, unregelmäßig wie gewachsen, außen kantig wie das Ding
    const K = [0.46, 0.55], P = (a, b) => [0, 1].map(i => q[0][i] + (q[1][i] - q[0][i]) * a + (q[3][i] - q[0][i]) * b), W_ = [0.1, 0.2, 0.33, 0.43, 0.57, 0.68, 0.83, 1];
    this.r = W_.map((k, j) => { const p = [], eck = mische(2, 7, k * k); for (let i = 0; i < 40; i++) { const w = PI2 * i / 40, c = Math.cos(w), s = Math.sin(w), m = Math.pow(Math.abs(c) ** eck + Math.abs(s) ** eck, -1 / eck) * 0.5, wo = k < 1 ? 1 + 0.045 * wog(w * 1.0, 1) * Math.sin(w / 2) + 0.02 * wog(w * 2, j) * Math.sin(w / 2) : 1; const cx = mische(K[0], 0.5, k), cy = mische(K[1], 0.5, k); p.push(P(cx + c * m * k * wo * (k < 1 ? 0.97 : 1), cy + s * m * k * wo * (k < 1 ? 0.97 : 1))); } return k < 1 ? rundum(p) : "M" + ecken(q) + "Z"; });
    this.kern = P(...K);
  },
  zeige(f) {
    const S = this.S, an = f >= 12 && f < 204, auf = weg(f, 40, 26) - weg(f, 178, 22), { b, h } = S, q = this.q; S.da(!an); zeig(S.neu, an);
    if (!an) { setze(this.klinge, ""); return; }
    this.deckel.setAttribute("transform", `translate(${r1(0.98 * b * auf)} ${r1(-0.3 * h * Math.sin(auf * 2.2))}) rotate(${r1(11 * auf)} ${r1(S.cx)} ${r1(q[1][1])})`);
    // die Klinge fährt in der Ebene des Schnitts hindurch
    const k = anteil(f, 12, 26);
    if (k > 0 && k < 1) { const rx = (q[2][0] - q[1][0]), ry = (q[2][1] - q[1][1]), lx = q[0][0] - q[1][0], ly = q[0][1] - q[1][1], m = mische(-2.1, 1.7, k), e = (a, c) => [q[1][0] + rx * a + lx * c, q[1][1] + ry * a + ly * c];
      const kl = [e(m - 0.55, -0.35), e(m + 0.25, -0.35), e(m + 0.55, 1.35), e(m - 0.55, 1.35)], span = [0, 1, 2, 3, 4].map(i => { const t = (f * 1.0 + i * 3) % 14; return m > -0.2 && m < 1.1 ? `<rect x="${r1(e(m, -0.05)[0] - 40 - t * (5 + i * 2))}" y="${r1(e(m, -0.05)[1] - 10 * i + t * t * 0.7)}" width="12" height="8"/>` : ""; }).join("");
      setze(this.klinge, vieleck([e(m - 0.55, -0.35), e(m + 0.25, -0.35), e(0.0 + m + 0.25, -0.02), e(m - 0.55, -0.02)], WEISS, 5) + span);
    } else setze(this.klinge, "");
    // die Ringe leuchten nacheinander auf, von innen nach außen, jeder ein Abschnitt
    const i = f < 72 ? -1 : Math.floor((f - 72) / 12), n = this.r.length; let g = `<path d="${this.r[n - 1]}" fill="${PAPIER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
    if (i >= 0 && i < n) g += `<path d="${this.r[i]}${i ? this.r[i - 1] : ""}" fill="${GRUEN}" fill-rule="evenodd"/>`;
    g += this.r.map((d, j) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${j === n - 1 ? 6 : 3 + 2 * (j % 2)}" stroke-linejoin="round"/>`).join("") + `<circle cx="${r1(this.kern[0])}" cy="${r1(this.kern[1])}" r="5"/>`;
    setze(this.schnitt, g);
  }
};

/* ---- 298 Rost ----------------------------------------------------------- */
const rost = {
  n: 210, vorlage: { bild: "p19-postfach", motiv: "postfach" },
  baue(svg, v, o) {
    const S = this.S = aufbau(svg, o, "p19r"), { x0, x1, y0, y1, b, h } = S, E = this.E = Math.max(Math.min(Math.sqrt(b * h) / 30, 14), 6), da = [], NX = Math.ceil(b / E) + 1, NY = Math.ceil(h / E) + 1;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) da.push(S.innen(x0 + i * E + (j % 2) * E / 2, y0 + j * E));
    // Abstand zum Rand in Schritten des Gitters
    const dist = new Array(NX * NY).fill(0); da.forEach((d, k) => { dist[k] = d ? 99 : 0; });
    for (let r = 0; r < 2; r++) for (let q = 0; q < NX * NY; q++) { const k = r ? NX * NY - 1 - q : q, i = k % NX, j = Math.floor(k / NX); if (!dist[k]) continue; for (const [a, c] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const x = i + a, y = j + c; dist[k] = Math.min(dist[k], (x < 0 || y < 0 || x >= NX || y >= NY ? 0 : dist[y * NX + x]) + 1); } }
    const max = Math.max(...dist);
    this.p = []; dist.forEach((d, k) => { if (!d) return; const i = k % NX, j = Math.floor(k / NX), x = x0 + i * E + (j % 2) * E / 2, y = y0 + j * E, n = 0.5 + 0.5 * wog(x / b * 5 + 3, y / b * 2.4) ; this.p.push({ x, y, ab: n < 0.36 && d > 2 ? 999 : Math.max(16 + 92 * (0.62 * Math.pow(d / max, 0.7) + 0.55 * (1 - n)) - 14, 6), d, n, z: zufall(k) }); });
    svg.insertAdjacentHTML("afterbegin", `<defs><clipPath id="p19r-u" clipPathUnits="userSpaceOnUse">${S.umriss()}</clipPath><mask id="p19r-m" maskUnits="userSpaceOnUse" x="${r1(x0 - 40)}" y="${r1(y0 - 40)}" width="${r1(b + 80)}" height="${r1(h + 80)}"><rect x="${r1(x0 - 40)}" y="${r1(y0 - 40)}" width="${r1(b + 80)}" height="${r1(h + 80)}" fill="#fff"/><path fill="#000"/></mask></defs>`);
    this.loch = svg.querySelector("#p19r-m path");
    S.neu.innerHTML = `<g mask="url(#p19r-m)">${S.svg()}<g clip-path="url(#p19r-u)"><path/></g></g><path fill="none" stroke="${INK}" stroke-width="3"/>`;
    this.pu = S.neu.querySelector(":scope > g > g > path"); this.rand = S.neu.lastElementChild;
    // Löcher: wo der Rost am frühesten sitzt, bricht der Rand weg
    this.l = this.p.filter(q => q.d <= 5 && q.n > 0.6).sort((a, c) => c.n - a.n).filter((q, i, l) => l.slice(0, i).every(r => Math.hypot(r.x - q.x, r.y - q.y) > b * 0.13)).slice(0, 7).map((q, i) => ({ x: q.x, y: q.y, r: b * (0.03 + 0.03 * zufall(i + 3)), ab: 96 + 8 * i, form: [0, 1, 2, 3, 4, 5, 6, 7, 8].map(j => 0.7 + 0.6 * zufall(i * 13 + j)) }));
  },
  zeige(f) {
    const S = this.S, an = f > 5, E = this.E; S.da(!an); zeig(S.neu, an); if (!an) { setze(S.luft, ""); return; }
    const kreis = (x, y, r) => `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r)} 0 1 0 ${r1(2 * r)},0a${r1(r)},${r1(r)} 0 1 0 ${r1(-2 * r)},0`;
    let d = ""; for (const q of this.p) { const t = f - q.ab; if (t > 0) { const r = E * (0.12 + 0.2 * Math.min(t / 60, 1)) * Math.min(t / 6, 1) * (0.75 + 0.45 * q.z); if (r > 0.4) d += kreis(q.x, q.y, r); } }
    this.pu.setAttribute("d", d);
    let l = "", k = "";
    this.l.forEach((q, i) => {
      const t = f - q.ab; if (t <= 0) return; const r = q.r * weg(f, q.ab, 26), p = q.form.map((s, j) => [q.x + r * s * Math.cos(PI2 * j / 9), q.y + r * s * Math.sin(PI2 * j / 9)]); l += "M" + ecken(p) + "Z";
      for (let j = 0; j < 5; j++) { const v = t - j * 4; if (v <= 0) continue; const zy = S.y1 + 0.02 * S.b + 0.14 * S.b * (zufall(i * 7 + j) - 0.4), y = Math.min(q.y + 0.8 * v * v, zy), g = 5 + 7 * zufall(i + j * 3); k += `<rect x="${r1(q.x + (zufall(i * 5 + j) - 0.5) * 60 * Math.min(v / 14, 1))}" y="${r1(y)}" width="${r1(g)}" height="${r1(g * 0.7)}" fill="${j % 2 ? INK : WEISS}" stroke="${INK}" stroke-width="2"/>`; }
    });
    this.loch.setAttribute("d", l || "M0,0"); this.rand.setAttribute("d", "M0,0"); setze(S.luft, k);
  }
};
Object.assign(EFFEKTE, { p19Schmelzen: schmelzen, p19Versteinern: versteinern, p19Aufblasen: aufblasen, p19Platt: platt, p19Teleport: teleport, p19Keimen: keimen, p19Welken: welken, p19Pusteblume: pusteblume, p19Ringe: ringe, p19Rost: rost });
}
