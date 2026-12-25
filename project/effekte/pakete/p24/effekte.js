/* Paket 24: Klang und Bühne. Bauweise siehe pipeline/LIESMICH.md. */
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
/* Figur in einer Haltung, Fußpunkt bei (x, y), Größe g, geneigt um w Grad */
const fig = (k, x, y, g = 1, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g})">${SPUR["p24-posen"][MASS["p24-posen"][k]]}</g>`;
/* gehende Figur: weit = zurückgelegter Weg in Bildpunkten, damit die Füße nicht rutschen; nach 90 rechts oder 270 links */
const geht = (nach, x, y, g, weit) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${SPUR["p24-gang" + nach][Math.floor(Math.abs(weit) / (140.8 * g) * 12) % 12]}</g>`;
const kasten4 = (x, y, b, h, f = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${f}"${strich(w)}/>`;
const viereck = (p, f = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${f}"${strich(w)}/>`;
/* Schlagstriche rund um einen Punkt, wachsen in 8 Bildern */
const schlag = (n, x, y, r = 60, m = 7, von = Math.PI, bis = PI2) => { if (n < 0 || n >= 8) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - 1), q = r + n * 8; d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + 34) * Math.cos(a), y + (q + 34) * Math.sin(a)]])}`; } return linie(d, 6); };
/* Bühne von vorn: Boden mit Brettern; seite() sind die offenen Vorhänge und der Behang, sie liegen über allem */
const BODEN = 760;
const buehne = () => { let d = `M0,${BODEN}H${W}`; for (let i = -9; i <= 9; i++) d += `M${960 + i * 128},${BODEN}L${960 + i * 236},${H}`; return `<rect y="${BODEN}" width="${W}" height="${H - BODEN}" fill="${WEISS}"/>` + linie(d, 3); };
const seite = id => {
  let g = "";
  for (const s of [-1, 1]) {
    const X = x => 960 + s * (960 - x), F = [0, 52, 104, 156, 206]; let r = "", l = "";
    F.slice(0, 4).forEach((x, i) => { r += `M${X(x + 34)},0L${X((x + 34) * 0.92)},880H${X((x + 52) * 0.92)}L${X(x + 52)},0Z`; l += `M${X(x + 52)},0L${X((x + 52) * 0.92)},880`; });
    g += `<path d="M${X(-20)},-10H${X(208)}L${X(192)},880${[3, 2, 1, 0].map(i => `Q${X(i * 48 + 24)},904 ${X(i * 48)},880`).join("")}H${X(-20)}Z" fill="${WEISS}"${strich(6)}/><path d="${r}" fill="url(#${id})"/>` + linie(l, 3.5);
  }
  let b = "M-10,-10H1930V74", v = ""; for (let x = 1920; x > 0; x -= 160) { b += `Q${x - 80},132 ${x - 160},74`; v += `M${x - 160},74V0`; }
  return g + `<path d="${b}V-10Z" fill="${WEISS}"${strich(6)}/>` + linie(v, 3.5);
};

/* ---- 193 Sichtbarer Schall ----------------------------------------------- */
const schall = {
  n: 170,
  baue(svg) {
    svg.innerHTML = grund("p24s-r", `${linie("M0,860H1920", 5)}<g></g><g></g><g transform="translate(1440 640) scale(1.35)">${teil("p24-tisch", "p24s-r")}</g><g></g><g></g>`);
    [this.w, this.a, , this.t, this.u] = [...svg.children].slice(3); this.tasse = linie("M40,-74H76V-26H33", 9) + viereck([[-46, -92], [46, -92], [35, 0], [-35, 0]], WEISS, 6) + viereck([[-42, -66], [42, -66], [38, -40], [-38, -40]], "url(#p24s-r)", 3.5);
  },
  zeige(f) {
    const M = [392, 476], AB = [16, 30, 44, 58], V = 15.5; let d = "";
    for (const [i, ab] of AB.entries()) {
      const r = 70 + (f - ab) * V; if (f < ab || r > 1750) continue;
      const p = [], auf = 0.42 + 0.06 * i; for (let a = -auf; a <= auf + 0.001; a += auf / 16) { const q = r + (8 + r * 0.012) * Math.sin(a * 26 + f * 0.7 + i * 2); p.push([M[0] + q * Math.cos(a), M[1] + q * Math.sin(a)]); }
      d += kurve(p);
    }
    this.w.innerHTML = linie(d, 17);
    this.a.innerHTML = f < 12 ? fig("rechts", 330, 860, 1.4) : f < 104 ? fig("ruft", 330 + (AB.some(a => f >= a - 2 && f < a + 3) ? 7 : 0), 860, 1.4) : fig(f < 118 ? "rechts" : "seite", 330, 860, 1.4);
    // jede Welle stößt die Tasse an; die vierte wirft sie um
    const an = i => AB[i] + (1010 - 70) / V, S = [1490, 706]; let w = 0, x = S[0], y = S[1], u = "";
    for (let i = 0; i < 3; i++) { const n = f - an(i); if (n > 0 && n < 30) w += (6 + 5 * i) * Math.exp(-n / 7) * Math.sin(n * 0.6); if (n > 0 && i) x += 24 * sanft(klemme(n / 6)); }
    const T = an(3), n = f - T;
    if (n > 0) {
      const k = klemme(n / 11), F = 17, q = klemme((n - 11) / F); w += 78 * Math.pow(k, 1.6);
      x += 128 * klemme(n / 11) + 74 * q; if (q > 0) { y += 214 * q * q; w += 22 * q; const l = n - 11 - F; if (l > 0) { y -= 34 * Math.sin(Math.PI * klemme(l / 9)); w += 12 * klemme(l / 9); x += 40 * sanft(klemme(l / 14)); u = schlag(l, x - 20, 905, 90); const s = klemme(l / 22); for (let i = 0; i < 5; i++) u += s < 1 ? kasten4(x + (i - 2) * 46 * s, 880 - 170 * (0.6 + 0.4 * zufall(i)) * 4 * s * (1 - s) * 0.6 + 40 * s, 11, 11, INK, 0) : ""; } }
    }
    this.t.innerHTML = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(1.05)">${this.tasse}</g>`; this.u.innerHTML = u;
  }
};

/* ---- 194 Ton aus --------------------------------------------------------- */
const stumm = {
  n: 200,
  baue(svg) {
    svg.innerHTML = grund("p24a-r", `${linie("M0,860H1920", 5)}<g></g><g></g><g transform="translate(1330 640) scale(1.35)">${teil("p24-tisch", "p24a-r")}</g><g></g>`);
    [this.a, this.w, , this.v] = [...svg.children].slice(3);
  },
  zeige(f) {
    // Tonspur quer durchs Bild; bei 60 reißt der Ton ab, die Linie wird zur Schnur und fällt
    const T = 60, laut = f < T ? 0.35 + 0.65 * Math.abs(Math.sin(f * 0.19) * Math.cos(f * 0.071 + 1)) : 0, fall = f - T - 16, p = [];
    let d = "";
    if (fall < 0) { for (let x = -10; x <= 1930; x += 22) { const i = Math.round(x / 22), a = f < T ? 150 * laut * (0.25 + 0.75 * zufall(i + Math.floor(f / 3) * 131)) * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.0047 + f * 0.05))) : 0; d += `M${x},${r1(212 - a)}V${r1(212 + a + 0.1)}`; } d += "M-10,212H1930"; }
    else { for (let i = 0; i <= 24; i++) { const x = -40 + i * 64, ab = fall - i * 0.55, q = klemme(ab / 17), l = ab - 17, boden = 905 + 22 * Math.sin(i * 1.15) + 0; p.push([x, mische(212, boden, q * q) - (l > 0 ? 70 * Math.exp(-l / 9) * Math.abs(Math.sin(l * 0.33)) : 0)]); } d = kurve(p); }
    this.w.innerHTML = linie(d, fall < 0 ? 9 : 8);
    // am Ende der Schnur: ein Stecker, daneben unter dem Tisch die Dose
    let v = kasten4(1606, 838, 54, 54, WEISS, 5) + linie("M1622,865h.1M1644,865h.1", 9);
    if (fall >= 0) { const e = p[p.length - 1], b = p[p.length - 2]; const w = Math.atan2(e[1] - b[1], e[0] - b[0]) * 180 / Math.PI; v += `<g transform="translate(${ecken([e]).replace(",", " ")}) rotate(${r1(klemme(w, -50, 50))})">${linie("M34,-9H54M34,9H54", 7)}${kasten4(-8, -19, 42, 38, WEISS, 5)}</g>`; }
    this.v.innerHTML = v; const X = 960, nk = klemme((f - 138) / 10);
    this.a.innerHTML = f < T + 4 ? fig("zeigt", X, 860 - 5 * laut, 1.4) : f < 92 ? fig("staunt", X, 860 - (f < T + 12 ? 26 * Math.sin(Math.PI * (f - T - 4) / 8) : 0), 1.4) : f < 122 ? fig("ratlos", X, 860, 1.4) : f < 138 ? fig("rechts", X + 60, 860, 1.4) : fig(f < 150 ? "bueckt" : "seite", X + 60 - 190 * sanft(klemme((f - 146) / 12)), 860, 1.4, 14 * sanft(nk) + 62 * haus(klemme((f - 146) / 12)));
  }
};

/* ---- 195 Raum als Tonspur ------------------------------------------------- */
const spurbild = {
  n: 150, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p24t"); svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = weltIn(svg), alle = [...w.querySelectorAll("[data-id]")], [ox, oy] = versatz(w), unten = g => g.map(d => d.getBBox()).reduce((a, b) => { const y = b.y + b.height, x0 = Math.min(a[0], b.x), x1 = Math.max(a[2], b.x + b.width); return [x0, Math.max(a[1], y), x1]; }, [1e9, -1e9, -1e9]);
    // jedes Ding ist ein Balken; was auf einem anderen steht, geht mit ihm hoch und runter
    this.d = alle.map((d, i) => {
      const id = d.dataset.id; let t = viele(w, id); const b = d.getBBox(), mx = b.x + b.width / 2, my = b.y + b.height;
      if (t.length === 1 && !["a", "b", "c"].includes(id)) { const u = alle.slice(0, i).reverse().find(x => { const q = x.getBBox(); return x.dataset.id !== id && !["a", "b", "c"].includes(x.dataset.id) && b.width < q.width && mx > q.x && mx < q.x + q.width && my > q.y && my < q.y + q.height * 0.6; }); if (u) t = [u]; }
      const u = unten(t); return { d, y: u[1], x: (u[0] + u[2]) / 2, wer: ["a", "b", "c"].includes(id), k: 3 + Math.floor(3 * zufall(Math.round(u[0] + u[1]))) };
    });
    this.ox = ox; svg.insertAdjacentHTML("beforeend", "<g></g>"); this.l = svg.lastElementChild;
  },
  zeige(f) {
    const X = mische(-160, 2080, f / this.n), t = f / this.n;
    // ein Abspielstrich läuft durchs Bild; wo er ist, schlagen die Dinge am höchsten aus
    for (const o of this.d) { const nah = Math.exp(-Math.pow((o.x + this.ox - X) / 330, 2)), s = 1 + (0.13 + 0.5 * nah) * Math.pow(Math.sin(Math.PI * o.k * 2 * t), 2) * (o.wer ? 0.16 : 1); o.d.setAttribute("transform", s < 1.0005 ? "" : `translate(0 ${r1(o.y * (1 - s))}) scale(1 ${s.toFixed(3)})`); }
    this.l.innerHTML = X > -60 && X < 1980 ? linie(`M${r1(X)},40V1040`, 6) + viereck([[X - 24, 18], [X + 24, 18], [X + 24, 46], [X, 74], [X - 24, 46]], WEISS, 6) : "";
  }
};

/* ---- 196 Echo als Kopie --------------------------------------------------- */
const echo = {
  n: 190,
  baue(svg) {
    const fels = (p, l) => viereck(p, WEISS, 6) + linie(l, 3.5);
    svg.innerHTML = grund("p24e-r", fels([[-10, -10], [150, -10], [176, 190], [120, 330], [168, 520], [140, 800], [560, 800], [590, 900], [548, 1090], [-10, 1090]], "M30,60l70,40M60,250l60,-20M20,430l90,30M40,640l70,-20M90,880l120,30M300,860l150,20M380,960l110,-10M60,990l130,10") +
      fels([[1930, -10], [1700, -10], [1664, 150], [1720, 330], [1650, 480], [1706, 640], [1640, 830], [1690, 1090], [1930, 1090]], "M1760,80l90,30M1790,270l80,-10M1730,440l110,40M1780,610l90,-20M1720,790l120,30M1770,960l90,10") + "<g></g><g></g><g></g>");
    [this.a, this.z, this.u] = [...svg.children].slice(-3);
  },
  /* Ausrufezeichen, Mitte bei (x, y), Höhe 430·g; jede Kopie hat eine dünnere Linie */
  ruf(x, y, g, w, i) { const l = Math.max(9 - i * 1.6, 3) / g; return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g.toFixed(3)})"><polygon points="-62,-215 62,-215 44,85 -44,85" fill="${i ? WEISS : "url(#p24e-r)"}"${strich(r1(l))}/><rect x="-46" y="125" width="92" height="90" fill="${i ? WEISS : "url(#p24e-r)"}"${strich(r1(l))}/></g>`; },
  zeige(f) {
    // Stationen: abwechselnd rechte und linke Wand, jedes Mal ein Stück kleiner
    const S = [[470, 470, 0.1, 0], [1530, 300, 0.92, 9], [330, 235, 0.62, -9], [1540, 640, 0.42, 7], [700, 700, 0.28, -7], [1520, 850, 0.17, 6]], AB = 14, D = [22, 24, 24, 22, 22]; let t = AB, g = "", u = "";
    for (let i = 0; i < 5; i++) {
      const [a, b] = [S[i], S[i + 1]], q = (f - t) / D[i]; t += D[i] + 3;
      if (q <= 0) break;
      const k = klemme(q), x = mische(a[0], b[0], k), y = mische(a[1], b[1], k) - 70 * Math.sin(Math.PI * k) * (i % 2 ? 1 : 0.5), n = (q - 1) * D[i];
      const druck = n > 0 && n < 10 ? 0.16 * Math.sin(Math.PI * n / 10) : 0; g += this.ruf(x, y, mische(i ? a[2] : 0.1, b[2], i ? k : Math.pow(k, 0.7)) * (1 - druck), mische(a[3], b[3], k) + (q < 1 ? 0 : 0), i);
      u += schlag(n, x + (i % 2 ? -1 : 1) * 105 * b[2], y, 40 * b[2] + 30, 5, i % 2 ? Math.PI * 0.65 : -Math.PI * 0.35, i % 2 ? Math.PI * 1.35 : Math.PI * 0.35);
    }
    this.z.innerHTML = g; this.u.innerHTML = u;
    this.a.innerHTML = f < 10 ? fig("rechts", 380, 780) : f < 34 ? fig("ruft", 380, 780) : f < 140 ? fig("seite", 380, 780) : fig("rechts", 380, 780);
  }
};

/* ---- 198 Kulissenwechsel --------------------------------------------------- */
const kulisse = {
  n: 262,
  baue(svg) {
    const brett = i => viereck([[-320, -470], [320, -470], [320, 0], [-320, 0]], PAPIER, 6) + i + viereck([[-300, 0], [-300, -46], [-256, 0]], "url(#p24k-r)", 4) + viereck([[300, 0], [300, -46], [256, 0]], "url(#p24k-r)", 4);
    // gemalt: Fenster, Regal und Schreibtisch; Baum, Bank und Wege
    let b = kasten4(-270, -420, 190, 170) + linie("M-175,-420V-250M-270,-335H-80", 4) + kasten4(60, -430, 210, 340); for (let r = 0; r < 3; r++) { b += linie(`M60,${-316 + r * 113}H270`, 4); for (let i = 0; i < 6; i++) b += kasten4(72 + i * 32, -404 + r * 113 + (i * 7 + r * 5) % 13, 26, 86 - (i * 7 + r * 5) % 13, (i + r) % 3 ? WEISS : "url(#p24k-r)", 3); } b += kasten4(-280, -150, 270, 22) + linie("M-262,-128V-20M-28,-128V-20", 6) + kasten4(-190, -226, 104, 66) + linie("M-138,-160V-150", 6);
    const krone = (x, y, r) => `<path d="${kurve(Array.from({ length: 11 }, (_, i) => { const a = i * PI2 / 11, q = r * (i % 2 ? 1 : 0.86); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), true)}" fill="${WEISS}"${strich(5)}/>`;
    let p = linie("M-320,-120Q-120,-190 60,-130T320,-150", 4) + kasten4(-196, -190, 32, 130, "url(#p24k-r)") + krone(-180, -290, 118) + linie("M-226,-318q24,-34 54,-30M-150,-250q30,4 44,-22", 3.5) + kasten4(232, -150, 18, 70) + krone(241, -210, 62) + kasten4(-30, -120, 220, 18) + kasten4(-30, -86, 220, 18) + linie("M-4,-68V-30M164,-68V-30M-4,-120V-68M164,-120V-68", 6) + linie("M-290,-40q12,-16 24,0M30,-24q12,-16 24,0M270,-60q12,-16 24,0", 3.5);
    svg.innerHTML = grund("p24k-r", buehne() + `<g class="k"><g></g><g></g></g><g></g><g></g>` + seite("p24k-r"));
    const k = svg.querySelector(".k"); [this.b, this.p] = k.children; this.b.innerHTML = `<g transform="scale(1.25)">${brett(b)}</g>`; this.p.innerHTML = `<g transform="scale(1.25)">${brett(p)}</g>`; this.h = k.nextElementSibling; this.c = this.h.nextElementSibling;
  },
  zeige(f) {
    const V = 9, g = 0.95, Y = BODEN + 34, weg1 = klemme((f - 66) * V, 0, 1180), weg2 = klemme((f - 78) * V, 0, 1180), wip = w => 3 * Math.abs(Math.sin(w / 67 * Math.PI)); let h = "";
    this.b.setAttribute("transform", `translate(${r1(960 - weg1)} ${r1(Y - (weg1 > 0 && weg1 < 1180 ? 10 + wip(weg1) : 0))})`);
    this.p.setAttribute("transform", `translate(${r1(960 + 1180 - weg2)} ${r1(Y - (weg2 > 0 && weg2 < 1180 ? 10 + wip(weg2) : 0))})`);
    this.p.style.display = f >= 78 ? "" : "none"; this.b.style.display = weg1 < 1180 ? "" : "none";
    // eine Person holt das Büro ab, die zweite schiebt den Park herein und geht wieder
    if (f < 62) { const w = klemme((f - 10) * V, 0, 380); if (f > 10) h += w < 380 ? geht(90, 130 + w, Y + 18, g, w) : geht(270, 510, Y + 18, g, 0); } else if (weg1 < 1180) h += geht(270, 510 - weg1, Y + 18, g, weg1);
    const raus = (f - 213) * V; if (f >= 78 && raus < 440) h += raus > 0 ? geht(90, 1410 + raus, Y + 18, g, raus) : geht(270, 1410 + 1180 - weg2, Y + 18, g, weg2);
    this.h.innerHTML = h;
    // vorn spielt jemand einfach weiter
    this.c.innerHTML = fig(f < 70 ? "zeigt" : f < 104 ? "staunt" : f < 150 ? "steht" : f < 206 ? "ratlos" : "zeigt", 930, 955, 1.15);
  }
};

/* ---- 199 Souffleuse -------------------------------------------------------- */
const souffleuse = {
  n: 200,
  baue(svg) {
    const L = [[1180, 850], [1390, 850], [1420, 925], [1110, 925]]; this.L = L;
    svg.innerHTML = grund("p24f-r", `<clipPath id="p24f-c"><path d="M0,0H${W}V925H0Z"/></clipPath>` + buehne() + `<g></g>${viereck(L, WEISS, 5)}<g></g><g clip-path="url(#p24f-c)"><g></g></g><g></g>` + seite("p24f-r"));
    const c = [...svg.children].slice(4); [this.a, , this.k, , this.v] = c.slice(c.findIndex(x => x.tagName === "g" && !x.children.length)); this.arm = svg.querySelector("g[clip-path] g");
    // Arm mit Karte: Hand als Fäustling, der Daumen liegt über der Karte
    this.b = zug([[0, 640], [0, 90]], 88, INK) + zug([[0, 640], [0, 90]], 76, WEISS) + `<ellipse cx="0" cy="52" rx="56" ry="60" fill="${WEISS}"${strich(6)}/><g transform="rotate(-5)">${kasten4(-150, -190, 300, 210, PAPIER, 6)}${zug([[-62, -88], [-16, -40], [70, -142]], 40, INK)}${zug([[-62, -88], [-16, -40], [70, -142]], 27, GRUEN)}</g>` + glied([[-26, 48], [-8, -4]], 30);
  },
  zeige(f) {
    const auf = haus(anteil(f, 56, 12)) * (1 - sanft(anteil(f, 164, 9))), hoch = haus(anteil(f, 68, 18)) - sanft(anteil(f, 146, 16)), L = this.L, w = Math.PI * 0.62 * auf;
    // Klappe dreht sich um die hintere Kante
    const y = mische(925, 850, 0) - 850, k = [L[0], L[1], [L[1][0] + 30 * Math.cos(w), 850 + y * Math.cos(w) - 118 * Math.sin(w)], [L[0][0] - 20 * Math.cos(w), 850 + y * Math.cos(w) - 118 * Math.sin(w)]];
    this.k.innerHTML = auf > 0.01 ? viereck(L, "url(#p24f-r)", 5) + viereck(k, WEISS, 5) : linie("M1250,896h24", 6);
    const winkt = f > 92 && f < 142 ? 5 * Math.sin((f - 92) * 0.38) : 0;
    this.arm.innerHTML = hoch > 0.005 ? `<g transform="translate(1264 ${r1(1150 - 560 * hoch)}) rotate(${r1(winkt)} 0 500)">${this.b}</g>` : "";
    this.v.innerHTML = schlag(f - 173, 1264, 880, 170, 6);
    this.a.innerHTML = f < 26 ? fig("zeigt", 760, 880, 1.25) : f < 78 ? fig("ratlos", 760 + (f > 40 ? 5 * Math.sin(f * 0.5) : 0), 880, 1.25) : f < 118 ? fig("seite", 760, 880, 1.25) : f < 148 ? fig("freude", 760, 880 - 34 * Math.abs(Math.sin((f - 118) / 15 * Math.PI)) * (f < 133 ? 1 : 0), 1.25) : fig("zeigt", 760, 880, 1.25);
  }
};

/* ---- 200 Seilzug ----------------------------------------------------------- */
const seilzug = {
  n: 200,
  baue(svg) {
    const wolke = g => `<path transform="scale(${g})" d="M-130,40H130V-6H84V-46H26V-78H-54V-40H-96V-4H-130Z" fill="${WEISS}"${strich(6 / g)}/>`;
    let s = ""; for (let i = 0; i < 12; i++) { const a = i * PI2 / 12; s += `M${ecken([[96 * Math.cos(a), 96 * Math.sin(a)]])}L${ecken([[132 * Math.cos(a), 132 * Math.sin(a)]])}`; }
    const sonne = viereck(Array.from({ length: 8 }, (_, i) => [78 * Math.cos((i + 0.5) * PI2 / 8), 78 * Math.sin((i + 0.5) * PI2 / 8)]), WEISS, 6) + linie(s, 6);
    const hausbild = (b, h) => { let g = viereck([[-b / 2 - 22, -h], [0, -h - 120], [b / 2 + 22, -h]], "url(#p24z-r)", 6) + kasten4(-b / 2, -h, b, h, WEISS, 6) + kasten4(-30, -104, 60, 104, PAPIER, 5); for (let y = 0; y < Math.floor((h - 130) / 96); y++) for (const x of [-1, 1]) g += kasten4(x * b * 0.27 - 27, -h + 34 + y * 96, 54, 58, PAPIER, 5); return g; };
    const baum = kasten4(-14, -120, 28, 120, "url(#p24z-r)") + viereck([[-84, -110], [84, -110], [0, -250]], WEISS, 6) + viereck([[-64, -190], [64, -190], [0, -320]], WEISS, 6);
    // [Bild, x, Ruhehöhe des Ursprungs, Höhe der Seilpunkte, halber Seilabstand, Beginn]
    this.t = [[wolke(1.15), 560, 260, -20, 90, 8], [sonne, 1010, 270, -70, 40, 18], [wolke(0.85), 1420, 230, -10, 70, 28], [hausbild(250, 330), 620, BODEN + 40, -380, 70, 40], [baum, 900, BODEN + 30, -250, 26, 52], [hausbild(290, 240), 1260, BODEN + 50, -300, 78, 62]].map(q => ({ bild: q[0], x: q[1], y: q[2], o: q[3], d: q[4], ab: q[5] }));
    svg.innerHTML = grund("p24z-r", buehne() + this.t.map(() => "<g></g>").join("") + "<g></g>" + seite("p24z-r"));
    const c = [...svg.children].filter(x => x.tagName === "g" && !x.children.length); this.t.forEach((t, i) => t.g = c[i]); this.u = c[6];
  },
  zeige(f) {
    this.t.forEach((t, i) => {
      const u = anteil(f, t.ab, 26), H0 = t.y + 470; let y = t.y - H0 * (1 - haus(u)), w = 0, x = t.x, seil = true; const nach = f - t.ab - 26; if (nach > 0 && i < 5) w = (i < 3 ? 2.6 : 0) * Math.exp(-nach / 18) * Math.sin(nach * 0.3);
      if (i === 5) {
        // das letzte Haus klemmt: ein Seil hält, es wird gerüttelt, dann fällt alles herunter
        const halt = 330, K = 80, R = 150, n = f - K, q = f - R; if (f >= t.ab) { y = mische(t.y - H0, t.y - halt, sanft(klemme((f - t.ab) / (K - t.ab)))); }
        if (n > 0) { w = 15 * haus(klemme(n / 8)) + 2.2 * Math.exp(-n / 14) * Math.sin(n * 0.8); for (const r of [104, 122, 138]) { const m = f - r; if (m > 0 && m < 12) { y -= 30 * Math.sin(Math.PI * m / 12); w += 5 * Math.sin(m * 1.6) * (1 - m / 12); } } }
        if (q > 0) { const v = klemme(q / 11); y = t.y - halt * (1 - v * v); w = mische(15, 5, v); const l = q - 11; if (l > 0) { y -= 20 * Math.sin(Math.PI * klemme(l / 8)); w = 5 + 3 * Math.exp(-l / 6) * Math.sin(l * 0.9); } this.u.innerHTML = schlag(q - 11, t.x, t.y - 20, 190, 9); } else this.u.innerHTML = "";
      }
      const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180), P = d => [x + d * c - t.o * s, y + d * s + t.o * c], los = i === 5 && f > 150;
      const a = P(-t.d), b = P(t.d); let r = "";
      for (const [e, X, k] of [[a, t.x - t.d, 0], [b, t.x + t.d, 1]]) { const m = f - 150; if (los) { const len = 330 + 240 * klemme(1 - m / 26); if (m < 40) r += kurve([[X, 0], [X + 20 * Math.sin(m * 0.5 + k), len * 0.5 - m * 6], [X + 46 * Math.sin(m * 0.34 + k), Math.max(len - m * 12, 0)]]); } else r += i === 5 && f > 80 && k === 1 ? kurve([[X, 0], [X + 26 + 6 * Math.sin(f * 0.2), e[1] * 0.55], e]) : `M${X},0L${ecken([e])}`; }
      t.g.innerHTML = f >= t.ab ? linie(r, 4) + `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${t.bild}</g>` : "";
    });
  }
};

/* ---- 201 Blick ins Publikum ------------------------------------------------- */
const publikum = {
  n: 240,
  baue(svg) {
    svg.innerHTML = szene("p24-flur", "p24b") + "<g></g><g></g>"; svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path")); [this.p, this.a] = [...svg.children].slice(-2);
    const w = weltIn(svg), b = ding(w, "drucker").getBBox(), o = versatz(w); this.d = [b.x + b.width * 0.42 + o[0], b.y + b.height * 0.42 + o[1]];
  },
  zeige(f) {
    // solange die Figur in die Kamera schaut, steht alles andere still
    const HALT = 104, LOS = 184, z = f < HALT ? f : f < LOS ? HALT : f - (LOS - HALT), Y = 690, X0 = 640, V = 4.6, STOP = 74, x = X0 + V * Math.min(f, STOP); let g = "";
    for (let i = 0; i < 26; i++) {
      const ab = 34 + i * 4.3, n = z - ab; if (n < 0) continue;
      const q = klemme(n / 26), zx = this.d[0] + 40 + 250 * (zufall(i + 3) - 0.3) + i * 3, zy = this.d[1] + 130 + 150 * zufall(i + 31), px = mische(this.d[0], zx, q), py = mische(this.d[1], zy, q) - 4 * (110 + 90 * zufall(i)) * q * (1 - q);
      g += `<g transform="translate(${r1(px)} ${r1(py)})">${q < 1 ? blatt(i * 1.3 + q * 2, 1.05 + 4 * (1 - q) * Math.cos(i + q * 5) * q, 0.8) : blatt(i * 1.3 + 2, 1.05, 0.8)}</g>`;
    }
    this.p.innerHTML = g; const weit = f < STOP ? V * f : V * Math.max(f - 196, 0), X = f < STOP ? x : x + weit;
    this.a.innerHTML = f < STOP ? geht(90, X, Y, 0.92, weit) : f < 86 ? fig("rechts", X, Y, 0.92) : f < HALT ? fig("seite", X, Y, 0.92) : f < 130 ? fig("steht", X, Y, 0.92) : f < 135 ? fig("zu", X, Y, 0.92) : f < 150 ? fig("steht", X, Y, 0.92) : f < LOS ? fig("zuckt", X, Y, 0.92) : f < 196 ? fig("rechts", X, Y, 0.92) : X > 1700 ? "" : geht(90, X, Y, 0.92, weit);
  }
};

/* ---- 202 Aus der Rolle ------------------------------------------------------ */
const rolle = {
  n: 190, vorlage: { bild: "buero", motiv: "regal" },
  baue(svg, v, o) {
    svg.innerHTML = `<defs>${RASTER("p24r-r")}</defs>` + szene(o.bild, "p24r"); svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = weltIn(svg), d = this.d = viele(svg, o.motiv)[0], b = this.b = d.getBBox(); this.mx = b.x + b.width / 2; this.my = b.y + b.height;
    const [ox, oy] = versatz(w), oben = Math.max(b.y, -oy), h = this.my - oben; this.g = klemme(h * 0.84 / 345, 0.24, 1.3);
    // dahinter: jemand mit Klemmbrett; davor fällt das Ding wie eine Kulisse nach vorn
    this.p = neu(w, "", d); this.r = neu(w, "", null); this.kb = teil("p24-klemmbrett", "p24r-r"); this.w = w; this.folgt = d.nextSibling;
    svg.insertAdjacentHTML("beforeend", "<g></g>"); this.k = svg.lastElementChild;
  },
  klappe(auf) {
    const st = (n, y, s) => { let g = kasten4(-330, y, 660, 74, WEISS, 7); for (let i = 0; i < n; i++) { const x = -330 + i * 132 + 20; g += `<polygon points="${ecken([[x + (s ? 44 : 0), y], [x + 62 + (s ? 44 : 0), y], [x + 62 + (s ? 0 : 44), y + 74], [x + (s ? 0 : 44), y + 74]])}" fill="${INK}"/>`; } return g; };
    return kasten4(-330, -120, 660, 380, WEISS, 7) + linie("M-280,-40H280M-280,60H280M-280,160H60M-20,-40V60M120,-40V60", 5) + st(5, -194, 0) + `<g transform="rotate(${r1(-auf)} -330 -194)">${st(5, -268, 1)}</g>` + `<circle cx="-300" cy="-194" r="13" fill="${WEISS}"${strich(6)}/>`;
  },
  zeige(f) {
    const b = this.b, T = 26, K = 140, q = klemme((f - T) / 13), l = f - T - 13, da = f >= T && f < K, zitter = f > 12 && f < T ? 1.6 * Math.sin(f * 2.1) * anteil(f, 12, 10) : 0;
    let s = da ? Math.cos(Math.PI * 0.6 * Math.pow(q, 2.2)) : 1; if (l > 0 && da) s += 0.1 * Math.exp(-l / 5) * Math.abs(Math.sin(l * 0.7)); const u = klemme((f - K - 2) / 14), nach = f >= K + 2 && f < K + 16 ? 2.2 * (1 - u) * Math.sin(f * 1.1) : 0;
    // liegt es, sieht man die Rückseite: ein Brett mit Latten
    const rueck = s < 0; this.d.style.display = rueck ? "none" : ""; if (da && q > 0.35) { if (this.d.nextSibling) this.w.append(this.d); } else if (this.d.nextSibling !== this.folgt) this.w.insertBefore(this.d, this.folgt);
    this.d.setAttribute("transform", s === 1 && !zitter && !nach ? "" : `translate(${r1(this.mx)} ${r1(this.my)}) rotate(${r1(zitter + nach)}) scale(1 ${s.toFixed(3)}) translate(${r1(-this.mx)} ${r1(-this.my)})`);
    if (rueck) { const h = b.height * -s, p = [[b.x, this.my], [b.x + b.width, this.my], [b.x + b.width + h * 0.12, this.my + h], [b.x - h * 0.12, this.my + h]]; this.r.innerHTML = viereck(p, WEISS, 4) + linie(`M${ecken([p[0]])}L${ecken([p[2]])}M${ecken([p[1]])}L${ecken([p[3]])}`, 4) + schlag(l, this.mx, this.my + h * 0.6, b.width * 0.62, 9, 0, Math.PI); this.w.append(this.r); } else this.r.innerHTML = "";
    const g = this.g; this.p.innerHTML = da && q > 0.2 ? `<g transform="translate(${r1(this.mx)} ${r1(this.my - 12 * g)}) scale(${g.toFixed(3)})">${SPUR["p24-posen"][MASS["p24-posen"][f < 62 ? "staunt" : f < 84 ? "steht" : "ruft"]]}<g transform="translate(-34 -96) rotate(-8) scale(.52)">${this.kb}</g></g>` : "";
    // Klappe von unten herein, Schlag, Schnitt, wieder hinaus
    const rein = haus(anteil(f, 104, 16)), raus = sanft(anteil(f, 154, 16)), zu = klemme((f - K + 5) / 5), Y = 1400 - 820 * rein + 900 * raus;
    this.k.innerHTML = f >= 104 && f < 170 ? `<g transform="translate(960 ${r1(Y)})">${this.klappe(24 * (1 - zu * zu))}</g>` + schlag(f - K, 960, Y - 230, 370, 11) : "";
  }
};

/* ---- 209 Gegenstand erhalten ------------------------------------------------ */
const fund = {
  n: 150, varianten: { ordner: "Ordner", laptop: "Laptop", tasse: "Tasse" },
  baue(svg, v) {
    svg.innerHTML = grund("p24g-r", `${linie("M260,870H1660", 5)}<g></g><g></g><g transform="translate(1250 800) scale(1.05)">${teil("p24-karton", "p24g-r")}</g><g></g>`);
    [this.s, this.a, , this.d] = [...svg.children].slice(3); this.w = v || "ordner"; this.t = teil("p24-" + this.w, "p24g-r").replace(/fill="#fff(fff)?"/gi, `fill="${GRUEN}"`);
    this.d.innerHTML = this.t; const b = this.d.getBBox(); this.m = [b.x + b.width / 2, b.y + b.height / 2]; this.g = { ordner: 0.56, laptop: 0.9, tasse: 0.8 }[this.w];
  },
  zeige(f) {
    const F = 30, q = klemme((f - F) / 15), Z = [960, 262], S = [1270, 740], k = haus(q), x = mische(S[0], Z[0], k), y = mische(S[1], Z[1], k) - 60 * Math.sin(Math.PI * q);
    this.d.style.display = f >= F ? "" : "none"; this.d.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) scale(${(this.g * mische(0.35, 1, k)).toFixed(3)}) translate(${r1(-this.m[0])} ${r1(-this.m[1])})`);
    this.a.innerHTML = f < 10 ? fig("rechts", 960, 860, 1.3) : f < F ? fig("bueckt", 960 + 30 * sanft(anteil(f, 10, 8)), 860, 1.3, 12 * sanft(anteil(f, 10, 8))) : f < F + 8 ? fig("staunt", 960, 860, 1.3) : fig("freude", 960, 860, 1.3);
    // die Strahlen drehen sich ruckweise, alles andere steht wie angehalten
    const n = f - F - 14; let d = ""; if (n >= 0) { const l = haus(klemme(n / 10)), w = Math.floor(n / 7) * PI2 / 64; for (let i = 0; i < 16; i++) { const a = i * PI2 / 16 + w, r0 = 146, r1x = r0 + (i % 2 ? 56 : 108) * l; const p = [[Z[0] + r0 * Math.cos(a), Z[1] + r0 * Math.sin(a)], [Z[0] + r1x * Math.cos(a), Z[1] + r1x * Math.sin(a)]]; if (p[1][1] < Z[1] + 150) d += `M${ecken([p[0]])}L${ecken([p[1]])}`; } }
    this.s.innerHTML = linie(d, 8);
  }
};

Object.assign(EFFEKTE, { p24schall: schall, p24stumm: stumm, p24spur: spurbild, p24echo: echo, p24kulisse: kulisse, p24souffleuse: souffleuse, p24seilzug: seilzug, p24publikum: publikum, p24rolle: rolle, p24fund: fund });
}
