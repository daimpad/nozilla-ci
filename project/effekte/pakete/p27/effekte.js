/* Paket 27: Küche und Jahrmarkt. Entwürfe, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Figurenbilder: SPUR[k][name][i] liegt gepackt vor (figuren.py), hier wieder als SVG ---- */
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
function figur(k, name, i = 0) {
  const l = SPUR[k][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = k + name + j;
  if (!fertig.has(s)) fertig.set(s, l[j].replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`));
  return fertig.get(s);
}
/* Folge von Haltungen: [[ab, "name"], [ab, "-name" rückwärts], …], ein Bild der Folge je zwei Bilder; im Stand blinzelt die Figur */
function akt(k, f, plan, je = 2) {
  let q = plan[0]; for (const p of plan) if (f >= p[0]) q = p;
  const rueck = q[1][0] === "-", n = rueck ? q[1].slice(1) : q[1], L = SPUR[k][n].length, i = Math.floor((f - q[0]) / je), t = f - q[0];
  if (!rueck && i >= L && SPUR[k][n + "~"] && t % 80 >= 44 && t % 80 < 49) return figur(k, n + "~");
  return figur(k, n, rueck ? L - 1 - i : i);
}
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.stand !== svg) { g.stand = svg; g.innerHTML = svg; } }

/* ---- Zeichnen ---- */
const st = (w = 6, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 6, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const flaeche = (d, fill = WEISS, w = 6, mehr = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 6) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", ort(x, y, mehr));
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
/* einzelnes Ding der Bibliothek, Mitte seines Umrisses bei (0, 0), Höhe oder Breite h; braucht eine Seite, die schon steht */
const teil = (name, raster) => TEILE[name].replaceAll("server-raster", raster);
function dingBei(eltern, name, raster, mass, am = 0.5) {
  const g = neu(eltern, `<g>${teil(name, raster)}</g>`), b = g.firstChild.getBBox(), q = mass / Math.max(b.width, b.height);
  g.firstChild.setAttribute("transform", `scale(${q.toFixed(3)}) translate(${r1(-b.x - b.width / 2)} ${r1(-b.y - b.height * am)})`);
  g.mass = [b.width * q, b.height * q]; return g;
}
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
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 6) => { const s = x < 0 ? -1 : 1, d = s * a; return `<path d="M0,0L${r1(x - d * 0.62)},${r1(y + b * 0.78)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - d * 0.24)},${r1(y + b * 0.97)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Gedankenblase: zwei kleine Kreise vom Kopf (0, 0) zur Mitte (x, y) */
const gedanke = (x, y, a, b, w = 6) => { const s = Math.hypot(x, y); return kreis(x * 0.14, y * 0.14, 11, WEISS, w) + kreis(x * 0.32, y * 0.32, 19, WEISS, w) + `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`; };
/* Auftritt aus einem Punkt mit kleinem Überschwung */
const plopp = (f, ab, n = 12) => { const t = anteil(f, ab, n); return t <= 0 ? 0 : t >= 1 ? 1 : haus(t) + 0.09 * Math.sin(Math.PI * t); };
const sanft = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };
/* Weg durch Wegpunkte [Bild, Dauer, x, y, Sprunghöhe] auf der Hauskurve */
function lauf(p, f) {
  let [, , x, y] = p[0];
  for (const [ab, n, zx, zy, h = 0] of p.slice(1)) {
    if (f < ab) break;
    const t = anteil(f, ab, n), u = h ? t : haus(t);
    x = mische(x, zx, u); y = mische(y, zy, u) - 4 * h * t * (1 - t);
  }
  return [x, y];
}


/* ---- 223 Mixer --------------------------------------------------------- */
/* vier flache Dinge, Mitte unten bei (0, 0); das Ergebnis trägt die Merkmale aller */
const ZIFFERBLATT = (r, f) => kreis(0, 0, r, WEISS, 6) + strich([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * PI2 / 12, q = i % 3 ? 0.84 : 0.74; return `M${r1(r * 0.92 * Math.cos(a))},${r1(r * 0.92 * Math.sin(a))}L${r1(r * q * Math.cos(a))},${r1(r * q * Math.sin(a))}`; }).join(""), 4) + strich(`M0,0L${r1(r * 0.62 * Math.sin(f * 0.12))},${r1(-r * 0.62 * Math.cos(f * 0.12))}M0,0L${r1(r * 0.42 * Math.sin(f * 0.01 + 2))},${r1(-r * 0.42 * Math.cos(f * 0.01 + 2))}`, 7, rund);
const HOERER = `M-86,30C-96,-6 -70,-40 0,-40S96,-6 86,30H34C36,8 26,0 0,0S-36,8 -34,30Z`;
const BLATTWERK = [[-34, -52, -28], [34, -52, 28], [-14, -78, -9], [18, -84, 12]].map(([x, y, w]) => `<g transform="rotate(${w})"><ellipse cx="0" cy="${y}" rx="20" ry="${-y - 6}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>${strich(`M0,-6V${y * 1.5}`, 4)}</g>`).join("");
const FLACH = {
  uhr: f => `<g transform="translate(0 -72)">${ZIFFERBLATT(66, f)}</g>${strich("M-40,-18L-56,0M40,-18L56,0", 7)}${strich("M-24,-146a24,16 0 0 1 48,0", 7)}`,
  tasse: () => flaeche("M52,-92h26c24,0 24,58 0,58h-26v-16h18c8,0 8,-26 0,-26h-18Z", WEISS, 6) + vieleck([[-58, -112], [58, -112], [48, 0], [-48, 0]], WEISS, 6) + strich("M-55,-86H55", 5),
  hoerer: () => `<g transform="translate(0 -34)">${flaeche(HOERER, WEISS, 6)}</g>` + strich("M70,-4c20,0 20,-22 32,-22s8,22 22,22", 5),
  pflanze: () => `<g transform="translate(0 -62)">${BLATTWERK}</g>` + vieleck([[-46, -62], [46, -62], [36, 0], [-36, 0]], WEISS, 6) + viereck(-52, -78, 104, 20, WEISS, 6)
};
/* Tasse mit Zifferblatt, Telefonhörer als Henkel, oben wächst die Pflanze */
const MISCHUNG = f => `<g transform="translate(0 -168) scale(1.15)">${BLATTWERK}</g><g transform="translate(96 -92) rotate(90)">${flaeche(HOERER, WEISS, 6)}</g>${strich("M112,-4c24,0 20,-20 36,-20s12,20 30,20", 5)}${vieleck([[-96, -180], [96, -180], [80, 0], [-80, 0]], WEISS, 6)}${strich("M-93,-152H93", 5)}<g transform="translate(0 -78)">${ZIFFERBLATT(56, f)}</g>`;
const p27Mixer = {
  n: 240,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27m-r") + strich("M0,900H1920", 6) + `<g class="reihe"></g><g class="hof"></g><g class="mixer"><g class="innen"></g><g class="glas"></g><g class="deckel"></g></g><g class="raus"></g>`;
    for (const k of ["reihe", "hof", "mixer", "innen", "glas", "deckel", "raus"]) this[k] = svg.querySelector("." + k);
    // Krug und Sockel, Mitte bei x = 0, Boden bei y = 0
    this.glas.innerHTML = `${flaeche("M196,-560H262V-300H176L182,-350H214V-510H200Z", WEISS, 7)}${flaeche("M-206,-640H206L160,-230H-160Z", "none", 8)}${strich("M-170,-560h52M-164,-500h36M-158,-440h52M-152,-380h36M-146,-320h52", 5)}${strich("M150,-600L122,-330", 5)}
      ${vieleck([[-150, -230], [150, -230], [168, -196], [-168, -196]], INK, 6)}${vieleck([[-168, -196], [168, -196], [212, 0], [-212, 0]], WEISS, 8)}${viereck(-222, -22, 444, 22, "url(#p27m-r)", 7)}${kreis(0, -106, 44, WEISS, 7)}${strich("M-130,-120h44M-124,-90h38M88,-120h44M88,-90h38", 6)}`;
    this.knopf = neu(this.glas, strich("M0,-106v-34", 9));
    this.deckel.innerHTML = `${viereck(-222, -672, 444, 34, WEISS, 7)}${viereck(-60, -712, 120, 40, WEISS, 7)}`;
    this.namen = ["uhr", "tasse", "hoerer", "pflanze"]; this.g = this.namen.map((n, i) => ({ n, e: neu(this.reihe, FLACH[n](0)), x: 120 + i * 172 - (i > 2 ? 20 : 0) }));
    this.g.reverse();
  },
  zeige(f) {
    const mx = 1010, an = f >= 88 && f < 158, r = an ? 1 : 0, rx = 5 * r * Math.sin(f * 2.4), auf = f < 80 ? weg(f, 4, 10) : f < 150 ? 1 - weg(f, 76, 9) : 0, hoch = f >= 162 ? weg(f, 160, 6) - weg(f, 196, 14) : 0;
    schiebe(this.mixer, mx + rx, 900);
    this.knopf.setAttribute("transform", `rotate(${an ? 80 : 0} 0 -106)`);
    this.deckel.setAttribute("transform", ort(330 * auf + 330 * hoch, -60 * auf - 60 * hoch, ` rotate(${r1(38 * auf + 38 * hoch)} 200 -650)`));
    // Dinge hüpfen eins nach dem anderen hinein
    let innen = "";
    this.g.forEach((t, i) => {
      const ab = 14 + i * 13, u = anteil(f, ab, 22), ziel = [mx + [-62, 58, -48, 46][i], [664, 652, 572, 548][i]], fertigDrin = u >= 1;
      zeig(t.e, !(fertigDrin && f >= 88)); if (f >= 88) return;
      const v = Math.min(u / 0.68, 1), q = Math.max((u - 0.68) / 0.32, 0);
      schiebe(t.e, mische(t.x, ziel[0], v), q > 0 ? mische(215, ziel[1], q * q) : mische(900, 215, v) - 4 * 70 * v * (1 - v), ` rotate(${r1((i % 2 ? 1 : -1) * 22 * u + 0)}) scale(${mische(1, 0.86, u).toFixed(3)})`);
    });
    if (f >= 88 && f < 160) {
      // Strudel: Dinge und Stücke kreisen, vorn über, hinten unter den Bögen
      const w = (f - 88) * 0.42 + 0.004 * (f - 88) ** 2, q = anteil(f, 92, 60), T = [];
      this.namen.forEach((n, i) => { const a = w + i * PI2 / 4, y = -300 - 74 * i - 12 * Math.sin(f * 0.7 + i), R = 74 + i * 14; T.push([Math.sin(a), `<g transform="${ort(R * Math.cos(a), y, ` rotate(${r1((f * 17 + i * 90) % 360)}) scale(${(0.72 * (1 - 0.75 * q)).toFixed(3)}) translate(0 60)`)}">${FLACH[n](f)}</g>`]); });
      for (let i = 0; i < 16; i++) { const a = w * 1.2 + i * 2.4, y = -262 - 18 * i, R = 60 + i * 6; T.push([Math.sin(a), `<g transform="${ort(R * Math.cos(a), y, ` rotate(${r1(f * 23 + i * 50)})`)}">${viereck(-9 - 5 * q, -7 - 3 * q, 18 + 10 * q, 14 + 6 * q, i % 3 ? WEISS : "url(#p27m-r)", 5)}</g>`]); }
      let boegen = ""; for (let i = 0; i < 6; i++) { const y = -258 - 58 * i, b = 118 + i * 9, v = f * 0.9 + i; boegen += `M${r1(-b)},${y}A${b},${22} 0 0 0 ${b},${y + r1(8 * Math.sin(v))}`; }
      innen = T.sort((a, b) => a[0] - b[0]).map(t => t[1]).join("") + strich(boegen, 5, ` stroke-dasharray="70 30" stroke-dashoffset="${r1(-f * 31)}"`);
    }
    this.innen.innerHTML = innen;
    // Heraus kommt eins mit allen Merkmalen
    const u = anteil(f, 164, 26), t2 = f - 190; const v = Math.max((u - 0.3) / 0.7, 0); let y = u < 0.3 ? mische(620, 200, u / 0.3) : mische(200, 900, v * v) - 4 * 60 * v * (1 - v), st1 = 1;
    if (t2 >= 0 && t2 < 26) { y -= t2 < 14 ? 60 * Math.sin(Math.PI * t2 / 14) : 16 * Math.sin(Math.PI * (t2 - 14) / 12); st1 = 1 - 0.08 * Math.max(0, 1 - t2 / 5); }
    this.raus.innerHTML = f >= 164 ? `<g transform="${ort(mische(mx, 1590, v), y, ` rotate(${r1(360 * (v - 1))}) scale(${r1(100 * mische(0.5, 1.55, Math.min(u * 1.4, 1)) / st1) / 100} ${r1(100 * mische(0.5, 1.55, Math.min(u * 1.4, 1)) * st1) / 100})`)}">${MISCHUNG(f)}</g>` : "";
    this.hof.innerHTML = an ? strich(`M${mx - 300},420l-44,-20M${mx - 296},520h-50M${mx - 290},620l-44,20M${mx + 330},420l44,-20M${mx + 336},520h50`, 7) : "";
  }
};

/* ---- 224 Sieb ---------------------------------------------------------- */
const p27Sieb = {
  n: 225,
  baue(svg) {
    const Y = this.Y = 470, X = 960;
    svg.innerHTML = grundflaeche("p27i-r") + strich("M0,1000H1920", 6) + `<g class="haufen"></g><g class="unten"></g><g class="s"><g class="h"></g><g class="drin"></g><g class="v"></g></g><g class="oben"></g><g class="zeichen"></g>`;
    for (const k of ["haufen", "unten", "s", "h", "drin", "v", "oben", "zeichen"]) this[k] = svg.querySelector("." + k);
    const A = 560, B = 128, T = 120;                                   // Reifen: halbe Breite, halbe Tiefe, Höhe
    let netz = ""; for (let i = -9; i <= 9; i++) { const u = i / 10, q = Math.sqrt(1 - u * u); netz += `M${r1(u * A * 0.97)},${r1(T - B * q)}V${r1(T + B * q)}`; } for (let i = -4; i <= 4; i++) { const u = i / 5, q = Math.sqrt(1 - u * u); netz += `M${r1(-A * 0.97 * q)},${r1(T + u * B)}H${r1(A * 0.97 * q)}`; }
    this.h.innerHTML = `<path d="M${-A},0A${A},${B} 0 0 1 ${A},0V${T}A${A},${B} 0 0 1 ${-A},${T}Z" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>${strich(netz, 3.5)}`;
    this.v.innerHTML = `<path d="M${-A},0A${A},${B} 0 0 0 ${A},0V${T}A${A},${B} 0 0 1 ${-A},${T}Z" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M${-A},0A${A},${B} 0 0 0 ${A},0" transform="translate(0 20)" fill="none" stroke="${INK}" stroke-width="4"/>${viereck(-A - 190, 34, 194, 46, WEISS, 7)}${viereck(A - 4, 34, 194, 46, WEISS, 7)}${viereck(-A - 214, 26, 28, 62, INK, 4)}${viereck(A + 186, 26, 28, 62, INK, 4)}`;
    const art = i => { const z = zufall(i * 3 + 1); return z < 0.3 ? flaeche("M-20,-6L-8,-20L10,-17L21,-3L14,15L-6,19L-19,9ZM-8,-20L0,-4L21,-3M0,-4L-6,19", WEISS, 4) : z < 0.6 ? viereck(-19, -13, 38, 26, WEISS, 4) + strich("M-10,-3h20M-10,5h12", 3.5) : z < 0.8 ? vieleck([[-18, 12], [0, -18], [18, 12]], "url(#p27i-r)", 4) : viereck(-11, -11, 22, 22, INK, 3); };
    this.t = []; for (let i = 0; i < 74; i++) { const a = zufall(i + 11) * PI2, r = Math.sqrt(zufall(i + 71)), x = 430 * r * Math.cos(a), y = 70 * r * Math.sin(a); this.t.push({ s: art(i), x, y: y + T - 14 - 74 * (1 - r) * zufall(i + 5), an: 4 + 34 * zufall(i + 200), w: zufall(i + 31) * 360, durch: 66 + 84 * zufall(i + 301), zx: x * 0.86 + 60 * (zufall(i + 7) - 0.5), zy: 992 - 118 * Math.max(0, 1 - Math.abs(x * 0.86) / 400) * zufall(i + 401) - 8 }); }
    this.t.sort((a, b) => a.y - b.y);
  },
  zeige(f) {
    const Y = this.Y, k = weg(f, 54, 10) - weg(f, 158, 12), dx = 74 * k * Math.sin((f - 54) * 0.62), kipp = 2.4 * k * Math.sin((f - 54) * 0.62 + 1);
    schiebe(this.s, 960 + dx, Y, ` rotate(${r1(kipp)})`);
    let drin = "", unten = "", oben = "", liegt = "";
    for (const t of this.t) {
      const u = anteil(f, t.an, 22), v = (f - t.durch) / 20;
      if (u < 1) { if (f >= t.an - 1) oben += `<g transform="${ort(960 + t.x * mische(0.45, 1, u), mische(-60, Y + t.y, u * u))} rotate(${r1(t.w - 200 * (1 - u))})">${t.s}</g>`; }
      else if (v <= 0) drin += `<g transform="${ort(t.x + 14 * k * Math.sin(f * 0.9 + t.w), t.y - 16 * k * Math.abs(Math.sin(f * 0.62 + t.w)))} rotate(${r1(t.w + 14 * k * Math.sin(f * 0.8 + t.w))})">${t.s}</g>`;
      else if (v < 1) unten += `<g transform="${ort(mische(960 + t.x + dx, 960 + t.zx, v), mische(Y + 150, t.zy, v * v))} rotate(${r1(t.w + 240 * v)})">${t.s}</g>`;
      else liegt += `<g transform="${ort(960 + t.zx, t.zy)} rotate(${r1(t.w + 240)})">${t.s}</g>`;
    }
    // Das Wesentliche: ein Blatt, zu groß für die Maschen
    const u = anteil(f, 12, 22), hoch = weg(f, 172, 22), b = u < 1 ? mische(-120, 40, u * u) : 40 - 14 * k * Math.abs(Math.sin(f * 0.62));
    const blattWeg = `<g transform="${ort(0 + 10 * k * Math.sin(f * 0.9), b + 34 - 150 * hoch)} rotate(${r1(mische(-14 + 6 * k * Math.sin(f * 0.8), 0, hoch))}) scale(${mische(1, 1.35, hoch).toFixed(3)})">${viereck(-74, -96, 148, 184, GRUEN, 7)}${strich("M-44,-62H44M-44,-34H44M-44,-6H12", 7)}${haken(8, 48, 44, 10)}</g>`;
    this.unten.innerHTML = unten; this.haufen.innerHTML = liegt;
    this.drin.innerHTML = f < 12 ? drin : u < 1 ? "" + drin : drin + blattWeg;
    this.oben.innerHTML = oben + (f >= 12 && u < 1 ? `<g transform="translate(960 ${Y})">${blattWeg}</g>` : "");
    const z = weg(f, 186, 10); this.zeichen.innerHTML = z > 0 ? strich([-60, -30, 0, 30, 60].map(a => { const w = (a - 90) * Math.PI / 180, r0 = 180, r2 = 180 + 60 * z; return `M${r1(960 + r0 * Math.cos(w))},${r1(390 + r0 * Math.sin(w))}L${r1(960 + r2 * Math.cos(w))},${r1(390 + r2 * Math.sin(w))}`; }).join(""), 8) : "";
    if (k > 0.3) this.zeichen.innerHTML += strich(`M150,470q-20,46 0,92M118,480q-16,36 0,72M1770,470q20,46 0,92M1802,480q16,36 0,72`, 6);
  }
};

/* ---- 225 Waschmaschine ------------------------------------------------- */
const p27Wasch = {
  n: 285,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27w-r") + strich("M0,950H1920", 6) + `<g class="leine"></g><g class="m"></g><g class="flug"></g>`;
    for (const k of ["leine", "m", "flug"]) this[k] = svg.querySelector("." + k);
    // Maschine 640 × 760, Bullauge bei (0, 0)
    this.m.innerHTML = `${viereck(-320, -400, 640, 740, WEISS, 8)}${strich("M-320,-262H320", 6)}${viereck(-288, -372, 190, 80, WEISS, 6)}${strich("M-256,-332h126", 6)}<g class="regler"></g>${viereck(40, -360, 110, 56, INK, 4)}<path class="zeit" stroke="${WEISS}" stroke-width="8"/>${viereck(-290, 340, 70, 20, INK, 4)}${viereck(220, 340, 70, 20, INK, 4)}
      ${kreis(0, 30, 238, WEISS, 8)}<clipPath id="p27w-t"><circle cy="30" r="196"/></clipPath>${kreis(0, 30, 196, "url(#p27w-r)", 8)}<g clip-path="url(#p27w-t)"><g class="trommel"></g><g class="wasser"></g></g>${kreis(0, 30, 196, "none", 8)}<g class="tuer"></g>`;
    for (const k of ["regler", "zeit", "trommel", "wasser", "tuer"]) this[k] = this.m.querySelector("." + k);
    const fleck = [[-40, -30, 26], [34, 26, 32], [30, -54, 15], [-46, 48, 18]];
    this.karte = (i, dreck) => `${viereck(-80, -96, 160, 192, i === 2 && !dreck ? GRUEN : WEISS, 6)}${strich(["M-50,-60H50M-50,-30H50M-50,0H50M-50,30H10", "M-50,-60H20M-50,-30H50M-50,0H30M-50,30H50", "M-50,-60H50M-50,-30H20M-50,0H50M-50,30H30", "M-50,-60H30M-50,-30H50M-50,0H50M-50,30H-10"][i], 7)}${dreck ? fleck.map(([x, y, r], j) => { const p = []; for (let q = 0; q < 9; q++) { const a = q * PI2 / 9, R = r * (0.75 + 0.6 * zufall(q + j * 9 + i * 40)); p.push([(i % 2 ? -x : x) + R * Math.cos(a), y + R * Math.sin(a)]); } return `<path d="${kurve(p, true)}"/>`; }).join("") : ""}`;
    const L = this.L = x => 236 + 74 * (1 - ((x - 1330) / 560) ** 2) ; let d = `M760,${r1(L(760))}`; for (let x = 780; x <= 1900; x += 20) d += `L${x},${r1(L(x))}`;
    this.leine.innerHTML = strich(d, 6) + strich("M760,162V950M1896,162V950", 14);
    this.ziel = [900, 1150, 1400, 1650].map(x => [x + 60, L(x + 60)]);
    this.start = [[930, 846, -12], [1130, 852, 8], [1330, 846, -6], [1540, 850, 14]];
  },
  zeige(f) {
    const mx = 400, my = 540, an = Math.min(weg(f, 78, 22), 1 - weg(f, 150, 22)), w = f < 78 ? 0 : f < 100 ? (f - 78) ** 2 * 0.36 : f < 150 ? 174 + (f - 100) * 16 : 974 + 16 * (Math.min(f - 150, 22) - Math.min(f - 150, 22) ** 2 / 44);
    schiebe(this.m, mx + 4 * an * Math.sin(f * 2.3), my + 3 * an * Math.sin(f * 1.9));
    this.regler.innerHTML = kreis(236, -332, 40, WEISS, 7) + `<g transform="translate(236 -332) rotate(${r1(270 * weg(f, 66, 10) - 270 * (f > 160 ? weg(f, 160, 14) : 0))})">${strich("M0,-8V-34", 9)}</g>`;
    const rest = Math.max(0, Math.min(1, 1 - (f - 78) / 90)); this.zeit.setAttribute("d", f >= 72 && f < 172 ? `M52,-332h${r1(86 * rest)}` : "");
    const auf = f < 60 ? 1 : f < 172 ? 1 - weg(f, 58, 12) : weg(f, 172, 14);
    // Tür: Glas vor der Trommel, geöffnet steht sie links als schmale Ellipse
    const b = Math.max(Math.abs(Math.cos(auf * 1.95)), 0.12) * 212, tx = auf > 0 ? -212 - (Math.cos(auf * 1.95) > 0 ? -1 : 1) * b : 0;
    this.tuer.innerHTML = `<ellipse cx="${r1(tx)}" cy="30" rx="${r1(b)}" ry="212" fill="${auf > 0.82 ? WEISS : "none"}" stroke="${INK}" stroke-width="18"/><ellipse cx="${r1(tx)}" cy="30" rx="${r1(b)}" ry="212" fill="none" stroke="${WEISS}" stroke-width="7"/>` + (auf < 0.1 ? viereck(196, 0, 26, 60, WEISS, 6) + strich("M-140,-40A160,160 0 0 1 -60,-118", 7, rund) : "");
    // Karten: schmutzig am Boden, in der Trommel, sauber auf der Leine
    let trommel = "", flug = "", hin = "", wirkt = f < 126;
    for (let i = 0; i < 4; i++) {
      const ab = 8 + i * 10, u = anteil(f, ab, 18), raus = 186 + i * 13, v = anteil(f, raus, 22), [sx, sy, sw] = this.start[i], [zx, zy] = this.ziel[i];
      if (u < 1) { const s = mische(1, 0.62, u); flug += `<g transform="${ort(mische(sx, mx + 10, u), mische(sy, my + 60, u) - 4 * 200 * u * (1 - u))} rotate(${r1(mische(sw, sw - 160, u))}) scale(${s.toFixed(3)})">${this.karte(i, true)}</g>`; }
      else if (v <= 0) { const a = (w + i * 90 + 45) * Math.PI / 180, R = 88, liegt = 1 - an, x0 = [-70, 60, -20, 90][i], y0 = [120, 128, 84, 92][i], q = f < 78 || f > 172 ? 1 : 1 - Math.min(an * 3, 1); trommel += `<g transform="${ort(mische(R * Math.cos(a), x0, q), mische(30 + R * Math.sin(a), y0, q))} rotate(${r1(mische(w + i * 90, sw - 160 + (f > 120 ? 40 * i : 0), q))}) scale(.62)">${this.karte(i, wirkt)}</g>`; }
      else if (v < 1) { flug += `<g transform="${ort(mische(mx + 10, zx, haus(v)), mische(my + 90, zy + 110, haus(v)) - 4 * 60 * v * (1 - v))} rotate(${r1(mische(-120, 0, haus(v)))}) scale(${mische(0.62, 1, v).toFixed(3)})">${this.karte(i, false)}</g>`; }
      else { const p = f - raus - 22, sch = 9 * Math.exp(-p / 26) * Math.sin(p * 0.32) + 2.2 * Math.sin(f * 0.11 + i * 0.7); hin += `<g transform="${ort(zx, zy)} rotate(${r1(sch)})"><g transform="translate(0 100)">${this.karte(i, false)}</g>${viereck(-58, -18, 16, 44, WEISS, 5)}${viereck(42, -18, 16, 44, WEISS, 5)}</g>`; }
    }
    this.trommel.innerHTML = trommel;
    const st = Math.min(weg(f, 70, 18), 1 - weg(f, 150, 20)); let ww = "";
    if (st > 0.02) { const y = 240 - 150 * st; ww = `M-210,${r1(y)}`; for (let i = 0; i < 6; i++) ww += `q20,${i % 2 ? -14 : 14} ${40},0t40,0`; ww = strich(`M${r1(-280 + (f * 6) % 80)},${r1(y)}q20,-22 40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0`, 6); for (let i = 0; i < 12; i++) { const a = f * 0.13 + i * 2.1; ww += kreis(150 * Math.cos(a) * zufall(i) * 1.1, y + 20 + 60 * zufall(i + 4) + 14 * Math.sin(a * 2), 8 + 12 * zufall(i + 8), WEISS, 4.5); } }
    this.wasser.innerHTML = ww;
    this.flug.innerHTML = flug;
    if (!this.haengt) this.haengt = neu(this.leine, ""); this.haengt.innerHTML = hin;
  }
};

/* ---- 226 Toaster ------------------------------------------------------- */
const p27Toaster = {
  n: 225,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27t-r") + strich("M0,900H1920", 6) + `<g class="fig"></g><g class="t"><g class="hinten"></g><g class="scheiben"></g><g class="vorn"></g></g><g class="rauch"></g>`;
    for (const k of ["fig", "t", "hinten", "scheiben", "vorn", "rauch"]) this[k] = svg.querySelector("." + k);
    // Toaster 680 breit, Mitte bei x = 0, Boden bei y = 0; oben die Fläche mit zwei Schlitzen
    const o = -330; this.o = o;
    this.hinten.innerHTML = vieleck([[-300, o - 62], [300, o - 62], [340, o], [-340, o]], WEISS, 8) + vieleck([[-262, o - 46], [-28, o - 46], [-30, o - 16], [-278, o - 16]], INK, 5) + vieleck([[28, o - 46], [262, o - 46], [278, o - 16], [30, o - 16]], INK, 5);
    this.vorn.innerHTML = `<g class="lippe">${flaeche(`M-340,${o}H340V-20H-340Z`, WEISS, 8)}<path d="M-338,${o - 14}H338L340,${o}H-340Z" fill="${WEISS}"/>${strich(`M-340,${o}L-330,${o - 15}H330L340,${o}Z`, 0)}</g>${viereck(-372, -20, 744, 20, INK, 4)}${strich("M-300,-290H300M-300,-60H300", 5)}<g class="glut"></g>${viereck(340, -270, 14, 190, INK, 4)}<g class="hebel"></g>`;
    this.glut = svg.querySelector(".glut"); this.hebel = svg.querySelector(".hebel");
    this.vorn.querySelector(".lippe").innerHTML = flaeche(`M-340,${o}H340V-20H-340Z`, WEISS, 8);
    const BROT = "M-104,-6V-150C-132,-168 -130,-232 -70,-232H70C130,-232 132,-168 104,-150V-6Z";
    const birne = (f, l) => `<path d="M-22,-66C-22,-88 -46,-98 -46,-128A46,46 0 0 1 46,-128C46,-98 22,-88 22,-66Z" fill="${f}" stroke="${l}" stroke-width="6" stroke-linejoin="round"/><path d="M-20,-54H20M-14,-42H14M-14,-122L0,-108L14,-122M0,-108V-72" fill="none" stroke="${l}" stroke-width="6" stroke-linejoin="round"/>`;
    this.gut = neu(this.scheiben, flaeche(BROT, WEISS, 7) + flaeche("M-88,-18V-158C-112,-172 -108,-216 -66,-216H66C108,-216 112,-172 88,-158V-18Z", PAPIER, 4) + `<g class="b">${birne(GRUEN, INK)}</g>`);
    this.kohle = neu(this.scheiben, `<g class="roh">${flaeche(BROT, WEISS, 7)}${flaeche("M-88,-18V-158C-112,-172 -108,-216 -66,-216H66C108,-216 112,-172 88,-158V-18Z", PAPIER, 4)}${birne(WEISS, INK)}</g><g class="schwarz">${flaeche("M-104,-6V-150C-126,-160 -132,-184 -122,-204L-112,-198L-104,-222L-86,-216L-70,-232H-20L-8,-222L12,-234H70C118,-232 130,-196 118,-172L104,-150V-90L96,-78L104,-66V-6Z", INK, 7)}${birne(INK, WEISS)}<path d="M-74,-190L-60,-176L-70,-160M70,-186L58,-170M-80,-60L-66,-48M76,-40L62,-30L68,-20" fill="none" stroke="${WEISS}" stroke-width="5"/></g>`);
    this.roh = this.kohle.children[0]; this.schwarz = this.kohle.children[1];
    this.b = this.gut.querySelector(".b"); this.b0 = birne(WEISS, INK); this.b1 = birne(GRUEN, INK);
    schiebe(this.fig, 300, 900);
  },
  zeige(f) {
    const X = 1130, o = this.o, runter = weg(f, 10, 12), heiss = Math.min(weg(f, 22, 20), 1 - weg(f, 104, 12)), r = f > 70 && f < 104 ? (f - 70) / 34 : 0;
    schiebe(this.t, X + 4 * r * Math.sin(f * 2.5), 900 + (f >= 104 && f < 114 ? 8 * Math.sin((f - 104) / 10 * Math.PI) : 0));
    // Sprung aus dem Schlitz: hoch, zurück, zur Hälfte herausschauen
    const sprung = (ab, h) => { const t = (f - ab) / 34; return t <= 0 ? 0 : t < 1 ? h * 4 * t * (1 - t) + 118 * t : 118 + 10 * Math.max(0, Math.sin((f - ab - 34) * 0.5)) * Math.exp(-(f - ab - 34) / 8); };
    const y = ab => f < ab ? mische(118, -20, runter) : sprung(ab, 330) - 20 * (1 - Math.min((f - ab) / 34, 1));
    const yg = y(104), yk = y(106);
    this.scheiben.innerHTML === "" ; schiebe(this.gut, -152, o - 24 + 118 - yg * 1 + (118 - 118), ` rotate(${r1(f > 104 && f < 138 ? 5 * Math.sin((f - 104) / 34 * PI2) : 0)})`); schiebe(this.kohle, 152, o - 24 + 118 - yk, ` rotate(${r1(f > 106 && f < 140 ? -6 * Math.sin((f - 106) / 34 * PI2) : 0)})`);
    zeig(this.roh, f < 100); zeig(this.schwarz, f >= 100); setze(this.b, f < 100 ? this.b0 : this.b1);
    this.hebel.innerHTML = viereck(330, mische(-262, -128, f < 104 ? runter : 1 - weg(f, 104, 4)), 74, 34, WEISS, 7);
    let g = ""; if (heiss > 0.05) for (let i = 0; i < 5; i++) { const x = -240 + i * 120, h = 60 * heiss; g += `M${x},${r1(-175 + h)}q-16,${r1(-h * 0.5)} 0,${r1(-h)}t0,${r1(-h)}`; }
    this.glut.innerHTML = g ? strich(g, 8, rund) : "";
    // Rauch: erst aus dem rechten Schlitz, dann von der verkohlten Scheibe
    let q = ""; for (let i = 0; i < 26; i++) { const ab = 54 + i * 6.5, t = (f - ab) / 44; if (t <= 0 || t >= 1) continue; const oben = ab > 100 ? 900 + o + 94 - (ab > 138 ? 98 : y(106)) - 232 : 900 + o - 40, x = X + 152 + 70 * Math.sin(t * 3 + i * 1.7) * t + 30 * (zufall(i) - 0.5); q += kreis(x, Math.max(oben, 120) - 230 * t, (12 + 24 * t) * Math.min(1, (1 - t) * 3), WEISS, 5); }
    this.rauch.innerHTML = q;
    // Strahlen um die gute Idee
    if (f >= 146) { const z = weg(f, 146, 10), cx = X - 152, cy = 900 + o + 94 - 98 - 128; this.rauch.innerHTML += strich([-150, -120, -90, -60, -30].map(a => { const w = a * Math.PI / 180; return `M${r1(cx + 146 * Math.cos(w))},${r1(cy + 146 * Math.sin(w))}L${r1(cx + (146 + 46 * z) * Math.cos(w))},${r1(cy + (146 + 46 * z) * Math.sin(w))}`; }).filter((_, i) => i < 4).join(""), 8); }
    setze(this.fig, akt("p27-toaster", f, [[0, "steht"], [40, "beugt"], [106, "froh"], [160, "-froh"], [172, "zweifelt"]]));
  }
};

/* ---- 227 Zwiebel schälen ----------------------------------------------- */
const p27Zwiebel = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27z-r") + vieleck([[640, 850], [1800, 850], [1860, 930], [580, 930]], WEISS, 7) + viereck(580, 930, 1280, 24, INK, 4) + `<g class="fig"></g><g class="alt"></g><g class="z"></g><g class="trr"></g>`;
    for (const k of ["fig", "alt", "z", "trr"]) this[k] = svg.querySelector("." + k);
    schiebe(this.fig, 340, 990);
    this.R = [330, 268, 208, 150, 96];
    // rechte Kante einer Zwiebel vom Halbmesser 1: Spitze oben, Wurzel unten
    this.umriss = r => `M0,${r1(-1.3 * r)}C${r1(0.05 * r)},${r1(-1.02 * r)} ${r1(0.16 * r)},${r1(-0.9 * r)} ${r1(0.42 * r)},${r1(-0.78 * r)}C${r1(0.86 * r)},${r1(-0.58 * r)} ${r1(1.02 * r)},${r1(-0.16 * r)} ${r1(0.98 * r)},${r1(0.12 * r)}C${r1(0.9 * r)},${r1(0.56 * r)} ${r1(0.46 * r)},${r1(0.8 * r)} 0,${r1(0.84 * r)}`;
    this.halb = (r, fill) => `${flaeche(this.umriss(r) + `C${r1(0.16 * r)},${r1(0.3 * r)} ${r1(0.16 * r)},${r1(-0.5 * r)} 0,${r1(-1.3 * r)}Z`, fill, 7)}<path d="M${r1(0.05 * r)},${r1(-1.1 * r)}C${r1(0.62 * r)},${r1(-0.6 * r)} ${r1(0.66 * r)},${r1(0.3 * r)} ${r1(0.1 * r)},${r1(0.78 * r)}M${r1(0.03 * r)},${r1(-1.15 * r)}C${r1(0.36 * r)},${r1(-0.5 * r)} ${r1(0.38 * r)},${r1(0.3 * r)} ${r1(0.05 * r)},${r1(0.8 * r)}" fill="none" stroke="${INK}" stroke-width="4.5"/>`;
    this.ganz = (r, fill) => `<g>${this.halb(r, fill)}</g><g transform="scale(-1 1)">${this.halb(r, fill)}</g><path d="M0,${r1(-1.28 * r)}C${r1(0.16 * r)},${r1(-0.5 * r)} ${r1(0.16 * r)},${r1(0.3 * r)} 0,${r1(0.84 * r)}C${r1(-0.16 * r)},${r1(0.3 * r)} ${r1(-0.16 * r)},${r1(-0.5 * r)} 0,${r1(-1.28 * r)}Z" fill="${fill}" stroke="${INK}" stroke-width="4.5"/>${strich(`M-14,${r1(0.84 * r)}l-8,16M0,${r1(0.84 * r)}v20M14,${r1(0.84 * r)}l8,16`, 5)}`;
  },
  zeige(f) {
    const X = 1200, U = 905, T = 38, ab = i => 22 + i * T, R = this.R; let k = 0; while (k < R.length && f >= ab(k)) k++;
    const fill = i => i === 0 ? "url(#p27z-r)" : i % 2 ? WEISS : PAPIER;
    let z = "", alt = "";
    // abgelegte Schalen liegen links und rechts, die jüngste klappt gerade auf
    for (let i = 0; i < k; i++) {
      const u = weg(f, ab(i), 26), r = R[i], cy = U - 0.84 * r - 8;
      for (const s of [1, -1]) {
        const weit = [410, 356, 304, 256, 206][i], x = X + s * mische(0, weit, u), y = mische(cy, U - 0.66 * r + 14 - i * 2, u * u), w = s * mische(0, 104, u);
        const g = `<g transform="${ort(x, y)} rotate(${r1(w)}) scale(${s * r1(100 * mische(1, 0.68, u)) / 100} ${r1(100 * mische(1, 0.68, u)) / 100})">${this.halb(r, fill(i))}</g>`;
        if (i === k - 1 && u < 0.55) z += g; else alt += g;
      }
    }
    if (k < R.length) z = `<g transform="${ort(X, U - 0.84 * R[k] - 8)}">${this.ganz(R[k], fill(k))}</g>` + z;
    else {
      // Kern: ein kleiner Schlüssel
      const e = weg(f, ab(4) + 12, 24), y = U - 80 - 190 * e, g = mische(0.5, 1.5, e); z = `<g transform="${ort(X, y)} scale(${g.toFixed(3)})"><path d="M-22,0H86V26M52,0V22M-22,0" fill="none" stroke="${INK}" stroke-width="30" stroke-linejoin="miter"/><circle cx="-50" r="38" fill="none" stroke="${INK}" stroke-width="32"/><path d="M-22,0H86V24M52,0V20" fill="none" stroke="${GRUEN}" stroke-width="16" stroke-linejoin="miter"/><circle cx="-50" r="38" fill="none" stroke="${GRUEN}" stroke-width="18"/></g>` + z;
      if (e > 0.6) z += strich([-150, -120, -90, -60, -30].map(a => { const w = a * Math.PI / 180; return `M${r1(X + 210 * Math.cos(w))},${r1(y + 170 * Math.sin(w))}L${r1(X + 262 * Math.cos(w))},${r1(y + 218 * Math.sin(w))}`; }).join(""), 8);
    }
    this.z.innerHTML = z; this.alt.innerHTML = alt;
    // Haltung je Schale, dazu die Tränen
    const w = Math.min(k, 5), t0 = w ? ab(w - 1) : 0;
    setze(this.fig, f >= 236 ? akt("p27-zwiebel", f, [[236, "froh"]]) : akt("p27-zwiebel", f, [[t0, "w" + w]]));
    let d = ""; const auge = [[352, 582], [396, 582]], menge = k < 2 ? 0 : k === 2 ? 1 : k === 3 ? 2 : k === 4 ? 4 : 6;
    for (let i = 0; i < menge; i++) { const P = 24, q = ((f + i * P / menge * 1.0 + i * 5) % P) / P, s = i % 2, x = auge[s][0] + (s ? 20 : -26) * q * (1 + 0.4 * i / 6), y = auge[s][1] + 16 + 380 * q * q + 30 * q, g = 0.55 + 0.4 * (menge / 6); d += `<path d="M0,-20C5,-8 12,-2 12,7A12,12 0 0 1 -12,7C-12,-2 -5,-8 0,-20Z" transform="${ort(x, y)} scale(${g.toFixed(2)})" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`; }
    if (menge > 3) { const p = weg(f, ab(3), 80); d += `<ellipse cx="380" cy="1010" rx="${r1(190 * p)}" ry="${r1(24 * p)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`; }
    this.trr.innerHTML = d;
  }
};

/* ---- 235 Glücksrad ----------------------------------------------------- */
const p27Rad = {
  n: 270,
  baue(svg) {
    const R = this.R = 372; this.N = 10; this.M = [800, 480];
    svg.innerHTML = grundflaeche("p27r-r") + strich("M0,1000H1920", 6) + `${vieleck([[760, 480], [840, 480], [1010, 1000], [930, 1000]], WEISS, 7)}${vieleck([[760, 480], [840, 480], [670, 1000], [590, 1000]], WEISS, 7)}${viereck(560, 976, 480, 24, INK, 4)}<g class="rad"></g><g class="zunge"></g><g class="fig"></g>`;
    for (const k of ["rad", "zunge", "fig"]) this[k] = svg.querySelector("." + k);
    // Felder: nur eins ist das erhoffte (Häkchen), daneben Kreuz, Fragezeichen, Schleife, Sanduhr
    const z = { x: kreuz(0, 0, 56, 14), h: haken(0, 0, 66, 16), f: `<text y="30" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="92">?</text>`, s: strich("M26,-10A28,28 0 1 0 26,14M30,-34V-8H4", 11), u: strich("M-26,-34H26M-26,34H26M-20,-34C-20,-10 -6,-6 0,0C6,6 20,10 20,34M20,-34C20,-10 6,-6 0,0C-6,6 -20,10 -20,34", 9), p: `<circle cx="-26" r="8"/><circle r="8"/><circle cx="26" r="8"/>` };
    const folge = ["h", "x", "f", "u", "x", "s", "p", "x", "f", "u"], w = PI2 / this.N; let g = kreis(0, 0, R + 24, WEISS, 9);
    folge.forEach((k, i) => { const a = i * w - Math.PI / 2 - w / 2, b = a + w, m = (a + b) / 2; g += `<path d="M0,0L${r1(R * Math.cos(a))},${r1(R * Math.sin(a))}A${R},${R} 0 0 1 ${r1(R * Math.cos(b))},${r1(R * Math.sin(b))}Z" fill="${k === "h" ? GRUEN : i % 2 ? WEISS : PAPIER}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><g transform="rotate(${r1((m + Math.PI / 2) * 180 / Math.PI)}) translate(0 ${-R * 0.72})">${z[k]}</g>`; });
    for (let i = 0; i < this.N; i++) { const a = i * w - Math.PI / 2 - w / 2; g += `<circle cx="${r1((R + 12) * Math.cos(a))}" cy="${r1((R + 12) * Math.sin(a))}" r="9"/>`; }
    this.rad.innerHTML = g + kreis(0, 0, 54, WEISS, 8) + `<circle r="14"/>`;
    schiebe(this.fig, 1500, 1000);
    // Winkel: vier Umdrehungen, zuletzt kriecht das Häkchen durch die Zunge und einen Stift weiter
    this.winkel = f => { const t = anteil(f, 18, 182), u = 1 - Math.pow(1 - t, 3.1), rest = 1440 - 20.6; return -36 * 0 + (f < 18 ? 20.6 - 4 * Math.sin(Math.PI * anteil(f, 4, 14)) : 20.6 + (1440) * u); };
  },
  zeige(f) {
    const [mx, my] = this.M, w = this.winkel(f), sch = 36, v = (this.winkel(f + 1) - w);
    this.rad.setAttribute("transform", `translate(${mx} ${my}) rotate(${r1(w * 10) / 10})`);
    // Zunge oben: jeder Stift hebt sie an, sie schnappt zurück
    const ph = (((w - 18) % sch) + sch) % sch, bieg = f < 18 ? 0 : v > 5 ? 20 + 6 * Math.sin(f * 2.2) : ph > sch - 9 ? 30 * (ph - sch + 9) / 9 : ph < 3 && v > 0.02 ? -8 * (1 - ph / 3) : 0;
    this.zunge.setAttribute("transform", `translate(${mx} ${my - this.R - 72}) rotate(${r1(-bieg)})`);
    setze(this.zunge, vieleck([[-26, -20], [26, -20], [0, 76]], INK, 5) + kreis(0, -14, 16, WEISS, 6));
    setze(this.fig, akt("p27-rad", f, [[0, "steht"], [24, "hofft"], [156, "jubelt"], [198, "sinkt"]]));
  }
};

/* ---- 237 Zerrspiegel --------------------------------------------------- */
/* Zeichnung Punkt für Punkt verformen: v bildet [x, y] ab, Striche behalten ihre Stärke */
function verforme(svg, v) {
  const P = (x, y) => v(+x, +y).map(r1).join(" ");
  return svg.replace(/ d="([^"]+)"/g, (_, d) => ` d="${d.replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, x, y) => P(x, y))}"`)
    .replace(/<circle cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g, (_, x, y, r) => { const [a, b] = v(+x, +y), [c] = v(+x + +r, +y), [, e] = v(+x, +y + +r); return `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r1(Math.max(Math.abs(c - a), 3))}" ry="${r1(Math.max(Math.abs(e - b), 3))}"`; })
    .replace(/<ellipse cx="([-\d.]+)" cy="([-\d.]+)" rx="([\d.]+)" ry="([\d.]+)" fill="none"/g, (_, x, y, q, r) => { const [a, b] = v(+x, +y), [c] = v(+x + +q, +y), [, e] = v(+x, +y + +r); return `<ellipse cx="${r1(a)}" cy="${r1(b)}" rx="${r1(Math.abs(c - a))}" ry="${r1(Math.abs(e - b))}" fill="none"`; });
}
const p27Spiegel = {
  n: 240,
  baue(svg) {
    const Y = this.Y = 950, B = 350, HH = 800; this.X = [830, 1240, 1650];
    svg.innerHTML = grundflaeche("p27s-r") + strich(`M0,${Y}H1920`, 6) + this.X.map((x, i) => `${vieleck([[x - B / 2 - 34, Y + 34], [x + B / 2 + 34, Y + 34], [x + B / 2 + 6, Y - 14], [x - B / 2 - 6, Y - 14]], INK, 5)}${viereck(x - B / 2 - 22, Y - HH - 34, B + 44, HH + 28, WEISS, 8)}${viereck(x - B / 2, Y - HH - 12, B, HH - 18, PAPIER, 6)}<clipPath id="p27s-c${i}"><rect x="${x - B / 2 + 3}" y="${Y - HH - 9}" width="${B - 6}" height="${HH - 24}"/></clipPath><g clip-path="url(#p27s-c${i})">${strich(`M${x - B / 2},${Y - 76}H${x + B / 2}`, 5)}<g class="b"></g></g>${strich(`M${x - B / 2 + 26},${Y - HH + 96}L${x - B / 2 + 96},${Y - HH + 14}M${x - B / 2 + 26},${Y - HH + 136}L${x - B / 2 + 130},${Y - HH + 14}`, 5)}`).join("") + `<g class="fig"></g>`;
    this.b = [...svg.querySelectorAll(".b")]; this.fig = svg.querySelector(".fig"); schiebe(this.fig, 330, Y + 24);
    this.b.forEach((g, i) => schiebe(g, this.X[i], Y - 58));
    const a = (y, m, b) => Math.exp(-(((y - m) / b) ** 2));             // y: 0 Fuß bis −390 Scheitel
    this.v = [
      (x, y, w) => [x * (0.5 + 0.08 * Math.sin(y / 60 + w)), y * 1.78],                                                     // lang und dünn
      (x, y, w) => [x * (0.72 + (1.18 + 0.12 * Math.sin(w)) * a(y, -130, 95)), y * (0.82 + 0.02 * Math.sin(w))],            // winzige Füße, großer Bauch
      (x, y, w) => { const k = 0.55 + 1.55 * a(y, -345, 100); return [x * k + 46 * Math.sin(y / 78 + w) * a(y, -140, 170), y < -230 ? -270 + (y + 230) * 1.95 : y * 1.174]; }   // großer Kopf, Wellen im Leib
    ];
  },
  zeige(f) {
    const plan = [[0, "steht"], [16, "winkt"], [58, "-winkt"], [70, "staunt"], [122, "-staunt"], [134, "lacht"], [214, "-lacht"], [226, "steht"]], w = f / 240 * PI2 * 3;
    const hopp = f >= 146 && f < 206 ? -12 * Math.abs(Math.sin((f - 146) / 60 * Math.PI * 5)) : 0;
    setze(this.fig, akt("p27-spiegel", f, plan)); schiebe(this.fig, 330, this.Y + 24 + hopp);
    const bild = akt("p27-bild", f, plan);
    this.b.forEach((g, i) => { schiebe(g, this.X[i], this.Y - 58 + hopp); g.innerHTML = verforme(bild, (x, y) => this.v[i](x, y, w + i)); });
  }
};

/* ---- 238 Achterbahn ---------------------------------------------------- */
const p27Bahn = {
  n: 285,
  baue(svg) {
    const B = this.B = 940;
    // Verlauf eines Projekts: gemächlicher Anstieg, Absturz, kleine Erholung, zweiter Absturz, langer Aufstieg
    const P = this.P = [[230, 800], [360, 770], [520, 560], [660, 300], [740, 235], [820, 300], [900, 560], [980, 760], [1060, 780], [1150, 620], [1230, 500], [1310, 560], [1390, 740], [1470, 800], [1560, 700], [1660, 480], [1760, 400], [1860, 385]];
    const w = []; for (let i = 0; i < P.length - 1; i++) { const q = j => P[Math.min(Math.max(j, 0), P.length - 1)], [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let j = 0; j < 24; j++) { const t = j / 24, h = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3); w.push([h(0), h(1)]); } } w.push(P[P.length - 1]);
    this.w = w; this.l = [0]; w.slice(1).forEach((q, i) => this.l.push(this.l[i] + Math.hypot(q[0] - w[i][0], q[1] - w[i][1]))); this.ganz = this.l[this.l.length - 1];
    // Fahrt: bergauf zieht die Kette, bergab wird der Wagen schneller
    this.s = []; let s = 60, v = 5; for (let i = 0; i < 400; i++) { this.s.push(s); const [, , st1] = this.bei(s); v += 1.5 * Math.sin(st1); v = Math.min(Math.max(v * 0.985, 11.5), 38); s = Math.min(s + v, this.ganz - 70); }
    svg.innerHTML = grundflaeche("p27b-r") + `${strich(`M150,60V${B}H1880`, 8)}${strich("M132,86L150,52L168,86M1856,922L1890,940L1856,958", 8)}${strich([1, 2, 3, 4, 5].map(i => `M136,${B - i * 145}h28`).join("") + [1, 2, 3, 4, 5, 6, 7].map(i => `M${150 + i * 225},${B - 14}v28`).join(""), 6)}<g class="stuetzen"></g><g class="wagen"></g><g class="gleis"></g><g class="punkte"></g>`;
    for (const k of ["stuetzen", "wagen", "gleis", "punkte"]) this[k] = svg.querySelector("." + k);
    this.wagen.innerHTML = `<g class="fahrt"></g><g class="fig" transform="translate(-6 -6)"></g>${flaeche("M-84,-86L-70,-22H70L92,-64L64,-86L52,-62H-60L-66,-86Z", WEISS, 6)}${kreis(-46, -14, 15, WEISS, 6)}${kreis(46, -14, 15, WEISS, 6)}`;
    this.fig = this.wagen.querySelector(".fig"); this.fahrt = this.wagen.querySelector(".fahrt");
  },
  bei(s) { const l = this.l; let k = 0, h = l.length - 1; while (h - k > 1) { const m = (k + h) >> 1; if (l[m] <= s) k = m; else h = m; } const t = Math.min((s - l[k]) / (l[h] - l[k]), 1), a = this.w[k], b = this.w[h]; return [mische(a[0], b[0], t), mische(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])]; },
  zeige(f) {
    const zeichnet = weg(f, 6, 44) * 0.4 + anteil(f, 6, 44) * 0.6, n = Math.max(2, Math.round(zeichnet * (this.w.length - 1)) + 1), w = this.w.slice(0, n), d = "M" + w.map(p => r1(p[0]) + "," + r1(p[1])).join("L"), bau = f >= 50;
    // aus der Kurve wird ein Gleis: zweite Schiene, Schwellen, Stützen
    const g = weg(f, 52, 14); let sch = "", stz = "", zw = "";
    if (bau) for (let s = 30, i = 0; s < this.ganz; s += 34, i++) { const auf = weg(f, 54 + 18 * s / this.ganz, 10); if (auf <= 0) continue; const [x, y, a] = this.bei(s), nx = -Math.sin(a), ny = Math.cos(a); sch += `M${r1(x)},${r1(y)}l${r1(20 * nx * auf)},${r1(20 * ny * auf)}`; if (i % 4 === 1) { const h = (this.B - y - 20) * auf; stz += `M${r1(x)},${this.B}V${r1(this.B - h)}`; if (h > 150) for (let q = 0; q + 110 < h; q += 110) zw += `M${r1(x)},${r1(this.B - q)}l0,0`; } }
    const unten = this.w.map((p, i) => { const q = this.w[Math.min(i + 1, this.w.length - 1)], o = this.w[Math.max(i - 1, 0)], a = Math.atan2(q[1] - o[1], q[0] - o[0]); return r1(p[0] - 20 * g * Math.sin(a)) + "," + r1(p[1] + 20 * g * Math.cos(a)); }).join("L");
    this.stuetzen.innerHTML = stz ? strich(stz, 6) : "";
    this.gleis.innerHTML = (bau ? strich(sch, 6) + strich("M" + unten, 5) : "") + strich(d, bau ? 8 : 10, rund);
    let pk = ""; const pg = 1 - weg(f, 50, 10); if (pg > 0) for (let i = 0; i < this.P.length; i += 2) if (this.P[i][0] <= w[w.length - 1][0] + 2) pk += viereck(this.P[i][0] - 13 * pg, this.P[i][1] - 13 * pg, 26 * pg, 26 * pg, WEISS, 6); this.punkte.innerHTML = pk;
    const t = f - 80; zeig(this.wagen, t >= 0); if (t < 0) return;
    const s = this.s[Math.min(t, 399)], [x, y, a] = this.bei(s), v = this.s[Math.min(t + 1, 399)] - s, [, , a2] = this.bei(Math.min(s + 40, this.ganz)), [, , a0] = this.bei(Math.max(s - 40, 0)), am = (a0 + a + a2) / 3, auf = plopp(t, 0, 10);
    this.wagen.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) rotate(${r1(am * 180 / Math.PI)}) scale(${Math.max(auf, 0.01).toFixed(3)})`);
    const ab = am > 0.35, oben = v < 13 && am < -0.2 && x > 560 && x < 760;
    setze(this.fig, figur("p27-bahn", s >= this.ganz - 71 ? "froh" : ab ? "hoch" : oben || (x > 690 && x < 800) ? "bang" : x > 1500 && am < 0 ? "froh" : "faehrt", 9));
    this.fahrt.innerHTML = v > 17 ? strich(`M-120,-110h${r1(-v * 3)}M-110,-60h${r1(-v * 4)}M-130,-160h${r1(-v * 2.4)}`, 6) : "";
  }
};

/* ---- 239 Greifautomat -------------------------------------------------- */
const p27Greifer = {
  n: 270,
  baue(svg) {
    const X0 = 760, X1 = 1640, Y0 = 60, BO = this.BO = 690;
    svg.innerHTML = grundflaeche("p27g-r") + strich("M0,1010H1920", 6) + `${viereck(X0 - 30, Y0 - 20, X1 - X0 + 60, 1030 - Y0, WEISS, 8)}${viereck(X0, Y0 + 60, X1 - X0, BO - Y0 - 60, PAPIER, 7)}${strich(`M${X0},${Y0 + 96}H${X1}`, 6)}<g class="haufen"></g><g class="gut"></g><g class="g"></g>
      ${viereck(X0, BO, X1 - X0, 34, WEISS, 7)}<g class="schacht">${viereck(X0 + 3, BO - 130, 172, 130, WEISS, 6)}${viereck(X0 + 175, BO - 150, 16, 150, INK, 4)}</g>${viereck(X0 + 14, BO + 92, 190, 150, INK, 6)}${vieleck([[X0 + 24, BO + 102], [X0 + 194, BO + 102], [X0 + 180, BO + 180], [X0 + 38, BO + 180]], WEISS, 5)}
      ${viereck(X0 + 330, BO + 82, 450, 130, WEISS, 6)}<g class="lampen"></g>${viereck(X0 - 132, BO + 74, 104, 30, WEISS, 7)}<g class="knueppel"></g>${strich(`M${X0 + 30},${Y0 + 190}L${X0 + 130},${Y0 + 80}M${X0 + 30},${Y0 + 250}L${X0 + 184},${Y0 + 80}`, 5)}<g class="fig"></g>`;
    for (const k of ["haufen", "gut", "g", "lampen", "knueppel", "fig", "schacht"]) this[k] = svg.querySelector("." + k);
    this.schacht.innerHTML = strich(`M${X0 + 183},${BO}V${BO - 170}`, 14) + strich(`M${X0 + 50},${BO - 40}h70l-14,-14m14,14l-14,14`, 0);
    this.schacht.innerHTML += vieleck([[X0 + 60, BO - 74], [X0 + 116, BO - 74], [X0 + 116, BO - 48], [X0 + 140, BO - 48], [X0 + 88, BO - 8], [X0 + 36, BO - 48], [X0 + 60, BO - 48]], INK, 2);
    // Berg aus Dingen, obenauf das Gesuchte
    [["karton", 1060, 660, 170, -8], ["buch", 1230, 668, 130, 14], ["akten", 1385, 660, 150, -6], ["karton", 1540, 650, 180, 7], ["telefon", 1150, 580, 150, 22], ["uhr", 1545, 540, 120, 16], ["ordner", 1300, 590, 150, -48], ["tasse", 1010, 590, 84, -20], ["klemmbrett", 1455, 570, 150, 40], ["akten", 1240, 610, 120, 10]].forEach(([n, x, y, h, w]) => { const g = dingBei(this.haufen, n, "p27g-r", h); g.setAttribute("transform", ort(x, y - 40, ` rotate(${w})`)); });
    this.gut.innerHTML = `<g>${viereck(-56, -62, 112, 124, GRUEN, 7)}${strich("M-32,-34H32M-32,-10H32", 7)}${haken(2, 34, 36, 9)}</g>`;
    this.g.innerHTML = `<g class="wagen">${viereck(-60, 138, 120, 34, WEISS, 7)}${kreis(-34, 138, 12, WEISS, 6)}${kreis(34, 138, 12, WEISS, 6)}</g><g class="seil"></g><g class="kopf"></g>`;
    this.wagen = svg.querySelector(".wagen"); this.seil = svg.querySelector(".seil"); this.kopf = svg.querySelector(".kopf");
    schiebe(this.fig, 420, 1010); this.X0 = X0;
  },
  zeige(f) {
    // Greifer: hin, senken, zugreifen, heben, fahren, loslassen kurz vor dem Schacht
    const ZX = 1350, ZY = 440, x = mische(mische(mische(900, 1430, weg(f, 8, 30)), ZX, weg(f, 42, 14)), 1010, sanft((f - 118) / 50)), y0 = 250, tief = weg(f, 60, 24) - weg(f, 96, 22), y = mische(y0, ZY - 92, tief), LOS = 164;
    const auf = f < 86 ? 1 : f < LOS ? 1 - weg(f, 84, 10) * 0.62 : Math.min(0.38 + 0.8 * weg(f, LOS, 5), 1) - weg(f, 196, 12), pendel = 5 * Math.sin((f - 118) * 0.2) * (f > 118 && f < 200 ? 1 - Math.abs((f - 159) / 41) : 0) + (f > 150 && f < LOS ? 2 * Math.sin(f * 2) : 0);
    schiebe(this.wagen, x, 0);
    this.seil.innerHTML = strich(`M${r1(x)},172L${r1(x - Math.sin(pendel * Math.PI / 180) * (y - 160))},${r1(y - 60)}`, 7);
    const hx = x - Math.sin(pendel * Math.PI / 180) * (y - 160);
    schiebe(this.kopf, hx, y, ` rotate(${r1(pendel)})`);
    const fing = s => `<g transform="translate(${s * 34} -20) rotate(${r1(-s * (6 + 30 * auf))})">${vieleck([[-9, 0], [9, 0], [9 + s * 32, 62], [9 + s * 8, 128], [-9 + s * 4, 118], [-9 + s * 20, 64]], WEISS, 6)}</g>`;
    this.kopf.innerHTML = fing(-1) + fing(1) + viereck(-58, -62, 116, 48, WEISS, 7) + kreis(0, -38, 11, INK, 2);
    // Beute hängt am Greifer, fällt, prallt an der Schachtwand ab und rutscht zurück auf den Berg
    let gx = ZX, gy = ZY, gw = -6;
    if (f >= 94 && f < LOS) { gx = hx - 92 * Math.sin(pendel * Math.PI / 180) * -0.2; gy = y + 92; gw = mische(-6, pendel + 3, weg(f, 94, 12)); }
    else if (f >= LOS) { const t = f - LOS, u = Math.min(t / 13, 1), v = Math.min(Math.max((t - 13) / 18, 0), 1), w = Math.min(Math.max((t - 31) / 12, 0), 1); gx = mische(mische(1012, 992, u), 1108, v); gy = mische(mische(y0 + 92, 478, u * u), 498, v) - 4 * 74 * v * (1 - v) - 4 * 14 * w * (1 - w); gw = mische(mische(4, -18, u), 16, v); }
    schiebe(this.gut, gx, gy, ` rotate(${r1(gw)})`);
    this.lampen.innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${this.X0 + 380 + i * 70}" cy="${this.BO + 147}" r="20" fill="${(i + Math.floor(f / 15)) % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="6"/>`).join("");
    const k = f < 38 ? 18 * weg(f, 6, 6) : f < 58 ? -14 : f < 118 ? 0 : f < 168 ? -18 : 0;
    this.knueppel.innerHTML = `<g transform="translate(${this.X0 - 82} ${this.BO + 74}) rotate(${r1(k)})">${strich("M0,0V-58", 12)}${kreis(0, -70, 22, WEISS, 7)}</g>`;
    setze(this.fig, akt("p27-greifer", f, [[0, "spielt"], [56, "gespannt"], [104, "jubelt"], [168, "sinkt"]]));
  }
};

/* ---- 240 Kartenhaus ---------------------------------------------------- */
const p27Karten = {
  n: 255,
  baue(svg) {
    const BO = this.BO = 900, L = 176, HK = 150, D = [58, -30]; this.D = D;
    svg.innerHTML = grundflaeche("p27k-r") + vieleck([[430, BO - 60], [1520, BO - 60], [1600, BO + 30], [350, BO + 30]], WEISS, 7) + viereck(350, BO + 30, 1250, 22, INK, 4) + `<g class="a"></g><g class="b"></g><g class="k"></g><g class="blatt"></g><g class="hand"></g>`;
    for (const k of ["a", "b", "k", "blatt", "hand"]) this[k] = svg.querySelector("." + k);
    schiebe(this.a, 210, 1000); schiebe(this.b, 1735, 1000);
    // Karte als Strecke von p nach q, nach hinten verlängert um D: [px, py, qx, qy, Reihenfolge]
    const K = this.K = [], X = 930; const N = 4;
    for (let e = 0; e < N; e++) {
      const n = N - e, y = BO - e * (HK + 12), x0 = X - (n * L) / 2;
      for (let i = 0; i < n; i++) { K.push({ p: [x0 + i * L + 12, y], q: [x0 + i * L + L / 2, y - HK], e, i }); K.push({ p: [x0 + (i + 1) * L - 12, y], q: [x0 + i * L + L / 2, y - HK], e, i, r: 1 }); }
      for (let i = 0; i < n - 1; i++) K.push({ p: [x0 + i * L + L / 2 - 12, y - HK - 6], q: [x0 + (i + 1) * L + L / 2 + 12, y - HK - 6], e, i, liegt: 1 });
    }
    this.letzte = K.findIndex(k => k.e === N - 1 && k.r); this.oben = [X, BO - (N - 1) * (HK + 12) - HK];
    K.forEach((k, j) => { k.m = [(k.p[0] + k.q[0]) / 2, (k.p[1] + k.q[1]) / 2]; k.w = Math.atan2(k.q[1] - k.p[1], k.q[0] - k.p[0]); k.l = Math.hypot(k.q[0] - k.p[0], k.q[1] - k.p[1]); const z = zufall(j + 3); k.zx = X + (k.m[0] - X) * 1.35 + (z - 0.5) * 260; k.zx = Math.min(Math.max(k.zx, 470), 1440); k.zy = BO + 6 - 52 * zufall(j + 40) - 16 * k.e; k.zw = (zufall(j + 70) - 0.5) * 0.35 + (k.w < -1.6 ? Math.PI : 0) * (z > 0.5 ? 1 : -1); k.ab = 176 + (N - 1 - k.e) * 3 + 6 * z; });
  },
  karte(m, w, l, i) {
    const [dx, dy] = this.D, c = Math.cos(w) * l / 2, s = Math.sin(w) * l / 2, P = [[m[0] - c, m[1] - s], [m[0] + c, m[1] + s]], q = (u, v) => [P[0][0] + (P[1][0] - P[0][0]) * u + dx * v, P[0][1] + (P[1][1] - P[0][1]) * u + dy * v];
    let z = ""; for (const [a, b] of [[0.2, 0.82], [0.38, 0.6], [0.56, 0.82], [0.74, 0.5]]) z += "M" + ecken([q(a, 0.18)]) + "L" + ecken([q(a, b)]);
    return vieleck([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], WEISS, 5) + strich(z, 4) + strich("M" + ecken([q(0, 0)]) + "L" + ecken([q(1, 0)]), 8);
  },
  zeige(f) {
    // Ankunft der letzten Karte, Stille, ein Blatt landet, alles fällt
    const kommt = weg(f, 6, 40), da = f >= 50, los = f >= 58, land = 150, wank = f < 50 ? 0.5 * Math.sin(f * 0.5) * 0 : f < 72 ? 2.4 * Math.sin((f - 50) * 0.9) * Math.exp(-(f - 50) / 9) : f < land ? 0 : f < 176 ? (0.6 + (f - land) * 0.26) * Math.sin((f - land) * 0.55) : 0;
    let g = "";
    const reihe = this.K.map((k, j) => [k, j]).sort((a, b) => (a[0].e - b[0].e) || ((a[0].liegt || 0) - (b[0].liegt || 0)) || (a[0].i - b[0].i) || ((a[0].r || 0) - (b[0].r || 0)));
    for (const [k, j] of reihe) {
      let m = k.m, w = k.w; const h = (this.BO - k.m[1]) / 640;
      if (j === this.letzte && !da) { m = [mische(k.m[0] + 300, k.m[0], kommt), mische(k.m[1] - 560, k.m[1], kommt)]; w = mische(k.w + 0.5, k.w, kommt); }
      else if (f >= k.ab) { const t = Math.min((f - k.ab) / (13 + 12 * h), 1), n = f - k.ab - 13 - 12 * h; m = [mische(k.m[0], k.zx, t), mische(k.m[1], k.zy, t * t) - 40 * Math.sin(Math.PI * t) * zufall(j) - (n > 0 && n < 8 ? 10 * Math.sin(Math.PI * n / 8) : 0)]; w = mische(k.w, k.zw, t) + (1 - t) * t * 3 * (zufall(j + 9) - 0.5); }
      else m = [k.m[0] + wank * 7 * h, k.m[1]], w = k.w + wank * 0.006 * (k.liegt ? 0 : 1);
      g += this.karte(m, w, k.l, j);
      if (j === this.letzte && !los) this.griff = m;
    }
    this.k.innerHTML = g;
    // Hand bringt die Karte zwischen Daumen und Zeigefinger
    const L = this.K[this.letzte], weg2 = weg(f, 56, 26), hm = f < 50 ? this.griff : [L.m[0] + 640 * weg2, L.m[1] - 620 * weg2], sp = 12 * weg(f, 50, 6);
    zeig(this.hand, f < 84);
    if (f < 84) this.hand.innerHTML = `<g transform="${ort(hm[0] + 50, hm[1] - 26)}">${finger3([[250, -20], [90, 40 + sp], [2, 22 + sp]], 50)}<polyline points="260,-70 1100,-420" fill="none" stroke="${INK}" stroke-width="182"/><polygon points="170,-70 250,-150 370,-110 330,20 230,30" fill="${INK}" stroke="${INK}" stroke-width="66" stroke-linejoin="round"/>${finger3([[290, -110], [130, -120 - sp], [24, -26 - sp]], 50)}${finger3([[300, -60], [170, -66], [92, -8]], 46)}${finger3([[310, -10], [214, -8], [150, 34]], 46)}<polyline points="260,-70 1100,-420" fill="none" stroke="${WEISS}" stroke-width="170"/><polygon points="190,-70 256,-140 370,-110 330,14 236,16" fill="${WEISS}" stroke="${WEISS}" stroke-width="40" stroke-linejoin="round"/></g>`;
    // Das Blatt segelt herab
    const [ox, oy] = this.oben, t = anteil(f, 84, land - 84), nach = f >= 176 ? Math.min((f - 176) / 26, 1) : 0, sw = (1 - t) * Math.sin(t * 13), x = ox + 30 + 230 * sw + 120 * nach, y = mische(-90, oy - 24, t) + 26 * Math.abs(sw) + nach * nach * (this.BO - oy - 60);
    this.blatt.innerHTML = f >= 80 ? `<g transform="${ort(x + (f < 176 ? wank * 8 : 0), y)} rotate(${r1(24 * (1 - t) * Math.cos(t * 13) + 160 * nach * (1 - nach))})">${vieleck([[-74, 12], [44, 12], [84, -22], [-34, -22]], GRUEN, 6)}${strich("M-34,2H30M-16,-10H46", 5)}</g>` : "";
    for (const n of "ab") setze(this[n], akt("p27-karten-" + n, f, [[0, "steht"], [14, "haelt"], [182, "schreck"]]));
  }
};

/* ---- 283 Kaffee als Treibstoff ----------------------------------------- */
const p27Kaffee = {
  n: 240,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p27c-r")}</defs>` + `<g transform="translate(0 120)">${szene("p27-kaffee", "p27c")}</g>`; svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    svg.querySelector("rect").setAttribute("y", -140); svg.querySelector("rect").setAttribute("height", 1300);
    const M = MASS["p27-kaffee"], s = this.s = M.s, w = welt(svg) || ding(svg, "tisch").parentNode, T = M.fuss.tisch, S = M.fuss.server, P = (r, l, q) => ipw(r, l, q, s);
    const kp = [T[0] + 0.75, T[1] + 0.12];
    this.maschine = [0, 1, 2, 3, 4, 5, 6].map(i => neu(w, `<g transform="${ort(...P(kp[0], kp[1], 24))}">${teil("p27-kaffee-" + i, "p27c-r")}</g>`));
    // Server ganz nach vorn über den Schlauch, damit der in seiner Oberseite steckt
    const a = this.a = P(kp[0] + 0.42, kp[1] + 0.3, 24 + 12), b = P(S[0] + 0.4, S[1] + 0.4, 48);
    const q = (u, y) => [mische(a[0], b[0], u), y], pts = [a, q(0.12, a[1] + 34), q(0.3, a[1] + 104), q(0.5, a[1] + 112), q(0.64, a[1] + 20), q(0.76, b[1] - 128), q(0.92, b[1] - 142), [b[0], b[1] - 74], [b[0], b[1] + 4]];
    this.schlauch = neu(w, ""); this.k = kurve(pts); const e = document.createElementNS(NS, "path"); e.setAttribute("d", this.k); this.L = e.getTotalLength(); this.bei = u => { const q = e.getPointAtLength(u * this.L); return [q.x, q.y]; };
    this.stutzen = neu(w, `${vieleck([[b[0] - 34, b[1] - 6], [b[0], b[1] - 23], [b[0] + 34, b[1] - 6], [b[0], b[1] + 11]], INK, 4)}`);
    this.lampen = neu(w, ""); this.dampf = neu(w, "");
    // drei Einschübe des Servers: Lage der Lämpchen auf der rechten Seite
    this.lp = [0, 1, 2].map(i => P(S[0] + S[3], S[1] + 0.66, 37 - i * 12.6)); this.kopf = b;
    this.fig = neu(w, ""); schiebe(this.fig, ...P(4.6, 4.7, 0)); this.P = P;
    this.schutt = neu(w, "", this.schlauch);
  },
  zeige(f) {
    // Kanne leert sich, je Schluck läuft eine Welle durch den Schlauch; ist sie leer, stehen die Lampen still
    const leer = 168, voll = f < 20 ? 6 : f < leer ? 6 - 6 * (f - 20) / (leer - 20) : f > 216 ? 6 * anteil(f, 216, 20) : 0, st2 = Math.round(voll);
    this.maschine.forEach((g, i) => zeig(g, i === st2));
    const lebt = f >= 26 && f < leer + 6;
    let s = `<path d="${this.k}" fill="none" stroke="${INK}" stroke-width="32" stroke-linejoin="round"/>`, i2 = `<path d="${this.k}" fill="none" stroke="${WEISS}" stroke-width="20" stroke-linejoin="round"/>`;
    for (let i = 0; i < 12; i++) { const t0 = 20 + i * 12.4, u = (f - t0) / 30; if (u <= 0.02 || u >= 0.97 || t0 > leer) continue; const [x, y] = this.bei(u), r = 25 * Math.min(1, u * 8, (1 - u) * 8); s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r + 6)}"/>`; i2 += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${WEISS}"/><path d="M${r1(x - r * 0.5)},${r1(y - r * 0.1)}a${r1(r * 0.5)},${r1(r * 0.5)} 0 0 1 ${r1(r * 0.5)},${r1(-r * 0.5)}" fill="none" stroke="${INK}" stroke-width="4"/>`; }
    // Klebeband um den Schlauch
    const [bx, by] = this.bei(0.47), [bx2, by2] = this.bei(0.49), bw = Math.atan2(by2 - by, bx2 - bx) * 180 / Math.PI;
    this.schlauch.innerHTML = s + i2 + `<g transform="${ort(bx, by)} rotate(${r1(bw)})">${viereck(-24, -21, 48, 42, "url(#p27c-r)", 5)}</g>`;
    // Server: Lampen flackern im Takt, Hitze steigt auf
    this.lampen.innerHTML = this.lp.map(([x, y], i) => { const an = lebt && (Math.floor(f / 5) + i * 2) % 3 !== 0; return `<g transform="translate(${r1(x)} ${r1(y)}) skewY(-26.6)">${viereck(-9, -9, 18, 18, an && i === 0 ? GRUEN : an ? WEISS : INK, 4)}</g>`; }).join("");
    const [kx, ky] = this.kopf; let d = ""; if (lebt) for (let i = 0; i < 3; i++) { const q = ((f / 26 + i / 3) % 1), x = kx + 90 + 26 * i, y = ky - 26 - 90 * q, h = 40 * Math.sin(Math.PI * q); if (h > 6) d += `M${x},${r1(y)}q-12,${r1(-h / 2)} 0,${r1(-h)}t0,${r1(-h)}`; }
    this.dampf.innerHTML = d ? strich(d, 6, rund) : "";
    setze(this.fig, akt("p27-tanker", f, [[0, "steht"], [34, "daumen"], [128, "-daumen"], [140, "schaut"], [174, "schreck"], [222, "-schreck"], [232, "steht"]]));
  }
};

Object.assign(EFFEKTE, { p27Mixer, p27Sieb, p27Wasch, p27Toaster, p27Zwiebel, p27Rad, p27Spiegel, p27Bahn, p27Greifer, p27Karten, p27Kaffee });
}
