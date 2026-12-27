/* Paket 23: Massen, Fall, Stoff. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const strich = (w = 3.8) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const linie = (d, w = 4, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${mehr}/>`;
const grund = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const teil = (name, id) => TEILE[name].replaceAll("server-raster", id);
const sanft = t => t * t * (3 - 2 * t), klemme = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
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
/* Boden einer Szene: das breiteste flache Vieleck der Welt, als Punkte in Weltmaßen; sonst eine Raute in der Bildmitte */
function platteVon(w) {
  const p = [...w.querySelectorAll("polygon")].filter(q => !q.closest("[data-id]") && q.getAttribute("fill") !== "none").map(q => q.getAttribute("points").trim().split(/\s+/).map(t => t.split(",").map(Number))).map(q => { const x = q.map(t => t[0]), y = q.map(t => t[1]); return { q, b: Math.max(...x) - Math.min(...x), h: Math.max(...y) - Math.min(...y) }; })
    .filter(o => o.q.length === 4 && o.b > 500 && o.h > 0.3 * o.b && o.h < 0.62 * o.b).sort((a, b) => b.b - a.b)[0];
  if (p) return p.q;
  const [ox, oy] = versatz(w); return [[960 - ox, 260 - oy], [1700 - ox, 560 - oy], [960 - ox, 860 - oy], [220 - ox, 560 - oy]];
}
const drin = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
/* Fußpunkt eines Dings: Mitte unten */
const fuss = d => { const b = d.getBBox(); return [b.x + b.width / 2, b.y + b.height - Math.min(b.width * 0.25, 30)]; };
/* ---- 159 Wirbelsturm ---------------------------------------------------- */
const wirbel = {
  n: 220, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p23w");
    svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = this.w = weltIn(svg), alle = [...w.querySelectorAll("[data-id]")], ids = [...new Set(alle.map(d => d.dataset.id))], p = platteVon(w), [ox, oy] = versatz(w);
    // Wer sitzt, bleibt mit seinem Stuhl; Figuren halten sich am Boden
    const fest = new Set(["a", "b", "c"]); for (const id of ids) if (viele(w, id).length > 1) fest.add(id);
    this.ordnung = alle;
    this.d = ids.filter(id => !fest.has(id)).map(id => { const g = ding(w, id); return { g, p: fuss(g), k: alle.indexOf(g) }; });
    // Was auf etwas anderem steht, landet nur dort, wo wieder etwas stand: jeder Platz wird weitergereicht
    const N = this.d.length, schritt = Math.max(Math.floor(N / 2), 1); this.d.forEach((x, i) => { x.z = this.d[(i + schritt) % N].p; x.i = i; });
    this.m = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
    const br = Math.max(...p.map(q => q[0])) - Math.min(...p.map(q => q[0])), leute = alle.filter(d => fest.has(d.dataset.id)).map(fuss), nah = q => Math.min(240, ...leute.map(l => Math.hypot(l[0] - q[0], (l[1] - q[1]) * 2)));
    this.m = [[0, 0], [0.17, 0.02], [-0.17, 0.02], [0, 0.1]].map(q => [this.m[0] + q[0] * br, this.m[1] + q[1] * br]).reduce((a, q) => nah(q) > nah(a) + 20 ? q : a);
    this.hoehe = Math.min(620, this.m[1] + oy - 130);
    this.hi = neu(w, linie("", 5), alle[0]).firstChild; this.vo = neu(w, linie("", 5)).firstChild;
  },
  zeige(f) {
    const [mx, my] = this.m, stark = sanft(anteil(f, 14, 40)) * (1 - sanft(anteil(f, 158, 26))), dreh = f => 0.0009 * Math.pow(klemme(f - 14, 0, 160), 2);
    // Trichter: Bogenstücke, die nach oben weiter werden und umlaufen
    let h = "", v = "";
    for (let i = 0; i < 9; i++) {
      const t = i / 8, rx = (34 + 330 * Math.pow(t, 1.5)) * stark, y = my - this.hoehe * t * stark, x = mx + 34 * Math.sin(f * 0.09 + t * 3) * t * stark;
      if (rx < 6) continue;
      for (let j = 0; j < 2; j++) { const a0 = dreh(f) * 1.6 + f * 0.16 + i * 0.9 + j * 3.14, len = 1.5 + 0.5 * zufall(i * 3 + j); let p = []; const teile = [];
        for (let q = 0; q <= 12; q++) { const a = a0 + len * q / 12, vorn = Math.sin(a) > 0; if (p.length && vorn !== p.v) { teile.push(p); p = []; } p.v = vorn; p.push([x + rx * Math.cos(a), y + rx * 0.3 * Math.sin(a)]); }
        teile.push(p); for (const s of teile) if (s.length > 1) { const d = "M" + ecken(s).replace(/ /g, "L"); if (s.v) v += d; else h += d; } }
    }
    this.hi.setAttribute("d", h); this.vo.setAttribute("d", v);
    const lage = [];
    for (const o of this.d) {
      const z = zufall(o.i + 3), ab = 22 + 26 * z, u = sanft(anteil(f, ab, 46)), l = sanft(anteil(f, 146 + 22 * zufall(o.i + 40), 30));
      const a0 = Math.atan2((o.p[1] - my) * 2, o.p[0] - mx), r0 = Math.hypot(o.p[0] - mx, (o.p[1] - my) * 2), a = a0 + dreh(Math.max(f, ab)) - dreh(ab), t = 0.2 + 0.72 * ((o.i * 0.618) % 1), eng = 90 + 270 * t;
      const r = mische(r0, eng, u), hub = this.hoehe * t * u, wx = mx + r * Math.cos(a), wy = my + r * 0.5 * Math.sin(a) * mische(1, 0.62, u) - hub;
      const x = mische(wx, o.z[0], l), y = mische(wy, o.z[1], l) - (l > 0 && l < 1 ? 0 : 0), kipp = 26 * u * (1 - l) * Math.sin(f * 0.13 + o.i * 2), g = f < ab ? 1 : 1 - 0.2 * u * (1 - l);
      const nach = f - 146 - 22 * zufall(o.i + 40) - 30, stoss = nach > 0 && nach < 9 ? 8 * Math.sin(Math.PI * nach / 9) : 0, zitter = f >= 8 && f < ab ? 3 * Math.sin(f * 2.2 + o.i) * anteil(f, 8, 10) : 0;
      const da = f < ab ? [zitter, 0] : [x - o.p[0], y - o.p[1] - stoss];
      o.g.setAttribute("transform", f < 8 ? "" : `translate(${r1(da[0])} ${r1(da[1])}) rotate(${r1(kipp)} ${r1(o.p[0])} ${r1(o.p[1] - 40)}) translate(${r1(o.p[0] * (1 - g))} ${r1(o.p[1] * (1 - g))}) scale(${g.toFixed(3)})`);
      lage.push({ o, vorn: Math.sin(a) > 0, y: l > 0.5 ? o.z[1] : wy + hub, u, l });
    }
    // Reihenfolge: ruhig wie in der Szene, im Flug nach vorn und hinten, am Ziel nach Tiefe
    if (f < 22) { this.ordnung.forEach(g => this.w.insertBefore(g, this.vo.parentNode)); return; }
    const platz = new Map(this.ordnung.map((g, i) => [g, [0, i]]));
    for (const q of lage) platz.set(q.o.g, q.l > 0.5 ? [0, this.d[(q.o.i + Math.max(Math.floor(this.d.length / 2), 1)) % this.d.length].k] : q.u > 0.3 ? [q.vorn ? 1 : -1, q.y] : [0, q.o.k]);
    [...platz].sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1]).forEach(([g]) => this.w.insertBefore(g, this.vo.parentNode));
  }
};

/* ---- 177 Matroschka ----------------------------------------------------- */
const puppe = {
  n: 220,
  baue(svg) {
    this.s = 2.9; svg.innerHTML = grund("p23p-r", `<g transform="translate(960 470)"><polygon points="${ecken([[-900, 60], [0, -390], [900, 60], [0, 510]].map(p => [p[0], p[1] * 0.86 + 60]))}" fill="${PAPIER}" stroke="none"/><g></g></g>`);
    this.g = svg.querySelector("g > g");
    // Plätze von links nach rechts, jede Kiste ein Drittel kleiner
    this.k = [[-600, 4.0], [-84, 2.75], [295, 1.9], [574, 1.3], [774, 0.72]].map(([x, e]) => ({ x, e, h: e * 27 }));
  },
  /* Kiste mit der Grundmitte bei (x, y): unten u, oben o (angehoben um hub, gekippt); innen(): Inhalt zwischen Rück- und Vorderkante */
  kiste(k, x, y, hub, innen, kern) {
    const s = this.s, e = k.e, h2 = k.h / 2, P = (r, l, z) => { const q = ipw(r - e / 2, l - e / 2, z, s); return [x + q[0], y + q[1]]; }, R = "url(#p23p-r)", f = (p, c, w = 4.5) => `<polygon points="${ecken(p)}" fill="${c}"${strich(w)}/>`;
    if (kern) return f([P(0, e, 0), P(e, e, 0), P(e, e, k.h), P(0, e, k.h)], GRUEN) + f([P(e, 0, 0), P(e, e, 0), P(e, e, k.h), P(e, 0, k.h)], GRUEN) + f([P(0, 0, k.h), P(e, 0, k.h), P(e, e, k.h), P(0, e, k.h)], GRUEN);
    const d = 0.07 * e, H = h2, offen = hub > 0.5;
    let g = "";
    const wand = z0 => f([P(0, e, z0), P(e, e, z0), P(e, e, z0 + H), P(0, e, z0 + H)], R) + f([P(e, 0, z0), P(e, e, z0), P(e, e, z0 + H), P(e, 0, z0 + H)], WEISS);
    if (offen) g += f([P(0, 0, H), P(e, 0, H), P(e, e, H), P(0, e, H)], WEISS) + f([P(d, d, H), P(e - d, d, H), P(e - d, e - d, H), P(d, e - d, H)], INK, 3) + (innen || "");
    g += wand(0) + (offen ? linie("M" + ecken([P(0, e, H)]) + "L" + ecken([P(e, e, H)]) + "L" + ecken([P(e, 0, H)]), 4.5) : "");
    const z = H + hub; g += wand(z) + f([P(0, 0, z + H), P(e, 0, z + H), P(e, e, z + H), P(0, e, z + H)], WEISS);
    // Griff am Deckel, Schild vorn
    const m = e / 2, q = 0.16 * e; g += kastenAn(P, m - q, m - q, z + H, 2 * q, 0.2 * k.h, R);
    g += f([P(e, e * 0.72, z + H * 0.28), P(e, e * 0.28, z + H * 0.28), P(e, e * 0.28, z + H * 0.72), P(e, e * 0.72, z + H * 0.72)], PAPIER, 3);
    return g;
  },
  zeige(f) {
    // je Kiste: Deckel auf (12), Inhalt springt hinüber (18), Deckel zu (10); die nächste beginnt, sobald sie steht
    const AB = i => 18 + i * 38, B = 60, y = k => 330 - k.e * 33; let g = "";
    const N = this.k.length - 1; let vorn = "";
    this.k.forEach((k, i) => {
      const da = i === 0 ? 1 : anteil(f, AB(i - 1) + 10, 19); if (da <= 0) return;
      const hub = i < N ? k.h * 1.25 * (weg(f, AB(i), 11) - weg(f, AB(i) + 27, 9)) : 0;
      const letzte = i === N, vor = this.k[i - 1]; let x = k.x, yy = y(k), t = f - AB(i - 1) - 29;
      if (i && da < 1) { const u = da; x = mische(vor.x, k.x, sanft(u)); yy = mische(y(vor), y(k), u) - 4 * 330 * u * (1 - u) * 0.95; }
      else if (i && t >= 0 && t < 10) yy -= 16 * Math.sin(Math.PI * t / 10);
      const js = letzte && f > 186 ? 34 * Math.abs(Math.sin((f - 186) / 11 * Math.PI)) * (f < 208 ? 1 : 0) : 0;
      const bild = inn => this.kiste(k, x, yy - js, hub, inn, letzte);
      // solange das nächste Stück noch in der Kiste steckt, liegt es zwischen Rand und Vorderwand
      if (i < N) { const n = this.k[i + 1], steckt = f < AB(i) + 10 ? this.kiste(n, x, yy - 2, 0, "", i + 1 === N) : ""; g += bild(steckt); }
      else g += bild("");
    });
    this.g.innerHTML = g;
  }
};
/* kleiner Quader in der Projektion P */
function kastenAn(P, r, l, z, a, h, links) {
  const f = (p, c) => `<polygon points="${ecken(p)}" fill="${c}"${strich(3.5)}/>`;
  return f([P(r, l + a, z), P(r + a, l + a, z), P(r + a, l + a, z + h), P(r, l + a, z + h)], links) + f([P(r + a, l, z), P(r + a, l + a, z), P(r + a, l + a, z + h), P(r + a, l, z + h)], WEISS) + f([P(r, l, z + h), P(r + a, l, z + h), P(r + a, l + a, z + h), P(r, l + a, z + h)], WEISS);
}

/* ---- 180 Regen aus Dingen ------------------------------------------------ */
const regen = {
  n: 210, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = `<defs>${RASTER("p23r-r")}</defs>` + szene(o.bild, "p23r");
    svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = weltIn(svg), p = platteVon(w), m = [0, 1].map(j => p.reduce((s, q) => s + q[j], 0) / p.length), alle = [...w.querySelectorAll("[data-id]")].map(g => [g, fuss(g)]);
    const frei = (x, y, d) => alle.every(([, q]) => Math.hypot(q[0] - x, (q[1] - y) * 2) > d);
    const klammer = `<path d="M-6,-20V14A9,9 0 0 0 12,14V-22A14,14 0 0 0 -16,-22V16A20,20 0 0 0 24,16V-14" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" transform="translate(0 -8) scale(1 .8)"/>`;
    this.t = []; let nr = 0;
    const setze = (art, ab, d) => {
      let x = 0, y = 0; for (let k = 0; k < 40; k++) { nr++; const a = zufall(nr * 2 + 1) * PI2, r = Math.sqrt(zufall(nr * 5 + 2)) * 0.86; const q = [m[0] + (Math.max(...p.map(t => t[0])) - Math.min(...p.map(t => t[0]))) / 2 * r * Math.cos(a), m[1] + (Math.max(...p.map(t => t[1])) - Math.min(...p.map(t => t[1]))) / 2 * r * Math.sin(a)]; [x, y] = q; if (drin(p, x, y) && drin(p, x - 40, y) && drin(p, x + 40, y) && frei(x, y, d)) break; }
      this.t.push({ art, ab, x, y, i: this.t.length });
    };
    setze("blatt", 12, 90);
    for (let i = 0; i < 12; i++) setze("blatt", 44 + i * 3.4 + 4 * zufall(i), 40);
    for (let i = 0; i < 20; i++) setze("klammer", 78 + i * 1.7, 30);
    for (let i = 0; i < 9; i++) setze("ordner", 106 + i * 4.4, 80);
    setze("stuhl", 162, 170);
    for (const t of this.t) {
      const vor = alle.find(([, q]) => q[1] > t.y);
      t.g = neu(w, t.art === "blatt" ? "<g></g>" : `<g>${t.art === "klammer" ? klammer : t.art === "ordner" ? TEILE.ordner.replaceAll("server-raster", "p23r-r") : teil("p23-stuhl", "p23r-r")}</g>`, null);
      if (t.art === "ordner" || t.art === "stuhl") { const b = t.g.firstChild.getBBox(); t.g.firstChild.setAttribute("transform", `scale(.8) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height + 14)})`); t.h = b.height * 0.8; }
      t.tief = t.y; t.vor = vor && vor[0];
    }
    const nah = [...this.t].sort((a, b) => a.y - b.y); nah.forEach(t => w.insertBefore(t.g, t.vor || null));
    this.oben = -versatz(w)[1] - 160;
    this.puls = neu(w, linie("", 6)).firstChild; this.w = w; this.b = svg;
  },
  zeige(f) {
    for (const t of this.t) {
      const D = t.art === "blatt" ? 40 : 15, u = (f - t.ab) / D; t.g.style.display = u >= 0 ? "" : "none"; if (u < 0) continue;
      if (t.art === "blatt") {
        // Papier segelt, alles andere fällt
        const q = klemme(u), s = 1 - q, a = t.i * 1.3 + 2.2 * s, b = 1.05 + s * 5 * Math.cos(t.i), x = t.x + 120 * s * Math.sin(q * 7 + t.i);
        t.g.setAttribute("transform", `translate(${r1(x)} ${r1(mische(this.oben, t.y, 1 - s * (0.6 + 0.4 * s)))})`); t.g.firstChild.innerHTML = q < 1 ? blatt(a, b, 0.95) : blatt(t.i * 1.3, 1.05, 0.95);
        continue;
      }
      const q = klemme(u), n = f - t.ab - D, wucht = t.art === "stuhl" ? 34 : t.art === "ordner" ? 18 : 12, hops = n >= 0 && n < 12 ? wucht * Math.sin(Math.PI * n / 12) : 0, liegt = t.art === "ordner" ? (t.i % 3 - 1) * 78 : t.art === "klammer" ? t.i * 47 : 0;
      const w = liegt + (1 - q) * (zufall(t.i) - 0.5) * 260;
      t.g.setAttribute("transform", `translate(${r1(t.x)} ${r1(mische(this.oben, t.y, q * q) - hops)}) rotate(${r1(w)}${t.h ? ` 0 ${r1(-Math.abs(Math.sin(liegt * Math.PI / 180)) * 12 - (1 - q) * t.h / 2)}` : ""})`);
    }
    // der Stuhl kommt mit Wucht an: Striche am Boden
    const s = this.t[this.t.length - 1], n = f - s.ab - 15; let d = "";
    if (n >= 0 && n < 9) for (let i = 0; i < 9; i++) { const a = i * PI2 / 9 + 0.3, r = 90 + n * 9; d += "M" + ecken([[s.x + r * Math.cos(a), s.y + r * 0.5 * Math.sin(a)]]) + "L" + ecken([[s.x + (r + 46 - 4 * n) * Math.cos(a), s.y + (r + 46 - 4 * n) * 0.5 * Math.sin(a)]]); }
    this.puls.setAttribute("d", d);
  }
};

/* ---- 181 Überwucherung --------------------------------------------------- */
const ranken = {
  n: 210, vorlage: { bild: "p23-ecke", motiv: "server" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p23u");
    svg.insertAdjacentHTML("afterbegin", `<defs>${RASTER("p23u-r")}</defs>`);
    const d = viele(svg, o.motiv)[0], w = d.parentNode, b = d.getBBox(), alle = [...d.querySelectorAll("polygon,path,ellipse,circle,rect")].filter(e => e.getAttribute("fill") !== "none"), pt = svg.createSVGPoint();
    const M = d.firstElementChild.transform.baseVal.numberOfItems ? d.firstElementChild.transform.baseVal.getItem(0).matrix : { e: 0, f: 0 };
    // Schattenseite des Geräts schwarz, damit das Grünzeug sichtbar etwas Schweres verschluckt
    d.querySelectorAll('polygon[fill^="url("]').forEach(p => p.setAttribute("fill", INK));
    // Knoten der Ranken: überall auf dem Ding und knapp darüber hinaus
    const g = this.g = Math.max(Math.sqrt(b.width * b.height / 85), 13), P = [];
    for (let y = b.y - g * 0.4; y < b.y + b.height + g; y += g) for (let x = b.x - g; x < b.x + b.width + g; x += g) {
      const i = P.length + 1, X = x + g * (zufall(i * 3 + Math.round(y)) - 0.5) * 0.9 + (Math.round((y - b.y) / g) % 2) * g / 2, Y = y + g * (zufall(i * 7 + Math.round(x)) - 0.5) * 0.9;
      const nah = [[0, 0], [g * 0.6, 0], [-g * 0.6, 0], [0, g * 0.6], [0, -g * 0.6]].some(q => { pt.x = X + q[0] - M.e; pt.y = Y + q[1] - M.f; return alle.some(e => e.isPointInFill(pt)); });
      if (nah) P.push([X, Y]);
    }
    const unten = b.y + b.height, zeit = p => (unten - p[1]) / b.height * 92 + 34 * zufall(Math.round(p[0] * 3 + p[1])) + Math.abs(p[0] - b.x - b.width * 0.3) / b.width * 22;
    P.sort((p, q) => zeit(p) - zeit(q));
    // jeder Knoten wächst aus dem nächsten, der schon da ist
    this.k = P.map((p, i) => {
      let von = [p[0] + g * 0.4, Math.min(p[1] + g * 1.6, unten + g * 0.5)], ab = 14 + zeit(p), best = 3.4 * g;
      for (let j = 0; j < i; j++) { const q = P[j], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l < best && l > 2) { best = l; von = q; } }
      const a = Math.atan2(p[1] - von[1], p[0] - von[0]), bieg = (zufall(i + 5) - 0.5) * g * 1.4;
      return { p, von, ab, c: [(p[0] + von[0]) / 2 - Math.sin(a) * bieg, (p[1] + von[1]) / 2 + Math.cos(a) * bieg], a: a * 180 / Math.PI, i };
    });
    this.r = neu(w, linie("", r1(klemme(g * 0.16, 2.4, 5))), d.nextSibling).firstChild;
    const L = g * 1.25, form = `M0,0C${r1(L * 0.25)},${r1(-L * 0.55)} ${r1(L * 0.85)},${r1(-L * 0.5)} ${r1(L * 1.25)},0C${r1(L * 0.85)},${r1(L * 0.5)} ${r1(L * 0.25)},${r1(L * 0.55)} 0,0Z`;
    const st = r1(klemme(g * 0.11, 1.6, 3.4));
    this.bl = neu(w, this.k.map((k, i) => `<g><path d="${form}" fill="${i % 4 === 1 ? "url(#p23u-r)" : WEISS}"${strich(st)}/><path d="M0,0H${r1(L * 0.9)}" fill="none"${strich(st * 0.7)}/></g>`).join("") + this.k.map(() => `<g><path d="${form}" fill="${WEISS}"${strich(st)}/><path d="M0,0H${r1(L * 0.9)}" fill="none"${strich(st * 0.7)}/></g>`).join(""), this.r.parentNode.nextSibling);
  },
  zeige(f0) {
    // am Schluss zieht sich alles rasch zurück
    const f = f0 < 182 ? f0 : 172 * (1 - sanft((f0 - 182) / 27)), N = this.k.length; let d = "";
    this.k.forEach((k, i) => {
      const t = klemme((f - k.ab) / 9); if (t > 0) { const q = [mische(k.von[0], k.c[0], t), mische(k.von[1], k.c[1], t)], e = [mische(q[0], mische(k.c[0], k.p[0], t), t), mische(q[1], mische(k.c[1], k.p[1], t), t)]; d += `M${ecken([k.von])}Q${ecken([q])} ${ecken([e])}`; }
      for (const s of [0, 1]) {
        const u = weg(f, k.ab + 7 + s * 5, 16), g = this.bl.children[i + s * N]; g.style.display = u > 0 ? "" : "none";
        if (u > 0) g.setAttribute("transform", `translate(${ecken([k.p]).replace(",", " ")}) rotate(${r1(k.a + (s ? -62 : 58) + 40 * (zufall(i + s * 90) - 0.5) + 3 * Math.sin(f * 0.12 + i))}) scale(${u.toFixed(3)})`);
      }
    });
    this.r.setAttribute("d", d);
  }
};

/* ---- 182 Kettenreaktion -------------------------------------------------- */
const kette = {
  n: 240,
  baue(svg) {
    const Y = this.Y = 850, brett = (a, b) => `<polygon points="${ecken([a, b, [b[0], b[1] + 20], [a[0], a[1] + 20]])}" fill="${WEISS}"${strich(5)}/>`, stab = (x, y) => `<rect x="${x - 6}" y="${y}" width="12" height="${Y - y}" fill="${WEISS}"${strich(4)}/>`;
    this.R = 30;
    svg.innerHTML = grund("p23k-r", `${NATUR.platte(70, 1850, Y, { tiefe: 40 })}${stab(190, 230)}${stab(600, 322)}${stab(842, 420)}${brett([150, 210], [640, 310])}${brett([470, 520], [880, 410])}${stab(520, 520)}
      <path d="M430,${Y}L480,${Y - 86}L530,${Y}Z" fill="url(#p23k-r)"${strich(5)}/><g class="w"></g><g class="s"></g>
      <rect x="1002" y="150" width="16" height="${Y - 150}" fill="${WEISS}"${strich(5)}/><g class="e"></g><g class="d"></g><g class="t"></g><g class="l"></g><g class="b"></g><g class="u"></g>`);
    for (const k of "wsedtlbu") this[k] = svg.querySelector("." + k);
    // Stehlampe von der Seite wie der ganze Aufbau: Fuß, Stange, Schirm
    this.l.innerHTML = `<g></g><rect x="1713" y="420" width="14" height="${Y - 440}" fill="${WEISS}"${strich(5)}/><rect x="1664" y="${Y - 22}" width="112" height="22" fill="${WEISS}"${strich(5)}/><path d="M1672,280H1768L1804,430H1636Z"${strich(5)}/><path d="M1748,430V486"${strich(3.5)}/><circle cx="1748" cy="494" r="8" fill="${WEISS}"${strich(3.5)}/>`;
    this.strahl = this.l.firstChild; this.schirm = [1720, 358]; this.lf = this.l.children[3];
    this.ball = `<circle r="${this.R}" fill="${WEISS}"${strich(6)}/><path d="M${-this.R},0H${this.R}M0,${-this.R}V${this.R}"${strich(4)}/>`;
  },
  zeige(f) {
    const R = this.R, Y = this.Y; let x, y, dreh;
    // Weg der Kugel: Bahn 1, Fall, Bahn 2, Fall auf die Wippe
    const auf1 = t => [mische(180, 640, t), mische(216, 310, t) - R - 2], auf2 = t => [mische(850, 470, t), mische(418, 520, t) - R - 2];
    if (f < 12) [x, y] = auf1(0); else if (f < 52) [x, y] = auf1(Math.pow((f - 12) / 40, 1.7));
    else if (f < 63) { const t = f - 52; x = 640 + 16.5 * t; y = mische(278, 392, Math.pow(t / 11, 1.6)); }
    else if (f < 67) { const t = (f - 63) / 4; x = 821 + 29 * t * (2 - t) * 0.6; y = 392 - 9 * Math.sin(Math.PI * t) - 6 * t; }
    else if (f < 99) [x, y] = (([a, b]) => [mische(838, a, klemme((f - 67) / 6)), b])(auf2(Math.pow((f - 67) / 32, 1.7)));
    else if (f < 109) { const t = f - 99; x = 470 - 9 * t; y = 488 + 2.35 * t * t; } else { x = 0; y = 0; }
    dreh = f < 63 ? (x - 180) / R : f < 109 ? (x - 820) / R + 21 : -11.4;
    // Wippe: Schlag links, rechts fliegt ein Ordner hoch
    const T = 109, k = weg(f, T, 6), ruck = f > T + 6 ? 0.05 * Math.exp(-(f - T - 6) / 7) * Math.sin((f - T) * 0.9) : 0, w = 0.24 - 0.52 * k + ruck, D = [480, Y - 96], L = 170, arm = (r, h) => [D[0] + r * Math.cos(w) + h * Math.sin(w), D[1] + r * Math.sin(w) - h * Math.cos(w)];
    this.w.innerHTML = `<polygon points="${ecken([arm(-L, 0), arm(L, 0), arm(L, 18), arm(-L, 18)])}" fill="${WEISS}"${strich(5)}/>`;
    if (f >= T) { [x, y] = arm(-L + 38, 18 + R); }
    this.b.innerHTML = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh * 57.3)})">${this.ball}</g>`;
    // Geschoss fliegt in den Eimer
    const F = 24, t = klemme((f - T - 2) / F), start = arm(L - 34, 18), ziel = [900, 300], sink = f < T + 2 + F ? 0 : klemme((f - T - 2 - F) / 15), tief = 240 * sink * sink;
    let gx = start[0], gy = start[1], gw = w; if (f >= T + 2) { const a = [D[0] + (L - 34), Y - 180]; gx = mische(a[0], ziel[0], t); gy = mische(a[1], ziel[1] + 18, t) - 4 * 330 * t * (1 - t); gw = t * 6.28; if (t >= 1) gy = ziel[1] + 26 + tief; }
    this.s.innerHTML = `<g transform="translate(${r1(gx)} ${r1(gy)}) rotate(${r1(gw * 57.3)})"><rect x="-26" y="-44" width="52" height="44" fill="${WEISS}"${strich(5)}/><path d="M-26,-30H26"${strich(4)}/></g>`;
    // Eimer am Seil über zwei Rollen, am anderen Ende hängt der Riegel der Klappe
    const ex = 900, ey = 300 + tief, rx = 1110, ry = 520 - tief, eb = sink >= 1 ? 1 : 0;
    this.e.innerHTML = `<rect x="${ex + 16}" y="159" width="${rx - ex - 32}" height="14" fill="${WEISS}"${strich(5)}/><path d="M${ex},${ey - 70}V150H${rx}V${ry}" fill="none"${strich(4)}/><circle cx="${ex + 16}" cy="166" r="18" fill="${WEISS}"${strich(5)}/><circle cx="${rx - 16}" cy="166" r="18" fill="${WEISS}"${strich(5)}/><path d="M${ex - 52},${ey - 8}L${ex},${ey - 70}L${ex + 52},${ey - 8}" fill="none"${strich(4)}/><polygon points="${ex - 56},${ey - 10} ${ex + 56},${ey - 10} ${ex + 42},${ey + 74} ${ex - 42},${ey + 74}" fill="url(#p23k-r)"${strich(5)}/>
      <rect x="${rx - 40}" y="${ry}" width="80" height="60" fill="${INK}"${strich(5)}/>`;
    // Das Gewicht gibt den schrägen Stab frei, er stößt die Ordner an
    const los = T + 2 + F + 10, kipp = klemme((f - los) / 9), N = 8, X0 = 1190, AB = 40, HO = 150, B = 24, st = los + 5, TK = 4.2, q = (f - st) / TK;
    const lehnt = p => p + Math.asin(klemme((AB * Math.cos(p) - B) / HO, 0, 1)); const ww = []; const G = lehnt(0) * 1.0, kk = Math.min(Math.floor(q), N - 1);
    for (let i = N - 1; i >= 0; i--) ww[i] = q < 0 || i > kk ? 0 : i === kk ? (q >= N ? lehnt(0.12) : G * Math.pow(q - kk, 1.4)) : lehnt(ww[i + 1]);
    let dd = ""; for (let i = 0; i < N; i++) dd += `<g transform="translate(${X0 + i * AB + B} ${Y}) rotate(${r1(ww[i] * 57.3)})"><rect x="${-B}" y="${-HO}" width="${B}" height="${HO}" fill="${i % 2 ? WEISS : "url(#p23k-r)"}"${strich(5)}/><rect x="${-B + 6}" y="${-HO + 24}" width="12" height="34" fill="${WEISS}"${strich(3)}/></g>`;
    dd += `<g transform="translate(1110 ${Y}) rotate(${r1(-4 + 44 * kipp * kipp)})"><rect x="-9" y="-190" width="18" height="190" fill="${WEISS}"${strich(5)}/><circle cy="-196" r="20" fill="${INK}"${strich(5)}/></g>`;
    this.d.innerHTML = dd;
    // Schalter und Lampe
    const an = f >= st + N * TK + 1, x1 = X0 + N * AB + 62;
    this.t.innerHTML = `<path d="M${x1 + 40},${Y - 20}C${x1 + 90},${Y - 20} ${x1 + 80},${Y - 6} 1690,${Y - 6}" fill="none"${strich(4)}/><rect x="${x1 - 18}" y="${Y - 92}" width="60" height="92" fill="${WEISS}"${strich(5)}/><rect x="${an ? x1 - 26 : x1 - 44}" y="${Y - 74}" width="${an ? 10 : 28}" height="40" fill="${INK}"/>`;
    this.lf.setAttribute("fill", an ? GRUEN : WEISS);
    const s = an ? weg(f, st + N * TK + 1, 12) : 0; let str = ""; if (an) for (let i = 0; i < 14; i++) { const a = i * PI2 / 14, r = 122, l = (i % 2 ? 34 : 58) * s + 5 * Math.sin(f * 0.25 + i); str += `M${ecken([[this.schirm[0] + r * Math.cos(a), this.schirm[1] + r * Math.sin(a)]])}L${ecken([[this.schirm[0] + (r + l) * Math.cos(a), this.schirm[1] + (r + l) * Math.sin(a)]])}`; }
    this.strahl.innerHTML = an ? linie(str, 5) : "";
    // kleine Schlagstriche dort, wo gerade etwas trifft
    let u = ""; for (const [ab, px, py] of [[63, 821, 440], [T, 330, Y - 60], [T + 2 + F, 900, 330], [st, 1180, Y - 170], [st + N * TK, x1 - 30, Y - 110]]) { const n = f - ab; if (n >= 0 && n < 7) for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + i * 0.175), r = 44 + n * 5; u += `M${ecken([[px + r * Math.cos(a), py + r * Math.sin(a)]])}L${ecken([[px + (r + 24) * Math.cos(a), py + (r + 24) * Math.sin(a)]])}`; } }
    this.u.innerHTML = linie(u, 5);
  }
};

/* ---- 183 Eisscholle ------------------------------------------------------ */
const scholle = {
  n: 220, vorlage: { bild: "p23-treffen" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p23e");
    svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = weltIn(svg), P = this.P = platteVon(w), alle = [...w.children].filter(d => d.dataset.id), m = this.m = [0, 1].map(j => P.reduce((s, q) => s + q[j], 0) / P.length);
    const boden = [...w.children].filter(d => !d.dataset.id).map(d => d.outerHTML).join(""), breit = Math.max(...P.map(q => q[0])) - Math.min(...P.map(q => q[0]));
    // Jedes Ding und jede Person steht mit allen Füßen auf einer Scholle: Keim ist die Mitte der Standfläche, r ihr Halbmesser.
    // Die Bruchkante zwischen zwei Keimen läuft außerhalb beider Halbmesser (Potenzdiagramm); dazu kommen freie Schollen
    const keime = [], stand = d => { const b = d.getBBox(), q = [b.x + b.width / 2, b.y + b.height - b.width * 0.25]; q.r = Math.max(b.width * 0.54, breit * 0.085); return q; };
    const dazu = (q, d) => { q.r = q.r || 0; if (drin(P, ...q) && keime.every(k => Math.hypot(k[0] - q[0], (k[1] - q[1]) * 2) > (d ? d + k.r : (k.r + q.r) * 0.9))) keime.push(q); };
    alle.map(stand).sort((a, b) => b.r - a.r).forEach(q => dazu(q));
    for (let i = 0; i < 60 && keime.length < 9; i++) dazu([m[0] + breit * 0.48 * (2 * zufall(i + 11) - 1), m[1] + breit * 0.24 * (2 * zufall(i + 71) - 1)], breit * 0.13);
    const schnitt = (p, a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, nx = b[0] - a[0], ny = (b[1] - a[1]) * 4, mehr = (b.r * b.r - a.r * a.r) / 2, d = q => (q[0] - mx) * nx + (q[1] - my) * ny + mehr, r = []; p.forEach((q, i) => { const s = p[(i + 1) % p.length], x = d(q), y = d(s); if (x <= 0) r.push(q); if (x * y < 0) { const t = x / (x - y); r.push([mische(q[0], s[0], t), mische(q[1], s[1], t)]); } }); return r; };
    // Bruchkanten leicht gezackt, für beide Nachbarn gleich
    const zacke = (a, b) => { const am = P.some((q, i) => { const s = P[(i + 1) % P.length], L = Math.hypot(s[0] - q[0], s[1] - q[1]), e = z => Math.abs((z[0] - q[0]) * (s[1] - q[1]) - (z[1] - q[1]) * (s[0] - q[0])) / L < 1; return e(a) && e(b); }); if (am) return [a]; const um = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]), [p, q] = um ? [b, a] : [a, b], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(Math.round(L / 60), 1), r = []; for (let i = 1; i < n; i++) { const t = i / n, h = 13 * (zufall(Math.round(p[0] + p[1] * 3) + i * 7) - 0.5) * 2; r.push([mische(p[0], q[0], t) - (q[1] - p[1]) / L * h, mische(p[1], q[1], t) + (q[0] - p[0]) / L * h * 0.6]); } return [a, ...(um ? r.reverse() : r)]; };
    let s = `<clipPath id="p23e-w"><polygon points="${ecken(P)}"/></clipPath>`;
    this.s = keime.map((k, i) => { let p = P; keime.forEach((q, j) => { if (j !== i) p = schnitt(p, k, q); }); const z = p.flatMap((q, j) => zacke(q, p[(j + 1) % p.length])); const c = [0, 1].map(j => p.reduce((a, q) => a + q[j], 0) / p.length); s += `<clipPath id="p23e-${i}"><polygon points="${ecken(z)}"/></clipPath>`; return { z, c, k, i }; }).sort((a, b) => a.c[1] - b.c[1]);
    // Wasser an der Stelle des Bodens
    const erste = alle[0]; neu(w, `<defs>${s}<g id="p23e-b">${boden}</g></defs>`, erste);
    this.wasser = neu(w, `${NATUR.moire("p23e-m", 0, { tinte: 0.8 })}<polygon points="${ecken(P)}" fill="url(#p23e-m)"${strich(4)}/><g clip-path="url(#p23e-w)">${linie("", 3)}</g>`, erste); this.wl = this.wasser.querySelector("g[clip-path] path"); this.meer = this.wasser.querySelector("defs");
    const zone = q => this.s.find(o => drin(o.z, ...q)) || this.s.reduce((a, b) => Math.hypot(b.k[0] - q[0], b.k[1] - q[1]) < Math.hypot(a.k[0] - q[0], a.k[1] - q[1]) ? b : a);
    this.s.forEach(o => { let seite = ""; o.z.forEach((a, j) => { const b = o.z[(j + 1) % o.z.length], um = o.z.reduce((t, q, n) => { const r = o.z[(n + 1) % o.z.length]; return t + q[0] * r[1] - r[0] * q[1]; }, 0) > 0; if (um ? b[0] < a[0] - 0.5 : b[0] > a[0] + 0.5) seite += `<polygon points="${ecken([a, b, [b[0], b[1] + 30], [a[0], a[1] + 30]])}" fill="${WEISS}"${strich(3.4)}/>`; });
      o.g = neu(w, `<g class="se">${seite}</g><g clip-path="url(#p23e-${o.i})"><use href="#p23e-b"/></g><polygon points="${ecken(o.z)}" fill="none"${strich(4)}/>`, erste); });
    this.s.forEach(o => o.mit = []);
    // was auf einem anderen Ding steht, fährt mit diesem; wer sitzt, mit dem Stuhl
    const traeger = (d, q) => { const g = viele(w, d.dataset.id); if (g.length > 1) return fuss(g[0]); if (["a", "b", "c"].includes(d.dataset.id)) return q; const i = alle.indexOf(d), t = alle.slice(0, i).reverse().find(x => { const b = x.getBBox(), e = d.getBBox(); return e.width < b.width && q[0] > b.x && q[0] < b.x + b.width && q[1] > b.y && q[1] < b.y + b.height * 0.6 && !["a", "b", "c"].includes(x.dataset.id); }); return t ? fuss(t) : q; };
    // Dinge fahren auf ihrer Scholle mit; Wandstücke bleiben
    alle.forEach(d => { const q = fuss(d); if (drin(P, ...q) || drin(P, q[0], q[1] + 20)) zone(traeger(d, q)).mit.push(d); });
    this.w = w; this.rand = neu(w, linie("", 5), erste).firstChild;
    this.schwer = (() => { const e = []; this.s.forEach(o => o.z.forEach((a, j) => e.push([a, o.z[(j + 1) % o.z.length]]))); return e; })();
  },
  zeige(f, an = 1) {
    const riss = anteil(f, 16, 26), auf = sanft(anteil(f, 44, 130)), los = f >= 42;
    this.wasser.style.display = los ? "" : "none"; if (los) this.meer.outerHTML = NATUR.moire("p23e-m", f, { tinte: 0.8 }), this.meer = this.wasser.querySelector("defs");
    let d = ""; if (los) for (let i = 0; i < 14; i++) { const x = this.m[0] + 1500 * (zufall(i) - 0.5), y = this.m[1] + 720 * (zufall(i + 60) - 0.5), t = f * 0.09 + i; d += `M${r1(x + 9 * Math.sin(t))},${r1(y)}q14,-9 28,0t28,0`; }
    this.wl.setAttribute("d", d);
    this.s.forEach((o, i) => {
      const dx = o.c[0] - this.m[0], dy = (o.c[1] - this.m[1]) * 2, L = Math.hypot(dx, dy) || 1, t = los ? anteil(f, 42, 14) : 0, weit = 95 * auf + 14 * haus(t);
      const wo = t * (5 * Math.sin((f - 42) * 0.075 + i * 1.9)), x = dx / L * weit, y = dy / L * weit * 0.5 + wo + 5 * t, w = t * 1.3 * Math.sin((f - 42) * 0.06 + i * 2.6);
      for (const g of [o.g, ...o.mit]) g.setAttribute("transform", los ? `translate(${r1(x)} ${r1(y)}) rotate(${w.toFixed(2)} ${r1(o.c[0])} ${r1(o.c[1])})` : "");
      o.g.children[0].style.display = o.g.children[2].style.display = los ? "" : "none";
    });
    // zuerst laufen Risse durch den ganzen Boden
    this.rand.setAttribute("d", riss > 0 && !los ? this.schwer.map(([a, b], i) => { const q = klemme(riss * 1.5 - Math.hypot(a[0] - this.m[0], a[1] - this.m[1]) / 1400); const c = Math.hypot(a[0] - this.m[0], a[1] - this.m[1]) < Math.hypot(b[0] - this.m[0], b[1] - this.m[1]) ? [a, b] : [b, a]; return q > 0.12 ? `M${ecken([c[0]])}L${ecken([[mische(c[0][0], c[1][0], Math.min(q * 1.6, 1)), mische(c[0][1], c[1][1], Math.min(q * 1.6, 1))]])}` : ""; }).join("") : "");
  }
};

/* ---- 205 Fallende Blöcke ------------------------------------------------- */
const bloecke = {
  n: 240,
  baue(svg) {
    const Z = this.Z = 66, NX = this.NX = 10, NY = this.NY = 12, X = this.X = 630, Y = this.Y = 84;
    svg.innerHTML = grund("p23b-r", `<path d="M${X - 34},${Y - 24}V${Y + NY * Z + 34}H${X + NX * Z + 34}V${Y - 24}H${X + NX * Z}V${Y + NY * Z}H${X}V${Y - 24}Z" fill="${WEISS}"${strich(6)}/><g></g>`); this.g = svg.lastElementChild;
    // Liegende Teile und fallende Teile: [Spalten und Zeilen von oben links], Spalte, Raster ja oder nein
    const F = { I: [[0, 0], [0, 1], [0, 2], [0, 3]], H: [[0, 0], [1, 0], [2, 0], [3, 0]], O: [[0, 0], [1, 0], [0, 1], [1, 1]], T: [[0, 0], [1, 0], [2, 0], [1, 1]], L: [[0, 0], [0, 1], [0, 2], [1, 2]], J: [[1, 0], [1, 1], [1, 2], [0, 2]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], N: [[0, 0], [0, 1], [1, 1]] };
    const fest = [["H", 0], ["O", 4], ["O", 7], ["H", 0], ["I", 9], ["N", 0], ["S", 3]], feld = new Map(); this.liegt = []; this.f = [];
    const lande = (art, x) => { let y = -4; const frei = y => F[art].every(([a, b]) => b + y < NY && !feld.has(`${a + x},${b + y}`)); while (frei(y + 1)) y++; const z = F[art].map(([a, b]) => [a + x, b + y]); z.forEach(q => feld.set(q.join(","), 1)); return { z, y }; };
    fest.forEach(([a, x], i) => this.liegt.push({ ...lande(a, x), i }));
    let t = 12; [["T", 3, 6], ["L", 7, 3], ["I", 6, 2]].forEach(([a, x, von], i) => { const p = lande(a, x), n = p.y + 4; this.f.push({ ...p, form: F[a], x, von, ab: t, n, i: i + 9, letzter: i === 2 }); t += n * 3.6 + 9; });
    this.voll = Array.from({ length: NY }, (_, y) => y).filter(y => Array.from({ length: NX }, (_, x) => x).every(x => feld.has(`${x},${y}`))); this.t = t;
  },
  stueck(z, i, gruen = []) {
    // eine Akte in Blockform: gemeinsamer Umriss, innen Papierkanten und ein Schild
    const Z = this.Z, da = new Set(z.map(q => q.join(","))), hat = (x, y) => da.has(`${x},${y}`); let fl = "", r = "", k = "";
    z.forEach(([x, y, dy = 0], j) => { const X = this.X + x * Z, Y = this.Y + y * Z; fl += `<rect x="${X}" y="${r1(Y)}" width="${Z + 0.5}" height="${Z + 0.5}" fill="${gruen.includes(y) ? GRUEN : i % 3 === 1 ? "url(#p23b-r)" : WEISS}"/>`;
      if (!hat(x, y - 1)) r += `M${X},${r1(Y)}h${Z}`; if (!hat(x, y + 1)) r += `M${X},${r1(Y + Z)}h${Z}`; if (!hat(x - 1, y)) r += `M${X},${r1(Y)}v${Z}`; if (!hat(x + 1, y)) r += `M${X + Z},${r1(Y)}v${Z}`;
      if (j) k += `M${X + (hat(x - 1, y) ? 0 : 9)},${r1(Y + Z * 0.36)}H${X + Z - (hat(x + 1, y) ? 0 : 9)}M${X + (hat(x - 1, y) ? 0 : 9)},${r1(Y + Z * 0.68)}H${X + Z - (hat(x + 1, y) ? 0 : 9)}`; else k += `M${X + 13},${r1(Y + 17)}h${Z - 26}v${Z - 34}h${26 - Z}z`; });
    return fl + `<path d="${k}" fill="none"${strich(2.6)}/>` + linie(r, 5.5);
  },
  zeige(f) {
    const T = this.t, voll = this.voll, blinkt = f >= T && f < T + 24, weg0 = anteil(f, T + 24, 12), sack = haus(anteil(f, T + 38, 10)); let g = "";
    const an = f >= T;
    // eine volle Reihe leuchtet, wird von der Mitte her leer, dann rückt alles nach
    const male = (z, i) => {
      if (!an || !voll.length) { g += this.stueck(z, i); return; }
      if (weg0 <= 0) { g += this.stueck(z, i, blinkt ? voll : []); return; }
      const rest = z.filter(q => !voll.includes(q[1]) || Math.abs(q[0] - 4.5) / 5 > weg0); const teile = [rest.filter(q => q[1] < voll[0]), rest.filter(q => q[1] >= voll[0])];
      teile.forEach((t, k) => { if (t.length) g += this.stueck(t.map(q => [q[0], q[1] + voll.filter(v => v > q[1]).length * sack]), i, voll); });
    };
    this.liegt.forEach(o => male(o.z, o.i));
    for (const o of this.f) {
      if (f < o.ab) continue;
      const s = Math.min(Math.floor((f - o.ab) / 3.6), o.n), y = -4 + s, x = s >= Math.min(5, o.n) ? o.x : o.von + Math.round((o.x - o.von) * s / 5);
      if (s >= o.n) male(o.z, o.i); else g += this.stueck(o.form.map(([a, b]) => [a + x, b + y]).filter(q => q[1] >= -1), o.i);
    }
    this.g.innerHTML = g;
  }
};

/* ---- 292 Vorhang aus Fäden ----------------------------------------------- */
const fadenvorhang = {
  n: 220, leinwand: true, vorlage: { bild: "tal" },
  baue(c, v, o) {
    this.c = c.getContext("2d"); this.B = 18; this.Y0 = 34;
    const b = alsBild(o.bild), K = SPUR["p23-vor"], G = 1.5, k = K.map(s => { const i = new Image(); i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="840" height="1120" viewBox="-140 -290 280 373">${s.replace(/translate\([^)]*\)/, "translate(0 0)")}</svg>`); return i; });
    return Promise.all([b.decode(), ...k.map(i => i.decode())]).then(() => { this.b = gerastert(b); this.k = k.map(i => { const c = document.createElement("canvas"); c.width = 840; c.height = 1120; c.getContext("2d").drawImage(i, 0, 0, 840, 1120); return c; }); this.mass(); });
  },
  /* Lage der Figur in ihrem Bild messen: Fußlinie und Mitte */
  mass() {
    const c = document.createElement("canvas"); c.width = 420; c.height = 560; const x = c.getContext("2d", { willReadFrequently: true });
    this.l = this.k.map(i => { x.clearRect(0, 0, 420, 560); x.drawImage(i, 0, 0, 420, 560); const d = x.getImageData(0, 0, 420, 560).data; let u = 0, a = 420, b = 0, t = 560; for (let y = 0; y < 560; y++) for (let q = 0; q < 420; q++) if (d[(y * 420 + q) * 4 + 3] > 40) { u = y; t = Math.min(t, y); a = Math.min(a, q); b = Math.max(b, q); } return [(a + b) / 2, u, t]; });
  },
  zeige(f) {
    const c = this.c, B = this.B, X = 960, teilt = sanft(anteil(f, 12, 30)) * (1 - sanft(anteil(f, 184, 30)));
    c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    // Die Figur kommt von hinten, schiebt die Fäden zur Seite und steht dann davor
    const y = mische(700, 960, anteil(f, 40, 110)), geht = (f >= 40 && f < 146) || f >= 164, bild = geht ? 1 + Math.floor((f - (f < 150 ? 40 : 164)) / 2.2) % 12 : 0, davor = f >= 100, raus = f >= 164 ? Math.pow(anteil(f, 164, 40), 1.5) : 0;
    const beule = 92 * (sanft(anteil(f, 60, 34)) - sanft(anteil(f, 106, 26))), stoss = f > 110 ? 26 * Math.exp(-(f - 110) / 26) * Math.sin((f - 110) * 0.3) : 0;
    const figur = () => { const l = this.l[bild], g = 1.12 + 0.75 * raus; c.drawImage(this.k[bild], X - l[0] * g, y + 1000 * raus - l[1] * g, 420 * g, 560 * g); };
    if (!davor && f >= 40) figur();
    const kopf = y - 430, breit = Math.round(B - 4.5 * teilt), luecke = Math.floor((B - breit) / 2);
    // Verschiebungen in ganzen Bildpunkten: So wird nur kopiert, nicht neu berechnet; gleiche Stücke kommen in einem Zug
    for (let x = 0; x < W; x += B) {
      const m = x + B / 2 - X, i = x / B, weht = teilt * (3.4 * Math.sin(f * 0.085 + i * 0.32) + 1.6 * Math.sin(f * 0.13 + i * 1.7)), nah = Math.exp(-Math.pow(m / 210, 2)), schub = (beule * Math.sign(m || 1) * Math.exp(-Math.abs(m) / 150) + stoss * nah * Math.sign(m || 1));
      const dx = s => Math.round(weht * 2 * klemme((s - this.Y0) / (H - this.Y0)) + schub * sanft(klemme((s - 40) / Math.max(kopf - 40, 60))));
      for (let s = 0, e; s < H; s = e) { const d = dx(s); e = s + 12; while (e < H && dx(e) === d) e += 12; e = Math.min(e, H); c.drawImage(this.b, x, s, breit, e - s, x + luecke + d, s, breit, e - s); }
    }
    if (davor) figur();
    // Stange, an der alles hängt
    if (teilt > 0) { const h = mische(-40, 0, teilt); c.fillStyle = WEISS; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(-10, h - 4, W + 20, 34); c.strokeRect(-10, h - 4, W + 20, 34); }
  }
};

/* ---- 293 Faltenwurf ------------------------------------------------------ */
const tuch = {
  n: 180, leinwand: true, vorlage: { bild: "tal" },
  baue(c, v, o) {
    this.c = c.getContext("2d");
    const b = alsBild(o.bild), r = document.createElement("canvas"); r.width = r.height = 6; const q = r.getContext("2d"); q.beginPath(); q.arc(3, 3, 1.3, 0, PI2); q.fill(); this.m = this.c.createPattern(r, "repeat");
    return b.decode().then(() => { this.b = gerastert(b); this.q = new Uint32Array(this.b.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, W, H).data.buffer); this.z = this.c.createImageData(W, H); this.zp = new Uint32Array(this.z.data.buffer); });
  },
  zeige(f, an) {
    // glatte Szene bis Bild 6 und ab Bild 172; der Luftzug läuft von links nach rechts hinein und ebenso wieder hinaus
    const c = this.c, t = PI2 * f / this.n, zug = x => (an ?? 1) * sanft(klemme((f - 6 - 26 * x / W) / 44)) * (1 - sanft(klemme((f - 102 - 26 * x / W) / 44))), A = Math.max(zug(0), zug(W / 2), zug(W));
    if (!(A > 0)) { c.drawImage(this.b, 0, 0); return; }
    // Falten als wandernde Wellen: Spalten rücken zusammen und auseinander, der Saum hebt sich
    const S = 8, N = W / S, h = x => zug(x) * (0.62 * Math.sin(x * 0.0105 - 2 * t + 0.6) + 0.38 * Math.sin(x * 0.0205 - 3 * t + 2) + 0.2 * Math.sin(x * 0.0043 + t)), px = [], po = [];
    for (let i = 0; i <= N; i++) { const x = i * S; px.push(x + 46 * h(x + 70) * Math.sin(Math.PI * x / W)); po.push(H - zug(x) * 118 + 52 * h(x)); }
    // jeder Bildpunkt holt sich seine Farbe aus der Szene: je Spalte die Stelle links und die Streckung nach unten
    const X = this.sx ??= new Int32Array(W), F = this.sf ??= new Float32Array(W), q = this.q, z = this.zp; let i = 0;
    for (let x = 0; x < W; x++) { while (i < N - 1 && px[i + 1] <= x) i++; const u = klemme((x - px[i]) / (px[i + 1] - px[i] || 1)); X[x] = klemme(Math.round((i + u) * S), 0, W - 1); F[x] = H / mische(po[i], po[i + 1], u); }
    for (let y = 0, o = 0; y < H; y++) for (let x = 0; x < W; x++, o++) { const s = (y * F[x] + 0.5) | 0; z[o] = q[(s < H ? s : H - 1) * W + X[x]]; }
    c.putImageData(this.z, 0, 0);
    c.save(); c.beginPath(); c.moveTo(W, H + 9); c.lineTo(0, H + 9); po.forEach((y, k) => c.lineTo(px[k], y)); c.clip();
    // hinter dem Tuch: Bretterboden und die Schuhe von jemandem, der es hält
    c.strokeStyle = INK; c.lineWidth = 4; c.fillStyle = WEISS; c.fillRect(0, 890, W, 190); c.beginPath(); c.moveTo(0, 890); c.lineTo(W, 890); for (let x = -200; x < W + 200; x += 170) { c.moveTo(x + (x - 960) * -0.01, 890); c.lineTo(x + (x - 960) * 0.32, H); } c.stroke();
    for (const x of [1236, 1304]) { c.beginPath(); c.moveTo(x - 26, 880); c.lineTo(x - 26, 968); c.quadraticCurveTo(x - 40, 1004, x - 30, 1014); c.lineTo(x + 30, 1014); c.quadraticCurveTo(x + 40, 1004, x + 26, 968); c.lineTo(x + 26, 880); c.closePath(); c.fillStyle = WEISS; c.fill(); c.lineWidth = 5; c.stroke(); }
    c.restore();
    // Schattenseite der Falten im Raster, Linien an den Kämmen
    const st = i => h((i + 1) * S) - h(i * S);
    let von = -1; for (let i = 0; i <= N; i++) { const s = i < N && st(i) < -0.034; if (s && von < 0) von = i; if (!s && von >= 0) { c.beginPath(); c.moveTo(px[von], 0); c.lineTo(px[i], 0); for (let j = i; j >= von; j--) c.lineTo(px[j], po[j]); c.closePath(); c.fillStyle = this.m; c.fill(); von = -1; } }
    // Linien wachsen mit dem Luftzug: Kämme in der Breite, Täler vom Saum nach oben
    c.strokeStyle = INK; c.lineCap = "round";
    for (let i = 1; i < N; i++) if (st(i - 1) >= 0 !== st(i) >= 0) { const tal = st(i) >= 0, a = Math.min(zug(i * S) * 1.6, 1); if (a < 0.05) continue; c.lineWidth = (tal ? 2.5 : 5) * a; c.beginPath(); c.moveTo(px[i], po[i] * (tal ? 1 - 0.7 * a : 1 - a)); c.lineTo(px[i], po[i]); c.stroke(); }
    c.lineWidth = 6; c.beginPath(); po.forEach((y, i) => c.lineTo(px[i], y + 5 * (1 - klemme(zug(i * S) * 12)))); c.stroke();
    const s = mische(-54, 0, Math.min(A * 3, 1)); c.fillStyle = WEISS; c.fillRect(-10, s - 6, W + 20, 36); c.strokeRect(-10, s - 6, W + 20, 36);
    for (let x = 80; x < W; x += 160) { c.beginPath(); c.rect(x - 9, s - 14, 18, 52); c.fill(); c.lineWidth = 4; c.stroke(); }
  }
};

/* ---- 764 Verschnürt ------------------------------------------------------------
   Der Minutenzeiger springt dreimal. Erst hängt ein Stadtplan an der Wand, dann laufen Fäden darüber, dann steht die Person fest verschnürt in der Mitte. */
const verschnuert = {
  n: 190,
  baue(svg) {
    const plan = [[270, 150], [1290, 150], [1290, 700], [270, 700]]; svg.innerHTML = grund("p23v", NATUR.platte(120, 1800, 868, { tiefe: 110, dicke: 18 }) + `<rect x="270" y="110" width="1040" height="590" fill="${WEISS}"${strich(6)}/>`
      // Straßen, ein Fluss, Blöcke
      + `<g>${[[330, 160, 150, 110], [330, 310, 150, 150], [330, 500, 150, 150], [520, 160, 210, 110], [520, 310, 210, 90], [520, 440, 210, 210], [1010, 160, 240, 80], [1010, 280, 110, 170], [1150, 280, 100, 170], [1010, 490, 240, 160]].map(([x, y, b, h], i) => `<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="${i % 3 === 1 ? "url(#p23v)" : PAPIER}"${strich(3.5)}/>`).join("")}</g>` + linie("M820,113C790,250 930,340 880,470S830,620 850,697M910,113C880,250 1000,330 960,470S920,620 936,697", 5)
      + `<path d="M270,110h34v0M1310,110" fill="none"/>${[[290, 130], [1290, 130], [290, 680], [1290, 680]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${INK}"/>`).join("")}`
      + `<rect x="1500" y="110" width="230" height="230" fill="${WEISS}"${strich(6)}/>` + linie([...Array(12)].map((_, i) => { const a = i * PI2 / 12, r = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return `M${r1(1615 + Math.cos(a) * 82 * r)},${r1(225 + Math.sin(a) * 82 * r)}L${r1(1615 + Math.cos(a) * 98 * r)},${r1(225 + Math.sin(a) * 98 * r)}`; }).join(""), 5)) + "<g></g>";
    this.g = svg.lastElementChild;
    // Nadeln auf dem Plan und an den Rändern des Raums
    this.N = [[405, 215], [625, 215], [405, 385], [625, 355], [405, 575], [625, 545], [1130, 200], [1065, 365], [1200, 365], [1130, 570], [760, 285], [780, 610]];
  },
  zeige(f) {
    const S = [34, 74, 114], sprung = S.reduce((a, b) => a + (f < b ? 0 : 1 + 0.35 * Math.exp(-(f - b) / 4) * Math.sin((f - b) * 1.5)), 0), stufe = S.filter(b => f >= b).length, N = this.N, X = 960, Y = 884, g = 4.4;
    let s = linie(`M1615,225L${r1(1615 + 48 * Math.cos(-0.6))},${r1(225 + 48 * Math.sin(-0.6))}`, 13); const a = -Math.PI / 2 + sprung * 0.95; s += linie(`M1615,225L${r1(1615 + 80 * Math.cos(a))},${r1(225 + 80 * Math.sin(a))}`, 8) + `<circle cx="1615" cy="225" r="9" fill="${INK}"/>`;
    // ein Faden spannt sich in wenigen Bildern und zittert kurz nach
    const faden = (p, q, ab, w = 4) => { const u = klemme((f - ab) / 5); if (u <= 0) return ""; const z = 9 * Math.exp(-(f - ab) / 7) * Math.sin((f - ab) * 1.3), e = [mische(p[0], q[0], u), mische(p[1], q[1], u)], m = [(p[0] + e[0]) / 2, (p[1] + e[1]) / 2 + z + 6]; return linie(`M${p}Q${r1(m[0])},${r1(m[1])} ${r1(e[0])},${r1(e[1])}`, w); };
    const nadel = (p, ab) => f < ab ? "" : `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="${WEISS}"${strich(5)}/>`, paare = [[0, 3], [1, 2], [3, 5], [4, 10], [10, 6], [5, 7], [7, 8], [6, 9], [11, 8], [2, 11]];
    let hinten = paare.map(([i, j], k) => faden(N[i], N[j], S[0] + 1 + k * 2)).join(""); hinten += N.map((p, i) => nadel(p, S[0] + (i % 5))).join("");
    // Haltung: erst sucht die Person am Plan, dann hält sie einen Faden, zuletzt geht nichts mehr
    const eng = f >= S[2], ruhig = { winkel: [6, 10] }, tastet = 12 * Math.sin(f * 0.2); const p = { x: X, y: Y, g, wer: "locken", lid: MENSCH.lid(f, 4), strich: 5 };
    const fig = eng ? MENSCH.stelle({ ...p, blick: 0, augen: "gross", brauen: "hoch", mund: f > 150 ? "schief" : "klein", seh: f < 134 ? [0, 0] : [0.9 * Math.sin((f - 134) * 0.13), 0.2], lehne: 4 * Math.exp(-(f - S[2]) / 9) * Math.sin((f - S[2]) * 0.9), arme: [ruhig, ruhig], beine: [{ fuss: [X - 5 * g, Y] }, { fuss: [X + 5 * g, Y] }] })
      : stufe === 2 ? MENSCH.stelle({ ...p, blick: 180, kopf: { neig: 4 * Math.sin(f * 0.15) }, arme: [{ winkel: [96, 40], hand: "faust" }, { winkel: [118, 22], hand: "faust" }] }) : MENSCH.stelle({ ...p, blick: 180, arme: [stufe ? { winkel: [92, 30], hand: "faust" } : { winkel: [8, 12] }, { winkel: [112, 22 + tastet * 0.5], hand: "zeigen" }] });
    s += hinten;
    if (stufe >= 2 && !eng) s += [[0, -1], [1, 1], [4, -1], [6, 1], [9, 1]].map(([i, d], k) => faden(N[i], [X + d * 26 * g, Y - (56 - k * 3) * g], S[1] + 1 + k * 3)).join("") + faden([-20, 420], N[2], S[1] + 8) + faden(N[9], [1950, 760], S[1] + 12) + faden([X + 24 * g, Y - 50 * g], [1950, 420], S[1] + 15);
    s += eng ? "" : fig.svg;
    if (eng) {
      // Wicklungen: hinten herum verdeckt, vorn als Bogen über den Körper; von jeder läuft ein Ende in den Raum
      const H = [58, 52, 46, 40, 34, 28, 14], breit = [15.5, 17.4, 17.8, 18, 17.6, 16.6, 10], ENDEN = [[-20, 230], [1950, 380], [-20, 610], [1950, 590], [-20, 800], [1950, 830], [560, -20]];
      s += ENDEN.map((q, i) => faden([X + (i % 2 ? 1 : -1) * breit[i] * g, Y - H[i] * g], q, S[2] + 1 + i, 5)).join("") + fig.svg + H.map((h, i) => { const u = klemme((f - S[2] - i) / 4); if (u <= 0) return ""; const l = X - breit[i] * g, r = X + breit[i] * g, y = Y - h * g, k = i % 2 ? 1 : -1, e = mische(l, r, u); return linie(`M${r1(l)},${r1(y - k * 7)}Q${r1((l + e) / 2)},${r1(y + 26)} ${r1(e)},${r1(mische(y - k * 7, y + k * 7, u))}`, 5); }).join("");
    }
    if (this.g.alt !== s) { this.g.alt = s; this.g.innerHTML = s; }
  }
};

Object.assign(EFFEKTE, { verschnuert, p23wirbel: wirbel, p23puppe: puppe, p23regen: regen, p23ranken: ranken, p23kette: kette, p23scholle: scholle, p23bloecke: bloecke, p23faeden: fadenvorhang, p23tuch: tuch });
}
