/* Paket 21: Zeit und Schnitt. Bauweise siehe pipeline/LIESMICH.md. */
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
/* Figur in einer Haltung, Fußpunkt bei (x, y), Größe g, geneigt um w Grad */
const fig = (k, x, y, g = 1, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g})">${SPUR["p21-posen"][MASS["p21-posen"][k]]}</g>`;
/* gehende Figur: weit = zurückgelegter Weg in Bildpunkten, damit die Füße nicht rutschen; nach 90 rechts oder 270 links */
const geht = (nach, x, y, g, weit) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g})">${SPUR["p21-gang" + nach][Math.floor(Math.abs(weit) / (140.8 * g) * 12) % 12]}</g>`;
const kasten4 = (x, y, b, h, f = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${f}"${strich(w)}/>`;
const viereck = (p, f = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${f}"${strich(w)}/>`;
/* Schlagstriche rund um einen Punkt, wachsen in 8 Bildern */
const schlag = (n, x, y, r = 60, m = 7, von = Math.PI, bis = PI2) => { if (n < 0 || n >= 8) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - 1), q = r + n * 8; d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + 34) * Math.cos(a), y + (q + 34) * Math.sin(a)]])}`; } return linie(d, 6); };
/* Regieklappe von vorn, Mitte bei (0, 0), auf = Öffnung in Grad */
function klappe(auf) {
    const st = (n, y, s) => { let g = kasten4(-330, y, 660, 74, WEISS, 7); for (let i = 0; i < n; i++) { const x = -330 + i * 132 + 20; g += `<polygon points="${ecken([[x + (s ? 44 : 0), y], [x + 62 + (s ? 44 : 0), y], [x + 62 + (s ? 0 : 44), y + 74], [x + (s ? 0 : 44), y + 74]])}" fill="${INK}"/>`; } return g; };
    return kasten4(-330, -120, 660, 380, WEISS, 7) + linie("M-280,-40H280M-280,60H280M-280,160H60M-20,-40V60M120,-40V60", 5) + st(5, -194, 0) + `<g transform="rotate(${r1(-auf)} -330 -194)">${st(5, -268, 1)}</g>` + `<circle cx="-300" cy="-194" r="13" fill="${WEISS}"${strich(6)}/>`;
  }

/* Dinge einer Szene, die sich gemeinsam bewegen: Was auf einem anderen steht oder sitzt, gehört dazu. y ist der Fußpunkt. */
function verbaende(w) {
  const alle = [...w.querySelectorAll("[data-id]")], wer = d => ["a", "b", "c"].includes(d.dataset.id), k = new Map(), v = [], box = new Map(alle.map(d => [d, d.getBBox()]));
  alle.forEach((d, i) => {
    const b = box.get(d), mx = b.x + b.width / 2, my = b.y + b.height;
    let t = k.get(d.dataset.id);
    if (!t && !wer(d)) { const u = alle.slice(0, i).reverse().find(x => { const q = box.get(x); return !wer(x) && b.width < q.width && mx > q.x && mx < q.x + q.width && my > q.y && my < q.y + q.height * 0.6; }); if (u) t = k.get(u.dataset.id); }
    if (!t) { t = { d: [], id: d.dataset.id, x0: 1e9, x1: -1e9, y: -1e9, y0: 1e9, wer: wer(d) }; v.push(t); }
    k.set(d.dataset.id, t); t.d.push(d); t.x0 = Math.min(t.x0, b.x); t.x1 = Math.max(t.x1, b.x + b.width); t.y = Math.max(t.y, my); t.y0 = Math.min(t.y0, b.y);
  });
  v.forEach(t => t.x = (t.x0 + t.x1) / 2); return { v, von: id => k.get(id) };
}
const lege = (t, tr) => t.d.forEach(d => d.setAttribute("transform", tr));
const offen = svg => svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
const ordnerstapel = (x, y, m, w = 0) => { let g = ""; for (let i = 0; i < m; i++) { const s = Math.sin(w * Math.PI / 180) * i * 30; g += `<g transform="translate(${r1(x + s)} ${r1(y - i * 30)}) rotate(${r1(w)})">${mappe(i)}</g>`; } return g; };
let MUSTER = "";
const mappe = i => kasten4(-66 + (i * 5) % 9 - 4, -30, 132, 30, i % 2 ? `url(#${MUSTER})` : WEISS, 5) + linie(`M${-46 + (i * 5) % 9},-15h30`, 4);

/* ---- 154 Nachbilder ------------------------------------------------------ */
const nachbild = {
  n: 170, vorlage: { bild: "p21-platz", motiv: "a" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p21n"); offen(svg);
    const w = weltIn(svg), d = this.d = viele(svg, o.motiv), b = d.map(x => x.getBBox()), p = platteVon(w), x0 = Math.min(...b.map(q => q.x)), x1 = Math.max(...b.map(q => q.x + q.width)), y1 = Math.max(...b.map(q => q.y + q.height)), y0 = Math.min(...b.map(q => q.y)), [ox, oy] = versatz(w);
    const mx = (x0 + x1) / 2, re = 1860 - ox - (x1 - x0) / 2, li = 60 - ox + (x1 - x0) / 2; this.h = Math.min(300, Math.max(70, y0 + oy - 30));
    // Sprung zur freieren Seite, waagerecht im Bild
    const pr = Math.max(...p.map(q => q[0])), pl = Math.min(...p.map(q => q[0])); this.x = pr - mx > mx - pl ? Math.min(0.72 * (pr - mx), re - mx, 760) : -Math.min(0.72 * (mx - pl), mx - li, 760);
    // Umrisse: dieselbe Zeichnung ohne Flächen, je älter desto dünner
    this.k = Array.from({ length: 7 }, (_, i) => { const g = neu(w, d.map(q => q.outerHTML).join(""), d[0]); g.querySelectorAll("[fill]").forEach(e => { if (e.getAttribute("fill") !== "none") e.setAttribute("fill", "none"); }); g.querySelectorAll("[data-id]").forEach(e => e.removeAttribute("data-id")); return g; });
  },
  ort(f) { const t = klemme(f / 44), u = mische(t, sanft(t), 0.35); return [this.x * u, -4 * this.h * u * (1 - u)]; },
  zeige(f) {
    // hin, warten bis die Bilder nacheinander aufgeholt haben, zurück
    const hin = f < 88, s = hin ? f - 14 : f - 94, um = q => { const [x, y] = this.ort(q); return hin ? [x, y] : [this.x - x, y]; }, [x, y] = um(s), nach = s - 44, st = nach > 0 && nach < 9 ? 1 - 0.09 * Math.sin(Math.PI * nach / 9) : 1;
    const b = this.b ??= (() => { const q = this.d[this.d.length - 1].getBBox(); return q.y + q.height; })(), t = (x, y, s = 1) => Math.abs(x) + Math.abs(y) < 0.05 && s === 1 ? "" : `translate(${r1(x)} ${r1(y + b * (1 - s))}) scale(1 ${s.toFixed(3)})`;
    this.d.forEach(d => d.setAttribute("transform", t(x, y, st)));
    this.k.forEach((g, i) => { const ab = i * 6.3, da = s > ab + 3 && s < 48 + i * 3.4; g.style.display = da ? "" : "none"; const [kx, ky] = um(ab); g.setAttribute("transform", t(kx, ky)); });
  }
};

/* ---- 155 Zeitschleife ----------------------------------------------------- */
const schleife = {
  n: 230,
  baue(svg) {
    svg.innerHTML = grund("p21-r-schleife", linie("M0,860H1920", 5) + `<g transform="translate(1480 640) scale(1.35)">${teil("p21-tisch", "p21-r-schleife")}</g><g></g><g></g><g></g>`); [this.b, this.a, this.z] = [...svg.children].slice(-3);
  },
  zeige(f) {
    const L = 60, r = Math.min(Math.floor(f / L), 2), t = f - r * L, V = 13, letzte = r === 2;
    // dreimal dasselbe: hereinkommen, vorbeigehen, das Bild an der Wand kippt; beim dritten Mal bleibt die Figur vorher stehen
    const halt = letzte && t >= 24, x = 190 + V * (halt ? 24 : t), k = t - 40, w = k > 0 ? 13 * (1 - Math.exp(-k / 7) * Math.cos(k * 0.5)) : 0;
    this.b.innerHTML = `<g transform="translate(860 190) rotate(${r1(w)} -120 0)">${linie("M0,-34L-120,0M0,-34L120,0", 4)}${kasten4(-150, 0, 300, 220, WEISS, 7)}${kasten4(-122, 28, 244, 164, PAPIER, 4)}${viereck([[-110, 180], [-30, 80], [22, 140], [58, 104], [112, 180]], "url(#p21-r-schleife)", 4)}</g>` + schlag(k, 860, 180, 190, 7);
    this.a.innerHTML = halt ? fig(t < 58 ? "rechts" : t < 82 ? "seite" : t < 104 ? "steht" : "zuckt", x, 860, 1.4) : geht(90, x, 860, 1.4, V * t);
    // drei Marken oben zählen mit
    let z = ""; for (let i = 0; i < 3; i++) z += kasten4(80 + i * 66, 70, 44, 44, i <= r ? INK : WEISS, 5); this.z.innerHTML = z;
  }
};

/* ---- 156 Zwei Geschwindigkeiten ------------------------------------------- */
const tempo = {
  n: 200,
  baue(svg) {
    const raum = `${linie("M-10,860H970", 5)}<g transform="translate(700 700) scale(1.05)">${teil("p21-tisch", "p21-r-tempo")}</g><g></g><g></g><g></g>`;
    svg.innerHTML = grund("p21-r-tempo", `<clipPath id="p21-l"><rect width="960" height="${H}"/></clipPath><g clip-path="url(#p21-l)">${raum}</g><g transform="translate(960 0)"><g clip-path="url(#p21-l)">${raum}</g></g>` + linie(`M960,-10V${H + 10}`, 12));
    this.s = [svg.querySelectorAll("g[clip-path]")[0], svg.querySelectorAll("g[clip-path]")[1]].map(g => [...g.children].slice(-3));
  },
  haelfte(g, t) {
    // t in Runden: einmal hin mit einer Mappe, ablegen, leer zurück
    const r = Math.floor(t), u = t - r, hin = u < 0.5, q = sanft((hin ? u : 1 - u) * 2), S = 410, x = 170 + S * q, weit = S * (hin ? q : 2 - q), still = q > 0.995 || q < 0.004, m = Math.min(r + (hin ? 0 : 1), 9);
    const uhr = t * 2, st = (a, l, w) => linie(`M480,190L${ecken([[480 + l * Math.sin(a), 190 - l * Math.cos(a)]])}`, w);
    g[0].innerHTML = kasten4(390, 100, 180, 180, WEISS, 6) + [0, 1, 2, 3].map(i => linie(`M${ecken([[480 + 76 * Math.sin(i * PI2 / 4), 190 - 76 * Math.cos(i * PI2 / 4)]])}L${ecken([[480 + 62 * Math.sin(i * PI2 / 4), 190 - 62 * Math.cos(i * PI2 / 4)]])}`, 6)).join("") + st(uhr * PI2 / 12 + 1, 40, 9) + st(uhr * PI2 + 0.4, 62, 6);
    g[1].innerHTML = ordnerstapel(765, 748, m); g[2].innerHTML = (hin ? geht(90, x, 860, 1.05, weit) : geht(270, x, 860, 1.05, weit)) + (hin ? `<g transform="translate(${r1(x + 4)} ${r1(860 - 372 - 3 * Math.abs(Math.sin(weit / 47)))})">${mappe(r)}</g>` : "");
  },
  zeige(f) { MUSTER = "p21-r-tempo"; const t = klemme((f - 8) / 176); this.haelfte(this.s[0], 7 * t + 0.0001); this.haelfte(this.s[1], 0.42 * t + 0.0001); }
};

/* ---- 208 Neues Leben -------------------------------------------------------- */
const leben = {
  n: 265,
  baue(svg) {
    svg.innerHTML = grund("p21-r-leben", `<g></g><g></g><path d="M-10,720H820V1090H-10Z" fill="${WEISS}"${strich(6)}/><path d="M1130,720H1930V1090H1130Z" fill="${WEISS}"${strich(6)}/>${linie("M-10,760H820M1130,760H1930", 3.5)}${Array.from({ length: 16 }, (_, i) => linie(i < 7 ? `M${i * 118 + 40},720v40` : `M${1130 + (i - 7) * 118 + 60},720v40`, 3.5)).join("")}<g></g><g></g>`);
    [this.a, this.h, , , , ...this.r] = [...svg.children].slice(2); [this.v, this.w] = [...svg.children].slice(-2); this.fahne = linie("M1700,720V430", 9);
  },
  kopf: (x, y, da) => `<circle cx="${x}" cy="${y}" r="27" fill="${WEISS}"${strich(5)}/>` + (da ? linie(`M${x - 9},${y - 5}h.1M${x + 9},${y - 5}h.1`, 8) + linie(`M${x - 11},${y + 8}q11,10 22,0`, 4) : linie(`M${x - 13},${y - 13}l26,26M${x + 13},${y - 13}l-26,26`, 5)),
  zeige(f) {
    const V = 16, g = 1.1, R = 78, zwei = f >= R + 8, Y = 720; let a = "", v = "", x;
    if (!zwei) {
      // erster Versuch: weiterlaufen, über der Lücke stehen, fallen
      const t = f - 10; x = 220 + V * klemme(t, 0, 46); const F = 46;
      a = t <= 0 ? fig("rechts", 220, Y, g) : t < F ? geht(90, x, Y, g, V * t) : t < F + 9 ? fig("staunt", x + 8, Y, g) : fig("staunt", x + 8, Y + 1.9 * Math.pow(t - F - 9, 2) + 4 * (t - F - 9), g, (t - F - 9) * 2);
    } else {
      const t = f - R - 8, K = 26, W0 = 60; x = 220 + V * klemme(t - W0, 0, 130);
      // zweiter Versuch: das Brett liegt schon bereit, es kippt über die Lücke
      const k = klemme((t - K) / 14), l = t - K - 14, wk = 90 * k * k - (l > 0 ? 5 * Math.exp(-l / 4) * Math.abs(Math.sin(l * 0.6)) : 0);
      v = `<g transform="translate(790 ${Y}) rotate(${r1(wk)})">${kasten4(-24, -390, 24, 390, "url(#p21-r-leben)", 5)}</g>` + schlag(l, 1160, Y - 10, 40, 6);
      const ziel = x >= 1560; x = Math.min(x, 1560); const oben = x > 770 && x < 1185 ? -24 : 0;
      a = t < 12 ? fig("rechts", 220, Y, g) : t < W0 - 4 ? fig(t < K - 2 ? "denkt" : "ruft", 220, Y, g) : t < W0 ? fig("rechts", 220, Y, g) : ziel ? fig("freude", 1560, Y - 30 * Math.abs(Math.sin((t - W0 - 84) * 0.21)) * (t < W0 + 114 ? 1 : 0), g) : geht(90, x, Y + oben, g, x - 220);
    }
    const gr = zwei && x >= 1560; this.a.innerHTML = this.fahne + viereck([[1700, 432], [1838, 478], [1700, 524]], gr ? GRUEN : WEISS, 6); this.h.innerHTML = a; this.v.innerHTML = v;
    let k = ""; for (let i = 0; i < 3; i++) k += this.kopf(90 + i * 74, 90, !(i === 2 && f >= 74));
    // der Raum setzt sich zurück: Streifen klappen zu und wieder auf
    let s = ""; for (let i = 0; i < 12; i++) { const u = klemme((f - R - 1 - i * 0.35) / 6), z = klemme((f - R - 9 - i * 0.35) / 6), b = 160 * (sanft(u) - sanft(z)); if (b > 1) s += kasten4(i * 160 + 80 - b / 2, -10, b, H + 20, i % 2 ? "url(#p21-r-leben)" : WEISS, 4); }
    this.w.innerHTML = k + s;
  }
};

/* ---- 211 Regieklappe -------------------------------------------------------- */
const klappenwechsel = {
  n: 270,
  baue(svg) { svg.innerHTML = grund("p21-r-klappenwechsel", linie("M0,860H1920", 5) + `<g transform="translate(1520 640) scale(1.35)">${teil("p21-tisch", "p21-r-klappenwechsel")}</g><g></g><g></g>`); [this.a, this.k] = [...svg.children].slice(-2); },
  zeige(f) {
    MUSTER = "p21-r-klappenwechsel";
    const K = 124, S = K + 14, zwei = f >= S, V = 9, g = 1.25, Y = 860, KOPF = 445; let a = "";
    if (!zwei) {
      // erster Verlauf: zu viele Mappen, der Turm kippt
      const t = f, x = 220 + V * klemme(t - 6, 0, 52), w = t < 58 ? 5 * Math.sin(t * 0.2) * klemme(t / 40) : 0, q = t - 58;
      a = t < 6 ? fig("rechts", 220, Y, g) : q < 0 ? geht(90, x, Y, g, x - 220) : fig(q < 26 ? "seite" : "ratlos", x, Y, g);
      if (q < 0) a += ordnerstapel(x + 6, Y - KOPF, 9, w);
      else for (let i = 0; i < 9; i++) { const n = q - (8 - i) * 1.1, u = klemme(n / 18), l = n - 18, zx = x + 150 + i * 46 + 60 * zufall(i), zy = Y + 26 + 34 * zufall(i + 9) - (i % 3) * 16, y0 = Y - KOPF - i * 30; a += `<g transform="translate(${r1(mische(x + 6, zx, u))} ${r1(n <= 0 ? y0 : mische(y0, zy, u * u) - (l > 0 ? 22 * Math.sin(Math.PI * klemme(l / 8)) : 0) - 90 * Math.sin(Math.PI * u))}) rotate(${r1((zufall(i + 4) - 0.5) * 40 + 200 * u * (i % 2 ? 1 : -1) - 200 * (i % 2 ? 1 : -1) * (u >= 1 ? 1 : 0))})">${mappe(i)}</g>`; }
    } else {
      // zweiter Verlauf: wenige Mappen, sie kommen an
      const t = f - S - 16, x = 220 + 12 * klemme(t, 0, 78), an = t >= 78, n = t - 82;
      a = t <= 0 ? fig("rechts", 220, Y, g) : an ? fig(t < 90 ? "ruft" : "freude", x, Y, g) : geht(90, x, Y, g, x - 220);
      if (n < 0) a += ordnerstapel(x + 6, Y - KOPF, 3, t > 0 ? 1.5 * Math.sin(t * 0.2) : 0);
      else { const u = klemme(n / 10); a += ordnerstapel(mische(x + 6, 1560, u), mische(Y - KOPF, 704, u) - 110 * Math.sin(Math.PI * u), 3); }
    }
    this.a.innerHTML = a;
    const rein = haus(anteil(f, K - 18, 16)), raus = sanft(anteil(f, S + 8, 12)), zu = klemme((f - S + 5) / 5);
    this.k.innerHTML = f >= K - 18 && f < S + 20 ? `<g transform="translate(960 ${r1(1400 - 850 * rein + 900 * raus)}) scale(1.15)">${klappe(24 * (1 - zu * zu))}</g>` + schlag(f - S, 960, 300, 430, 11) : "";
  }
};

/* ---- 212 Daumenkino ---------------------------------------------------------- */
const daumenkino = {
  n: 210,
  baue(svg) {
    svg.innerHTML = grund("p21-r-daumenkino", `<clipPath id="p21-d"><rect x="452" y="172" width="916" height="636"/></clipPath><g></g><g clip-path="url(#p21-d)"><g></g></g><g></g><g></g>`); [this.s, , this.f, this.h] = [...svg.children].slice(3); this.b = svg.querySelector("g[clip-path] g");
    // große Hand von rechts, der Daumen liegt auf der Blattkante
    this.hand = [0, 1, 2].map(i => glied([[1650, 640 + i * 62], [1512, 650 + i * 58]], 52)).join("") + zug([[1980, 700], [1640, 700]], 172, INK) + `<circle cx="1640" cy="700" r="86" fill="${INK}"/>` + zug([[1980, 700], [1640, 700]], 160, WEISS) + `<circle cx="1640" cy="700" r="80" fill="${WEISS}"/>`;
  },
  zeige(f) {
    // Blätter laufen an, werden schnell, bleiben wieder liegen
    const N = 44, AB = 16, u = klemme((f - AB) / 156), s = Math.min(Math.floor(N * mische(u, sanft(u), 0.6)), N), lauf = u > 0 && u < 1;
    let p = ""; const rest = Math.ceil((N - s) / 11), weg1 = Math.floor(s / 11);
    for (let i = rest; i >= 0; i--) p += kasten4(450 + i * 13, 170 + i * 13, 920, 640, WEISS, 4); for (let i = weg1; i > 0; i--) p += `<path d="M450,170l${-i * 13},${-i * 8}V${r1(810 - i * 8)}L450,810Z" fill="${WEISS}"${strich(3.5)}/>`; this.s.innerHTML = p + kasten4(450, 170, 920, 640, WEISS, 5);
    // jedes Blatt eine Zeichnung: anlaufen, springen, landen, winken
    const g = 1.12, Y = 742, SP = 16, x = 560 + (s < 34 ? s * 17 : 34 * 17); let b = linie("M430,742H1390", 5) + kasten4(846, 640, 90, 102, "url(#p21-r-daumenkino)", 5);
    b += s < SP - 3 ? geht(90, x, Y, g, s * 24) : s < SP + 14 ? (() => { const t = (s - SP + 3) / 17; return fig("froh", x, Y - 4 * 185 * t * (1 - t), g, 4 * Math.sin(t * 6)); })() : s < 34 ? geht(90, x, Y, g, s * 24) : s < N - 1 ? fig(s % 4 < 2 ? "winkt" : "froh", x, Y, g) : fig("freude", x, Y, g);
    this.b.innerHTML = b;
    // Fächer an der rechten Kante: Blattkanten, die unter dem Daumen hervorschnellen
    let e = ""; if (lauf) for (let i = 0; i < 4; i++) { const t = ((f * 0.34 + i / 4) % 1), q = 1370 + 96 * Math.sin(Math.PI * t), h = 54 * Math.sin(Math.PI * t); e += `<path d="M1370,170Q${r1(1400 + 40 * t)},${r1(170 - h * 0.4)} ${r1(q)},${r1(170 - h)}V${r1(810 - h * 0.8)}Q${r1(1400 + 40 * t)},${r1(810 - h * 0.3)} 1370,810Z" fill="${WEISS}"${strich(3.5)}/>`; }
    this.f.innerHTML = e;
    const w = lauf ? 4 * Math.sin(f * 0.9) : 0; this.h.innerHTML = `<g transform="translate(${r1(w)} 0)">${this.hand}${finger3([[1660, 668], [1530, 588 + w], [1396, 604]], 62)}<circle cx="1672" cy="682" r="37" fill="${WEISS}"/></g>`;
  }
};

/* ---- 247 Zeitlupen-Wiederholung ------------------------------------------------ */
const zeitlupe = {
  n: 280,
  baue(svg) { svg.innerHTML = grund("p21-r-zeitlupe", "<g></g><g></g>"); [this.a, this.r] = [...svg.children].slice(-2); },
  /* offener Korb von schräg oben, dieselbe Form wie in der Wiederholung; hinten = Innenseite, sonst Vorderwand */
  korb: hinten => hinten ? viereck([[1300, 706], [1330, 672], [1454, 672], [1484, 706]], "url(#p21-r-zeitlupe)", 6) : viereck([[1300, 706], [1484, 706], [1462, 874], [1322, 874]], WEISS, 6) + linie("M1302,722H1482M1346,722L1358,874M1378,722L1382,874M1408,722L1404,874M1440,722L1428,874", 4),
  /* zerknülltes Blatt, Halbmesser r */
  ball: (x, y, r, w) => { const p = Array.from({ length: 9 }, (_, i) => { const a = i * PI2 / 9, q = r * (0.82 + 0.3 * zufall(i + 2)); return [q * Math.cos(a), q * Math.sin(a)]; }); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${viereck(p, WEISS, 6)}${linie(`M${ecken([p[0]])}L${r1(-r * 0.2)},${r1(r * 0.1)}L${ecken([p[4]])}M${r1(-r * 0.2)},${r1(r * 0.1)}L${ecken([p[6]])}M${ecken([p[2]])}L${r1(r * 0.2)},${r1(r * 0.3)}`, 3.5)}</g>`; },
  /* ein Wurf von vorn, u von 0 bis 1 */
  vorn(u, wer) {
    const vorn = this.korb(false), hinten = this.korb(true), x = mische(610, 1392, u), y = mische(454, 690, u) - 4 * 300 * u * (1 - u), ein = u > 0.93;
    return linie("M0,860H1920", 5) + fig(wer, 470, 860, 1.4) + hinten + (u >= 1 ? "" : u <= 0 && wer === "rechts" ? this.ball(556, 748, 30, 0) : ein ? this.ball(1392, mische(652, 760, (u - 0.93) / 0.07), 30, u * 500) : "") + vorn + (ein || (u <= 0 && wer === "rechts") ? "" : this.ball(x, y, 30, u * 500));
  },
  zeige(f) {
    const A = 60, B = 124, C = 184, E = 244; let g = "", z = "";
    if (f < A) { const u = klemme((f - 10) / 26); g = u >= 1 ? this.vorn(1, f < 44 ? "seite" : "freude") : this.vorn(u, f < 6 ? "rechts" : "ruft"); }
    else if (f < B) { // nah an der Hand: das Blatt löst sich
      const u = (f - A) / (B - A); g = `<g transform="translate(-900 -760) scale(2.6)">${this.vorn(0.2 * Math.pow(u, 1.5), "ruft")}</g>`; }
    else if (f < C) { // von oben in den Korb
      const u = (f - B) / (C - B), Q = (s, y = 0) => [[-s, -s], [s, -s], [s, s], [-s, s]].map(p => [960 + p[0], 540 + p[1] + y]); let d = ""; for (let i = -6; i < 9; i++) d += `M${i * 260},0L${i * 260 - 300},1080`;
      g = linie(d, 3) + viereck(Q(330), WEISS, 8) + viereck(Q(290), "url(#p21-r-zeitlupe)", 6) + viereck(Q(200), WEISS, 5) + linie([0, 1, 2, 3].map(i => `M${ecken([Q(290)[i]])}L${ecken([Q(200)[i]])}`).join(""), 5) + this.ball(mische(300, 960, sanft(u)), mische(180, 540, sanft(u)) - 120 * Math.sin(Math.PI * u), mische(250, 88, u), u * 130); }
    else if (f < E) { // tief hinter dem Korb: die Figur ganz klein, das Blatt kommt näher
      const u = (f - C) / (E - C); g = linie("M0,600H1920", 4) + fig(u < 0.55 ? "steht" : "staunt", 760, 640, 0.62) + this.ball(mische(800, 1000, u), mische(470, 660, u) - 4 * 230 * u * (1 - u), mische(16, 150, u * u), u * 160) + viereck([[520, 720], [1480, 720], [1390, 1100], [610, 1100]], WEISS, 9) + linie("M520,768H1480M700,768L742,1090M880,768L900,1090M1060,768L1050,1090M1250,768L1210,1090", 5); }
    else g = this.vorn(1, "freude") + schlag(f - E, 1392, 610, 110, 9);
    // Zeichen für die Wiederholung: zwei Pfeile zurück, dazu Rahmenecken
    if (f >= A && f < E) z = viereck([[150, 70], [150, 130], [98, 100]], INK, 3) + viereck([[212, 70], [212, 130], [160, 100]], INK, 3) + linie("M50,110V40H120M1870,110V40H1800M50,970V1040H120M1870,970V1040H1800", 8);
    this.a.innerHTML = g; this.r.innerHTML = z;
  }
};

/* ---- 299 Schnitt auf den Schlag -------------------------------------------------- */
const takt = {
  n: 144,
  baue(svg) {
    svg.innerHTML = ["buero", "p21-rathausplatz", "p21-wohnzimmer", "p21-buecherei"].map((b, i) => `<g><rect width="${W}" height="${H}" fill="${PAPIER}"/>${szene(b, "p21t" + i)}</g>`).join("") + "<g></g>"; offen(svg); this.b = [...svg.children].slice(0, 4); this.a = svg.lastElementChild;
    // im Büro sitzt schon jemand; hier spielt nur die eine Figur
    viele(svg, "a").forEach(d => d.remove());
  },
  zeige(f) {
    // die Figur geht ohne Unterbrechung weiter, nur der Ort wechselt alle 18 Bilder
    const i = Math.floor(f / 18) % 4, V = 140.8 * 1.15 * 6 / this.n; this.b.forEach((g, k) => g.style.display = k === i ? "" : "none"); this.a.innerHTML = geht(90, 960, 800, 1.15, f * V);
  }
};

/* ---- 300 Gleiche Form, neue Welt --------------------------------------------------- */
const form = {
  n: 240,
  baue(svg) {
    const C = [960, 520], R = this.R = 235, kreis = (r, w = 7, fu = WEISS) => `<circle cx="960" cy="520" r="${r}" fill="${fu}"${strich(w)}/>`;
    // drei Umgebungen, alle um denselben Kreis gebaut
    const wand = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + linie("M0,900H1920M0,930H1920", 4) + kasten4(190, 250, 330, 420, WEISS, 6) + linie("M355,250V670M190,460H520", 5) + kasten4(1360, 560, 430, 24, WEISS, 5) + [0, 1, 2, 3, 4, 5].map(i => kasten4(1390 + i * 56, 420 + (i * 23) % 40, 46, 140 - (i * 23) % 40, i % 2 ? "url(#p21-r-form)" : WEISS, 4)).join("");
    const wagen = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + linie(`M0,${520 + R + 4}H1920`, 7) + `<path d="M-20,120H1580V560H1250A290,290 0 0 0 670,560H-20Z" fill="${WEISS}"${strich(8)}/><path d="M1580,300H1760L1850,430V560H1580Z" fill="${WEISS}"${strich(8)}/>` + [0, 1, 2, 3, 4].map(i => kasten4(60 + i * 300, 180, 230, 150, PAPIER, 6)).join("") + linie("M-20,390H1580", 5);
    let karo = ""; for (let i = 0; i < 13; i++) karo += `M${i * 160},0V${H}`; for (let i = 0; i < 8; i++) karo += `M0,${i * 160}H${W}`;
    const tisch = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + linie(karo, 2.5) + kasten4(180, 170, 1560, 700, WEISS, 6) + `<path d="M500,300V430Q500,470 530,474V760H562V474Q592,470 592,430V300M530,300V420M562,300V420" fill="none"${strich(8)}/><path d="M1370,300Q1440,360 1430,520H1398V760H1370Z" fill="${WEISS}"${strich(8)}/>`;
    svg.innerHTML = `<defs>${RASTER("p21-r-form")}${[0, 1, 2].map(i => `<clipPath id="p21-f${i}"><circle cx="960" cy="520" r="1"/></clipPath>`).join("")}</defs>` + [wand, wagen, tisch].map((g, i) => `<g clip-path="url(#p21-f${i})">${g}</g>`).join("") + "<g></g>";
    this.w = [...svg.children].slice(1, 4); this.c = [...svg.querySelectorAll("clipPath circle")]; this.k = svg.lastElementChild; this.kreis = kreis;
  },
  zeige(f0) {
    // der Wechsel liegt am Ende jedes Abschnitts, damit Bild 0 ruhig steht und die Schleife schließt
    const f = (f0 + 24) % 240, D = 80, p = Math.floor(f / D) % 3, t = f % D, R = this.R, vor = (p + 2) % 3, erst = haus(klemme(t / 24));
    // die neue Welt wächst vom Kreis aus nach außen, der Kreis bleibt stehen
    this.w.forEach((g, i) => { g.style.display = i === p || i === vor ? "" : "none"; }); for (const i of [(p + 1) % 3, vor, p]) this.k.parentNode.insertBefore(this.w[i], this.k);
    this.c[vor].setAttribute("r", 1300); this.c[(p + 1) % 3].setAttribute("r", 1); this.c[p].setAttribute("r", r1(mische(R - 10, 1240, erst)));
    const an = i => (i === p ? haus(klemme((t - 2) / 20)) : i === vor && t < 14 ? 1 - sanft(t / 14) : 0) , s = [0, 1, 2].map(an), pt = (r, a) => [960 + r * Math.sin(a), 520 - r * Math.cos(a)], li = (a, r0, r9, w) => linie(`M${ecken([pt(r0, a)])}L${ecken([pt(r9, a)])}`, w); let g = this.kreis(R, 9);
    // Zifferblatt mit Zeigern
    if (s[0] > 0.01) { for (let i = 0; i < 12; i++) g += li(i * PI2 / 12, R - 22 - (i % 3 ? 14 : 34) * s[0], R - 20, 8); g += li(f / 80 * PI2 / 12 + 5.2, 0, 110 * s[0] + 2, 15) + li(f / 80 * PI2 + 0.9, 0, 168 * s[0] + 2, 10); }
    // Rad mit Reifen und Speichen, es rollt
    if (s[1] > 0.01) { const w = (f - D) * 0.055; g += this.kreis(R - 44 * s[1], 6) + this.kreis(34 * s[1], 6, "url(#p21-r-form)"); for (let i = 0; i < 8; i++) g += li(i * PI2 / 8 + w, 34, 34 + (R - 78) * s[1], 8); }
    // Teller mit Rand und drei Häppchen
    if (s[2] > 0.01) { g += this.kreis(R - 62 * s[2], 5); for (const [x, y, w] of [[-58, -20, 12], [52, -44, -20], [8, 62, 30]]) g += `<g transform="translate(${960 + x} ${520 + y}) rotate(${w}) scale(${s[2].toFixed(3)})">${kasten4(-40, -30, 80, 60, WEISS, 5)}${kasten4(-40, -8, 80, 14, "url(#p21-r-form)", 4)}</g>`; }
    this.k.innerHTML = g;
  }
};

/* ---- 302 Aussetzer ------------------------------------------------------------------- */
const aussetzer = {
  n: 200, vorlage: { bild: "buero", motiv: "pflanze" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p21a"); offen(svg); const w = weltIn(svg), b = verbaende(w); this.v = b.v; this.m = b.von(o.motiv); this.s = neu(w, "").appendChild(document.createElementNS(NS, "g"));
    // gestrichelte Standflächen: Sie zeigen beim Anhalten, wie weit alles über dem Boden hängt
    this.p = neu(w, linie(b.v.map(t => { const r = (t.x1 - t.x0) * 0.42, y = t.y - r * 0.3; return `M${ecken([[t.x - r, y]])}L${ecken([[t.x, y - r / 2]])}L${ecken([[t.x + r, y]])}L${ecken([[t.x, y + r / 2]])}Z`; }).join(""), 3.5, 'stroke-dasharray="11 9"'), w.querySelector("[data-id]"));
  },
  zeige(f) {
    // alles hüpft im Takt; auf dem höchsten Punkt bleibt die Zeit stehen, nur ein Ding fällt weiter
    const P = 30, HALT = 75, LOS = 142, takt = q => Math.abs(Math.sin(Math.PI * q / P)), q = f < HALT ? f : f < LOS ? HALT : Math.min(f - (LOS - HALT), 120), wuchs = klemme(f / 30);
    this.v.forEach((t, i) => { const h = klemme((t.y - t.y0) * 0.8, 84, 190) * (t.wer ? 0.7 : 1); let y = -h * takt(q) * wuchs, w = 5 * (i % 2 ? 1 : -1) * takt(q) * wuchs;
      if (t === this.m && f >= HALT + 14) { const n = f - HALT - 14, u = klemme(n / 9); if (f < LOS + 45) { y = -h * (1 - u * u) - (n > 9 ? 20 * Math.sin(Math.PI * klemme((n - 9) / 8)) + 8 * Math.sin(Math.PI * klemme((n - 17) / 6)) : 0); w = mische(w, 0, u) + (n > 9 ? 9 * Math.exp(-(n - 9) / 9) * Math.sin((n - 9) * 0.55) : 0); } }
      lege(t, Math.abs(y) + Math.abs(w) < 0.05 ? "" : `translate(0 ${r1(y)}) rotate(${r1(w)} ${r1(t.x)} ${r1(t.y)})`); });
    this.p.style.display = f >= HALT && f < LOS ? "" : "none"; const m = this.m, n = f - HALT - 23; this.s.innerHTML = schlag(n, m.x, m.y - 6, (m.x1 - m.x0) * 0.6 + 10, 7);
  }
};

/* ---- 303 Choreografie ------------------------------------------------------------------ */
const choreo = {
  n: 120, vorlage: { bild: "buero" },
  baue(svg, v, o) { svg.innerHTML = szene(o.bild, "p21c"); offen(svg); const w = weltIn(svg); this.v = verbaende(w).v; const x = this.v.map(t => t.x); this.a = Math.min(...x); this.b = Math.max(...x) - this.a || 1; },
  zeige(f, an = 1) {
    // eine kleine Verbeugung nach links und rechts, sie läuft als Welle durch den Raum
    for (const t of this.v) { const u = (f - 6 - 58 * (t.x - this.a) / this.b) / 52, h = klemme((t.y - t.y0) * 0.24, 10, 64) * (t.wer ? 0.7 : 1); if (u <= 0 || u >= 1) { lege(t, ""); continue; } const s = Math.sin(Math.PI * u), w = 11 * Math.sin(PI2 * u) * an * (t.wer ? 0.6 : 1); lege(t, `translate(0 ${r1(-h * Math.pow(Math.sin(PI2 * u), 2) * an)}) rotate(${r1(w)} ${r1(t.x)} ${r1(t.y)})`); }
  }
};

Object.assign(EFFEKTE, { p21nachbild: nachbild, p21schleife: schleife, p21tempo: tempo, p21leben: leben, p21klappe: klappenwechsel, p21daumen: daumenkino, p21zeitlupe: zeitlupe, p21takt: takt, p21form: form, p21aussetzer: aussetzer, p21choreo: choreo });
}
