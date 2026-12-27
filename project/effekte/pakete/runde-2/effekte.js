/* Spezialeffekte, Paket „Zweite Runde“. Aufbau: siehe ANLEITUNG.md */
"use strict";
{
/* ---- Röntgenblick ------------------------------------------------------ */
const roentgen = {
  n: 200,
  baue(svg) {
    const s = 4, inh = (r, l, z, teil, g = 1) => { const [x, y] = ipw(r, l, z, s); return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${umgekehrt(TEILE[teil].replaceAll("server-raster", "roe2-raster"))}</g>`; };
    svg.innerHTML = `<g><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(230 0)">${szene("lager", "roe")}</g></g><defs><clipPath id="roe-f"><rect width="430" height="430"/></clipPath></defs>
      <g clip-path="url(#roe-f)"><rect width="${W}" height="${H}"/><g transform="translate(230 0)">${umgekehrt(szene("lager", "roe2"))}</g></g>
      <g><path d="M12,442H442V12" fill="none" stroke="${INK}" stroke-width="24"/><rect width="430" height="430" fill="none" stroke="${INK}" stroke-width="26"/><rect width="430" height="430" fill="none" stroke="${WEISS}" stroke-width="12"/></g>`;
    svg.querySelectorAll("g[clip-path]").forEach(g => { if (g.getAttribute("clip-path") !== "url(#roe-f)") g.removeAttribute("clip-path"); });
    this.fenster = svg.querySelector("#roe-f rect"); this.rahmen = svg.lastElementChild;
    const x = svg.children[2], w = weltIn(x);
    for (const id of ["schrank", "truhe", "karton1", "karton2"]) {
      const d = ding(x, id);
      d.querySelectorAll("[fill]").forEach(e => { if (e.tagName !== "text") e.setAttribute("fill", "none"); });
    }
    const setze = (id, teil) => { const d = ding(x, id); d.insertBefore(neu(d, teil), d.firstChild); };
    setze("schrank", inh(6.75, 0.4, 2, "akten") + inh(7.25, 0.4, 2, "akten", 0.7) + inh(6.8, 0.45, 26, "tasse") + inh(7.3, 0.5, 26, "buch", 0.8));
    setze("karton1", inh(2.7, 0.6, 3, "buch"));
    setze("karton2", inh(2.75, 0.65, 29, "tasse"));
    const b = [[5.05, 3.45, 5], [5.05, 4.25, 5], [5.05, 4.25, 22], [5.05, 3.45, 22]].map(p => ipw(...p, s));
    setze("truhe", `<polygon points="${ecken(b)}" fill="${GRUEN}" stroke="${PAPIER}" stroke-width="4"/>`);
    const [ox, oy] = versatz(w), m = id => { const q = mitteVon(ding(x, id)); return [q[0] + ox + 15, q[1] + oy - 215]; };
    this.weg = [[-480, 300, 0, 1], [...m("karton1"), 8, 34], [...m("karton1"), 52, 1], [...m("schrank"), 64, 34], [...m("truhe"), 116, 30], [2000, 700, 168, 28]];
  },
  zeige(f) {
    let [x, y] = this.weg[0];
    for (const o of this.weg.slice(1)) { const u = weg(f, o[2], o[3]); x = mische(x, o[0], u); y = mische(y, o[1], u); }
    this.fenster.setAttribute("x", r1(x)); this.fenster.setAttribute("y", r1(y));
    this.rahmen.setAttribute("transform", `translate(${r1(x)} ${r1(y)})`);
  }
};

/* ---- Umkehrung --------------------------------------------------------- */
const umkehrung = {
  n: 150, vorlage: { bild: "buero", motiv: "bildschirm" },
  varianten: { hart: "Harter Wechsel", kreis: "Von einem Ding aus" },
  baue(svg, v, o) {
    this.v = v;
    svg.innerHTML = `<g>${szene(o.bild, "umk")}</g><defs><clipPath id="umk-k"><circle r="0"/></clipPath>${DICHT("umk-d")}</defs><g clip-path="url(#umk-k)"><rect x="-20" y="-20" width="${W + 40}" height="${H + 40}" fill="${INK}"/><g>${umgekehrt(szene(o.bild, "umk2"), "url(#umk-d)")}</g></g>`;
    const g = svg.lastElementChild, w = weltIn(g), [ox, oy] = versatz(w), m = o.motiv ? mitteVon(ding(g, o.motiv)) : [960 - ox, 540 - oy], x = m[0] + ox, y = m[1] + oy - (o.motiv ? 20 : 0);
    this.k = svg.querySelector("#umk-k circle"); this.k.setAttribute("cx", x); this.k.setAttribute("cy", y);
    this.weit = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 10;
  },
  zeige(f) {
    const r = this.v === "hart" ? (f >= 45 && f < 105 ? 2400 : 0) : this.weit * (weg(f, 40, 24) - weg(f, 105, 18));
    this.k.setAttribute("r", r1(Math.max(r, 0)));
  }
};

/* ---- Datenflut --------------------------------------------------------- */
const flut = {
  n: 210,
  baue(svg) {
    const M = MASS.buero, s = this.s = M.s;
    svg.innerHTML = szene("buero", "flu");
    const w = welt(svg), alle = [...w.querySelectorAll("[data-id]")];
    this.masse = neu(w, "", alle[0]);
    this.k = [];
    alle.forEach((d, i) => {
      const id = d.dataset.id, F = id === "a" ? [M.figur[0] - 0.3, M.figur[1] - 0.45, 0, 0.6, 0.6, 99] : M.fuss[id];
      const c = neu(w, `<clipPath id="flu-${i}"><polygon/></clipPath>`, w.firstChild).querySelector("polygon");
      d.setAttribute("clip-path", `url(#flu-${i})`);
      this.k.push([c, F, d]);
    });
    const fig = viele(w, "a").map(d => d.getBBox()), oben = Math.min(...fig.map(b => b.y));
    this.kopf = (ipw(M.figur[0], M.figur[1], 0, s)[1] - oben) / s;
    this.regen = neu(w, "");
    this.regen.innerHTML = '<g><g></g></g>'.repeat(26);
  },
  /* Oberfläche und Schnittkanten der Papiermasse bis zur Höhe Z */
  papier(Z) {
    const s = this.s, P = (...q) => ecken(q.map(x => ipw(...x, s))), k = ` stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
    let g = `<polygon points="${P([0, 0, Z], [8, 0, Z], [8, 7, Z], [0, 7, Z])}" fill="${WEISS}"${k}/><clipPath id="flu-o"><polygon points="${P([0, 0, Z], [8, 0, Z], [8, 7, Z], [0, 7, Z])}"/></clipPath><g clip-path="url(#flu-o)">`;
    for (let i = 0; i < 95; i++) {
      const gen = Math.floor((Z + zufall(i) * 16) / 16), q = zufall(i * 3 + gen * 41), t = zufall(i * 7 + gen * 17), a = zufall(i * 11 + gen * 5) * 6.28;
      const mr = 8 * q, ml = 7 * t, c = Math.cos(a), n = Math.sin(a), e = (x, y) => [mr + x * c - y * n, ml + x * n + y * c, Z];
      g += `<polygon points="${P(e(-0.55, -0.4), e(0.55, -0.4), e(0.55, 0.4), e(-0.55, 0.4))}" fill="${WEISS}" stroke="${INK}" stroke-width="2.6"/><path d="M${P(e(-0.38, -0.18))}L${P(e(0.3, -0.18))}M${P(e(-0.38, 0.02))}L${P(e(0.3, 0.02))}" stroke="${INK}" stroke-width="2"/>`;
    }
    g += `</g><polygon points="${P([0, 7, 0], [8, 7, 0], [8, 7, Z], [0, 7, Z])}" fill="${WEISS}"${k}/><polygon points="${P([8, 0, 0], [8, 7, 0], [8, 7, Z], [8, 0, Z])}" fill="${WEISS}"${k}/>`;
    let d = "";
    for (let z = 3, i = 0; z < Z; z += 3.4, i++) {
      const a = zufall(i) * 2, b = zufall(i + 50) * 2;
      d += `M${P([a, 7, z])}L${P([a + 3.2, 7, z])}M${P([a + 3.7, 7, z])}L${P([8 - b * 0.4, 7, z])}M${P([8, 7 - b * 0.3, z])}L${P([8, 4 - b, z])}M${P([8, 3.5 - b, z])}L${P([8, a * 0.3, z])}`;
    }
    return g + `<path d="${d}" stroke="${INK}" stroke-width="2" fill="none"/>`;
  },
  zeige(f) {
    const s = this.s, Z = (this.kopf - 19) * Math.pow(anteil(f, 18, 130), 1.15);
    this.masse.innerHTML = Z > 0.8 ? this.papier(Z) : "";
    for (const [c, [r, l, z, a, b, h], d] of this.k) {
      if (Z <= z + 0.8) { c.setAttribute("points", "-3000,-3000 3000,-3000 3000,3000 -3000,3000"); d.style.display = ""; continue; }
      d.style.display = Z >= z + h && h < 99 ? "none" : "";
      const L = ipw(r, l + b, Z, s), V = ipw(r + a, l + b, Z, s), R = ipw(r + a, l, Z, s);
      c.setAttribute("points", ecken([[L[0] - 300, -3000], [L[0] - 300, L[1]], L, V, R, [R[0] + 300, R[1]], [R[0] + 300, -3000]]));
    }
    [...this.regen.children].forEach((g, i) => {
      const t = f - 2 - i * 5.4, u = t / 26, da = u >= 0 && u < 1;
      g.style.display = da ? "" : "none";
      if (!da) return;
      const [x, y] = ipw(1 + 6 * zufall(i + 9), 1 + 5 * zufall(i + 77), Z, s);
      g.setAttribute("transform", `translate(${r1(x + 40 * Math.sin(u * 7 + i))} ${r1(y - 900 * (1 - u))})`);
      g.firstChild.innerHTML = blatt(i + u * 3, u * 5 + i, 0.8);
    });
  }
};

/* ---- Riesenhand -------------------------------------------------------- */
const riesenhand = {
  n: 246, vorlage: { bild: "buero", motiv: "pflanze" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "rie");
    const w = welt(svg);
    this.p = ding(svg, o.motiv);
    const [x, y, b, h] = mitteVon(this.p);
    this.m = [x, y]; this.b = b; this.h = h; this.g = Math.min(Math.max(b / 150, 0.6), 0.9);
    this.hinten = neu(w, "", this.p); this.vorn = neu(w, ""); w.insertBefore(this.p, this.vorn); this.oben = w;
  },
  zeige(f) {
    const [mx, my] = this.m, g = this.g, k = (l, i) => { let j = 0; while (j + 1 < l.length && f >= l[j + 1][0]) j++; const a = l[j], b = l[j + 1]; if (!b) return a[i]; const u = Math.min((f - a[0]) / (b[0] - a[0]), 1); return mische(a[i], b[i], u * u * (3 - 2 * u)); };
    // Weg der Hand: [Bild, dx, dy, Drehung, greift 0…1]; erst sucht sie, dann packt sie zu, reißt das Ding hoch, stellt es später behutsam zurück und rückt es zurecht
    const G = [0, -this.h * 0.36], W = [[0, -150, -1300, 6, 0], [6, -150, -1300, 6, 0], [24, -390, -330, 14, 0.15], [36, -330, -300, 8, 0], [46, -210, -330, -6, 0.2], [56, -20, -190, 0, -0.1], [64, ...G, 0, 0], [71, ...G, 0, 1], [77, G[0] - 4, G[1] + 14, 4, 1], [90, 30, -760, -16, 1], [98, 60, -1300, -10, 1], [138, 60, -1300, 10, 1], [160, 6, G[1] - 90, 5, 1], [172, ...G, 0, 1], [180, ...G, 0, 0], [190, -8, -260, 0, 0]];
    const H = f < 190, dx = k(W, 1), dy = k(W, 2), dreh = k(W, 3), zu = k(W, 4), traegt = f >= 71 && f < 174;
    let h;
    if (H) { // die Finger spielen, solange die Hand noch sucht
      const sucht = f < 60 ? 1 : 0, spiel = 0.1 * sucht * Math.sin(f * 0.55);
      h = handZeichnen({ x: mx + dx, y: my + dy, g, haltung: handMischen("offen", "greift", 0.42 + 0.33 * zu + spiel), ansicht: [-30 + 5 * sucht * Math.sin(f * 0.3), -20, 0], dreh: 180 + dreh, arm: 3400, an: "griff", vor: ["daumen"] });
    } else { // zwei kleine Stupser mit dem Zeigefinger, dann hinaus
      const t = f - 190, hin = weg(f, 190, 12), raus = weg(f, 222, 22), st = Math.max(Math.sin((f - 204) * Math.PI / 8), 0) * (f >= 204 && f < 220 ? 1 : 0), x = mx + this.b / 2 + 14 * g - 12 * st;
      h = handZeichnen({ x: mische(mx + 90, x + 40 * (1 - hin), hin) + 500 * raus, y: mische(my - 260, my + this.h * 0.2, hin) - 1300 * raus, g, haltung: handMischen("greift", "zeigt", Math.min(t / 10, 1)), ansicht: [mische(-30, 0, hin), mische(-20, -150, hin), 0], dreh: mische(180, 222, hin), arm: 3400, an: "zeigefinger" });
    }
    this.hinten.innerHTML = H ? h.ganz : ""; this.vorn.innerHTML = H ? h.vorn : h.ganz;
    // die Hand liegt hinter dem Ding, der Daumen davor
    const n = f - 204, stups = f < 204 ? 0 : -(n < 4 ? 5 * n / 4 : n < 12 ? 5 + 5 * Math.max(n - 8, 0) / 4 : 10), stand = 10 * weg(f, 168, 6);
    this.p.setAttribute("transform", traegt ? `translate(${r1(dx - G[0] + stand)} ${r1(dy - G[1])}) rotate(${r1(dreh * 0.7)} ${r1(mx)} ${r1(my + G[1])})` : f < 64 ? "" : `translate(${r1(f < 71 ? 0 : stand + stups)} 0)`);
  }
};

/* ---- Radiergummi ------------------------------------------------------- */
const radierer = {
  n: 190, vorlage: { bild: "buero", motiv: "a" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "rad");
    const w = this.w = welt(svg), f = viele(w, o.motiv), b = f.map(d => d.getBBox());
    const x0 = Math.min(...b.map(q => q.x)) - 14, x1 = Math.max(...b.map(q => q.x + q.width)) + 14, y0 = Math.min(...b.map(q => q.y)) - 6, y1 = Math.max(...b.map(q => q.y + q.height)) + 10;
    // hastige, ungleiche Striche schräg über die Figur; jeder schießt ein Stück über sie hinaus
    this.bahn = []; const n = this.n0 = 15;
    for (let i = 0; i <= n; i++) this.bahn.push([(i % 2 ? x1 + 46 * zufall(i + 3) : x0 - 46 * zufall(i + 8)), mische(y0, y1, i / n) + (i % 2 ? -34 : 16)]);
    this.lang = [0];
    this.bahn.slice(1).forEach((p, i) => this.lang.push(this.lang[i] + Math.hypot(p[0] - this.bahn[i][0], p[1] - this.bahn[i][1])));
    const spur = farbe => `<polyline class="sp" points="${ecken(this.bahn)}" fill="none" stroke="${farbe}" stroke-width="62" stroke-linecap="round" stroke-linejoin="round"/>`;
    const gross = 'maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4000" height="4000"', voll = c => `<rect x="-2000" y="-2000" width="4000" height="4000" fill="${c}"/>`;
    neu(w, `<defs><mask id="rad-weg" ${gross}>${voll("#fff")}${spur("#000")}</mask><mask id="rad-da" ${gross}>${voll("#000")}${spur("#fff")}</mask>
      <pattern id="rad-strich" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="22" height="22" fill="#000"/><rect width="13" height="22" fill="#fff"/></pattern>
      <mask id="rad-striche" ${gross}>${voll("url(#rad-strich)")}</mask>
      <filter id="rad-umriss" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="2.4"/><feComposite in2="SourceAlpha" operator="out"/></filter></defs>`, w.firstChild);
    neu(w, `<g mask="url(#rad-da)"><g mask="url(#rad-striche)"><g filter="url(#rad-umriss)">${f.map(d => d.innerHTML).join("")}</g></g></g>`);
    f.forEach(d => d.setAttribute("mask", "url(#rad-weg)"));
    this.sp = [...svg.querySelectorAll(".sp")];
    this.kruemel = neu(w, '<rect width="9" height="6"/>'.repeat(46)).children;
    [...this.kruemel].forEach((k, i) => k.setAttribute("fill", i % 3 ? INK : WEISS));
    // Radierer in der Faust, Kante bei (0, 0), schräg zur Seite geneigt; die Hand liegt dahinter, der Daumen davor
    const h = handZeichnen({ haltung: handMischen("offen", "griff", 0.8), ansicht: "flaeche", dreh: -52, x: 100, y: -112, g: 0.5, arm: 3600, an: "griff", vor: ["daumen"] }), kante = `stroke="${INK}" stroke-width="5" stroke-linejoin="round"`;
    this.g = neu(w, `<g>${h.ganz}<g transform="rotate(44)"><path d="M-8,-4L-46,-26V-214H54V-26L20,0Z" fill="${WEISS}" ${kante}/><rect x="-52" y="-220" width="112" height="136" fill="url(#rad-raster)" ${kante}/></g>${h.vorn}</g>`);
    this.luft = neu(w, ""); this.boden = y1 + 16;
  },
  /* gelaufene Strecke in Strichen: drei Anläufe, dazwischen setzt die Hand kurz ab */
  strich(f) { const n = this.n0, A = [[26, 48, 0, 5], [54, 78, 5, 11], [84, 104, 11, n]]; let q = 0; for (const [a, b, von, bis] of A) if (f >= a) { const t = Math.min((f - a) / (b - a), 1) * (bis - von), k = Math.min(Math.floor(t), bis - von - 1), r = t - k; q = von + k + r * r * (3 - 2 * r); } return q; },
  zeige(f) {
    const n = this.n0, q = this.strich(f), k = Math.min(Math.floor(q), n - 1), v = q - k, a = this.bahn[k], b = this.bahn[k + 1], l = mische(this.lang[k], this.lang[k + 1], v), reibt = [[26, 48], [54, 78], [84, 104]].some(([x, y]) => f >= x && f < y);
    const setzt = Math.sin(Math.PI * anteil(f, 48, 6)) + Math.sin(Math.PI * anteil(f, 78, 6)), x = mische(a[0], b[0], v) + 26 * setzt, y = mische(a[1], b[1], v) - 60 * setzt;
    this.sp.forEach(s => { s.setAttribute("stroke-dasharray", `${r1(l)} 9999`); s.style.display = f >= 26 ? "" : "none"; });
    // in der Bewegung kippt die Hand gegen die Richtung und federt
    const kipp = reibt ? (k % 2 ? 9 : -9) * Math.sin(Math.PI * v) + 3 * Math.sin(f * 2.1) : 0, her = 1 - weg(f, 6, 20) + weg(f, 110, 20);
    this.g.setAttribute("transform", `translate(${r1(x + 1500 * her)} ${r1(y - 420 * her)}) rotate(${r1(kipp + 12 * her)})`);
    this.w.setAttribute("transform", (this.t0 ??= this.w.getAttribute("transform") || "") + (reibt ? ` translate(${r1(2.6 * Math.sin(f * 2.4))} ${r1(1.8 * Math.cos(f * 1.9))})` : ""));
    this.luft.innerHTML = reibt && v > 0.25 && v < 0.85 ? `<path d="${[0, 1, 2].map(i => { const s = k % 2 ? 1 : -1; return `M${r1(x + s * (58 + 8 * i))},${r1(y - 26 + i * 26)}h${s * (58 - 12 * i)}`; }).join("")}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` : "";
    [...this.kruemel].forEach((e, j) => {
      const ab = 27 + j * 1.65, t = f - ab; e.style.display = t > 0 ? "" : "none";
      const p = this.strich(ab), m = Math.min(Math.floor(p), n - 1), u = p - m, kx = mische(this.bahn[m][0], this.bahn[m + 1][0], u), ky = mische(this.bahn[m][1], this.bahn[m + 1][1], u), ende = this.boden + 34 * zufall(j + 3) - 24;
      const vy = -5 * zufall(j + 20), py = Math.min(ky + vy * t + 1.1 * t * t, Math.max(ende, ky)), hin = 16 + 4 * zufall(j + 9);
      e.setAttribute("transform", `translate(${r1(kx + (zufall(j) - 0.5) * 11 * Math.min(t, hin))} ${r1(py)}) rotate(${j * 40})`);
    });
  }
};

/* ---- Zerknüllen -------------------------------------------------------- */
const knuellen = {
  n: 165, leinwand: true, vorlage: { bild: "buero" },
  baue(c, v, o) {
    this.c = c.getContext("2d");
    const a = alsBild(o.bild), b = alsBild("korb"), NX = 14, NY = 8;
    this.p = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const x = i / NX * 2 - 1, y = j / NY * 2 - 1, k = j * (NX + 1) + i, rad = Math.max(Math.abs(x), Math.abs(y)), w = Math.atan2(y, x) + (zufall(k) - 0.5) * 0.35;
      const R = 125 * Math.pow(rad, 0.8) * (0.82 + 0.34 * zufall(k + 200));
      this.p.push({ x: i / NX * W, y: j / NY * H, zx: R * Math.cos(w), zy: R * Math.sin(w), a: zufall(k + 400) - 0.5, b: zufall(k + 600) - 0.5 });
    }
    this.d = [];
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const o = j * (NX + 1) + i, q = [o, o + 1, o + NX + 2, o + NX + 1];
      if (zufall(o + 900) > 0.5) this.d.push([q[0], q[1], q[2]], [q[0], q[2], q[3]]); else this.d.push([q[0], q[1], q[3]], [q[1], q[2], q[3]]);
    }
    this.rand = [];
    for (let i = 0; i <= NX; i++) this.rand.push(i);
    for (let j = 1; j <= NY; j++) this.rand.push(j * (NX + 1) + NX);
    for (let i = NX - 1; i >= 0; i--) this.rand.push(NY * (NX + 1) + i);
    for (let j = NY - 1; j > 0; j--) this.rand.push(j * (NX + 1));
    return Promise.all([a.decode(), b.decode()]).then(() => { this.a = gerastert(a); this.b = gerastert(b); });
  },
  zeige(f) {
    const c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (f < 16) { c.drawImage(this.a, 0, 0); return; }
    c.drawImage(this.b, 0, 0);
    // drei Griffe, jeder drückt das Blatt ein Stück weiter zusammen
    const u = 0.4 * weg(f, 16, 13) + 0.34 * weg(f, 34, 11) + 0.26 * weg(f, 50, 11);
    const t = anteil(f, 74, 34), K = this.korb || (this.korb = this.rechneKorb());
    const cx = mische(960, K.x, t), cy = 470 + (K.y + 40 - 470) * t * t - 1500 * t * (1 - t), g = mische(1, 0.62, t), dreh = 7 * t;
    if (t >= 1) return;
    c.save();
    if (t > 0.6) { c.beginPath(); K.frei.forEach(p => c.lineTo(...p)); c.clip(); }
    const wirr = Math.sin(Math.PI * Math.min(u, 1)) * 105, C = Math.cos(dreh), S = Math.sin(dreh);
    const q = this.p.map(p => {
      const x = mische(p.x - 960, p.zx, u) + p.a * wirr, y = mische(p.y - 470, p.zy, u) + p.b * wirr;
      return [cx + g * (x * C - y * S), cy + g * (x * S + y * C)];
    });
    for (const [i, j, k] of this.d) {
      const [a, b, d] = [q[i], q[j], q[k]], [A, B, D] = [this.p[i], this.p[j], this.p[k]];
      const n = (B.x - A.x) * (D.y - A.y) - (D.x - A.x) * (B.y - A.y);
      const m11 = ((b[0] - a[0]) * (D.y - A.y) - (d[0] - a[0]) * (B.y - A.y)) / n, m21 = ((d[0] - a[0]) * (B.x - A.x) - (b[0] - a[0]) * (D.x - A.x)) / n;
      const m12 = ((b[1] - a[1]) * (D.y - A.y) - (d[1] - a[1]) * (B.y - A.y)) / n, m22 = ((d[1] - a[1]) * (B.x - A.x) - (b[1] - a[1]) * (D.x - A.x)) / n;
      c.save();
      c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.lineTo(...d); c.closePath();
      c.fillStyle = u > 0.6 ? WEISS : PAPIER; c.fill();
      c.lineWidth = 1.5; c.strokeStyle = PAPIER; c.stroke();
      if (u < 0.93) {
        c.clip();
        c.transform(m11, m12, m21, m22, a[0] - m11 * A.x - m21 * A.y, a[1] - m12 * A.x - m22 * A.y);
        c.drawImage(this.a, A.x - 140, A.y - 140, 420, 420, A.x - 140, A.y - 140, 420, 420);
      }
      c.restore();
    }
    // Knicke und Rand
    c.strokeStyle = INK; c.lineJoin = "round";
    c.lineWidth = 2.5; c.beginPath();
    this.d.forEach(([i, j], k) => { if (zufall(k + 50) < 0.1 + 0.16 * u) { c.moveTo(...q[i]); c.lineTo(...q[j]); } });
    if (u > 0.05) c.stroke();
    c.lineWidth = 6; c.beginPath(); this.rand.forEach(i => c.lineTo(...q[i])); c.closePath(); c.stroke();
    c.restore();
  },
  /* Mitte und Rand des Papierkorbs im Bild; nur was darüber liegt, ist vom Knäuel zu sehen */
  rechneKorb() {
    const [r, l, , a, b, h] = MASS.korb.fuss.korb, s = MASS.korb.s, o = SZENEN.korb.match(/<g clip-path[^>]*><g transform="translate\(([-\d.]+) ([-\d.]+)\)/), p = (x, y) => { const q = ipw(x, y, h, s); return [q[0] + +o[1], q[1] + +o[2]]; };
    const L = p(r, l + b), V = p(r + a, l + b), R = p(r + a, l), M = p(r + a / 2, l + b / 2);
    return { x: M[0], y: M[1], frei: [[0, -400], [0, L[1]], L, V, R, [W, R[1]], [W, -400]] };
  }
};

/* ---- Falltür ----------------------------------------------------------- */
const falltuer = {
  n: 170,
  baue(svg) {
    const s = this.s = MASS.klappe.s, [r, l, , a, b] = MASS.klappe.fuss.server, w0 = 0.5;
    svg.innerHTML = szene("klappe-ruhig", "fal");
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    this.d = ding(svg, "server");
    const w = this.d.parentNode;
    this.F = [r - w0, l - w0, r + a + w0, l + b + w0];
    const [r0, l0, r2, l2] = this.F, E = [[r0, l0], [r2, l0], [r2, l2], [r0, l2]].map(p => ipw(p[0], p[1], 0, s));
    this.E = E;
    const ruhig = ding(svg, "a"), fremd = document.createElementNS(NS, "g");
    fremd.innerHTML = szene("klappe", "fal2");
    this.ruhig = ruhig; this.staunt = ding(fremd, "a"); w.insertBefore(this.staunt, ruhig.nextSibling);
    this.loch = neu(w, `<clipPath id="fal-l"><polygon points="${ecken(E)}"/></clipPath><clipPath id="fal-o"><polygon points="${ecken([[-3000, -3000], [-3000, E[3][1]], E[3], E[2], E[1], [3000, E[1][1]], [3000, -3000]])}"/></clipPath>
      <polygon points="${ecken(E)}" stroke="${INK}" stroke-width="5"/><g clip-path="url(#fal-l)"></g>`, w.querySelector("[data-id]"));
    this.klappen = this.loch.lastChild;
    this.h = neu(w, '<g clip-path="url(#fal-o)"></g>', this.d); this.h.firstChild.append(this.d);
    if (this.staunt.compareDocumentPosition(this.h) & Node.DOCUMENT_POSITION_PRECEDING) w.insertBefore(this.h, this.staunt.nextSibling);
  },
  zeige(f) {
    const [r0, l0, r2, l2] = this.F, s = this.s, m = (r0 + r2) / 2, br = m - r0;
    const auf = weg(f, 28, 8) - weg(f, 88, 14), phi = auf * Math.PI / 2 * 0.97, c = br * Math.cos(phi), t = br * 29.4 * Math.sin(phi);
    const P = (...q) => ecken(q.map(x => ipw(...x, s)));
    this.klappen.innerHTML = `<polygon points="${P([r0, l0, 0], [r0 + c, l0, -t], [r0 + c, l2, -t], [r0, l2, 0])}" fill="${PAPIER}" stroke="${INK}" stroke-width="4"/><polygon points="${P([r2, l0, 0], [r2 - c, l0, -t], [r2 - c, l2, -t], [r2, l2, 0])}" fill="${PAPIER}" stroke="${INK}" stroke-width="4"/>`;
    // Das Ding bleibt kurz in der Luft stehen, dann fällt es; später kommt es von oben zurück
    const i = f - 52, unten = i > 0 ? 1.5 * i * i : 0, zurueck = f >= 124, j = f - 124, oben = zurueck ? Math.min(-1100 + 5.4 * j * j, 0) : 0;
    const zittert = f >= 36 && f < 52 ? 3 * Math.sin(f * 2.4) : 0, prall = f >= 139 ? 16 * Math.max(0, 1 - (f - 139) / 12) * Math.abs(Math.sin((f - 139) * 0.5)) : 0;
    this.d.setAttribute("transform", `translate(${r1(zittert)} ${r1(zurueck ? oben - prall : unten)})`);
    this.d.style.display = !zurueck && unten > 1200 ? "none" : "";
    const staunt = f >= 44 && f < 116 || f >= 139 && f < 162;
    this.ruhig.style.display = staunt ? "none" : ""; this.staunt.style.display = staunt ? "" : "none";
  }
};

/* ---- Dominokette ------------------------------------------------------- */
const domino = {
  n: 190,
  baue(svg) {
    this.s = 3.3; this.N = 11;
    svg.innerHTML = `<defs>${RASTER("dom-r")}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(600 268)">${kasten(-1.2, -0.9, -12, 14.4, 3.2, 12, this.s, "url(#dom-r)", PAPIER)}<g></g><g></g></g>`;
    [this.g, this.finger] = [...svg.querySelectorAll("g > g")];
    // Neigung jeder Platte, wenn ihre Nachfolgerin um phi geneigt ist: ihre Oberkante liegt an deren Rücken
    this.lehnt = (phi, d = 1) => phi + Math.asin(Math.max((d * Math.cos(phi) - 0.34) / 1.75, 0));
  },
  platte(r, phi, gruen, t = 0.34, h = 1.75) {
    const s = this.s, b = 1.4, U = 29.4, c = Math.cos(phi), n = Math.sin(phi), P = r + t;      // dreht um die vordere Unterkante
    const e = (x, y, l) => ipw(P + (x - t) * c + y * n, l, (-(x - t) * n + y * c) * U, s), k = ` stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"`;
    const fl = (ps, fill) => `<polygon points="${ecken(ps)}" fill="${fill}"${k}/>`;
    let g = "";
    if (0.82 * n > c) g += fl([e(0, 0, 0), e(0, h, 0), e(0, h, b), e(0, 0, b)], WEISS);
    g += fl([e(0, 0, b), e(t, 0, b), e(t, h, b), e(0, h, b)], gruen ? WEISS : "url(#dom-r)");
    g += fl([e(0, h, 0), e(t, h, 0), e(t, h, b), e(0, h, b)], WEISS);
    if (c > 0.82 * n) {
      g += fl([e(t, 0, 0), e(t, 0, b), e(t, h, b), e(t, h, 0)], gruen ? GRUEN : WEISS);
      if (gruen) g += `<path d="M${ecken([e(t, h * 0.5, b * 0.78)])}L${ecken([e(t, h * 0.32, b * 0.55)])}L${ecken([e(t, h * 0.68, b * 0.22)])}" fill="none" stroke="${INK}" stroke-width="9"/>`;
      else g += `<polygon points="${ecken([e(t, h * 0.62, b * 0.25), e(t, h * 0.62, b * 0.75), e(t, h * 0.86, b * 0.75), e(t, h * 0.86, b * 0.25)])}" fill="none" stroke="${INK}" stroke-width="2.8"/>`;
    }
    return g;
  },
  zeige(f) {
    const N = this.N, AB = 34, TAKT = 6, grenz = this.lehnt(0), q = Math.max((f - AB) / TAKT, 0), k = Math.min(Math.floor(q), N - 1);
    const vorn = q >= N ? grenz : grenz * Math.pow(q - k, 1.5), w = [];
    for (let i = N - 1; i >= 0; i--) w[i] = f < AB || i > k ? 0 : i === k ? vorn : this.lehnt(w[i + 1]);
    // Die grüne Platte bekommt den Stoß, wankt und steht
    const t = f - AB - N * TAKT, wankt = t > 0 ? Math.max(0.17 * Math.exp(-t / 14) * Math.sin(t * 0.38), 0) : 0;
    if (t > 0 && wankt >= 0) { w[N - 1] = this.lehnt(wankt); for (let i = N - 2; i >= 0; i--) w[i] = this.lehnt(w[i + 1]); }
    let g = "";
    for (let i = 0; i < N; i++) g += this.platte(i, w[i]);
    this.g.innerHTML = g + this.platte(N, wankt, true, 0.5);
    // ein Finger stößt die erste Platte an
    const da = weg(f, 8, 18) - weg(f, 46, 18), stoss = 0.45 * weg(f, 30, 8), z = ipw(-0.25 + stoss - 5 * (1 - da), 0.7, 44, this.s);
    this.finger.innerHTML = da > 0.01 ? handZeichnen({ x: z[0], y: z[1], g: 0.5, haltung: "zeigt", ansicht: "ruecken", dreh: 100, arm: 1500, an: "zeigefinger" }).ganz : "";
    this.g.parentNode.insertBefore(this.finger, this.g);
  }
};

/* ---- Riesenstempel ----------------------------------------------------- */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const stempel = {
  n: 150, varianten: { haken: "Der Abdruck ist ein Haken", verboten: "Der Abdruck ist ein Verbot" }, TEXTE: { verboten: "VERBOTEN" },
  baue(svg, v) {
    this.verbot = v === "verboten";
    const s = this.s = MASS.platz.s;
    svg.innerHTML = szene("platz", "ste");
    this.bild = svg.querySelector("g[clip-path]"); this.bild.removeAttribute("clip-path");
    const w = this.w = svg.querySelector("[data-id]").parentNode, alle = [...w.querySelectorAll("[data-id]")];
    const m = ipw(4.1, 4.1, 0, s), e = (r, l) => ipw(4.1 + r, 4.1 + l, 0, s);
    this.d = alle.map(d => { const b = d.getBBox(); return [d, Math.hypot(b.x + b.width / 2 - m[0], (b.y + b.height - m[1]) * 2)]; });
    this.abdruck = neu(w, `<polygon points="${ecken([e(-1.35, -1.35), e(1.35, -1.35), e(1.35, 1.35), e(-1.35, 1.35)])}" fill="none" stroke="${INK}" stroke-width="12"/><polyline points="${ecken([e(-0.62, 0.3), e(0.1, 0.52), e(0.35, -0.85)])}" fill="none" stroke="${GRUEN}" stroke-width="34"/>`, alle[0]);
    // Fassung verboten: ein Band quer durch den Rahmen, die Schrift liegt auf dem Boden (halb so hoch wie breit)
    if (this.verbot) { const [L, , R] = [e(-1.35, 1.35), 0, e(1.35, -1.35)], h = (R[0] - L[0]) * 0.062, k = 2 * h; this.abdruck.innerHTML = `<polygon points="${ecken([e(-1.35, -1.35), e(1.35, -1.35), e(1.35, 1.35), e(-1.35, 1.35)])}" fill="none" stroke="${INK}" stroke-width="12"/><polygon points="${ecken([L, [L[0] + k, L[1] - h], [R[0] - k, R[1] - h], R, [R[0] - k, R[1] + h], [L[0] + k, L[1] + h]])}" fill="${GRUEN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g transform="translate(${r1(m[0])} ${r1(m[1])}) scale(1 .62)">${wort(this.TEXTE.verboten, 0, 0, Math.round((R[0] - L[0] - 2.6 * k) / 8 / 0.6))}</g>`; }
    const g = (r, a, z, h, f) => kasten(4.1 - r, 4.1 - r, z, 2 * r, 2 * r, h, s, f), k = ipw(4.1, 4.1, 0, s);
    // Was näher an der Kamera steht als der Stempel, bleibt vor ihm
    const vorn = alle.filter(d => ["a", "d4"].includes(d.dataset.id))[0], wer = alle.find(d => d.dataset.id === "a"), bw = wer.getBBox();
    // Die Person rechnet das Bild selbst: Sie duckt sich, fliegt beim Stoß hoch, federt ab und tritt zurück
    this.a = wer; this.fuss = [bw.x + bw.width / 2 - 4, bw.y + bw.height - 5]; this.g = bw.height / 98; wer.innerHTML = "";
    // Blätter der Pflanze: jedes schwingt um seinen Fuß
    const topf = alle.find(d => d.dataset.id === "d1");
    this.blatt = [...topf.querySelectorAll("ellipse")].map(e => { const p = e.nextElementSibling, [x, y] = p.getAttribute("d").match(/-?[\d.]+/g).map(Number); return [e, p, x, y]; });
    this.st = neu(w, g(1.55, 0, 0, 12, INK) + g(1.4, 0, 12, 30, "url(#ste-raster)") +
      `<path d="M${k[0] - 40},${k[1] - 128} C${k[0] - 34},${k[1] - 210} ${k[0] - 78},${k[1] - 250} ${k[0] - 78},${k[1] - 306} A78,66 0 0 1 ${k[0] + 78},${k[1] - 306} C${k[0] + 78},${k[1] - 250} ${k[0] + 34},${k[1] - 210} ${k[0] + 40},${k[1] - 128} A40,18 0 0 1 ${k[0] - 40},${k[1] - 128}Z" fill="${INK}" stroke="${INK}" stroke-width="6"/><path d="M${k[0] - 52},${k[1] - 300}C${k[0] - 54},${k[1] - 326} ${k[0] - 36},${k[1] - 342} ${k[0] - 14},${k[1] - 346}M${k[0] - 24},${k[1] - 214}V${k[1] - 150}" fill="none" stroke="${WEISS}" stroke-width="7" stroke-linecap="round"/>`, vorn);
  },
  zeige(f) {
    const T = 34, i = f - (T - 8), fall = i < 0 ? -1200 : Math.min(-1200 + 1200 * Math.pow(i / 8, 2), 0), hoch = weg(f, T + 22, 26);
    this.st.setAttribute("transform", `translate(0 ${r1(f < T ? fall : -1200 * hoch)})`);
    this.st.style.display = i < 0 || hoch >= 1 ? "none" : "";
    this.abdruck.style.display = f >= T ? "" : "none";
    const stoss = weit => { const t = f - T - weit / 90, h = 105 * Math.exp(-weit / 900); return t > 0 && t < 16 ? h * Math.sin(Math.PI * t / 16) : t >= 16 && t < 24 ? h * 0.22 * Math.sin(Math.PI * (t - 16) / 8) : 0; };
    for (const [d, weit] of this.d) {
      if (d === this.a) { this.person(f, T + weit / 90, stoss(weit) * 1.25); continue; }
      d.setAttribute("transform", `translate(0 ${r1(-stoss(weit))})`);
    }
    // Im Flug hängen die Blätter nach, nach der Landung wedeln sie aus
    const n = f - T - 19; this.blatt.forEach(([e, p, x, y], i) => { const flug = f > T && n < 0 ? [-1, 1, 0][i] * 10 * Math.sin(Math.PI * (f - T) / 19) : 0, w = n < 0 ? flug : 17 * Math.exp(-n / 15) * Math.sin(n * .55 + i * .5); for (const q of [e, p]) q.setAttribute("transform", `rotate(${r1(w)} ${x} ${y})`); });
    const st = f >= T ? 20 * Math.exp(-(f - T) / 5) : 0;
    this.bild.setAttribute("transform", `translate(0 ${r1(st * Math.cos((f - T) * 1.7))})`);
  },
  person(f, T, hoch) {
    const g = this.g, [x, y] = this.fuss, zurueck = [x - 15 * g, y + 5 * g], steht = (q, blick) => ({ x: q[0], y: q[1], blick, beine: MENSCH.stand(q[0], q[1], blick, g) });
    const ruhig = { g, ...steht([x, y], 45), arme: [{ winkel: [8, 10] }, { winkel: [8, 10] }], kopf: { neig: 0 }, lehne: 0, mund: "ruhig", brauen: "keine", augen: "punkt", seh: [0, 0] };
    const schaut = { ...ruhig, kopf: { neig: -12 }, lehne: -4, seh: [.2, -.9], augen: "gross", brauen: "hoch", mund: "o" };
    const duckt = { ...schaut, huefte: [-1, 7], lehne: 12, kopf: { neig: 8, dy: 2 }, arme: [{ zu: [x + 6 * g, y - 88 * g], hand: "offen", lage: "vorn" }, { zu: [x + 17 * g, y - 84 * g], hand: "offen" }], augen: "zu", mund: "gepresst", brauen: "sorge" };
    const n = f - T; let a = MENSCH.misch(ruhig, schaut, haus((f - 10) / 8)); a = MENSCH.misch(a, duckt, haus((f - 25) / 7));
    if (n >= 0) {
      // Flug: Arme und Beine lösen sich, Landung in die Knie, dann ein Schritt zurück und ein Blick auf den Abdruck
      const fliegt = { ...ruhig, y: y - hoch, huefte: [0, 0], lehne: -14, beine: [{ winkel: [38, 46], fusswinkel: 24 }, { winkel: [-6, 40], fusswinkel: 30 }], arme: [{ winkel: [128, 24], hand: "offen" }, { winkel: [138, 20], hand: "offen" }], kopf: { neig: -14 }, augen: "gross", brauen: "hoch", mund: "warnen", seh: [.2, .4] };
      const federt = { ...ruhig, huefte: [-2, 9], lehne: 16, arme: [{ winkel: [62, 20], hand: "offen" }, { winkel: [74, 18], hand: "offen" }], kopf: { neig: 4, dy: 1 }, augen: "gross", brauen: "hoch", mund: "staunen", seh: [.2, .5] };
      a = n < 16 ? { ...MENSCH.misch({ ...duckt, beine: fliegt.beine }, fliegt, haus(n / 5)), y: y - hoch, beine: fliegt.beine } : federt;
      if (n >= 16) {
        const halt = { ...ruhig, ...steht(zurueck, 45), huefte: [0, 0], lehne: -5, arme: [{ winkel: [30, 60], hand: "offen" }, { winkel: [44, 58], hand: "offen" }], kopf: { neig: 6 }, augen: "gross", brauen: "hoch", mund: "o", seh: [.3, .7] };
        const kopf = { ...halt, lehne: 0, arme: [{ winkel: [10, 12] }, { zu: [zurueck[0] + 9 * g, zurueck[1] - 92 * g], hand: "offen", lage: "hinten" }], kopf: { neig: 7 }, augen: "punkt", brauen: "skeptisch", mund: "schief" };
        a = MENSCH.wechsel(federt, halt, (n - 21) / 13); if (n > 44) a = MENSCH.wechsel(halt, kopf, (n - 44) / 13);
      }
    }
    this.a.innerHTML = MENSCH.zeichne({ ...a, ...(this.verbot ? { wer: "seitenscheitel" } : {}), g, strich: 4.5, lid: MENSCH.lid(f, 3) });
  }
};

/* ---- Einfrieren -------------------------------------------------------- */
const einfrieren = {
  n: 130,
  baue(svg) {
    svg.innerHTML = szene("lauf", "ein");
    const a = ding(svg, "a"), w = a.parentNode;
    this.fig = a;
    const teile = ["tasse", "buch", "uhr", "umschlag"], html = '<g><g></g></g>'.repeat(24);
    this.h = neu(w, html, a); this.v = neu(w, html);
    this.alle = [...this.h.children, ...this.v.children];
    this.alle.forEach((g, i) => { if (i % 7 === 3) { g.dataset.t = 1; g.firstChild.innerHTML = TEILE[teile[(i / 7 | 0) % 4]].replaceAll("server-raster", "ein-raster"); const [x, y] = mitteVon(g.firstChild); g.firstChild.setAttribute("transform", `translate(${-x} ${-y})`); } });
  },
  zeige(f) {
    // Die Zeit der Dinge: läuft, steht von Bild 34 bis 104, läuft weiter
    const t = Math.min(f, 34) + Math.max(f - 104, 0);
    this.alle.forEach((g, i) => {
      const vorn = i >= 24, r = 9.4 * zufall(i + 5), l = vorn ? 3.2 + 1.6 * zufall(i + 31) : 1.9 * zufall(i + 31), [x, boden] = ipw(r, l, 0, 3);
      const tempo = 15 + 6 * zufall(i + 60), y = (zufall(i + 90) * 1100 + tempo * t) % 1100 - 1050, a = i + t * 0.09, b = i * 2 + t * 0.13;
      g.setAttribute("transform", `translate(${r1(x + (g.dataset.t ? 0 : 26 * Math.sin(t * 0.16 + i)))} ${r1(boden + y)})` + (g.dataset.t ? ` rotate(${r1(i * 50 + t * 5)}) scale(.8)` : ""));
      if (!g.dataset.t) g.firstChild.innerHTML = blatt(a, b, 0.85);
    });
    // Die Figur geht weiter, bleibt zwischen den stehenden Dingen stehen und schaut sich um
    const g = 2.35, q = MENSCH.gang(f + 13, { von: ipw(1.1, 2.6, 0, 3), bis: ipw(6.3, 2.6, 0, 3), g, blick: 45, takt: 11, schritt: 20 }), n = f + 13 - q.dauer, u = Math.min(Math.max(n / 10, 0), 1), s = u * u * (3 - 2 * u);
    this.fig.innerHTML = MENSCH.zeichne({ ...q, g, lid: MENSCH.lid(f, 4), kopf: { neig: -7 * s }, seh: [0.5 * s, -0.9 * s], brauen: s > 0.5 ? "hoch" : "keine", augen: s > 0.5 ? "gross" : "punkt", mund: s > 0.5 ? "klein" : "laecheln" });
    this.fig.removeAttribute("transform");
  }
};

/* ---- Bild im Bild ------------------------------------------------------ */
const droste = {
  n: 150,
  baue(svg) {
    const s = 4, P = (r, z, l = 1.35) => ipw(r, l, z, s), r0 = 0.5, r2 = 5.9, z0 = 16, z1 = 84;
    const rahmen = kasten(r0 - 0.15, 1.05, z0 - 4, r2 - r0 + 0.3, 0.3, z1 - z0 + 8, s, WEISS) + kasten(r0 + 0.5, 1.1, 0, 0.3, 0.2, z0 - 4, s, INK) + kasten(r2 - 0.8, 1.1, 0, 0.3, 0.2, z0 - 4, s, INK);
    const schirm = [P(r0, z1), P(r2, z1), P(r2, z0), P(r0, z0)];
    svg.innerHTML = `<defs><g id="dro-b">${szene("leinwand", "dro")}</g></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${'<g><use href="#dro-b"/></g>'.repeat(4)}`;
    const b = svg.querySelector("#dro-b"), lw = ding(b, "lw"), w = lw.parentNode, [ox, oy] = versatz(w);
    b.querySelector("g[clip-path]").removeAttribute("clip-path");
    neu(w, rahmen + `<polygon points="${ecken(schirm)}" fill="${PAPIER}" stroke="${INK}" stroke-width="4"/>`, lw);
    lw.remove();
    // M legt das ganze Bild auf den Schirm: x' = a x + tx, y' = b x + d y + ty
    const q = schirm.map(p => [p[0] + ox, p[1] + oy]);
    this.M = { a: (q[1][0] - q[0][0]) / W, b: (q[1][1] - q[0][1]) / W, d: (q[3][1] - q[0][1]) / H, tx: q[0][0], ty: q[0][1] };
    this.x = this.M.tx / (1 - this.M.a); this.y = (this.M.b * this.x + this.M.ty) / (1 - this.M.d);
    this.e = [...svg.querySelectorAll("svg > g")];
  },
  /* M hoch t um den Punkt, der bei jeder Verkleinerung liegen bleibt */
  hoch(t) {
    const { a, b, d } = this.M, A = Math.pow(a, t), D = Math.pow(d, t), B = Math.abs(a - d) < 1e-6 ? t * b * Math.pow(a, t - 1) : b * (A - D) / (a - d);
    return `matrix(${A} ${B} 0 ${D} ${this.x - A * this.x} ${this.y - B * this.x - D * this.y})`;
  },
  zeige(f) { this.e.forEach((g, k) => g.setAttribute("transform", this.hoch(k - f / this.n))); }
};

/* ---- Fensterlawine ----------------------------------------------------- */
const fenster = {
  n: 210, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = `<g>${szene(o.bild, "fen")}</g><g></g><g><polygon points="${ZEIGER}" transform="translate(12 12)"/><polygon points="${ZEIGER}" fill="#fff" stroke="${INK}" stroke-width="7"/></g>`;
    this.z = svg.lastElementChild; this.g = svg.children[1];
    const B = 560, O = 350, eins = (i, letzt) => `<rect x="12" y="12" width="${B}" height="${O}"/><rect width="${B}" height="${O}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><path d="M0,58H${B}M20,22H${B - 70}M20,36H${B - 70}" stroke="${INK}" stroke-width="5"/>
      <rect x="${B - 48}" y="14" width="30" height="30" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><path d="M${B - 42},20l18,18m0,-18l-18,18" stroke="${INK}" stroke-width="5"/>
      ${letzt ? `<rect x="${B / 2 - 130}" y="150" width="260" height="110" fill="${GRUEN}" stroke="${INK}" stroke-width="6"/><path d="M${B / 2 - 40},206l28,28l54,-58" fill="none" stroke="${INK}" stroke-width="14"/>`
        : `<text x="104" y="250" font-family="'Zilla Slab',serif" font-weight="700" font-size="190" text-anchor="middle">${i % 5 === 3 ? "?" : "!"}</text><path d="M200,130H${440 + 70 * zufall(i)}M200,176H${400 + 100 * zufall(i + 9)}M200,222H${330 + 60 * zufall(i + 5)}" stroke="${INK}" stroke-width="14"/><rect x="200" y="268" width="130" height="50" fill="none" stroke="${INK}" stroke-width="6"/>`}`;
    // drei Ketten, die wie bei einem hängenden Programm übereinander nachziehen, dann das letzte Fenster
    this.orte = [];
    for (let i = 0; i < 46; i++) {
      const k = i < 14 ? 0 : i < 30 ? 1 : 2, j = i - [0, 14, 30][k];
      this.orte.push([[90, 60], [1300, 40], [180, 640]][k].map((v, a) => v + j * [[52, 44], [-74, 42], [70, -34]][k][a]));
    }
    this.orte.push([680, 350]);
    this.g.innerHTML = this.orte.map((o, i) => `<g transform="translate(${o[0]} ${o[1]})">${eins(i, i === 46)}</g>`).join("");
    this.f = [...this.g.children];
  },
  zeige(f) {
    // Bild, in dem Fenster i kommt: erst zögernd, dann immer schneller
    this.f.forEach((g, i) => {
      const ab = i === 46 ? 122 : 12 + 100 * Math.pow(i / 46, 0.62), zu = 162 + (46 - i) * 0.55;
      g.style.display = f >= ab && f < zu ? "" : "none";
    });
    const u = weg(f, 132, 22), v = weg(f, 176, 24), druck = f >= 158 && f < 163 ? 0.88 : 1;
    this.z.setAttribute("transform", `translate(${r1(mische(mische(2000, 985, u), 2000, v))} ${r1(mische(mische(1000, 560, u), 1000, v))}) scale(${1.15 * druck})`);
  }
};

/* ---- Stecker ziehen ---------------------------------------------------- */
const stecker = {
  n: 180,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("stk-r")}</defs><g>${szene("buero", "stk")}</g><g>${szene("buero-dunkel", "stk2")}</g><g></g>`;
    [, this.hell, this.dunkel, this.v] = svg.children;
  },
  zeige(f) {
    // zwei Rucke, beim dritten löst sich der Stecker: Licht aus. Dann wird er wieder gesteckt.
    const ruck = t => f >= t && f < t + 12 ? 16 * Math.sin(Math.PI * (f - t) / 12) : 0;
    const aus = f >= 66 && f < 140, weit = 330 * weg(f, 66, 14) - 330 * Math.pow(anteil(f, 126, 14), 2), x = weit + ruck(28) + ruck(46), y = 0.09 * weit;
    this.hell.style.display = aus ? "none" : ""; this.dunkel.style.display = aus ? "" : "none";
    const by = 905, k = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="butt"/>`;
    const straff = Math.min((ruck(28) + ruck(46)) / 16 + weit / 330, 1), links = `M-20,1010 C200,${r1(1040 - 60 * straff)} 420,${r1(by + 30 - 30 * straff)} 700,${by}`;
    const xs = 1190 + x, ys = by + y, rechts = `M${r1(xs + 150)},${r1(ys)} C${r1(xs + 420)},${r1(ys + 10 + 90 * (1 - straff))} ${r1(1600 + x * 0.4)},${r1(1040 - 70 * straff)} 1960,960`;
    const rand = ` stroke="${INK}" stroke-width="7" stroke-linejoin="round"`;
    this.v.innerHTML = k(links, 40, INK) + k(links, 26, WEISS) + k(rechts, 40, INK) + k(rechts, 26, WEISS) +
      // Stifte vor der Buchse zeichnen, die Buchse deckt sie zu, solange der Stecker steckt
      `<g transform="translate(${r1(x)} ${r1(y)})"><rect x="1070" y="${by - 48}" width="130" height="24" fill="${WEISS}"${rand}/><rect x="1070" y="${by + 24}" width="130" height="24" fill="${WEISS}"${rand}/></g>
       <path d="M690,${by - 34}L740,${by - 34}L790,${by - 92}H1060V${by + 92}H790L740,${by + 34}H690Z"${rand}/><rect x="1022" y="${by - 92}" width="38" height="184" fill="${WEISS}"${rand}/><path d="M830,${by - 58}V${by + 58}M868,${by - 58}V${by + 58}M906,${by - 58}V${by + 58}" stroke="${WEISS}" stroke-width="7"/>
       <g transform="translate(${r1(x)} ${r1(y)})"><path d="M1350,${by - 34}H1310L1270,${by - 92}H1100V${by + 92}H1270L1310,${by + 34}H1350Z"${rand}/><rect x="1064" y="${by - 104}" width="40" height="208" fill="url(#stk-r)"${rand}/><path d="M1150,${by - 58}V${by + 58}M1188,${by - 58}V${by + 58}M1226,${by - 58}V${by + 58}" stroke="${WEISS}" stroke-width="7"/></g>` +
      (f >= 66 && f < 76 ? `<path d="M1085,${by - 130}l14,-62M1130,${by - 126}l52,-46M1040,${by - 126}l-30,-52M1085,${by + 126}l10,46" stroke="${INK}" stroke-width="11"/>` : "");
  }
};

/* ---- Handy mit Finger -------------------------------------------------- */
const handy = {
  n: 126,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("han-r")}<clipPath id="han-s"><rect x="0" y="0" width="5" height="9"/></clipPath></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g>`;
    [this.g, this.hand] = svg.querySelectorAll("svg > g");
    this.s = 4.2; this.o = [1190, 118];
  },
  zeige(f) {
    const s = this.s, [ox, oy] = this.o, ip = (r, l, z) => { const p = ipw(r, l, z, s); return [p[0] + ox, p[1] + oy]; };
    // drei Wischer je Schleife, jeder schiebt den Strom um eine Karte weiter
    const T = 42, k = Math.floor(f / T), i = f % T, wisch = weg(i, 6, 14), vor = k + wisch, KARTE = 3.6;
    const m = `matrix(${24 * s} ${12 * s} ${-24 * s} ${12 * s} ${ip(0.35, 0.5, 12).map(r1).join(" ")})`;
    let c = "";
    for (let j = -1; j < 6; j++) {
      const y = j * KARTE - (vor % 3) * KARTE, n = ((j % 3) + 3) % 3;
      for (const q of [y, y + 3 * KARTE * 2]) if (q > -KARTE && q < 9) {
        c += `<g transform="translate(0 ${q.toFixed(3)})"><rect x=".25" y=".25" width="4.5" height="3.1" fill="#fff" stroke="${INK}" stroke-width="0.044"/>` +
          (n === 0 ? `<path d="M.6,2.1L1.9,.9L2.8,1.7L3.4,1.2L4.4,2.1Z" fill="${WEISS}" stroke="${INK}" stroke-width="0.06"/><circle cx="3.9" cy=".85" r=".22" fill="${WEISS}" stroke="${INK}" stroke-width="0.06"/><path d="M.6,2.7H3.4" stroke="${INK}" stroke-width="0.072"/>`
            : n === 1 ? `<path d="M.6,.8H4.3M.6,1.35H3.9M.6,1.9H4.1M.6,2.45H2.6" stroke="${INK}" stroke-width="0.072"/>`
              : `<rect x=".6" y=".65" width="1.4" height="1.4" fill="${GRUEN}" stroke="${INK}" stroke-width="0.044"/><path d="M.88,1.5L1.36,1.68L1.55,.8" fill="none" stroke="${INK}" stroke-width="0.089"/><path d="M2.4,.9H4.3M2.4,1.4H3.8M.6,2.6H4.2" stroke="${INK}" stroke-width="0.072"/>`) + "</g>";
      }
    }
    this.g.innerHTML = `<g transform="translate(${ox} ${oy})">${kasten(0, 0, 0, 5.7, 10.3, 12, s, "url(#han-r)", INK, WEISS, 5)}</g><g transform="${m}"><rect width="5" height="9" fill="${PAPIER}" stroke="${INK}" stroke-width="0.044"/><g clip-path="url(#han-s)">${c}</g><path d="M1.9,9.4H3.1" stroke="${WEISS}" stroke-width="0.072"/></g>`;
    // Der Finger setzt auf, wischt vom Körper weg, hebt ab und kommt zurück
    const auf = i < 5 ? haus(i / 5) : i < 20 ? 1 : i < 34 ? 1 - haus((i - 20) / 8) : 0, l = 6.9 - KARTE * 0.95 * (wisch - weg(i, 24, 16)), p = ip(2.9, l, 14 + 16 * (1 - auf));
    this.hand.innerHTML = handZeichnen({ x: p[0], y: p[1], g: 0.74, haltung: handMischen("zeigt", "tippt", 0.35 + 0.65 * auf), ansicht: [8 * auf, 180, 0], dreh: 46 - 5 * wisch * auf, arm: 1900, an: "zeigefinger" }).ganz;
  }
};

/* ---- Schwerelosigkeit -------------------------------------------------- */
const schwebe = {
  n: 220,
  baue(svg) {
    svg.innerHTML = szene("buero", "schw");
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const w = svg.querySelector("[data-id]").parentNode, namen = [...new Set([...w.querySelectorAll("[data-id]")].map(d => d.dataset.id))].filter(k => k !== "pinnwand");
    const hoch = { a: 150, stuhl: 60, tisch: 105, bildschirm: 215, akten: 250, pflanze: 190, regal: 75 }, dreh = { a: -14, stuhl: 24, tisch: 7, bildschirm: -20, akten: 16, pflanze: 32, regal: -5 }, seite = { a: -90, stuhl: -30, tisch: 50, bildschirm: 40, akten: 150, pflanze: -90, regal: 10 };
    this.d = namen.map((k, i) => { const e = viele(w, k), b = e.map(q => q.getBBox()); return { e, k, i, x: b[0].x + b[0].width / 2, y: b[0].y + b[0].height / 2, h: hoch[k], w: dreh[k], s: seite[k] }; });
  },
  zeige(f) {
    for (const d of this.d) {
      const ab = 16 + d.i * 3, auf = anteil(f, ab, 80), u = auf * auf * (3 - 2 * auf), t = f - 172 - d.i * 0.6, faellt = t > 0 ? Math.max(1 - t * t / 90, 0) : 1;
      const wiegt = 14 * Math.sin((f - ab) * 0.07 + d.i) * u, prall = t > 9.5 && t < 18 ? 12 * Math.sin(Math.PI * (t - 9.5) / 8.5) : 0;
      const g = `translate(${r1(d.s * u * faellt)} ${r1(-(d.h * u + wiegt) * faellt - prall)}) rotate(${r1((d.w * u + 3 * Math.sin(f * 0.05 + d.i * 2) * u) * faellt)} ${r1(d.x)} ${r1(d.y)})`;
      d.e.forEach(e => e.setAttribute("transform", g));
    }
  }
};

Object.assign(EFFEKTE, { roentgen, umkehrung, flut, riesenhand, radierer, knuellen, falltuer, domino, stempel, einfrieren, droste, fenster, stecker, handy, schwebe });
}
