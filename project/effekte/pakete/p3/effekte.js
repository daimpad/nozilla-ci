/* Paket 3: Linie, Lupe, Ordnung. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const strich = (w = 3.8) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const grund = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const teil = (name, id) => TEILE[name].replaceAll("server-raster", id);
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

/* ---- 7 Faden ziehen ---------------------------------------------------- */
const faden = {
  n: 210,
  baue(svg) {
    const s = this.s = 2.4;
    svg.innerHTML = grund("p3f-r", `<g transform="translate(905 352)">${kasten(0, 0, -12, 11, 8, 12, s, "url(#p3f-r)", PAPIER)}</g>`);
    const w = svg.lastElementChild, q = document.createElementNS(NS, "g");
    q.innerHTML = szene("p3-rathaus", "p3f");
    svg.append(q); const haus = ding(q, "rathaus"); haus.remove(); q.remove();
    svg.querySelector("defs").insertAdjacentHTML("beforeend", RASTER("p3f-raster"));
    const h = haus.innerHTML, form = h.replace(/(fill|stroke)="(?!none)[^"]*"/g, '$1="#fff"');
    const gross = 'maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000"';
    this.g = neu(w, `<defs><clipPath id="p3f-rest"><path/></clipPath><mask id="p3f-form" ${gross}>${form}</mask></defs><g clip-path="url(#p3f-rest)">${h}</g><g mask="url(#p3f-form)"><path fill="none" stroke="${INK}" stroke-width="3.4"/></g>`);
    this.rest = this.g.querySelector("clipPath path"); this.maschen = this.g.lastElementChild.firstChild;
    this.haufen = neu(w, `<path fill="none" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>`).firstChild;
    this.f = neu(w, `<path fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`).firstChild; this.a = neu(w, "");
    // linke und rechte Kante des Hauses je Höhe, für die Reihen der Maschen
    const P = [...this.g.children[1].querySelectorAll("polygon")].map(p => { const m = p.parentNode.transform.baseVal.getItem(0).matrix; return p.getAttribute("points").trim().split(/\s+/).map(t => t.split(",").map(Number)).map(([x, y]) => [x + m.e, y + m.f]); });
    const alle = P.flat(), y0 = Math.min(...alle.map(p => p[1])), y1 = Math.max(...alle.map(p => p[1]));
    const N = this.N = 19, H0 = this.H0 = (y1 - y0) / N;
    this.y0 = y0; this.spitze = alle.filter(p => p[1] < y0 + 9).sort((a, b) => a[0] - b[0])[0];      // Turmspitze: dort beginnt der Faden
    this.reihen = [];
    for (let k = 0; k <= N; k++) {
      let a = 1e9, b = -1e9;
      for (const p of P) p.forEach((u, i) => { const v = p[(i + 1) % p.length]; for (const t of [0.1, 0.5, 0.9]) { const y = y0 + (k + t) * H0; if ((u[1] - y) * (v[1] - y) <= 0 && u[1] !== v[1]) { const x = u[0] + (v[0] - u[0]) * (y - u[1]) / (v[1] - u[1]); a = Math.min(a, x); b = Math.max(b, x); } } });
      this.reihen.push(a < b ? [a, b] : [0, 0]);
    }
    const L = [0]; this.reihen.slice(0, N).forEach(([a, b]) => L.push(L[L.length - 1] + b - a + 60)); this.L = L;
  },
  zeige(f) {
    const s = this.s, N = this.N, AB = 26, u = Math.pow(anteil(f, AB, 128), 1.15), g = 1.95;
    // Die Person geht davon und hält das Fadenende in der hinteren Hand
    const p = MENSCH.gang(f, { von: ipw(5.4, 5.3, 0, s), bis: ipw(10.4, 5.3, 0, s), ab: 8, g, takt: 12.5, schritt: 17, blick: 45 }), nun = MENSCH.stelle({ ...p, g, mund: "froh", lid: MENSCH.lid(f, 3), arme: [{ zu: [p.x - 23 * g, p.y - (35 + 1.2 * Math.sin(f / 9)) * g], hand: "faust" }, p.arme[1]] }), griff = nun.haende[0];
    this.a.innerHTML = nun.svg;
    // Stelle, an der die Masche gerade aufgeht: Reihe für Reihe hin und her
    const l = u * this.L[N]; let k = 0;
    while (k < N - 1 && this.L[k + 1] < l) k++;
    const v = Math.min((l - this.L[k]) / (this.L[k + 1] - this.L[k]), 1), [a, b] = k ? this.reihen[k] : [this.spitze[0], this.reihen[0][1]], x = k % 2 ? mische(b, a, v) : mische(a, b, v), y = this.y0 + k * this.H0, H0 = this.H0;
    const B = 11, bogen = (von, bis, hoehe) => { let t = ""; for (let i = Math.ceil(von / (2 * B)); i * 2 * B < bis; i++) t += `L${r1(i * 2 * B)},${r1(hoehe + 9)}a${B},9 0 0 1 ${2 * B},0`; return t; };
    const fertig = u >= 1, an = u > 0 && !fertig;
    if (!an) { this.rest.setAttribute("d", fertig ? "M0,0" : "M-2000,-2000H2000V2000H-2000Z"); this.maschen.setAttribute("d", ""); }
    else {
      const links = k % 2 ? y : y + H0, rechts = k % 2 ? y + H0 : y;
      this.rest.setAttribute("d", `M-1500,1500V${r1(links + 9)}${bogen(-1500, x, links)}L${r1(x)},${r1(links)}V${r1(rechts)}${bogen(x, 1500, rechts)}V1500Z`);
      this.maschen.setAttribute("d", `M-1500,${r1(links + 9)}${bogen(-1500, x, links).replace(/L/g, "M")}M${r1(x)},${r1(links + 9)}V${r1(rechts + 9)}${bogen(x, 1500, rechts).replace(/L/g, "M")}`);
    }
    // Faden: hängt durch und ist noch kraus vom Stricken
    const ende = fertig ? null : u > 0 ? [x, y + H0 / 2] : this.spitze, hp = ipw(5.5 + 0.35 * u, 6.3, 0, s);
    const zf = (p, q, sack, kraus) => { const n = Math.max(Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 6), 4), r = []; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(i * 1.15 + f * 0.5) * kraus * Math.sin(Math.PI * t); r.push([mische(p[0], q[0], t) + w * 0.5, mische(p[1], q[1], t) + sack * 4 * t * (1 - t) + w]); } return kurve(r); };
    this.f.setAttribute("d", (ende ? zf(ende, hp, 30 * u, 6 * Math.min(u * 8, 1)) : "") + zf(hp, griff, 40 - 16 * u, 3));
    // Was schon gezogen ist, liegt als Haufen am Boden
    const m = Math.floor(95 * u), pts = [];
    for (let i = 0; i <= m; i++) { const w = i * 0.62 + zufall(i) * 1.6, r = (0.35 + 0.65 * zufall(i + 300)) * (22 + 78 * Math.sqrt(i / 95)); pts.push([hp[0] + r * Math.cos(w) * 1.25, hp[1] - 34 * (i / 95) * (1 - r / 110) + r * Math.sin(w) * 0.42]); }
    this.haufen.setAttribute("d", m > 1 ? kurve(pts) : "");
  }
};

/* ---- 12 Tintenfleck ---------------------------------------------------- */
const tinte = {
  n: 180, vorlage: { bild: "buero", motiv: "a" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p3t");
    const w = welt(svg), [ox, oy] = versatz(w), m = mitteVon(ding(svg, o.motiv)), x0 = m[0] + ox, y0 = m[1] + oy, g = Math.max(m[3] / 190, 0.8);
    // Tropfen: [x, y, Halbmesser, Bild des Aufschlags]
    this.t = [[x0 + 245 * g, y0 + 25 * g, 200 * g, 24], [x0 - 65 * g, y0 - 165 * g, 150 * g, 54], [x0 - 285 * g, y0 - 60 * g, 105 * g, 74]];
    this.k = [];
    this.t.forEach(([x, y, R, ab], i) => {
      for (let j = 0; j < 15; j++) { const a = j * PI2 / 15 + zufall(i * 20 + j) * 0.5, q = zufall(i * 40 + j); this.k.push({ x, y, a, weit: R * (0.7 + 0.62 * q * q), r: R * (0.14 + 0.13 * zufall(j + i * 9)), ab: ab + 10 * q, n: 74 }); }
      for (let j = 0; j < 8; j++) { const a = zufall(i * 11 + j + 60) * PI2, q = zufall(i * 13 + j + 90); this.k.push({ x, y, a, weit: R * (1.4 + 0.6 * q), r: R * (0.03 + 0.05 * zufall(j + 7 * i + 5)), ab, n: 9 }); }
      this.k.push({ x, y, a: 0, weit: 0, r: R * 0.62, ab, n: 60 });
    });
    this.fleck = neu(svg, `<path fill="${INK}"/><path fill="none" stroke="${WEISS}" stroke-width="7" stroke-linecap="round"/>`);
    // Die Figur bleibt ausgespart
    const teile = [...w.children], q = teile.flatMap((d, i) => d.dataset.id === o.motiv ? [i] : []);
    neu(svg, `<g transform="translate(${ox} ${oy})">${teile.slice(q[0], q.at(-1) + 1).map(d => d.outerHTML).join("")}</g>`);
    this.fall = neu(svg, `<path d="M0,-74C10,-40 27,-22 27,2A27,27 0 0 1 -27,2C-27,-22 -10,-40 0,-74Z"/>`.repeat(3)).children;
  },
  zeige(f) {
    const G = 20, NX = W / G, NY = 46, F = new Float32Array((NX + 1) * (NY + 1));
    for (const o of this.k) {
      const t = 1 - (1 - anteil(f, o.ab, o.n)) ** 3, r = o.r * t, x = o.x + Math.cos(o.a) * o.weit * t, y = o.y + Math.sin(o.a) * o.weit * t * 0.72;
      if (r < 1) continue;
      const g = r * 2.6, i0 = Math.max(Math.floor((x - g) / G), 0), i1 = Math.min(Math.ceil((x + g) / G), NX), j0 = Math.max(Math.floor((y - g) / G), 0), j1 = Math.min(Math.ceil((y + g) / G), NY);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const e = ((i * G - x) ** 2 + (j * G - y) ** 2) / (g * g); if (e < 1) F[j * (NX + 1) + i] += (1 - e) ** 3 * 1.62; }
    }
    // Umriss des Feldes bei 1 (marschierende Quadrate), als ein Pfad aus Zellstücken
    let d = "";
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const o = j * (NX + 1) + i, v = [F[o], F[o + 1], F[o + NX + 2], F[o + NX + 1]], c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
      if (v.every(q => q < 1)) continue;
      if (v.every(q => q >= 1)) { d += `M${i * G},${j * G}h${G + 0.6}v${G + 0.6}h${-G - 0.6}Z`; continue; }
      const p = [];
      for (let q = 0; q < 4; q++) { const n = (q + 1) % 4; if (v[q] >= 1) p.push([c[q][0] * G, c[q][1] * G]); if ((v[q] >= 1) !== (v[n] >= 1)) { const t = (1 - v[q]) / (v[n] - v[q]); p.push([mische(c[q][0], c[n][0], t) * G, mische(c[q][1], c[n][1], t) * G]); } }
      d += "M" + ecken(p) + "Z";
    }
    // kleine Spritzer sind für das Gitter zu fein und stehen als Kreise dabei
    for (const o of this.k) if (o.r < 24) { const t = haus(anteil(f, o.ab, o.n)), r = o.r * t; if (r > 0.5) { const x = o.x + Math.cos(o.a) * o.weit * t, y = o.y + Math.sin(o.a) * o.weit * t * 0.72; d += `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r)} 0 1 1 ${r1(2 * r)},0a${r1(r)},${r1(r)} 0 1 1 ${r1(-2 * r)},0Z`; } }
    this.fleck.children[0].setAttribute("d", d);
    this.fleck.children[0].setAttribute("stroke", d ? INK : "none"); this.fleck.children[0].setAttribute("stroke-width", 1);
    let g = "";
    this.t.forEach(([x, y, R, ab], i) => {
      const t = 1 - (1 - anteil(f, ab, 60)) ** 3, q = R * 0.8 * t;
      if (t > 0.1) g += `M${r1(x - q * 0.86)},${r1(y - q * 0.12)}A${r1(q)},${r1(q * 0.72)} 0 0 1 ${r1(x - q * 0.42)},${r1(y - q * 0.56)}`;
      const h = ab - f, da = h > 0 && h <= 14;
      this.fall[i].style.display = da ? "" : "none";
      if (da) this.fall[i].setAttribute("transform", `translate(${r1(x)} ${r1(mische(y, -60, 1 - (1 - h / 14) ** 2))}) scale(${r1(0.7 + R / 300)})`);
    });
    this.fleck.children[1].setAttribute("d", g);
  }
};

/* ---- 24 Verschwindende Dinge ------------------------------------------- */
const verschwinden = {
  n: 210,
  baue(svg) {
    svg.innerHTML = szene("p3-zimmer", "p3v");
    const a = ding(svg, "a"), w = a.parentNode, dazu = k => { const g = neu(w, SPUR["p3-zimmer-" + k].join("").replaceAll("p3-zimmer-" + k + "-", "p3v-"), a.nextSibling); return g; };
    this.augen = { auf: a, zu: dazu("zu"), staunt: dazu("staunt") };
    this.dinge = ["pflanze", "bild", "couchtisch", "lampe", "sessel", "regal", "sofa2", "sofa1"].map(id => ding(svg, id));
    // Lidschläge, erst langsam, dann dichter; der letzte bringt alles zurück
    this.lid = [24, 48, 70, 90, 108, 124, 138, 152, 192];
  },
  zeige(f) {
    const zu = this.lid.some(l => f >= l && f < l + 6), weg = this.lid.filter(l => f >= l + 3).length, alles = weg > this.dinge.length;
    this.dinge.forEach((d, i) => { d.style.display = !alles && i < weg ? "none" : ""; });
    const wie = zu ? "zu" : f >= 158 && f < 192 ? "staunt" : "auf";
    for (const k in this.augen) this.augen[k].style.display = k === wie ? "" : "none";
  }
};

/* ---- 30 Pixel werden Dinge --------------------------------------------- */
const pixel = {
  n: 180, leinwand: true, vorlage: { bild: "quartier" },
  baue(c, v, o) {
    this.c = c.getContext("2d");
    const b = alsBild(o.bild);
    return b.decode().then(() => {
      this.b = gerastert(b);
      // Anteil Tinte je Feld, vom feinsten Raster (15 px) aufwärts gemittelt
      const p = this.b.getContext("2d").getImageData(0, 0, W, H).data, nx = 128, ny = 72, fein = new Float32Array(nx * ny);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) fein[Math.floor(y / 15) * nx + Math.floor(x / 15)] += (255 - p[(y * W + x) * 4 + 1]) / 255 / 225;
      this.st = [[fein, nx, ny]];
      while (this.st.length < 4) { const [v, a, h] = this.st[0], q = new Float32Array(a * h / 4); for (let y = 0; y < h; y++) for (let x = 0; x < a; x++) q[(y >> 1) * a / 2 + (x >> 1)] += v[y * a + x] / 4; this.st.unshift([q, a / 2, h / 2]); }
      this.max = this.st.map(([v]) => [...v].sort((a, b) => b - a)[Math.floor(v.length * 0.04)]);
    });
  },
  zeige(f) {
    const c = this.c;
    c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    // Jedes Feld teilt sich zu seiner Zeit: 120, 60, 30, 15 Bildpunkte, zuletzt das Bild selbst
    const AB = [26, 56, 82, 106];
    const male = (k, i, j) => {
      const [v, nx] = this.st[k], A = 120 >> k, t = AB[k] + 16 * zufall(i * 7 + j * 131 + k * 1009);
      if (f >= t && k < 3) { for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) male(k + 1, i * 2 + a, j * 2 + b); return; }
      if (f >= t) { c.drawImage(this.b, i * A, j * A, A, A, i * A, j * A, A, A); return; }
      const d = Math.min(v[j * nx + i] / this.max[k], 1);
      if (d < 0.04) return;
      const s = Math.round(A * (0.1 + 0.6 * d));
      c.fillStyle = INK; c.fillRect(Math.round((i + 0.5) * A - s / 2), Math.round((j + 0.5) * A - s / 2), s, s);
    };
    for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) male(0, i, j);
  }
};

/* ---- 962 Dinge werden Pixel ----------------------------------------------
   Motiv 30 rückwärts: Das Bild zerfällt in immer gröbere Quadrate und bleibt so stehen. */
const pixelZurueck = { ...pixel, n: 180, zeige(f) { pixel.zeige.call(this, Math.max(146 - f, 0)); } };

/* ---- 41 Schieberegler -------------------------------------------------- */
const regler = {
  n: 200,
  baue(svg) {
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(-150 40)">${szene("p3-sitzung", "p3s")}</g>`;
    const X = this.X = 1560, O = this.O = 130, U = this.U = 810;
    this.d = ["tisch2", "stuhl2", "stuhl5", "tisch1", "stuhl1", "stuhl4", "laptop", "stuhl7", "tisch3", "stuhl3", "stuhl6", "akten", "stuhl8", "tafel", "pflanze"].map(id => { const d = ding(svg, id), b = d.getBBox(); return [d, b.x + b.width / 2, b.y + b.height]; });
    let t = ""; for (let i = 0; i <= 10; i++) t += `M${X + 40},${r1(mische(U, O, i / 10))}h${i % 5 ? 22 : 40}`;
    neu(svg, `<rect x="${X - 13}" y="${O - 30}" width="26" height="${U - O + 60}" fill="${WEISS}"${strich(5)}/><path d="${t}"${strich(4)}/>`);
    this.fuell = neu(svg, `<rect x="${X - 13}" width="26" fill="${INK}"/>`).firstChild;
    this.knopf = neu(svg, `<rect x="${X - 52}" y="-30" width="104" height="60" fill="${GRUEN}"${strich(6)}/><path d="M${X - 26},-9H${X + 26}M${X - 26},9H${X + 26}"${strich(5)}/>`);
    this.hand = neu(svg, handZeichnen({ haltung: "zeigt", ansicht: "ruecken", dreh: -52, links: true, x: 0, y: 0, g: 0.8, arm: 1100, an: "zeigefinger" }).ganz);
  },
  zeige(f) {
    const v = 0.5 * weg(f, 24, 40) + 0.5 * weg(f, 66, 40) - 0.72 * weg(f, 122, 24) + 0.32 * weg(f, 148, 18) - 0.6 * weg(f, 172, 24), y = mische(this.U, this.O, v), N = this.d.length;
    this.d.forEach(([d, x, u], i) => {
      const t = Math.min(Math.max((v * (N + 0.6) - i) / 1.5, 0), 1), g = 0.25 + 0.75 * t;
      d.style.display = t > 0.02 ? "" : "none";
      d.setAttribute("transform", t >= 1 ? "" : `translate(${r1(x * (1 - g))} ${r1(u * (1 - g) - 46 * Math.sin(Math.PI * t))}) scale(${g.toFixed(3)})`);
    });
    this.fuell.setAttribute("y", r1(y)); this.fuell.setAttribute("height", r1(this.U + 30 - y));
    this.knopf.setAttribute("transform", `translate(0 ${r1(y)})`);
    const fern = 1 - weg(f, 4, 18);
    this.hand.setAttribute("transform", `translate(${r1(this.X + 34 + 700 * fern)} ${r1(y + 4)})`);
  }
};

/* ---- 42 Magnet --------------------------------------------------------- */
const magnet = {
  n: 210,
  baue(svg) {
    const s = this.s = 3, g = 0.95;
    svg.innerHTML = grund("p3m-r", `<g transform="translate(800 262)">${kasten(0, 0, -12, 13.2, 8.2, 12, s, "url(#p3m-r)", PAPIER)}</g>`);
    const w = svg.lastElementChild, arten = ["ordner", "buch", "karton", "umschlag"];
    this.felder = neu(w, "");
    this.schicht = neu(w, ""); this.t = [];
    let feld = "";
    for (let k = 0; k < 12; k++) {
      const art = k % 4, reihe = Math.floor(k / 4), e = neu(this.schicht, `<g>${teil(arten[art], "p3m-r")}</g>`), [mx, my, , h] = mitteVon(e.firstChild);
      e.firstChild.setAttribute("transform", `translate(${r1(-mx)} ${r1(-my)})`);
      const q = [0.9 + 4.9 * ((k * 0.5698 + 0.2) % 1), 1.0 + 6.0 * ((k * 0.7549 + 0.3) % 1)], z = [8.0 + reihe * 1.85, 1.3 + art * 1.95];
      const a = ipw(q[0], q[1], 0, s), b = ipw(z[0], z[1], 0, s);
      this.t.push({ e, a: [a[0], a[1] - h * g * 0.3], b: [b[0], b[1] - h * g * 0.36], w: (zufall(k + 5) - 0.5) * 300, art, reihe, tief: z[0] + z[1], g, klump: [(k % 2 ? 1 : -1) * (88 + 46 * (zufall(k + 60) - 0.5)) , 26 + 74 * Math.floor(k / 2) / 5 + 14 * zufall(k + 9)], kw: (zufall(k + 80) - 0.5) * 140 });
    }
    // Zielfeld: drei Reihen, vier Sorten
    for (let i = 0; i < 4; i++) { const l = 0.45 + i * 1.95; feld += `<polygon points="${ecken([[7.1, l], [12.7, l], [12.7, l + 1.7], [7.1, l + 1.7]].map(p => ipw(p[0], p[1], 0, s)))}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="12 10"/>`; }
    this.felder.innerHTML = feld;
    this.zug = neu(w, `<path fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`).firstChild;
    // Hufeisen, Pole unten bei (±88, 0)
    const U = `M-128,0V-150A128,128 0 0 1 128,-150V0H48V-150A48,48 0 0 0 -48,-150V0Z`;
    this.m = neu(w, `<g><path d="${U}" transform="translate(16 -9)" fill="url(#p3m-r)"${strich(6)}/><path d="${U}" fill="${INK}"${strich(6)}/><path d="M-128,-52H-48V0H-128ZM48,-52H128V0H48Z" fill="${WEISS}"${strich(6)}/><path d="M-106,-76V-150A106,106 0 0 1 -62,-236" fill="none" stroke="${WEISS}" stroke-width="5" stroke-linecap="round"/></g>`);
    this.schicht.parentNode.insertBefore(this.m, this.zug.parentNode);
  },
  zeige(f) {
    const s = this.s, L = ipw(3.4, 4.1, 0, s), R = ipw(9.9, 4.2, 0, s), fahrt = weg(f, 92, 34), hoch = 1 - weg(f, 6, 24) + weg(f, 164, 26);
    const mx = mische(L[0], R[0], fahrt), my = mische(L[1], R[1], fahrt) - 150 - 1000 * hoch - 60 * Math.sin(Math.PI * fahrt), an = f >= 34 && f < 130;
    const zittert = f >= 34 && f < 80 ? 2.5 * Math.sin(f * 2.3) : 0, wippe = 5 * Math.sin(Math.PI * 2 * anteil(f, 92, 44));
    this.m.setAttribute("transform", `translate(${r1(mx + zittert)} ${r1(my)}) rotate(${r1(-wippe)})`);
    const reihenfolge = [];
    this.t.forEach((t, k) => {
      const weit = Math.hypot(t.a[0] - L[0], t.a[1] - L[1]), ab = 38 + weit * 0.055, x = anteil(f, ab, 15), u = x * x * (1.6 - 0.6 * x);     // wird schneller, je näher
      const los = 130 + t.reihe * 7 + t.art * 2, v = anteil(f, los, 13), fall = v * v, halt = [mx + zittert + t.klump[0], my + t.klump[1]];
      let p, w;
      if (v > 0) { p = [mische(R[0] + t.klump[0], t.b[0], v), mische(R[1] - 150 + t.klump[1], t.b[1], fall)]; w = t.kw * (1 - fall); const n = f - los - 13; if (n >= 0 && n < 9) p[1] -= 11 * Math.sin(Math.PI * n / 9); }
      else { const zu = f < ab && f >= 34 ? 4 * Math.sin(f * 2.7 + k) : 0; p = [mische(t.a[0], halt[0], u) + zu, mische(t.a[1], halt[1], u)]; w = mische(t.w, t.kw, u) + zu; }
      t.e.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1])}) rotate(${r1(w)}) scale(${t.g})`);
      reihenfolge.push([v > 0 ? t.tief * 100 : p[1], t.e]);
    });
    reihenfolge.sort((a, b) => a[0] - b[0]).forEach(q => this.schicht.append(q[1]));
    let d = "";
    if (an && f < 62) for (let i = 0; i < 3; i++) { const q = ((f / 10 + i / 3) % 1), r = 150 - 100 * q; for (const o of [-88, 88]) d += `M${r1(mx + o - r * 0.62)},${r1(my + 26 + r * 0.5)}A${r1(r)},${r1(r)} 0 0 0 ${r1(mx + o + r * 0.62)},${r1(my + 26 + r * 0.5)}`; }
    this.zug.setAttribute("d", d);
  }
};

/* ---- 44 Suchlupe ------------------------------------------------------- */
const lupe = {
  n: 210,
  baue(svg) {
    const namen = ["akten", "laptop", "ordner", "uhr", "pflanze", "buch", "telefon", "umschlag", "tasse", "klemmbrett", "kalender", "karton"];
    this.R = 205;
    svg.innerHTML = grund("p3l-r", `<g class="k" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"></g><defs><clipPath id="p3l-c"><circle r="${this.R}"/></clipPath></defs><g class="l"><path d="M150,150L345,345" stroke="${INK}" stroke-width="70"/><path d="M160,160L334,334" stroke="${WEISS}" stroke-width="54"/><path d="M206,206L334,334" stroke="url(#p3l-r)" stroke-width="54"/><g clip-path="url(#p3l-c)"><rect x="-300" y="-300" width="600" height="600" fill="${WEISS}"/><g class="i"></g></g>
      <circle r="${this.R}" fill="none" stroke="${INK}" stroke-width="34"/><circle r="${this.R}" fill="none" stroke="${WEISS}" stroke-width="20"/><path d="M-150,-66A164,164 0 0 1 -66,-150" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`);
    this.l = svg.querySelector(".l"); this.i = svg.querySelector(".i");
    const ort = this.ort = k => [250 + (k % 4) * 472 + (Math.floor(k / 4) % 2 ? 40 : -20), 190 + Math.floor(k / 4) * 268];
    let g = "";
    namen.forEach((n, k) => {
      const e = neu(this.i, `<g>${teil(n, "p3l-r")}</g>`), [x, y, b, h] = mitteVon(e.firstChild), z = Math.min(1.5, 235 / h, 235 / b), o = ort(k);
      e.setAttribute("transform", `translate(${o[0]} ${o[1]}) scale(${z.toFixed(3)}) translate(${r1(-x)} ${r1(-y)})`);
      // Gekritzel in der Größe des Dings
      const p = [], bx = b * z * 0.56, by = h * z * 0.56;
      for (let i = 0; i < 30; i++) { const a = i * 2.35 + zufall(k * 50 + i) * 1.9, r = 0.35 + 0.7 * zufall(k * 77 + i + 500); p.push([o[0] + bx * r * Math.cos(a), o[1] + by * r * Math.sin(a)]); }
      g += `<path d="${kurve(p)}"/>`;
    });
    svg.querySelector(".k").innerHTML = g;
    // Weg der Lupe über sechs Dinge, am Ende hinaus
    this.halt = [[[-420, 700], 0, 1], [ort(4), 6, 22], [ort(1), 42, 22], [ort(6), 78, 22], [ort(11), 114, 22], [ort(3), 150, 22], [[2420, 300], 186, 24]];
  },
  zeige(f) {
    let [x, y] = this.halt[0][0];
    for (const [o, ab, n] of this.halt.slice(1)) { const u = weg(f, ab, n); x = mische(x, o[0], u); y = mische(y, o[1], u); }
    this.l.setAttribute("transform", `translate(${r1(x)} ${r1(y)})`);
    const z = 1.2;                                              // unter dem Glas etwas größer
    this.i.setAttribute("transform", `scale(${z}) translate(${r1(-x)} ${r1(-y)})`);
  }
};

/* ---- 52 Daumenabdruck -------------------------------------------------- */
const daumen = {
  n: 210,
  baue(svg) {
    // Rille k: Oval um den Kern, leicht verzogen; Abstand 21, Breite 10
    const ort = this.ort = (k, a) => { const r = 9 + k * 21, welle = 1 + 0.035 * Math.sin(3 * a + 1) + 0.02 * Math.sin(5 * a + k * 0.25); return [r * Math.cos(a) * 0.82 * welle + 10 * Math.sin(a), r * Math.sin(a) * (Math.sin(a) < 0 ? 1.12 : 1) * welle]; };
    let g = "";
    for (let k = 0; k < 16; k++) {
      const p = [], n = 20 + k * 4; for (let i = 0; i < n; i++) p.push(ort(k, i / n * PI2));
      const L = 6.1 * (9 + k * 21), luecke = k > 1 && (k < 8 || k > 10) ? ` pathLength="${r1(L)}" stroke-dasharray="${r1(L * (0.3 + 0.3 * zufall(k)))} ${k % 3 ? 17 : 19}" stroke-dashoffset="${r1(L * zufall(k + 30))}"` : "";
      g += `<path d="${kurve(p, true)}"${luecke}/>`;
    }
    svg.innerHTML = grund("p3d-r", `<g class="w"><rect class="karte" x="-330" y="-395" width="660" height="790" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><clipPath id="p3d-o"><ellipse cy="0" rx="262" ry="338"/></clipPath><g clip-path="url(#p3d-o)" fill="none" stroke-linecap="butt"><g stroke="${INK}" stroke-width="10">${g}</g><g class="i" stroke="${PAPIER}">${g}</g></g></g><g class="h"></g>`);
    this.w = svg.querySelector(".w"); this.karte = svg.querySelector(".karte"); this.i = svg.querySelector(".i"); this.h = svg.querySelector(".h");
    this.Z = ort(9, Math.PI / 2 + 0.05);
    // Häuser und Bäume stehen zwischen den Rillen
    this.d = [];
    for (const [k, von] of [[5.5, 0.04], [6.5, 0], [7.5, 0.03], [8.5, 0], [9.5, 0.05], [10.5, 0.02], [11.5, 0], [12.5, 0.04]]) for (let i = -8; i <= 8; i++) {
      const a = Math.PI / 2 + von + i * 0.098, z = zufall(k * 10 + i * 3 + 40); if (z < 0.2 || (k === 9.5 && Math.abs(i) < 5) || (k === 8.5 && z < 0.5 && Math.abs(i) < 5)) continue;
      this.d.push({ p: ort(k, a), baum: z < 0.5 || Math.abs(i) > 5, z });
    }
    this.d.push({ figur: 1 });
    this.d.forEach(o => { o.g = neu(this.h, o.figur ? "" : `<g>${teil(o.baum ? "p3-baum-klein" : "p3-wohnhaus", "p3d-r")}</g>`); if (!o.figur) { const b = o.g.firstChild.getBBox(); o.g.firstChild.setAttribute("transform", `translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height * (o.baum ? 1 : 0.78))})`); } });
  },
  zeige(f) {
    // Zoom als gleichmäßige Fahrt (Exponent), dabei kippt die Fläche in die Schräge der Orte
    const sanft = t => t * t * (3 - 2 * t), u = sanft(anteil(f, 22, 92)), z = 1.08 * Math.pow(8.6 / 1.08, u), k = sanft(anteil(f, 62, 56)), q = 0.7071;
    const A = [mische(1, q, k) * z, mische(0, q / 2, k) * z, mische(0, -q, k) * z, mische(1, q / 2, k) * z], m = Math.min(u * 1.6, 1), c = [this.Z[0] * m, this.Z[1] * m];
    const M = p => [960 + A[0] * (p[0] - c[0]) + A[2] * (p[1] - c[1]), 470 + A[1] * (p[0] - c[0]) + A[3] * (p[1] - c[1])];
    const o = M([0, 0]);
    this.w.setAttribute("transform", `matrix(${A.map(x => x.toFixed(4)).join(" ")} ${r1(o[0])} ${r1(o[1])})`);
    this.i.setAttribute("stroke-width", (9.1 * sanft(anteil(f, 66, 44))).toFixed(2));
    this.karte.setAttribute("stroke-width", (5 / z).toFixed(2));
    const reihe = [];
    this.d.forEach((x, i) => {
      if (x.figur) {
        const t = f - 112, da = t >= 0;
        x.g.style.display = da ? "" : "none";
        if (!da) { return; }
        // geht auf der Rille 9 nach rechts vorn
        const a0 = Math.PI / 2 + 0.17, p = M(this.ort(9, a0)), q = M(this.ort(9, a0 - 0.17)), h = haus(anteil(f, 112, 10));
        x.g.innerHTML = `<g transform="translate(0 ${r1(p[1] + 8)}) scale(1 ${Math.max(h, 0.01).toFixed(3)}) translate(0 ${r1(-p[1] - 8)})">${MENSCH.stelle({ ...MENSCH.gang(f, { von: [p[0], p[1] + 8], bis: [q[0], q[1] + 8], ab: 124, g: 1.05, takt: 8.5, schritt: 19, blick: 60 }), g: 1.05, strich: 3.4, mund: "froh", lid: MENSCH.lid(f, 2) }).svg}</g>`;
        reihe.push([p[1] + 8, x.g]); return;
      }
      const p = M(x.p), t = haus(anteil(f, 100 + 24 * x.z, 14));
      x.g.style.display = t > 0 && p[0] > -150 && p[0] < 2070 ? "" : "none";
      x.g.setAttribute("transform", `translate(${r1(p[0])} ${r1(p[1])}) scale(${x.baum ? 0.9 : 0.6} ${((x.baum ? 0.9 : 0.6) * Math.max(t, 0.01)).toFixed(3)})`);
      reihe.push([p[1], x.g]);
    });
    reihe.sort((a, b) => a[0] - b[0]).forEach(x => this.h.append(x[1]));
  }
};

/* ---- 53 Stift zeichnet mit --------------------------------------------- */
const stift = {
  n: 245,
  baue(svg) {
    const s = this.s = 3, [A, B] = this.ufer = [4.4, 7.8], l0 = 1.5, l1 = 3.5, U = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = grund("p3b-r", `<g transform="translate(690 262)"></g>`);
    const w = svg.lastElementChild;
    // Bach zwischen zwei Ufern
    let wellen = ""; for (let i = 0; i < 9; i++) { const r = A + 0.4 + 2.5 * zufall(i + 3), l = 0.3 + i * 0.52; wellen += "M" + ecken([U(r, l, -30)]) + "L" + ecken([U(r, l + 0.42, -30)]); }
    w.innerHTML = kasten(A - 0.2, 0, -42, B - A + 0.4, 5, 12, s, "url(#p3b-r)", WEISS) + `<path d="${wellen}"${strich(3)}/>` + kasten(0, 0, -42, A, 5, 42, s, "url(#p3b-r)", PAPIER) + `<g class="hinten"></g><g class="r"></g><g class="mitte"></g><g class="a"></g><g class="vorn"></g>`;
    // Das rechte Ufer verdeckt nichts vom Weg, es liegt hinter der Brücke
    w.querySelector(".r").innerHTML = kasten(B, 0, -42, 4.6, 5, 42, s, "url(#p3b-r)", PAPIER);
    this.hoch = r => { const t = (r - A) / (B - A); return t <= 0 || t >= 1 ? 0 : 13 * Math.sin(Math.PI * t); };
    const N = 7, R = i => A + (B - A) * i / N, P = (r, l, z) => U(r, l, this.hoch(r) + z);
    // Striche in der Folge des Zeichnens: Bohlen, hinteres Geländer, vorderes Geländer
    const zuege = [];
    for (let i = 0; i < N; i++) zuege.push({ o: "mitte", fuell: 1, p: [P(R(i), l0, 0), P(R(i), l1, 0), P(R(i + 1), l1, 0), P(R(i + 1), l0, 0), P(R(i), l0, 0)] });
    for (const [o, l] of [["mitte", l0], ["vorn", l1]]) {
      for (const i of [0, 2, 5, 7]) zuege.push({ o, p: [P(R(i), l, 0), P(R(i), l, 21)] });
      const h = []; for (let i = 0; i <= 14; i++) h.push(P(A + (B - A) * i / 14, l, 21)); zuege.push({ o, p: h });
    }
    let t = 0;
    for (const x of zuege) {
      x.l = [0]; x.p.slice(1).forEach((q, i) => x.l.push(x.l[i] + Math.hypot(q[0] - x.p[i][0], q[1] - x.p[i][1])));
      x.ab = t; t += x.l[x.l.length - 1]; x.bis = t; t += 70;           // 70: Weg des Stifts zum nächsten Strich
      x.e = neu(w.querySelector("." + x.o), `<polyline points="${ecken(x.p)}" fill="${WEISS}" stroke="none"/><polyline points="${ecken(x.p)}" fill="none" stroke="${INK}" stroke-width="${x.fuell ? 4.5 : 7}" stroke-linejoin="round" stroke-linecap="round"/>`);
      if (!x.fuell) x.e.firstChild.remove();
    }
    this.z = zuege; this.ganz = t - 70; this.a = w.querySelector(".a");
    // Stift: Spitze bei (0, 0), Schaft nach rechts oben
    this.st = neu(w, `<g transform="rotate(-52)"><polygon points="0,0 120,-46 1500,-46 1500,46 120,46" fill="${WEISS}"${strich(7)}/><polygon points="120,16 1500,16 1500,46 120,46" fill="url(#p3b-r)"${strich(5)}/><path d="M120,-46Q146,-31 120,-16Q152,0 120,16Q146,31 120,46M120,-16H1500"  fill="none"${strich(5)}/><polygon points="0,0 42,-16 42,16"${strich(5)}/></g>`);
  },
  zeige(f) {
    const AB = 26, D = 92, l = anteil(f, AB, D) * this.ganz;
    let spitze = this.z[0].p[0];
    this.z.forEach((x, i) => {
      const L = x.bis - x.ab, t = Math.min(Math.max(l - x.ab, 0), L), linie = x.e.lastChild, flaeche = x.fuell && x.e.firstChild;
      linie.style.display = t > 0 ? "" : "none"; linie.setAttribute("stroke-dasharray", `${r1(t)} 9999`);
      if (flaeche) flaeche.style.display = t >= L ? "" : "none";
      if (l >= x.ab) {
        let k = 1; while (k < x.l.length - 1 && x.l[k] < t) k++;
        const v = (t - x.l[k - 1]) / (x.l[k] - x.l[k - 1]); spitze = [0, 1].map(j => mische(x.p[k - 1][j], x.p[k][j], v));
        const n = this.z[i + 1]; if (l > x.bis && n) { const q = haus((l - x.bis) / 70); spitze = [mische(spitze[0], n.p[0][0], q), mische(spitze[1], n.p[0][1], q) - 26 * Math.sin(Math.PI * q)]; }
      }
    });
    const fern = 1 - weg(f, 6, 20) + weg(f, AB + D + 2, 22);
    this.st.setAttribute("transform", `translate(${r1(spitze[0] + 900 * fern)} ${r1(spitze[1] - 1150 * fern)})`);
    this.st.style.display = fern >= 1 && f > 60 ? "none" : "";
    // Die Figur wartet, dann geht sie hinüber
    const g = 2.15, r0 = 3.3, U = r => ipw(r, 2.5, 0, this.s), p = MENSCH.gang(f, { von: U(r0), bis: U(8.8), ab: 126, g, takt: 10, schritt: 21, blick: 45 }), hub = x => this.hoch(r0 + (x - U(r0)[0]) / (24 * this.s)) * this.s;
    // Körper und jeder Fuß folgen der Wölbung der Brücke
    this.a.innerHTML = MENSCH.stelle({ ...p, g, y: p.y - hub(p.x), beine: p.beine.map((b, i) => ({ ...b, fuss: [b.fuss[0], b.fuss[1] - hub(b.fuss[0] - (i ? 5.3 : -5.3) * g)] })), seh: f < 126 ? [0.6, 0.6] : undefined, mund: "froh", lid: MENSCH.lid(f, 5) }).svg;
  }
};

/* ---- 56 Ausschneidebogen ----------------------------------------------- */
const bogen = {
  n: 210,
  baue(svg) {
    svg.innerHTML = grund("p3a-r", `<g transform="translate(800 170)"><g></g></g>`);
    this.g = svg.lastElementChild.firstChild;
  },
  zeige(f0) {
    // hin in 170 Bildern, dann rasch derselbe Weg zurück in den Bogen
    const f = f0 < 176 ? f0 : 152 * (1 - (f0 - 176) / 34), s = 3, U = 29.4;
    const P = q => ecken(q.map(p => ipw(p[0], p[1], p[2] * U, s)));
    const flach = f < 14, rand = u => u > 0 ? strich(4) : `${strich(3.4)} stroke-dasharray="11 8"`;
    const f4 = (q, fill, u) => `<polygon points="${P(q)}" fill="${fill}"${rand(u)}/>`, R = "url(#p3a-r)";
    const loch = q => `<polygon points="${P(q.map(p => [...p, 0]))}" fill="${PAPIER}" stroke="${INK}" stroke-width="3" stroke-dasharray="11 8"/>`;
    let g = kasten(0, 0, -3, 14, 8, 3, s, WEISS, WEISS);
    // Netz des Hauses: Boden (r0..r1, l0..l1), vier Wände, zwei mit Giebel
    const r0 = 2.9, r2 = 5.3, l0 = 2.7, l2 = 5.3, h = 1.7, gi = 0.95, lm = (l0 + l2) / 2;
    g += loch([[r0, l0], [r0, l0 - h], [r2, l0 - h], [r2, l0], [r2 + h, l0], [r2 + h + gi, lm], [r2 + h, l2], [r2, l2], [r2, l2 + h], [r0, l2 + h], [r0, l2], [r0 - h, l2], [r0 - h - gi, lm], [r0 - h, l0]]);
    const w = [weg(f, 14, 18), weg(f, 22, 18), weg(f, 32, 18), weg(f, 42, 18)], auf = weg(f, 100, 22);     // links hinten, rechts hinten, vorn links, vorn rechts
    const k = u => [Math.cos(u * Math.PI / 2), Math.sin(u * Math.PI / 2)];
    const wandR = (r, seite, u) => { const [c, n] = k(u), p = (l, y) => [r + seite * y * c, l, y * n]; return p; };
    const wandL = (l, seite, u) => { const [c, n] = k(u), p = (r, y) => [r, l + seite * y * c, y * n]; return p; };
    // Dach: zwei Hälften am First, liegt zuerst flach auf dem Bogen, hebt ab und setzt sich auf
    const db = 1.62, dl = 2.9, du = weg(f, 62, 18), DR = 10.3, DL = 2.0, first = Math.atan2(gi, (l2 - l0) / 2);
    const hebt = weg(f, 60, 20), fl = weg(f, 80, 22), senkt = weg(f, 100, 14), kippt = first * du;
    const dach = (() => {
      // First verläuft entlang r; Mitte des Firsts
      const mr = mische(DR, (r0 + r2) / 2, fl), ml = mische(DL, lm, fl), mz = mische(hebt * 3.2, h + gi, senkt) + (fl > 0 && senkt < 1 ? 1.0 * Math.sin(Math.PI * fl) : 0), c = db * Math.cos(kippt), n = db * Math.sin(kippt);
      const a = mr - dl / 2, b = mr + dl / 2;
      return [[[a, ml, mz], [b, ml, mz], [b, ml - c, mz - n], [a, ml - c, mz - n]], [[a, ml, mz], [b, ml, mz], [b, ml + c, mz - n], [a, ml + c, mz - n]]];
    })();
    g += loch([[DR - dl / 2, DL - db], [DR + dl / 2, DL - db], [DR + dl / 2, DL + db], [DR - dl / 2, DL + db]]);
    const dachSvg = f4(dach[0], WEISS, du) + f4(dach[1], WEISS, du) + (() => { const [a, b, c, d] = dach[1], m = t => [0, 1, 2].map(i => mische(a[i], d[i], t)), n = t => [0, 1, 2].map(i => mische(b[i], c[i], t)); return `<path d="${[0.36, 0.7].map(t => "M" + P([m(t)]) + "L" + P([n(t)])).join("")}"${strich(2.4)}/>`; })();
    // Baum: zwei gleiche Formen mit Schlitz, über Kreuz gesteckt
    const form = [[-0.13, 0], [-0.13, 0.45], [-1, 0.45], [-0.5, 1.15], [-0.78, 1.15], [-0.34, 1.85], [-0.52, 1.85], [0, 2.6]], L1 = [8.6, 6.4], L2 = [11.6, 6.4];
    const t1 = weg(f, 112, 16), t2 = weg(f, 120, 14), v2 = weg(f, 130, 12), s2 = weg(f, 141, 9);
    const flachform = o => [...form, ...form.slice(0, -1).reverse().map(p => [-p[0], p[1]])].map(p => [o[0] + 1.1 - p[1], o[1] + p[0]]);
    g += loch(flachform(L1)) + loch(flachform(L2));
    // stehend, erste Form entlang l, zweite entlang r; Fuß dreht sich aus der Fläche hoch
    const steh = (o, u, ziel, v, quer, heben) => { const [c, n] = k(u), fr = mische(o[0] + 1.1, ziel[0], v), fl2 = mische(o[1], ziel[1], v); return (x, y) => { const q = quer * v; return [fr - y * c + x * Math.sin(q * Math.PI / 2), fl2 + x * Math.cos(q * Math.PI / 2), y * n + heben]; }; };
    const Z = [9.7, 6.4], eins = steh(L1, t1, Z, weg(f, 124, 12), 0, 0), zwei = steh(L2, t2, Z, v2, 1, 1.5 * (weg(f, 124, 10) - s2));
    const halb = (m, seite, u) => f4(form.map(p => m(seite * p[0], p[1])).concat([m(0, 0)]), WEISS, u);
    const baum = halb(eins, -1, t1) + halb(zwei, -1, t2) + halb(eins, 1, t1) + halb(zwei, 1, t2);
    // Haus zeichnen, hinten nach vorn
    let q = wandR(r0, -1, w[0]); const giebel = (q, fill, u) => f4([q(l0, 0), q(l0, h), q(lm, h + gi), q(l2, h), q(l2, 0)], fill, u);
    g += f4([[r0, l0, 0], [r2, l0, 0], [r2, l2, 0], [r0, l2, 0]], WEISS, w[0]);
    g += giebel(q, WEISS, w[0]);
    q = wandL(l0, -1, w[1]); g += f4([q(r0, 0), q(r0, h), q(r2, h), q(r2, 0)], WEISS, w[1]);
    q = wandL(l2, 1, w[2]); g += f4([q(r0, 0), q(r0, h), q(r2, h), q(r2, 0)], R, w[2]);
    g += [[0.4, 1.0], [1.4, 2.0]].map(([a, b]) => f4([q(r0 + a, 0.55), q(r0 + a, 1.25), q(r0 + b, 1.25), q(r0 + b, 0.55)], PAPIER, 1)).join("");
    q = wandR(r2, 1, w[3]); g += giebel(q, WEISS, w[3]);
    g += f4([q(l0 + 0.95, 0), q(l0 + 0.95, 1.1), q(l0 + 1.65, 1.1), q(l0 + 1.65, 0)], f >= 114 ? GRUEN : PAPIER, 1);
    this.g.innerHTML = fl > 0.15 ? g + baum + dachSvg : g + dachSvg + baum;
  }
};

/* ---- 801 Straßenschild unter der Lupe ----------------------------------- */
const p3schild = {
  n: 180,
  baue(svg) {
    const TEXTE = { schild: "UFERWEG" }, R = this.R = 262, S = this.S = [1090, 420];
    const innen = `<g class="i"></g>`;
    svg.innerHTML = grund("p3m-r", `<g class="k" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"></g><defs><clipPath id="p3m-c"><circle r="${R}"/></clipPath></defs><g class="l"><path d="M190,190L395,395" stroke="${INK}" stroke-width="80"/><path d="M200,200L383,383" stroke="${WEISS}" stroke-width="62"/><path d="M252,252L383,383" stroke="url(#p3m-r)" stroke-width="62"/><g clip-path="url(#p3m-c)"><rect x="-340" y="-340" width="680" height="680" fill="${WEISS}"/>${innen}</g>
      <circle r="${R}" fill="none" stroke="${INK}" stroke-width="38"/><circle r="${R}" fill="none" stroke="${WEISS}" stroke-width="23"/><path d="M-194,-86A212,212 0 0 1 -86,-194" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>`);
    this.l = svg.querySelector(".l"); this.i = svg.querySelector(".i");
    const knaeuel = (x, y, b, h, k, n = 30) => { const p = []; for (let i = 0; i < n; i++) { const a = i * 2.35 + zufall(k * 50 + i) * 1.9, r = 0.35 + 0.7 * zufall(k * 77 + i + 500); p.push([x + b * r * Math.cos(a), y + h * r * Math.sin(a)]); } return `<path d="${kurve(p)}"/>`; };
    // Neun Knäuel, das breite in der Mitte ist das Schild auf seinem Pfosten
    const O = [[210, 170, 100, 78], [560, 210, 88, 90], [930, 130, 110, 52], [1420, 150, 70, 96], [1720, 230, 104, 74], [250, 480, 82, 100], [590, 560, 112, 66], [1520, 520, 84, 84], [1770, 640, 70, 90], [300, 770, 104, 60], [760, 790, 74, 66], [1400, 780, 100, 60]];
    const rest = O.map(([x, y, b, h], k) => knaeuel(x, y, b, h, k + 3)).join("");
    svg.querySelector(".k").innerHTML = rest + knaeuel(S[0], S[1], 205, 78, 31, 44) + knaeuel(S[0], S[1] + 235, 26, 170, 44, 26);
    this.i.innerHTML = `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round">${rest}</g><rect x="${S[0] - 13}" y="${S[1] + 40}" width="26" height="420" fill="url(#p3m-r)" stroke="${INK}" stroke-width="4"/><rect x="${S[0] - 176}" y="${S[1] - 58}" width="352" height="116" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><rect x="${S[0] - 164}" y="${S[1] - 46}" width="328" height="92" fill="none" stroke="${INK}" stroke-width="3"/>` + [-152, 152].map(x => `<circle cx="${S[0] + x}" cy="${S[1]}" r="5"/>`).join("") + `<text x="${S[0]}" y="${S[1] + 21}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="60">${TEXTE.schild}</text>`;
    this.halt = [[[-420, 700], 0, 1], [[250, 480], 4, 24], [[590, 560], 42, 20], [[930, 170], 74, 20], [[S[0] + 14, S[1] + 26], 106, 26]];
  },
  zeige(f) {
    let [x, y] = this.halt[0][0];
    for (const [o, ab, n] of this.halt.slice(1)) { const u = weg(f, ab, n); x = mische(x, o[0], u); y = mische(y, o[1], u); }
    // Zuletzt rückt die Lupe noch ein Stück nach, bis das Schild in der Mitte steht
    const u = weg(f, 140, 14); x -= 14 * u; y -= 26 * u;
    this.l.setAttribute("transform", `translate(${r1(x)} ${r1(y)})`);
    this.i.setAttribute("transform", `scale(1.3) translate(${r1(-x)} ${r1(-y)})`);
  }
};

Object.assign(EFFEKTE, { p3schild, faden, tinte, verschwinden, pixel, regler, magnet, lupe, daumen, stift, bogen, p3PixelZurueck: pixelZurueck });
}
