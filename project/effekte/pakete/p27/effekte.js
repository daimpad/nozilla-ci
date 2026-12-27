/* Paket 27: Küche und Jahrmarkt. Entwürfe, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.stand !== svg) { g.stand = svg; g.innerHTML = svg; } }

/* ---- Zeichnen ---- */
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}`;
const viereck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const rund = ' stroke-linecap="round"';
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const flaeche = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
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
  g.querySelectorAll("[stroke-width]").forEach(e => e.setAttribute("stroke-width", r1((+e.getAttribute("stroke-width") > 1.4 ? 3.5 : 2.6) / q)));
  g.mass = [b.width * q, b.height * q]; return g;
}
/* Linien einer Zeichnung, die mit s vergrößert wird: Sie behalten im Bild ihre Dicke */
const duenn = (svg, s) => svg.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v / s)}"`);
/* Haltungen der Figur nacheinander: [[ab, Haltung, Dauer des Übergangs], …]. h: Orte beider Hände in Einheiten ab dem Fußpunkt; die Hände
   wandern auf geradem Weg, die Ellbogen folgen. wo: [x, y, g] */
const RUHT = [[-17, -29], [17, -29]], RAUFT = [[-25, -86], [25, -86]], JUBEL = f => [[-27 - 2 * Math.sin(f * 0.24), -91 + 2 * Math.sin(f * 0.24 + 1)], [27 + 2 * Math.sin(f * 0.24 + 0.9), -91 + 2 * Math.sin(f * 0.24 + 2)]];
function haltung(f, plan, wo, ell = 0) {
  let p = plan[0][1]; for (const [ab, q, n = 12] of plan.slice(1)) if (f >= ab) p = MENSCH.misch(p, q, MENSCH.weich((f - ab) / n));
  return p.h ? { ...p, arme: p.h.map((q, i) => ({ zu: [wo[0] + q[0] * wo[2], wo[1] + q[1] * wo[2]], hand: (p.hand || [])[i] || "locker", ...(ell ? { ellbogen: i ? ell : -ell } : {}) })) } : p;
}
/* Rohr als Doppellinie, b Breite samt Rand */
const rohr2 = (d, b) => strich(d, b, rund) + `<path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(b - 6.5)}" stroke-linejoin="round"${rund}/>`;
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
const blase = (x, y, a, b, w = 5) => { const s = x < 0 ? -1 : 1, d = s * a; return `<path d="M0,0L${r1(x - d * 0.62)},${r1(y + b * 0.78)}A${a},${b} 0 1 ${s > 0 ? 1 : 0} ${r1(x - d * 0.24)},${r1(y + b * 0.97)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
/* Gedankenblase: zwei kleine Kreise vom Kopf (0, 0) zur Mitte (x, y) */
const gedanke = (x, y, a, b, w = 5) => { const s = Math.hypot(x, y); return kreis(x * 0.14, y * 0.14, 11, WEISS, w) + kreis(x * 0.32, y * 0.32, 19, WEISS, w) + `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>`; };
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
const ZIFFERBLATT = (r, f) => kreis(0, 0, r, WEISS, 5) + strich([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => { const a = i * PI2 / 12, q = i % 3 ? 0.84 : 0.74; return `M${r1(r * 0.92 * Math.cos(a))},${r1(r * 0.92 * Math.sin(a))}L${r1(r * q * Math.cos(a))},${r1(r * q * Math.sin(a))}`; }).join(""), 4) + strich(`M0,0L${r1(r * 0.62 * Math.sin(f * 0.12))},${r1(-r * 0.62 * Math.cos(f * 0.12))}M0,0L${r1(r * 0.42 * Math.sin(f * 0.01 + 2))},${r1(-r * 0.42 * Math.cos(f * 0.01 + 2))}`, 5, rund);
const HOERER = `M-86,30C-96,-6 -70,-40 0,-40S96,-6 86,30H34C36,8 26,0 0,0S-36,8 -34,30Z`;
const BLATTWERK = [[-34, -52, -28], [34, -52, 28], [-14, -78, -9], [18, -84, 12]].map(([x, y, w]) => `<g transform="rotate(${w})"><ellipse cx="0" cy="${y}" rx="20" ry="${-y - 6}" fill="${GRUEN}" stroke="${INK}" stroke-width="5"/>${strich(`M0,-6V${y * 1.5}`, 3.5)}</g>`).join("");
const FLACH = {
  uhr: f => `<g transform="translate(0 -72)">${ZIFFERBLATT(66, f)}</g>${strich("M-40,-18L-56,0M40,-18L56,0", 5)}${strich("M-24,-146a24,16 0 0 1 48,0", 5)}`,
  tasse: () => flaeche("M52,-92h26c24,0 24,58 0,58h-26v-16h18c8,0 8,-26 0,-26h-18Z", WEISS, 5) + vieleck([[-58, -112], [58, -112], [48, 0], [-48, 0]], WEISS, 5) + strich("M-55,-86H55", 3.5),
  hoerer: () => `<g transform="translate(0 -34)">${flaeche(HOERER, WEISS, 5)}</g>` + strich("M70,-4c20,0 20,-22 32,-22s8,22 22,22", 3.5),
  pflanze: () => `<g transform="translate(0 -62)">${BLATTWERK}</g>` + vieleck([[-46, -62], [46, -62], [36, 0], [-36, 0]], WEISS, 5) + viereck(-52, -78, 104, 20, WEISS, 5)
};
/* Tasse mit Zifferblatt, Telefonhörer als Henkel, oben wächst die Pflanze */
const MISCHUNG = (f, w = 0) => `<g transform="translate(0 -168) scale(1.15) skewX(${r1(-w)})">${BLATTWERK}</g><g transform="translate(96 -92) rotate(90)">${flaeche(HOERER, WEISS, 5)}</g>${strich("M112,-4c24,0 20,-20 36,-20s12,20 30,20", 3.5)}${vieleck([[-96, -180], [96, -180], [80, 0], [-80, 0]], WEISS, 5)}${strich("M-93,-152H93", 3.5)}<g transform="translate(0 -78)">${ZIFFERBLATT(56, f)}</g>`;
const p27Mixer = {
  n: 285,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27m-r") + NATUR.platte(70, 1850, 900, { tiefe: 90 }) + `<g class="reihe"></g><g class="hof"></g><g class="mixer"><g class="innen"></g><g class="glas"></g><g class="deckel"></g></g><g class="raus"></g>`;
    for (const k of ["reihe", "hof", "mixer", "innen", "glas", "deckel", "raus"]) this[k] = svg.querySelector("." + k);
    // Krug und Sockel, Mitte bei x = 0, Boden bei y = 0
    this.K = 0.75; this.glas.innerHTML = duenn(`${flaeche("M196,-560H262V-300H176L182,-350H214V-510H200Z", WEISS, 5)}${flaeche("M-206,-640H206L160,-230H-160Z", "none", 5)}${strich("M-170,-560h52M-164,-500h36M-158,-440h52M-152,-380h36M-146,-320h52", 3.5)}${strich("M150,-600L122,-330", 3.5)}
      ${vieleck([[-150, -230], [150, -230], [168, -196], [-168, -196]], INK, 5)}${vieleck([[-168, -196], [168, -196], [212, 0], [-212, 0]], INK, 5)}${strich("M-166,-196H166", 5).replaceAll(INK, WEISS)}${viereck(-222, -22, 444, 22, "url(#p27m-r)", 5)}${kreis(0, -106, 44, WEISS, 5)}${strich("M-130,-120h44M-124,-90h38M88,-120h44M88,-90h38", 5).replaceAll(INK, WEISS)}`, this.K);
    this.knopf = neu(this.glas, strich("M0,-106v-34", 7));
    this.deckel.innerHTML = duenn(viereck(-222, -34, 444, 34, WEISS, 5) + viereck(-60, -74, 120, 40, WEISS, 5), this.K);
    this.namen = ["uhr", "tasse", "hoerer", "pflanze"]; this.g = this.namen.map((n, i) => ({ n, e: neu(this.reihe, ""), x: 170 + i * 165 - (i > 2 ? 14 : 0) }));
    this.g.reverse();
  },
  zeige(f) {
    const K = this.K, mx = 1010, an = f >= 92 && f < 158, rx = an ? 4 * Math.sin(f * 2.4) : 0;
    schiebe(this.mixer, mx + rx, 900, ` scale(${K})`);
    this.knopf.setAttribute("transform", `rotate(${r1(80 * (weg(f, 88, 5) - weg(f, 156, 5)))} 0 -106)`);
    // Dinge ducken sich, springen über den Rand und fallen in den Krug
    let innen = "";
    this.g.forEach((t, i) => {
      const ab = 14 + i * 13, u = anteil(f, ab, 24), tief = u > 0 ? 0 : Math.sin(Math.PI * anteil(f, ab - 8, 8)), zx = mx + K * [-66, 62, -50, 50][i], zy = 900 - K * [238, 248, 330, 352][i], auf = Math.min(u / 0.6, 1), ab2 = Math.max((u - 0.6) / 0.4, 0), w = (i % 2 ? 1 : -1) * 20 * u;
      zeig(t.e, f < 92); if (f >= 92) return;
      const hoch = u <= 0 ? 900 : ab2 > 0 ? mische(210, zy, ab2 * ab2) : mische(210, 900, (1 - auf) ** 2), nach = u >= 1 ? -9 * Math.max(0, Math.sin((f - ab - 24) * 0.6)) * Math.exp(-(f - ab - 24) / 6) : 0;
      setze(t.e, FLACH[t.n](f)); schiebe(t.e, mische(t.x, zx, u ** 1.25), hoch + nach, ` rotate(${r1(w)}) scale(${(mische(1, 0.8, u) * (1 + 0.1 * tief)).toFixed(3)} ${(mische(1, 0.8, u) * (1 - 0.16 * tief)).toFixed(3)})`);
    });
    if (f >= 92 && f < 166) {
      // Strudel: Dinge und Stücke kreisen, vorn über, hinten unter den Bögen; ab 158 sinkt alles zusammen
      const w = (f - 92) * 0.42 + 0.004 * (f - 92) ** 2, q = anteil(f, 96, 60), T = [], eng = 1 - weg(f, 156, 10);
      this.namen.forEach((n, i) => { const a = w + i * PI2 / 4, y = -300 - 74 * i - 12 * Math.sin(f * 0.7 + i), R = 74 + i * 14, s = 0.72 * (1 - 0.75 * q); T.push([Math.sin(a), `<g transform="${ort(R * eng * Math.cos(a), mische(-330, y, eng), ` rotate(${r1((f * 17 + i * 90) % 360)}) scale(${s.toFixed(3)}) translate(0 60)`)}">${FLACH[n](f).replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(Math.min(+v, 3.5) / Math.max(s, 0.3))}"`)}</g>`]); });
      for (let i = 0; i < 18; i++) { const a = w * 1.2 + i * 2.4, y = mische(-330, -262 - 17 * i, eng), R = (60 + i * 5) * eng; T.push([Math.sin(a), `<g transform="${ort(R * Math.cos(a), y, ` rotate(${r1(f * 23 + i * 50)})`)}">${viereck(-9 - 5 * q, -7 - 3 * q, 18 + 10 * q, 14 + 6 * q, i % 4 === 1 ? GRUEN : i % 3 ? WEISS : "url(#p27m-r)", 3.5)}</g>`]); }
      let boegen = ""; for (let i = 0; i < 6; i++) { const y = -258 - 58 * i, b = 118 + i * 9, v = f * 0.9 + i; boegen += `M${r1(-b)},${y}A${b},${22} 0 0 0 ${b},${y + r1(8 * Math.sin(v))}`; }
      innen = T.sort((a, b) => a[0] - b[0]).map(t => t[1]).join("") + (f < 158 ? strich(boegen, 3.5, ` stroke-dasharray="70 30" stroke-dashoffset="${r1(-f * 31)}"`) : "");
    }
    /* Heraus kommt eins mit allen Merkmalen: Es ballt sich aus den Stücken, klopft zweimal an den Deckel, hebt ihn mit den Blättern, schaut hinaus,
       springt senkrecht über den Rand und fällt. Der Deckel fällt zurück auf den Krug. Maße hier in Bildpunkten, der Krug steht in K verkleinert. */
    const wird = weg(f, 156, 9), klopf = f >= 168 && f < 186 ? Math.abs(Math.sin((f - 168) / 9 * Math.PI)) : 0, hebt = weg(f, 188, 16), AB = 216, DAUER = 30, t1 = f - AB, u = anteil(f, AB, DAUER), t2 = t1 - DAUER;
    let y = -180 - 34 * klopf - 138 * hebt, x = 0, w = 0, bx = 1, by = 1, blatt = 0;
    if (f >= 204 && f < AB) { w = 6 * Math.sin((f - 204) / 12 * PI2); blatt = -w * 1.6; const duck = Math.sin(Math.PI * anteil(f, 210, 7)); by = 1 - 0.1 * duck; bx = 1 + 0.06 * duck; }
    if (t1 >= 0) { const v = 34.9, g = 3.04, tempo = Math.max(-1, Math.min(1, (v - g * t1) / v)); x = 620 * u ** 1.5; y = t2 >= 0 ? 0 : Math.min(-318 - v * t1 + g / 2 * t1 * t1, 0); by = 1 + 0.09 * Math.abs(tempo); bx = 2 - by; w = 9 * Math.sin(Math.PI * u); blatt = -16 * tempo; }
    if (t2 >= 0) { const q = Math.exp(-t2 / 6); by = 1 - 0.17 * q * Math.cos(t2 * 0.6); bx = 2 - by; w = -4 * Math.exp(-t2 / 8) * Math.sin(t2 * 0.45); blatt = 20 * Math.exp(-t2 / 9) * Math.cos(t2 * 0.4); }
    const s = mische(0.76, 1.42, sanft((u - 0.35) / 0.65)) * mische(0.25, 1, wird), ding = m => `<g transform="${ort((x - 16 * wird * (1 - u)) / m, (y - 100 * (1 - wird)) / m, ` rotate(${r1(w)}) scale(${(s * bx / m).toFixed(3)} ${(s * by / m).toFixed(3)})`)}">${duenn(MISCHUNG(f, blatt), s)}</g>`;
    this.innen.innerHTML = innen + (f >= 156 && t1 < 6 ? ding(K) : ""); this.raus.innerHTML = t1 >= 6 ? `<g transform="translate(${mx} 900)">${ding(1)}</g>` : "";
    // Deckel: auf zum Füllen, zu, klopft, sitzt auf den Blättern, fällt zurück und wackelt nach
    const offen = f < 84 ? weg(f, 4, 10) : 1 - weg(f, 78, 10), kopf = (-y + 317 * s * by) / K - 640, d1 = f - AB - 11, FALL = 15, ab3 = anteil(d1, 0, FALL), hut = f >= 188 && d1 < 0 ? Math.max(kopf, 0) : d1 >= 0 ? 413 * (1 - ab3 * ab3) : 26 * klopf, zu = d1 - FALL;
    const dreh = f < 92 ? 38 * offen : f < 188 ? 5 * klopf * (f < 177 ? 1 : -1) : d1 < 0 ? w : zu < 0 ? mische(4, -22, Math.sin(Math.PI * ab3)) : 3 * Math.exp(-zu / 5) * Math.sin(zu * 0.9), seit = f < 92 ? offen : 0;
    this.deckel.setAttribute("transform", ort(330 * seit + (f >= 204 && d1 < 0 ? w * 5 + x / K * 0.5 : -190 * Math.sin(Math.PI * ab3)), -640 - 60 * seit - hut, ` rotate(${r1(dreh)})`));
    this.hof.innerHTML = an ? strich(`M${mx - 270},480l-44,-20M${mx - 266},570h-50M${mx - 260},660l-44,20M${mx + 290},480l44,-20M${mx + 296},570h50`, 5) : t2 >= 0 && t2 < 12 ? strich(`M${mx + 440},880l${-30 - t2 * 3},-14M${mx + 432},904h${-34 - t2 * 3}M${mx + 800},880l${30 + t2 * 3},-14M${mx + 808},904h${34 + t2 * 3}`, 5) : "";
  }
};

/* ---- 224 Sieb ---------------------------------------------------------- */
const p27Sieb = {
  n: 225, varianten: { eins: "ein Blatt bleibt liegen", drei: "drei Blätter bleiben liegen, eines davon grün" },
  baue(svg, v) {
    this.drei = v === "drei";
    const Y = this.Y = 470, X = 960;
    svg.innerHTML = grundflaeche("p27i-r") + NATUR.platte(420, 1500, 990, { tiefe: 90 }) + `<g class="haufen"></g><g class="unten"></g><g class="s"><g class="h"></g><g class="drin"></g><g class="v"></g></g><g class="oben"></g><g class="zeichen"></g>`;
    for (const k of ["haufen", "unten", "s", "h", "drin", "v", "oben", "zeichen"]) this[k] = svg.querySelector("." + k);
    const A = 560, B = 128, T = 120;                                   // Reifen: halbe Breite, halbe Tiefe, Höhe
    let netz = ""; for (let i = -9; i <= 9; i++) { const u = i / 10, q = Math.sqrt(1 - u * u); netz += `M${r1(u * A * 0.97)},${r1(T - B * q)}V${r1(T + B * q)}`; } for (let i = -4; i <= 4; i++) { const u = i / 5, q = Math.sqrt(1 - u * u); netz += `M${r1(-A * 0.97 * q)},${r1(T + u * B)}H${r1(A * 0.97 * q)}`; }
    this.h.innerHTML = `<path d="M${-A},0A${A},${B} 0 0 1 ${A},0V${T}A${A},${B} 0 0 1 ${-A},${T}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${strich(netz, 3.5)}`;
    this.v.innerHTML = `<path d="M${-A},0A${A},${B} 0 0 0 ${A},0V${T}A${A},${B} 0 0 1 ${-A},${T}Z" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M${-A},0A${A},${B} 0 0 0 ${A},0" transform="translate(0 20)" fill="none" stroke="${INK}" stroke-width="3.5"/>${viereck(-A - 190, 34, 194, 46, WEISS, 5)}${viereck(A - 4, 34, 194, 46, WEISS, 5)}${viereck(-A - 214, 26, 28, 62, INK, 3.5)}${viereck(A + 186, 26, 28, 62, INK, 3.5)}`;
    const art = i => { const z = zufall(i * 3 + 1); return z < 0.3 ? flaeche("M-20,-6L-8,-20L10,-17L21,-3L14,15L-6,19L-19,9ZM-8,-20L0,-4L21,-3M0,-4L-6,19", WEISS, 3.5) : z < 0.6 ? viereck(-19, -13, 38, 26, WEISS, 3.5) + strich("M-10,-3h20M-10,5h12", 3.5) : z < 0.8 ? vieleck([[-18, 12], [0, -18], [18, 12]], "url(#p27i-r)", 3.5) : viereck(-11, -11, 22, 22, INK, 3); };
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
    /* Zweite Fassung: links und rechts davon bleiben zwei weiße Blätter liegen; sie fallen kurz nacheinander und heben sich beim Rütteln versetzt */
    let mit = ""; const seiten = this.drei ? [[-250, 16, -9, 21], [252, 26, 11, 27]].map(([x, tief, w, ab]) => {
      const q = anteil(f, ab, 22), y = q < 1 ? mische(-120, 40, q * q) : 40 - 12 * k * Math.abs(Math.sin(f * 0.62 + x));
      return { da: q >= 1, faellt: f >= ab && q < 1, svg: `<g transform="${ort(x * mische(0.62, 1, q < 1 ? q : 1) + 9 * k * Math.sin(f * 0.9 + x), y + tief - 126 * hoch)} rotate(${r1(mische(w + 5 * k * Math.sin(f * 0.8 + x), 0, hoch))}) scale(${mische(0.94, 1.2, hoch).toFixed(3)})">${viereck(-74, -96, 148, 184, WEISS, 5)}${strich("M-44,-62H44M-44,-34H44M-44,-6H30M-44,22H44M-44,50H10", 5)}</g>` };
    }) : [];
    for (const s of seiten) if (s.da) mit += s.svg;
    const blattWeg = `<g transform="${ort(0 + 10 * k * Math.sin(f * 0.9), b + 34 - 150 * hoch)} rotate(${r1(mische(-14 + 6 * k * Math.sin(f * 0.8), 0, hoch))}) scale(${mische(1, 1.35, hoch).toFixed(3)})">${viereck(-74, -96, 148, 184, GRUEN, 5)}${strich("M-44,-62H44M-44,-34H44M-44,-6H12", 5)}${haken(8, 48, 44, 10)}</g>`;
    this.unten.innerHTML = unten; this.haufen.innerHTML = liegt;
    this.drin.innerHTML = f < 12 ? drin : u < 1 ? "" + drin : drin + mit + blattWeg;
    this.oben.innerHTML = oben + (f >= 12 && u < 1 ? `<g transform="translate(960 ${Y})">${blattWeg}</g>` : "") + seiten.filter(s => s.faellt).map(s => `<g transform="translate(960 ${Y})">${s.svg}</g>`).join("");
    const z = weg(f, 186, 10); this.zeichen.innerHTML = z > 0 ? strich((this.drei ? [-24, -8, 8, 24] : [-60, -30, 0, 30, 60]).map(a => { const w = (a - 90) * Math.PI / 180, r0 = 180, r2 = 180 + 60 * z; return `M${r1(960 + r0 * Math.cos(w))},${r1(390 + r0 * Math.sin(w))}L${r1(960 + r2 * Math.cos(w))},${r1(390 + r2 * Math.sin(w))}`; }).join(""), 8) : "";
    if (k > 0.3) this.zeichen.innerHTML += strich(`M150,470q-20,46 0,92M118,480q-16,36 0,72M1770,470q20,46 0,92M1802,480q16,36 0,72`, 5);
  }
};

/* ---- 225 Waschmaschine ------------------------------------------------- */
const p27Wasch = {
  n: 285,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27w-r") + NATUR.platte(60, 1870, 936, { tiefe: 130 }) + `<g class="leine"></g><g class="m"></g><g class="korbh"></g><g class="flug"></g><g class="korbv"></g>`;
    for (const k of ["leine", "m", "flug", "korbh", "korbv"]) this[k] = svg.querySelector("." + k);
    // Maschine 600 × 700 von vorn, dazu Deckel und Sockel in derselben Aufsicht wie die Standfläche; Bullauge bei (0, 30)
    this.m.innerHTML = `${vieleck([[-300, -400], [-272, -442], [272, -442], [300, -400]], WEISS, 5)}${viereck(-300, -400, 600, 716, WEISS, 5)}${strich("M-300,-268H300", 3.5)}${viereck(-272, -374, 180, 76, WEISS, 3.5)}${strich("M-240,-336h116", 3.5)}<g class="regler"></g>${viereck(36, -362, 110, 54, INK, 3.5)}<path class="zeit" stroke="${WEISS}" stroke-width="7"/>${viereck(-300, 316, 600, 26, INK, 5)}
      ${kreis(0, 30, 232, WEISS, 5)}<clipPath id="p27w-t"><circle cy="30" r="190"/></clipPath>${kreis(0, 30, 190, INK, 5)}<g clip-path="url(#p27w-t)"><g class="trommel"></g><g class="wasser"></g></g>${kreis(0, 30, 190, "none", 5)}<g class="tuer"></g>`;
    for (const k of ["regler", "zeit", "trommel", "wasser", "tuer"]) this[k] = this.m.querySelector("." + k);
    const fleck = [[-40, -30, 26], [34, 26, 32], [30, -54, 15], [-46, 48, 18]];
    this.karte = (i, dreck) => `${viereck(-80, -96, 160, 192, i === 2 && !dreck ? GRUEN : WEISS, 5)}${strich(["M-50,-60H50M-50,-30H50M-50,0H50M-50,30H10", "M-50,-60H20M-50,-30H50M-50,0H30M-50,30H50", "M-50,-60H50M-50,-30H20M-50,0H50M-50,30H30", "M-50,-60H30M-50,-30H50M-50,0H50M-50,30H-10"][i], 5)}${dreck ? fleck.map(([x, y, r], j) => { const p = []; for (let q = 0; q < 9; q++) { const a = q * PI2 / 9, R = r * (0.75 + 0.6 * zufall(q + j * 9 + i * 40)); p.push([(i % 2 ? -x : x) + R * Math.cos(a), y + R * Math.sin(a)]); } return `<path d="${kurve(p, true)}"/>`; }).join("") : ""}`;
    /* Pfosten mit Fuß auf der Fläche; die Leine hängt durch, mit jeder Karte ein wenig mehr */
    const pf = x => `<ellipse cx="${x}" cy="936" rx="52" ry="15" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${viereck(x - 9, 160, 18, 776, WEISS, 5)}<path d="M${x - 6},930H${x + 6}V942H${x - 6}Z" fill="${WEISS}"/>${kreis(x, 156, 14, WEISS, 5)}`;
    this.leine.innerHTML = `<g class="seil"></g>` + pf(830) + pf(1810) + `<g class="hin"></g>`; this.seil = svg.querySelector(".seil"); this.hin = svg.querySelector(".hin");
    this.L = (x, last) => 196 + (56 + 26 * last) * (1 - ((x - 1320) / 490) ** 2);
    this.ziel = [975, 1205, 1435, 1665];
    /* Wäschekorb: die schmutzigen Karten stecken darin */
    this.K = [1180, 936]; const [kx, ky] = this.K;
    this.korbh.innerHTML = `<ellipse cx="${kx}" cy="${ky - 150}" rx="236" ry="34" fill="url(#p27w-r)" stroke="${INK}" stroke-width="5"/>`;
    let gitter = ""; for (let i = 0; i < 9; i++) gitter += viereck(kx - 178 + i * 40, ky - 86 + 10 * Math.sin(Math.PI * (i + 0.5) / 9), 20, 44, "url(#p27w-r)", 3.5);
    this.korbv.innerHTML = flaeche(`M${kx - 236},${ky - 150}A236,34 0 0 0 ${kx + 236},${ky - 150}L${kx + 200},${ky - 10}A200,26 0 0 1 ${kx - 200},${ky - 10}Z`, WEISS, 5) + strich(`M${kx - 230},${ky - 124}A230,34 0 0 0 ${kx + 230},${ky - 124}`, 3.5) + gitter;
    this.start = [[1045, 790, -14], [1130, 770, 5], [1220, 776, -4], [1315, 792, 13]];
  },
  zeige(f) {
    const mx = 400, my = 594, an = Math.min(weg(f, 78, 22), 1 - weg(f, 150, 22)), w = f < 78 ? 0 : f < 100 ? (f - 78) ** 2 * 0.36 : f < 150 ? 174 + (f - 100) * 16 : 974 + 16 * (Math.min(f - 150, 22) - Math.min(f - 150, 22) ** 2 / 44);
    // Beim Schleudern ruckelt das Gehäuse zur Seite, der Sockel bleibt auf dem Boden
    schiebe(this.m, mx + 3 * an * Math.sin(f * 2.3), my, ` rotate(${r1(0.35 * an * Math.sin(f * 1.9) * 10) / 10} 0 342)`);
    this.regler.innerHTML = kreis(222, -335, 38, WEISS, 5) + `<g transform="translate(222 -335) rotate(${r1(270 * weg(f, 66, 10) - 270 * (f > 160 ? weg(f, 160, 14) : 0))})">${strich("M0,-8V-32", 7)}</g>`;
    const rest = Math.max(0, Math.min(1, 1 - (f - 78) / 90)); this.zeit.setAttribute("d", f >= 72 && f < 172 ? `M48,-335h${r1(86 * rest)}` : "");
    const auf = f < 60 ? 1 : f < 172 ? 1 - weg(f, 58, 12) : weg(f, 172, 14);
    // Tür: Glas vor der Trommel, geöffnet steht sie links als schmale Ellipse
    const b = Math.max(Math.abs(Math.cos(auf * 1.95)), 0.12) * 208, tx = auf > 0 ? -208 - (Math.cos(auf * 1.95) > 0 ? -1 : 1) * b : 0;
    this.tuer.innerHTML = `<ellipse cx="${r1(tx)}" cy="30" rx="${r1(b)}" ry="208" fill="${auf > 0.82 ? WEISS : "none"}" stroke="${INK}" stroke-width="18"/><ellipse cx="${r1(tx)}" cy="30" rx="${r1(b)}" ry="208" fill="none" stroke="${WEISS}" stroke-width="8"/>` + (auf < 0.1 ? viereck(192, 0, 26, 60, WEISS, 5) + strich("M-136,-40A156,156 0 0 1 -58,-114", 5, rund) : "");
    // Karten: schmutzig im Korb, in der Trommel, sauber auf der Leine
    let trommel = "", flug = "", korb = "", hin = "", last = 0; const wirkt = f < 126;
    for (let i = 0; i < 4; i++) last += weg(f, 206 + i * 13, 12) / 4;
    for (let i = 0; i < 4; i++) {
      const ab = 8 + i * 10, u = anteil(f, ab, 18), raus = 186 + i * 13, v = anteil(f, raus, 22), [sx, sy, sw] = this.start[i], zx = this.ziel[i], zy = this.L(zx, last);
      if (u < 1) { const s = mische(1, 0.62, u), k = `<g transform="${ort(mische(sx, mx + 10, u), mische(sy, my + 60, u) - 4 * 210 * u * (1 - u))} rotate(${r1(mische(sw, sw - 160, u))}) scale(${s.toFixed(3)})">${duenn(this.karte(i, true), s)}</g>`; if (u < 0.3) korb += k; else flug += k; }
      else if (v <= 0) { const a = (w + i * 90 + 45) * Math.PI / 180, R = 86, x0 = [-70, 60, -20, 90][i], y0 = [116, 124, 80, 88][i], q = f < 78 || f > 172 ? 1 : 1 - Math.min(an * 3, 1); trommel += `<g transform="${ort(mische(R * Math.cos(a), x0, q), mische(30 + R * Math.sin(a), y0, q))} rotate(${r1(mische(w + i * 90, sw - 160 + (f > 120 ? 40 * i : 0), q))}) scale(.62)">${duenn(this.karte(i, wirkt), 0.62)}</g>`; }
      else if (v < 1) { const s = mische(0.62, 1, v); flug += `<g transform="${ort(mische(mx + 10, zx, haus(v)), mische(my + 90, zy + 100, haus(v)) - 4 * 60 * v * (1 - v))} rotate(${r1(mische(-120, 0, haus(v)))}) scale(${s.toFixed(3)})">${duenn(this.karte(i, false), s)}</g>`; }
      else { const p = f - raus - 22, sch = 9 * Math.exp(-p / 26) * Math.sin(p * 0.32) + 2.2 * Math.sin(f * 0.11 + i * 0.7); hin += `<g transform="${ort(zx, zy)} rotate(${r1(sch)})"><g transform="translate(0 100)">${this.karte(i, false)}</g>${viereck(-58, -18, 16, 44, WEISS, 3.5)}${viereck(42, -18, 16, 44, WEISS, 3.5)}</g>`; }
    }
    this.trommel.innerHTML = trommel;
    let d = ""; for (let x = 830; x <= 1810; x += 20) d += (d ? "L" : "M") + x + "," + r1(this.L(x, last)); this.seil.innerHTML = strich(d, 5);
    const st = Math.min(weg(f, 70, 18), 1 - weg(f, 150, 20)); let ww = "";
    if (st > 0.02) { const y = 234 - 150 * st; ww = strich(`M${r1(-280 + (f * 6) % 80)},${r1(y)}q20,-22 40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0t40,0`, 3.5).replaceAll(INK, WEISS); for (let i = 0; i < 12; i++) { const a = f * 0.13 + i * 2.1; ww += kreis(150 * Math.cos(a) * zufall(i) * 1.1, y + 20 + 60 * zufall(i + 4) + 14 * Math.sin(a * 2), 8 + 12 * zufall(i + 8), WEISS, 3.5); } }
    this.wasser.innerHTML = ww; this.hin.innerHTML = hin;
    this.flug.innerHTML = korb; if (!this.vorne) this.vorne = neu(this.korbv.parentNode, ""); this.vorne.innerHTML = flug;
  }
};

/* ---- 226 Toaster ------------------------------------------------------- */
const p27Toaster = {
  n: 225,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27t-r") + NATUR.platte(90, 1800, 900, { tiefe: 110 }) + `<g class="fig"></g><g class="t"><g class="hinten"></g><g class="scheiben"></g><g class="vorn"></g></g><g class="rauch"></g>`;
    for (const k of ["fig", "t", "hinten", "scheiben", "vorn", "rauch"]) this[k] = svg.querySelector("." + k);
    // Toaster 680 breit, Mitte bei x = 0, Boden bei y = 0; oben die Fläche mit zwei Schlitzen
    const o = -330; this.o = o;
    this.hinten.innerHTML = vieleck([[-300, o - 62], [300, o - 62], [340, o], [-340, o]], WEISS, 5) + vieleck([[-262, o - 46], [-28, o - 46], [-30, o - 16], [-278, o - 16]], INK, 3.5) + vieleck([[28, o - 46], [262, o - 46], [278, o - 16], [30, o - 16]], INK, 3.5);
    this.vorn.innerHTML = `<g class="lippe">${flaeche(`M-340,${o}H340V-20H-340Z`, WEISS, 5)}<path d="M-338,${o - 14}H338L340,${o}H-340Z" fill="${WEISS}"/>${strich(`M-340,${o}L-330,${o - 15}H330L340,${o}Z`, 0)}</g>${viereck(-372, -20, 744, 20, INK, 3.5)}${strich("M-300,-290H300M-300,-60H300", 3.5)}<g class="glut"></g>${viereck(340, -270, 14, 190, INK, 3.5)}<g class="hebel"></g>`;
    this.glut = svg.querySelector(".glut"); this.hebel = svg.querySelector(".hebel");
    this.vorn.querySelector(".lippe").innerHTML = flaeche(`M-340,${o}H340V-20H-340Z`, WEISS, 5);
    const BROT = "M-104,-6V-150C-132,-168 -130,-232 -70,-232H70C130,-232 132,-168 104,-150V-6Z";
    const birne = (f, l) => `<path d="M-22,-66C-22,-88 -46,-98 -46,-128A46,46 0 0 1 46,-128C46,-98 22,-88 22,-66Z" fill="${f}" stroke="${l}" stroke-width="5" stroke-linejoin="round"/><path d="M-20,-54H20M-14,-42H14M-14,-122L0,-108L14,-122M0,-108V-72" fill="none" stroke="${l}" stroke-width="5" stroke-linejoin="round"/>`;
    this.gut = neu(this.scheiben, flaeche(BROT, WEISS, 5) + flaeche("M-88,-18V-158C-112,-172 -108,-216 -66,-216H66C108,-216 112,-172 88,-158V-18Z", PAPIER, 3.5) + `<g class="b">${birne(GRUEN, INK)}</g>`);
    this.kohle = neu(this.scheiben, `<g class="roh">${flaeche(BROT, WEISS, 5)}${flaeche("M-88,-18V-158C-112,-172 -108,-216 -66,-216H66C108,-216 112,-172 88,-158V-18Z", PAPIER, 3.5)}${birne(WEISS, INK)}</g><g class="schwarz">${flaeche("M-104,-6V-150C-126,-160 -132,-184 -122,-204L-112,-198L-104,-222L-86,-216L-70,-232H-20L-8,-222L12,-234H70C118,-232 130,-196 118,-172L104,-150V-90L96,-78L104,-66V-6Z", INK, 5)}${birne(INK, WEISS)}<path d="M-74,-190L-60,-176L-70,-160M70,-186L58,-170M-80,-60L-66,-48M76,-40L62,-30L68,-20" fill="none" stroke="${WEISS}" stroke-width="3.5"/></g>`);
    this.roh = this.kohle.children[0]; this.schwarz = this.kohle.children[1];
    this.b = this.gut.querySelector(".b"); this.b0 = birne(WEISS, INK); this.b1 = birne(GRUEN, INK);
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
    this.hebel.innerHTML = viereck(330, mische(-262, -128, f < 104 ? runter : 1 - weg(f, 104, 4)), 74, 34, WEISS, 5);
    let g = ""; if (heiss > 0.05) for (let i = 0; i < 5; i++) { const x = -240 + i * 120, h = 60 * heiss; g += `M${x},${r1(-175 + h)}q-16,${r1(-h * 0.5)} 0,${r1(-h)}t0,${r1(-h)}`; }
    this.glut.innerHTML = g ? strich(g, 8, rund) : "";
    // Rauch: erst aus dem rechten Schlitz, dann von der verkohlten Scheibe
    let q = ""; for (let i = 0; i < 26; i++) { const ab = 54 + i * 6.5, t = (f - ab) / 44; if (t <= 0 || t >= 1) continue; const oben = ab > 100 ? 900 + o + 94 - (ab > 138 ? 98 : y(106)) - 232 : 900 + o - 40, x = X + 152 + 70 * Math.sin(t * 3 + i * 1.7) * t + 30 * (zufall(i) - 0.5); q += kreis(x, Math.max(oben, 120) - 230 * t, (12 + 24 * t) * Math.min(1, (1 - t) * 3), WEISS, 3.5); }
    this.rauch.innerHTML = q;
    // Strahlen um die gute Idee
    if (f >= 146) { const z = weg(f, 146, 10), cx = X - 152, cy = 900 + o + 94 - 98 - 128; this.rauch.innerHTML += strich([-150, -120, -90, -60, -30].map(a => { const w = a * Math.PI / 180; return `M${r1(cx + 146 * Math.cos(w))},${r1(cy + 146 * Math.sin(w))}L${r1(cx + (146 + 46 * z) * Math.cos(w))},${r1(cy + (146 + 46 * z) * Math.sin(w))}`; }).filter((_, i) => i < 4).join(""), 8); }
const x = 330, G = 3.2, ruht = { h: RUHT, blick: 50 };
    setze(this.fig, MENSCH.zeichne({ x, y: 900, g: G, lid: MENSCH.lid(f, 1), ...haltung(f, [[0, ruht], [40, { ...ruht, h: [[-17, -31], [21, -32]], lehne: 9, augen: "gross", brauen: "hoch", mund: "klein", kopf: { neig: 4 } }, 18], [106, { h: JUBEL(f), hand: ["offen", "offen"], blick: 40, augen: "froh", mund: "froh" }, 10], [166, { blick: 45, h: [[9, -64], [6, -43]], augen: "halb", brauen: "skeptisch", mund: "schief", kopf: { neig: -4 } }, 16]], [x, 900, G]) }));
  }
};

/* ---- 227 Zwiebel schälen ----------------------------------------------- */
const p27Zwiebel = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p27z-r") + NATUR.platte(90, 1870, 930, { tiefe: 110 }) + `<g class="trp"></g><g class="alt"></g><g class="z"></g><g class="fig"></g><g class="trr"></g>`;
    for (const k of ["fig", "alt", "z", "trr", "trp"]) this[k] = svg.querySelector("." + k);
    this.R = [330, 268, 208, 150, 96];
    // rechte Kante einer Zwiebel vom Halbmesser 1: Spitze oben, Wurzel unten
    this.umriss = r => `M0,${r1(-1.3 * r)}C${r1(0.05 * r)},${r1(-1.02 * r)} ${r1(0.16 * r)},${r1(-0.9 * r)} ${r1(0.42 * r)},${r1(-0.78 * r)}C${r1(0.86 * r)},${r1(-0.58 * r)} ${r1(1.02 * r)},${r1(-0.16 * r)} ${r1(0.98 * r)},${r1(0.12 * r)}C${r1(0.9 * r)},${r1(0.56 * r)} ${r1(0.46 * r)},${r1(0.8 * r)} 0,${r1(0.84 * r)}`;
    this.halb = (r, fill, s = 1) => `${flaeche(this.umriss(r) + `C${r1(0.16 * r)},${r1(0.3 * r)} ${r1(0.16 * r)},${r1(-0.5 * r)} 0,${r1(-1.3 * r)}Z`, fill, r1(5 / s))}<path d="M${r1(0.05 * r)},${r1(-1.1 * r)}C${r1(0.62 * r)},${r1(-0.6 * r)} ${r1(0.66 * r)},${r1(0.3 * r)} ${r1(0.1 * r)},${r1(0.78 * r)}M${r1(0.03 * r)},${r1(-1.15 * r)}C${r1(0.36 * r)},${r1(-0.5 * r)} ${r1(0.38 * r)},${r1(0.3 * r)} ${r1(0.05 * r)},${r1(0.8 * r)}" fill="none" stroke="${INK}" stroke-width="${r1(3.5 / s)}"/>`;
    this.ganz = (r, fill) => `<g>${this.halb(r, fill)}</g><g transform="scale(-1 1)">${this.halb(r, fill)}</g><path d="M0,${r1(-1.28 * r)}C${r1(0.16 * r)},${r1(-0.5 * r)} ${r1(0.16 * r)},${r1(0.3 * r)} 0,${r1(0.84 * r)}C${r1(-0.16 * r)},${r1(0.3 * r)} ${r1(-0.16 * r)},${r1(-0.5 * r)} 0,${r1(-1.28 * r)}Z" fill="${fill}" stroke="${INK}" stroke-width="3.5"/>${strich(`M-14,${r1(0.84 * r)}l-8,16M0,${r1(0.84 * r)}v20M14,${r1(0.84 * r)}l8,16`, 3.5)}`;
    /* Schlüssel aus einem Stück: Ring, Kragen, Halm und Bart mit zwei Zähnen */
    this.schluessel = b => `<path fill-rule="evenodd" d="M-46,-13H104a13,13 0 0 1 0,26H98V46H80V34H66V46H46V13H-46V24H-58V18A50,50 0 1 1 -58,-18V-24H-46ZM-98,-26a26,26 0 1 0 0,52a26,26 0 1 0 0,-52Z" fill="${GRUEN}" stroke="${INK}" stroke-linejoin="round" stroke-width="${r1(b)}"/>`;
  },
  zeige(f) {
    const X = 1200, U = 916, T = 38, ab = i => 22 + i * T, R = this.R; let k = 0; while (k < R.length && f >= ab(k)) k++;
    const fill = i => i === 0 ? "url(#p27z-r)" : i % 2 ? WEISS : PAPIER;
    let z = "", alt = "";
    // abgelegte Schalen liegen links und rechts, die jüngste klappt gerade auf und federt nach
    for (let i = 0; i < k; i++) {
      const t = f - ab(i) - 24, u = weg(f, ab(i), 26), r = R[i], cy = U - 0.84 * r - 8, nach = t > 0 ? 3 * Math.exp(-t / 7) * Math.sin(t * 0.6) : 0;
      for (const s of [1, -1]) {
        const weit = [410, 356, 304, 256, 206][i], x = X + s * mische(0, weit, u), y = mische(cy, U - 0.66 * r + 6 - i * 2, u * u), w = s * (mische(0, 104, u) - nach), g0 = mische(1, 0.68, u);
        const g = `<g transform="${ort(x, y)} rotate(${r1(w)}) scale(${(s * g0).toFixed(3)} ${g0.toFixed(3)})">${this.halb(r, fill(i), g0)}</g>`;
        if (i === k - 1 && u < 0.55) z += g; else alt += g;
      }
    }
    if (k < R.length) z = `<g transform="${ort(X, U - 0.84 * R[k] - 8)}">${this.ganz(R[k], fill(k))}</g>` + z;
    else {
      // Kern: ein kleiner Schlüssel
      const e = weg(f, ab(4) + 12, 24), y = U - 70 - 200 * e, g = mische(0.5, 1.35, e);
      z = `<g transform="${ort(X, y)} scale(${g.toFixed(3)})">${this.schluessel(5 / g)}</g>` + z;
      if (e > 0.6) z += strich([-150, -120, -90, -60, -30].map(a => { const w = a * Math.PI / 180; return `M${r1(X + 230 * Math.cos(w))},${r1(y + 150 * Math.sin(w))}L${r1(X + 282 * Math.cos(w))},${r1(y + 198 * Math.sin(w))}`; }).join(""), 5);
    }
    this.z.innerHTML = z; this.alt.innerHTML = alt;
    /* Mit jeder Schale holt der Arm aus und zieht sie herunter; die Augen brennen immer mehr. Zuletzt wischt die Figur und zeigt auf den Schlüssel */
    const n = Math.min(k, 5), ruht = { winkel: [6, 12] }, A = (o, b, hand) => ({ arme: [ruht, { winkel: [o, b], hand }] });
    const MIENE = [{}, {}, { brauen: "sorge", mund: "gerade" }, { augen: "halb", brauen: "sorge", mund: "welle" }, { augen: "kneifen", brauen: "sorge", mund: "welle" }, { augen: "kneifen", brauen: "sorge", mund: "lachen" }];
    const reibt = 9 * Math.sin(f * 0.5), wischt = { arme: [{ winkel: [60, 122 + reibt] }, { winkel: [52, 126 - reibt] }] }, plan = [[0, A(10, 14, "locker")]];
    for (let i = 0; i < 5; i++) plan.push([ab(i) - 13, A(122, 12, "offen"), 12], [ab(i) + 1, A(60, 10, "offen"), 13]);
    plan.push([ab(4) + 18, wischt, 12], [234, A(94, 4, "zeigen"), 14]);
    const schluchz = n > 3 ? 1.1 * Math.max(0, Math.sin(f * 0.45)) : 0;
    const S = MENSCH.stelle({ x: 430, y: 930, g: 3.4, blick: 75, ...MIENE[n], ...(f >= 236 ? { augen: "froh" } : {}), ...haltung(f, plan), lid: n < 3 ? MENSCH.lid(f, 2) : 0, lehne: 2 + 0.8 * n, kopf: { neig: 7 * weg(f, ab(3), 12) - 7 * weg(f, 234, 12) + 2 * schluchz, dy: -schluchz } });
    setze(this.fig, S.svg);
    // Tränen springen aus den Augen und fallen im Bogen in die Pfütze
    let d = ""; const [kx, ky] = S.kopf, menge = [0, 0, 1, 2, 4, 6][k];
    for (let i = 0; i < menge; i++) { const P0 = 26, q = ((f + i * P0 / menge + i * 5) % P0) / P0, g = 0.5 + 0.35 * (menge / 6), x = kx + (i % 2 ? 44 : 30) + (50 + 30 * (i * 2 % 5)) * q, y = ky + 4 - 60 * q + 420 * q * q; if (y < 925 && q > 0.04) d += `<path d="M0,-20C5,-8 12,-2 12,7A12,12 0 0 1 -12,7C-12,-2 -5,-8 0,-20Z" transform="${ort(x, y)} rotate(${r1(-50 * (1 - q))}) scale(${g.toFixed(2)})" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(3.5 / g)}"/>`; }
    this.trr.innerHTML = d;
    const p = menge > 3 ? weg(f, ab(3), 80) : 0; this.trp.innerHTML = p > 0 ? `<ellipse cx="520" cy="936" rx="${r1(190 * p)}" ry="${r1(20 * p)}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>` : "";
  }
};

/* ---- 235 Glücksrad ----------------------------------------------------- */
const p27Rad = {
  n: 270,
  baue(svg) {
    const R = this.R = 372; this.N = 10; this.M = [800, 480];
    svg.innerHTML = grundflaeche("p27r-r") + NATUR.platte(330, 1760, 990, { tiefe: 90 }) + `${vieleck([[760, 480], [840, 480], [1010, 1000], [930, 1000]], WEISS, 5)}${vieleck([[760, 480], [840, 480], [670, 1000], [590, 1000]], WEISS, 5)}${viereck(560, 976, 480, 24, INK, 3.5)}<g class="rad"></g><g class="zunge"></g><g class="fig"></g>`;
    for (const k of ["rad", "zunge", "fig"]) this[k] = svg.querySelector("." + k);
    // Felder: nur eins ist das erhoffte (Häkchen), daneben Kreuz, Fragezeichen, Schleife, Sanduhr
    const z = { x: kreuz(0, 0, 56, 14), h: haken(0, 0, 66, 16), f: `<text y="30" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="92">?</text>`, s: strich("M26,-10A28,28 0 1 0 26,14M30,-34V-8H4", 11), u: strich("M-26,-34H26M-26,34H26M-20,-34C-20,-10 -6,-6 0,0C6,6 20,10 20,34M20,-34C20,-10 6,-6 0,0C-6,6 -20,10 -20,34", 5), p: `<circle cx="-26" r="8"/><circle r="8"/><circle cx="26" r="8"/>` };
    const folge = ["h", "x", "f", "u", "x", "s", "p", "x", "f", "u"], w = PI2 / this.N; let g = kreis(0, 0, R + 24, WEISS, 5);
    folge.forEach((k, i) => { const a = i * w - Math.PI / 2 - w / 2, b = a + w, m = (a + b) / 2; g += `<path d="M0,0L${r1(R * Math.cos(a))},${r1(R * Math.sin(a))}A${R},${R} 0 0 1 ${r1(R * Math.cos(b))},${r1(R * Math.sin(b))}Z" fill="${k === "h" ? GRUEN : i % 2 ? WEISS : PAPIER}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><g transform="rotate(${r1((m + Math.PI / 2) * 180 / Math.PI)}) translate(0 ${-R * 0.72})">${z[k]}</g>`; });
    for (let i = 0; i < this.N; i++) { const a = i * w - Math.PI / 2 - w / 2; g += `<circle cx="${r1((R + 12) * Math.cos(a))}" cy="${r1((R + 12) * Math.sin(a))}" r="9"/>`; }
    this.rad.innerHTML = g + kreis(0, 0, 54, WEISS, 5) + `<circle r="14"/>`;
    // Winkel: vier Umdrehungen, zuletzt kriecht das Häkchen durch die Zunge und einen Stift weiter
    this.winkel = f => { const t = anteil(f, 18, 182), u = 1 - Math.pow(1 - t, 3.1), rest = 1440 - 20.6; return -36 * 0 + (f < 18 ? 20.6 - 4 * Math.sin(Math.PI * anteil(f, 4, 14)) : 20.6 + (1440) * u); };
  },
  zeige(f) {
    const [mx, my] = this.M, w = this.winkel(f), sch = 36, v = (this.winkel(f + 1) - w);
    this.rad.setAttribute("transform", `translate(${mx} ${my}) rotate(${r1(w * 10) / 10})`);
    // Zunge oben: jeder Stift hebt sie an, sie schnappt zurück
    const ph = (((w - 18) % sch) + sch) % sch, bieg = f < 18 ? 0 : v > 5 ? 20 + 6 * Math.sin(f * 2.2) : ph > sch - 9 ? 30 * (ph - sch + 9) / 9 : ph < 3 && v > 0.02 ? -8 * (1 - ph / 3) : 0;
    this.zunge.setAttribute("transform", `translate(${mx} ${my - this.R - 72}) rotate(${r1(-bieg)})`);
    setze(this.zunge, vieleck([[-26, -20], [26, -20], [0, 76]], INK, 3.5) + kreis(0, -14, 16, WEISS, 5));
const x = 1500, G = 3.2, auge = Math.sin((f < 190 ? w : 0) * Math.PI / 180);
    setze(this.fig, MENSCH.zeichne({ x, y: 990, g: G, lid: MENSCH.lid(f, 4), ...haltung(f, [[0, { h: RUHT, blick: 310 }], [24, { h: [[-8, -51], [0, -48]], augen: "gross", brauen: "hoch", mund: "klein", seh: [-0.2 + 0.15 * auge, -0.5], blick: 310 }, 14], [156, { h: JUBEL(f), hand: ["offen", "offen"], blick: 325, augen: "froh", mund: "froh" }, 11], [198, { h: [[-20, -27], [16, -28]], blick: 315, lehne: 4, kruemme: 7, kopf: { neig: 6 }, augen: "halb", brauen: "sorge", mund: "runter" }, 18]], [x, 990, G], f > 198 && f < 216 ? Math.sin(Math.PI * (f - 198) / 18) : 0) }));
  }
};

/* ---- 237 Zerrspiegel --------------------------------------------------- */
/* Bild von MENSCH bei (0, 0) mit g Bildpunkten je Einheit Punkt für Punkt verformen: v bildet [x, y] ab. Runde Formen werden
   zu Punktzügen, Umrisse behalten ihre Stärke, die dicken Striche der Finger wachsen und schrumpfen mit ihrer Stelle */
function verforme(svg, v, g) {
  let P = (x, y) => v(x * g, y * g);
  const zahl = (t, n) => { const m = t.match(new RegExp(` ${n}="([-\\d.]+)"`)); return m ? +m[1] : 0; };
  return svg.replace(/<g transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)">|<g[^>]*>|<\/g>|<(path|circle|ellipse)[^>]*>/g, (t, dx, dy, w, art) => {
    if (dx !== undefined) { const c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180); P = (x, y) => v((+dx + x * c - y * n) * g, (+dy + x * n + y * c) * g); return ""; }
    if (!art) { P = (x, y) => v(x * g, y * g); return ""; }
    let d, breite = zahl(t, "stroke-width"), ort = [0, 0];
    if (art === "path") d = t.match(/ d="([^"]+)"/)[1].replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => { ort = [+x, +y]; return P(+x, +y).map(r1).join(" "); });
    else {
      const cx = zahl(t, "cx"), cy = zahl(t, "cy"), rx = zahl(t, "rx") || zahl(t, "r"), ry = zahl(t, "ry") || zahl(t, "r"), p = [];
      for (let i = 0; i < 40; i++) p.push(P(cx + rx * Math.cos(i * PI2 / 40), cy + ry * Math.sin(i * PI2 / 40)));
      d = kurve(p, true);
    }
    if (breite > 2) {
      const [a, b] = P(...ort), [c, e] = P(ort[0] + 1, ort[1]), [h, k] = P(ort[0], ort[1] + 1), mass = Math.min(Math.max(Math.sqrt(Math.abs((c - a) * (k - b) - (h - a) * (e - b))) / g, 0.55), 1.5);
      breite = /stroke="#000000"/.test(t) ? (breite - 2.5) * mass + 2.5 : breite * mass;
    }
    const zug = (t.match(/ (fill|stroke|stroke-linecap|stroke-linejoin)="[^"]*"/g) || []).join("");
    return `<path d="${d}"${zug}${breite ? ` stroke-width="${r1(breite * g)}"` : ""}/>`;
  });
}
const p27Spiegel = {
  n: 240,
  baue(svg) {
    const Y = this.Y = 950, B = 350, HH = 800; this.X = [830, 1240, 1650];
    svg.innerHTML = grundflaeche("p27s-r") + NATUR.platte(110, 1880, Y + 14, { tiefe: 110 }) + this.X.map((x, i) => `${vieleck([[x - B / 2 - 34, Y + 34], [x + B / 2 + 34, Y + 34], [x + B / 2 + 6, Y - 14], [x - B / 2 - 6, Y - 14]], INK, 3.5)}${viereck(x - B / 2 - 22, Y - HH - 34, B + 44, HH + 28, WEISS, 5)}${viereck(x - B / 2, Y - HH - 12, B, HH - 18, PAPIER, 5)}<clipPath id="p27s-c${i}"><rect x="${x - B / 2 + 3}" y="${Y - HH - 9}" width="${B - 6}" height="${HH - 24}"/></clipPath><g clip-path="url(#p27s-c${i})">${strich(`M${x - B / 2},${Y - 76}H${x + B / 2}`, 3.5)}<g class="b"></g></g>${strich(`M${x - B / 2 + 26},${Y - HH + 96}L${x - B / 2 + 96},${Y - HH + 14}M${x - B / 2 + 26},${Y - HH + 136}L${x - B / 2 + 130},${Y - HH + 14}`, 3.5)}`).join("") + `<g class="fig"></g>`;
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
    // Beim Lachen schüttelt es den Körper über den stehenden Füßen
    const w = f / 240 * PI2 * 3, bebt = f >= 146 && f < 206 ? Math.sin((f - 146) / 60 * Math.PI) * Math.sin((f - 146) * 0.95) : 0, sch = ` skewX(${r1(1.6 * bebt)}) scale(1 ${(1 - 0.012 * Math.abs(bebt)).toFixed(4)})`;
    setze(this.fig, this.haltung(f, 45)); schiebe(this.fig, 330, this.Y + 24, sch);
    const bild = this.haltung(f, 0);
    this.b.forEach((g, i) => { schiebe(g, this.X[i], this.Y - 58, sch); g.innerHTML = verforme(bild, (x, y) => this.v[i](x, y, w + i), 4); });
  },
  /* Winken, staunen, sich den Bauch halten vor Lachen. Das Spiegelbild (blick 0) tut dasselbe auf derselben Seite des Bilds */
  haltung(f, blick) {
    const g = 4, ein = (a, b) => MENSCH.weich((f - a) / 12) * (1 - MENSCH.weich((f - b) / 12)), ab = { winkel: [-3, 15] };
    const wi = ein(14, 58), st = ein(70, 122), la = ein(134, 212), welle = Math.sin((f - 26) * 0.42) * wi, h = wi + st + la;
    const p = { x: 0, y: 0, g, blick, lid: MENSCH.lid(f, 3), arme: [ab, ab], mund: "laecheln", ...(wi > 0.5 ? { augen: "froh", mund: "froh" } : st > 0.5 ? { augen: "gross", brauen: "hoch", mund: "staunen" } : la > 0.5 ? { augen: "froh", mund: "lachen" } : {}), kopf: { neig: 4 * welle + 5 * la, dy: 1.2 * la - 0.6 * st } };
    if (h > 0) {
      const A = MENSCH.stelle({ ...p, ding: "@@" }).haende;
      p.arme = A.map((a, k) => {
        const s = a[0] < A[1 - k][0] ? -1 : 1, z = wi > 0 ? s > 0 && [(blick ? 31 : 24) + 5 * welle, -70 + 2 * Math.abs(welle)] : st > 0 ? [s * 31, -62] : blick ? [s < 0 ? 3 : 13, -36 + 3 * s] : [s * 6, -34 + 2 * s];
        return z ? { zu: [mische(a[0], z[0] * g, h) + s * (la > 0 ? 7 : 5) * g * Math.sin(Math.PI * h), mische(a[1], z[1] * g, h)], hand: la > 0 ? "locker" : "offen", ellbogen: la > 0 ? -s * h : s * h, ...(la > 0 ? { lage: "vorn" } : {}) } : ab;
      });
    }
    return MENSCH.zeichne(p);
  }
};

/* ---- 238 Achterbahn ---------------------------------------------------- */
const p27Bahn = {
  n: 268,
  baue(svg) {
    const B = this.B = 940;
    // Verlauf eines Projekts: flacher Beginn, Anstieg, Absturz, kleine Erholung, zweiter Absturz, langer Aufstieg
    const P = this.P = [[185, 800], [320, 800], [430, 775], [540, 610], [660, 335], [750, 262], [835, 335], [905, 560], [980, 750], [1065, 775], [1150, 640], [1235, 530], [1315, 590], [1390, 740], [1470, 795], [1560, 700], [1655, 510], [1755, 430], [1875, 420]];
    const w = []; for (let i = 0; i < P.length - 1; i++) { const q = j => P[Math.min(Math.max(j, 0), P.length - 1)], [a, b, c, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; for (let j = 0; j < 24; j++) { const t = j / 24, h = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3); w.push([h(0), h(1)]); } } w.push(P[P.length - 1]);
    this.w = w; this.l = [0]; w.slice(1).forEach((q, i) => this.l.push(this.l[i] + Math.hypot(q[0] - w[i][0], q[1] - w[i][1]))); this.ganz = this.l[this.l.length - 1];
    /* Fahrt: Die Kette zieht den Zug hinauf, oben hält er fast inne, dann rollt er aus eigener Kraft. Arme folgen der Fahrt mit Verzögerung:
       In der Luft steigen sie, im Tal drückt es sie herunter. Jede Person hat eigene Werte für Mut, Trägheit und Dämpfung. */
    this.s = []; let s = 292, v = 0; const ende = this.ganz - 60, leute = this.leute = [{ z: 0, v: 0, mut: 1.05, traeg: 0.05, spur: [] }, { z: 0, v: 0, mut: 0.62, traeg: 0.09, spur: [] }];
    for (let i = 0; i < 400; i++) {
      this.s.push(s);
      const [x, , a] = this.bei(s), [, , a2] = this.bei(s - 118);
      if (x < 752) v += ((x > 660 ? 9 : 15) * Math.min(1, (i + 4) / 26) - v) * 0.13; else v += 1.45 * Math.sin((a + a2) / 2) - 0.0004 * v * v;
      const rest = ende - s; if (rest < 260) v = Math.min(v, Math.sqrt(rest * 2.2) + 0.4); v = Math.max(v, rest > 1 ? Math.min(9, 0.7 + rest * 0.11) : 0); s = Math.min(s + v, ende);
      leute.forEach((p, k) => { const [, , w1] = this.bei(this.s[i] - k * 118 + 25), [, , w0] = this.bei(this.s[i] - k * 118 - 25), leicht = v * v * (w1 - w0) / 50 * 0.55 + 0.9 * Math.max(0, Math.sin(w0)) * Math.min(v / 16, 1), ziel = Math.max(-0.1, Math.min(1.05, leicht * p.mut)); p.v += (ziel - p.z) * p.traeg - p.v * 0.32; p.z += p.v; p.spur.push([p.z, p.v]); });
    }
    svg.innerHTML = grundflaeche("p27b-r") + `${strich(`M150,60V${B}H1880`, 5)}${strich("M132,86L150,52L168,86M1856,922L1890,940L1856,958", 5)}${strich([1, 2, 3, 4, 5].map(i => `M136,${B - i * 145}h28`).join("") + [1, 2, 3, 4, 5, 6, 7].map(i => `M${150 + i * 225},${B - 14}v28`).join(""), 5)}<g class="stuetzen"></g><g class="gleis"></g><g class="wagen"></g><g class="punkte"></g>`;
    for (const k of ["stuetzen", "wagen", "gleis", "punkte"]) this[k] = svg.querySelector("." + k);
    /* Wagen in eigenen Maßen: Schiene bei y = 0, Mitte bei x = 0. Wanne mit Bug, Rückenlehne, Haltebügel, Räder über und unter der Schiene */
    const rad = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/><circle cx="${x}" cy="${y}" r="2.5"/>`;
    this.hinten = vieleck([[-52, -30], [-60, -108], [-44, -112], [-32, -30]], INK, 3.5);
    this.vorn = bug => `${bug ? flaeche("M-54,-22L-58,-66H18L40,-74L82,-34L74,-22Z", WEISS, 5) + flaeche("M40,-74L82,-34L74,-22H52Z", "url(#p27b-r)", 3.5) : flaeche("M-54,-22L-58,-66H18L40,-74L52,-22Z", WEISS, 5)}${strich("M-55,-48H46", 3.5)}${strich("M-34,-22V-8M34,-22V-8", 5)}${rad(-34, -9, 11)}${rad(34, -9, 11)}${rad(-34, 13, 6)}${rad(34, 13, 6)}`;
    this.last = `${this.hinten}`;
    this.g = [2, 1, 0].map(() => neu(this.wagen, "")).reverse();
  },
  bei(s) { const l = this.l; s = Math.max(s, 0); let k = 0, h = l.length - 1; while (h - k > 1) { const m = (k + h) >> 1; if (l[m] <= s) k = m; else h = m; } const t = Math.min((s - l[k]) / (l[h] - l[k]), 1), a = this.w[k], b = this.w[h]; return [mische(a[0], b[0], t), mische(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0])]; },
  zeige(f) {
    const zeichnet = weg(f, 6, 44) * 0.4 + anteil(f, 6, 44) * 0.6, n = Math.max(2, Math.round(zeichnet * (this.w.length - 1)) + 1), w = this.w.slice(0, n), d = "M" + w.map(p => r1(p[0]) + "," + r1(p[1])).join("L"), bau = f >= 50;
    /* Aus der Kurve wird ein Gleis: Laufschiene, darunter ein Rohr, dazwischen Streben; Stützen als Fachwerk bis zur Achse */
    const g = weg(f, 52, 14), T = 24; let sch = "", stz = "", quer = "", fuss = "";
    if (bau) {
      const unten = this.w.map((p, i) => { const q = this.w[Math.min(i + 1, this.w.length - 1)], o = this.w[Math.max(i - 1, 0)], a = Math.atan2(q[1] - o[1], q[0] - o[0]); return r1(p[0] - T * g * Math.sin(a)) + "," + r1(p[1] + T * g * Math.cos(a)); }).join("L");
      for (let s = 14, i = 0; s < this.ganz - 14; s += 22, i++) { const auf = weg(f, 54 + 18 * s / this.ganz, 10); if (auf <= 0) continue; const [x, y, a] = this.bei(s), [x2, y2, a2] = this.bei(s + 11); sch += `M${r1(x)},${r1(y)}L${r1(x2 - T * auf * Math.sin(a2))},${r1(y2 + T * auf * Math.cos(a2))}L${ecken([this.bei(s + 22)])}`; }
      const yb = x => { let k = 0; while (k < this.w.length - 2 && this.w[k + 1][0] < x) k++; const [a, b] = [this.w[k], this.w[k + 1]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0] || 1); };
      const X = []; for (let x = 235; x <= 1840; x += 94) X.push(x);
      const hoch = x => { const auf = weg(f, 52 + 20 * (x - 200) / 1700, 14), nx = Math.abs(yb(x + 8) - yb(x - 8)) / 16; return Math.max(0, (this.B - yb(x) - T * Math.hypot(1, nx) - 3) * auf); };
      X.forEach((x, i) => { const h = hoch(x); if (h < 4) return; stz += `M${x},${this.B - 3}V${r1(this.B - h)}`; fuss += viereck(x - 13, this.B - 12, 26, 12, WEISS, 3.5); const h2 = i + 1 < X.length ? hoch(X[i + 1]) : 0, m = Math.min(h, h2); for (let q = 130; q < m; q += 130) quer += `M${x},${this.B - q}h94` + (i % 2 ? `M${x},${this.B - q}l94,${q > 130 ? 130 : 118}` : `M${x},${this.B - q + (q > 130 ? 130 : 118)}l94,${q > 130 ? -130 : -118}`); });
      this.gleis.innerHTML = strich(sch, 3.5) + rohr2("M" + unten, 9) + rohr2(d, 11);
    } else this.gleis.innerHTML = strich(d, 7, rund);
    this.stuetzen.innerHTML = strich(quer, 3) + (stz ? rohr2(stz, 10) : "") + fuss;
    let pk = ""; const pg = 1 - weg(f, 50, 10); if (pg > 0) for (let i = 0; i < this.P.length; i += 2) if (this.P[i][0] <= w[w.length - 1][0] + 2) pk += viereck(this.P[i][0] - 13 * pg, this.P[i][1] - 13 * pg, 26 * pg, 26 * pg, WEISS, 5); this.punkte.innerHTML = pk;
    const t = f - 74; zeig(this.wagen, t >= 0); if (t < 0) return;
    const i = Math.min(Math.max(t - 8, 0), 399), s = this.s[i], v = this.s[Math.min(i + 1, 399)] - s, v0 = i ? s - this.s[i - 1] : 0, rest0 = this.ganz - 60 - s, am = rest0 < 48;
    this.g.forEach((e, k) => {
      const sk = s - k * 118, [xa, ya] = this.bei(sk - 34), [xb, yb] = this.bei(sk + 34), W0 = Math.atan2(yb - ya, xb - xa), auf = plopp(t, k * 3, 10), grad = W0 * 180 / Math.PI, rueck = (v - v0) * 3.2;
      e.setAttribute("transform", `translate(${r1((xa + xb) / 2)} ${r1((ya + yb) / 2)}) rotate(${r1(grad)}) scale(${Math.max(auf, 0.01).toFixed(3)})`);
      const kupplung = k ? strich("M52,-26H66", 7) : "";
      if (k === 2) {
        // Letzter Wagen: der Aktenstapel, oben federt ein Blatt
        const z = this.leute[1].spur[Math.max(i - 3, 0)][0], hebt = 9 * Math.max(z, 0);
        setze(e, kupplung + `<g transform="translate(-4 ${r1(-hebt * 0.4)})">${viereck(-38, -92, 70, 32, WEISS, 3.5)}${viereck(-32, r1(-110 - hebt * 0.5), 64, 16, "url(#p27b-r)", 3.5)}${viereck(-40, r1(-128 - hebt), 72, 16, WEISS, 3.5)}${viereck(-30, r1(-142 - hebt * 1.7), 58, 12, WEISS, 3.5)}</g>` + this.vorn(false)); return;
      }
      const [z, dz] = this.leute[k].spur[i], u = Math.min(Math.max(z, 0), 1), kippt = Math.max(-14, Math.min(14, -rueck - 6 * Math.sin(W0))), zit = u > 0.4 ? 5 * Math.sin(f * 0.9 + k * 2) : 0, halt = { zu: [34, -86], hand: "faust" }, jubel = am && k === 0;
      const luft = q => ({ winkel: [mische(52, k ? 118 : 146, u) + zit * (q ? 1 : -1) + (q ? 12 : 0), mische(42, 16, u) - dz * 90], hand: u > 0.5 ? "offen" : "faust" }), frei = MENSCH.weich((u - 0.12) / 0.3), arm = q => k && q ? halt : frei <= 0 ? halt : { von: halt, nach: luft(q), t: frei, hand: frei > 0.6 ? "offen" : "faust" };
      const miene = am ? (k ? { augen: "zu", mund: "o" } : { augen: "froh", mund: "froh" }) : k ? (u > 0.25 ? { augen: "kneifen", brauen: "sorge", mund: "warnen" } : { augen: "gross", brauen: "sorge", mund: "welle" }) : u > 0.3 ? { augen: "froh", mund: "lachen" } : v < 6 && s > 500 && s < 1100 ? { augen: "gross", brauen: "hoch", mund: "klein" } : { mund: "laecheln" };
      setze(e, kupplung + this.hinten + MENSCH.zeichne({ x: -20, y: 0, g: 1.75, strich: 4, wer: k ? "dutt" : "", blick: 90, sitz: [-22, -34], beine: [{ winkel: [86, 70] }, { winkel: [86, 70] }], arme: jubel ? [halt, { von: halt, nach: { winkel: [128 + 12 * Math.sin(f * 0.32), 14], hand: "offen" }, t: MENSCH.weich((48 - rest0) / 40), hand: rest0 < 24 ? "offen" : "faust" }] : [arm(0), arm(1)], lehne: kippt - 4 * u, kruemme: Math.max(0, -z * 60 - 2) + (k ? 8 : 0), kopf: { neig: -12 * u + kippt * 0.6 + dz * 60, dy: 0.8 * u * -1 }, lid: MENSCH.lid(f, k + 1), ...miene }) + strich("M30,-68L35,-88", 5) + this.vorn(!k));
    });
    // Fahrtwind hinter dem letzten Wagen
    const [xh, yh, ah] = this.bei(s - 330); this.wind = this.wind || neu(this.wagen, ""); this.wind.innerHTML = v > 17 ? `<g transform="translate(${r1(xh)} ${r1(yh)}) rotate(${r1(ah * 180 / Math.PI)})">${strich(`M0,-104h${r1(-v * 2.2)}M10,-70h${r1(-v * 3)}M0,-38h${r1(-v * 2)}`, 5)}</g>` : "";
  }
};

/* ---- 239 Greifautomat -------------------------------------------------- */
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
const p27Greifer = {
  n: 270, varianten: { gut: "Blatt mit Haken", rundbrief: "Der Vertrag für den Rundbrief", zeugnis: "Das Zeugnis" }, TEXTE: { rundbrief: "RUNDBRIEF", zeugnis: "ZEUGNIS" },
  baue(svg, v) {
    const X0 = 760, X1 = 1640, Y0 = 60, BO = this.BO = 690;
    svg.innerHTML = grundflaeche("p27g-r") + NATUR.platte(330, 1820, 1000, { tiefe: 90 }) + `${viereck(X0 - 30, Y0 - 20, X1 - X0 + 60, 1020 - Y0, WEISS, 5)}${viereck(X0, Y0 + 60, X1 - X0, BO - Y0 - 60, PAPIER, 5)}${strich(`M${X0},${Y0 + 96}H${X1}`, 5)}<g class="haufen"></g><g class="gut"></g><g class="g"></g>
      ${viereck(X0, BO, X1 - X0, 34, WEISS, 5)}<g class="schacht">${viereck(X0 + 3, BO - 130, 172, 130, WEISS, 5)}${viereck(X0 + 175, BO - 150, 16, 150, INK, 3.5)}</g>${viereck(X0 + 14, BO + 92, 190, 150, INK, 5)}${vieleck([[X0 + 24, BO + 102], [X0 + 194, BO + 102], [X0 + 180, BO + 180], [X0 + 38, BO + 180]], WEISS, 3.5)}
      ${viereck(X0 + 330, BO + 82, 450, 130, WEISS, 5)}<g class="lampen"></g>${viereck(X0 - 122, BO + 140, 92, 26, WEISS, 5)}${strich(`M${X0 - 104},${BO + 166}L${X0 - 30},${BO + 226}`, 5)}<g class="knueppel"></g>${strich(`M${X0 + 30},${Y0 + 190}L${X0 + 130},${Y0 + 80}M${X0 + 30},${Y0 + 250}L${X0 + 184},${Y0 + 80}`, 3.5)}<g class="fig"></g>`;
    for (const k of ["haufen", "gut", "g", "lampen", "knueppel", "fig", "schacht"]) this[k] = svg.querySelector("." + k);
    this.schacht.innerHTML = strich(`M${X0 + 183},${BO}V${BO - 170}`, 14) + strich(`M${X0 + 50},${BO - 40}h70l-14,-14m14,14l-14,14`, 0);
    this.schacht.innerHTML += vieleck([[X0 + 60, BO - 74], [X0 + 116, BO - 74], [X0 + 116, BO - 48], [X0 + 140, BO - 48], [X0 + 88, BO - 8], [X0 + 36, BO - 48], [X0 + 60, BO - 48]], INK, 2);
    // Berg aus Dingen, obenauf das Gesuchte
    [["karton", 1060, 660, 170, -8], ["buch", 1230, 668, 130, 14], ["akten", 1385, 660, 150, -6], ["karton", 1540, 650, 180, 7], ["telefon", 1150, 580, 150, 22], ["uhr", 1545, 540, 120, 16], ["ordner", 1300, 590, 150, -48], ["tasse", 1010, 590, 84, -20], ["klemmbrett", 1455, 570, 150, 40], ["akten", 1240, 610, 120, 10]].forEach(([n, x, y, h, w]) => { const g = dingBei(this.haufen, n, "p27g-r", h); g.setAttribute("transform", ort(x, y - 40, ` rotate(${w})`)); });
    this.gut.innerHTML = `<g>${viereck(-56, -62, 112, 124, GRUEN, 5)}${strich("M-32,-34H32M-32,-10H32", 5)}${haken(2, 34, 36, 9)}</g>`;
    // Ein Schriftstück mit Aufschrift und Unterschrift, breit genug für die Greifer
    if (this.TEXTE[v]) this.gut.innerHTML = `<g>${viereck(-96, -66, 192, 150, GRUEN, 5)}${viereck(-86, -36, 172, 48, WEISS, 3.5)}${wort(this.TEXTE[v], 0, -12, 30)}${strich("M-76,34H20M-76,58H-20M24,62q10,-26 18,-6t16,-8t18,6", 5)}</g>`;
    this.g.innerHTML = `<g class="wagen">${viereck(-60, 138, 120, 34, WEISS, 5)}${kreis(-34, 138, 12, WEISS, 5)}${kreis(34, 138, 12, WEISS, 5)}</g><g class="seil"></g><g class="kopf"></g>`;
    this.wagen = svg.querySelector(".wagen"); this.seil = svg.querySelector(".seil"); this.kopf = svg.querySelector(".kopf");
    this.X0 = X0;
  },
  zeige(f) {
    // Greifer: hin, senken, zugreifen, heben, fahren, loslassen kurz vor dem Schacht
    const ZX = 1350, ZY = 440, x = mische(mische(mische(900, 1430, weg(f, 8, 30)), ZX, weg(f, 42, 14)), 1010, sanft((f - 118) / 50)), y0 = 250, tief = weg(f, 60, 24) - weg(f, 96, 22), y = mische(y0, ZY - 92, tief), LOS = 164;
    const auf = f < 86 ? 1 : f < LOS ? 1 - weg(f, 84, 10) * 0.62 : Math.min(0.38 + 0.8 * weg(f, LOS, 5), 1) - weg(f, 196, 12), pendel = 5 * Math.sin((f - 118) * 0.2) * (f > 118 && f < 200 ? 1 - Math.abs((f - 159) / 41) : 0) + (f > 150 && f < LOS ? 2 * Math.sin(f * 2) : 0);
    schiebe(this.wagen, x, 0);
    this.seil.innerHTML = strich(`M${r1(x)},172L${r1(x - Math.sin(pendel * Math.PI / 180) * (y - 160))},${r1(y - 60)}`, 5);
    const hx = x - Math.sin(pendel * Math.PI / 180) * (y - 160);
    schiebe(this.kopf, hx, y, ` rotate(${r1(pendel)})`);
    const fing = s => `<g transform="translate(${s * 34} -20) rotate(${r1(-s * (6 + 30 * auf))})">${vieleck([[-9, 0], [9, 0], [9 + s * 32, 62], [9 + s * 8, 128], [-9 + s * 4, 118], [-9 + s * 20, 64]], WEISS, 5)}</g>`;
    this.kopf.innerHTML = fing(-1) + fing(1) + viereck(-58, -62, 116, 48, INK, 5) + kreis(0, -38, 11, WEISS, 2);
    // Beute hängt am Greifer, fällt, prallt an der Schachtwand ab und rutscht zurück auf den Berg
    let gx = ZX, gy = ZY, gw = -6;
    if (f >= 94 && f < LOS) { gx = hx - 92 * Math.sin(pendel * Math.PI / 180) * -0.2; gy = y + 92; gw = mische(-6, pendel + 3, weg(f, 94, 12)); }
    else if (f >= LOS) { const t = f - LOS, u = Math.min(t / 13, 1), v = Math.min(Math.max((t - 13) / 18, 0), 1), w = Math.min(Math.max((t - 31) / 12, 0), 1); gx = mische(mische(1012, 992, u), 1108, v); gy = mische(mische(y0 + 92, 478, u * u), 498, v) - 4 * 74 * v * (1 - v) - 4 * 14 * w * (1 - w); gw = mische(mische(4, -18, u), 16, v); }
    schiebe(this.gut, gx, gy, ` rotate(${r1(gw)})`);
    this.lampen.innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${this.X0 + 380 + i * 70}" cy="${this.BO + 147}" r="20" fill="${(i + Math.floor(f / 15)) % 3 ? WEISS : INK}" stroke="${INK}" stroke-width="5"/>`).join("");
    const k = f < 38 ? 18 * weg(f, 6, 6) : f < 58 ? -14 : f < 118 ? 0 : f < 124 ? -18 : -18 * Math.exp(-(f - 124) / 4) * Math.cos((f - 124) * 0.9);
    /* Knüppel und Hand gehören zusammen: Die Hand liegt am Knauf, solange gesteuert wird */
    const px = this.X0 - 78, py = this.BO + 140, wk = k * Math.PI / 180, knauf = [px + 66 * Math.sin(wk), py - 66 * Math.cos(wk)], G = 3.5, Y1 = 1000;
    this.knueppel.innerHTML = strich(`M${px},${py}L${ecken([knauf])}`, 9) + kreis(...knauf, 17, WEISS, 5);
    const amKnauf = [(knauf[0] - 6 - 592) / G, (knauf[1] - 4 - Y1) / G], spielt = { h: [amKnauf, [12, -31]], hand: ["faust", "locker"], blick: 70 };
    const plan = [[0, spielt], [56, { ...spielt, lehne: 5, augen: "gross", brauen: "hoch", mund: "klein", kopf: { neig: -4 } }, 12], [122, { h: JUBEL(f), hand: ["offen", "offen"], blick: 40, augen: "froh", mund: "froh" }, 10], [168, { h: [[-33, -60], [33, -61]], hand: ["offen", "offen"], blick: 50, augen: "gross", brauen: "hoch", mund: "staunen" }, 7], [196, { h: [[-16, -27], [20, -28]], blick: 50, lehne: 4, kruemme: 7, kopf: { neig: 6 }, augen: "halb", brauen: "sorge", mund: "runter" }, 16]];
    setze(this.fig, MENSCH.zeichne({ x: 592, y: Y1, g: G, lid: MENSCH.lid(f, 6), ...haltung(f, plan, [592, Y1, G], MENSCH.weich((f - 166) / 5) * (1 - MENSCH.weich((f - 198) / 12))) }));
  }
};

/* ---- 240 Kartenhaus ---------------------------------------------------- */
const p27Karten = {
  n: 255, varianten: { leer: "Leere Karten, alles fällt", beschriftet: "STANDARDS, ABLÄUFE, RECHT, das Haus hält" },
  baue(svg, variante) {
    // Stichworte im Bild: in jeder Lage trägt die rechte Karte eines, das letzte kommt mit der letzten Karte
    const TEXTE = { standards: "STANDARDS", ablaeufe: "ABLÄUFE", recht: "RECHT" }, mit = this.mit = variante === "beschriftet";
    const BO = this.BO = 900, L = mit ? 236 : 176, HK = mit ? 196 : 150, D = mit ? [196, -34] : [58, -30]; this.D = D;
    svg.innerHTML = grundflaeche("p27k-r") + NATUR.platte(70, 1860, 910, { tiefe: 130 }) + `<g class="a"></g><g class="b"></g><g class="hand"></g><g class="k"></g><g class="finger"></g><g class="blatt"></g>`;
    for (const k of ["a", "b", "k", "blatt", "hand", "finger"]) this[k] = svg.querySelector("." + k);
    // Karte als Strecke von p nach q, nach hinten verlängert um D: [px, py, qx, qy, Reihenfolge]
    const K = this.K = [], X = mit ? 850 : 930; const N = mit ? 3 : 4;
    for (let e = 0; e < N; e++) {
      const n = N - e, y = BO - e * (HK + 12), x0 = X - (n * L) / 2;
      for (let i = 0; i < n; i++) { K.push({ p: [x0 + i * L + 12, y], q: [x0 + i * L + L / 2, y - HK], e, i }); K.push({ p: [x0 + (i + 1) * L - 12, y], q: [x0 + i * L + L / 2, y - HK], e, i, r: 1 }); }
      for (let i = 0; i < n - 1; i++) K.push({ p: [x0 + i * L + L / 2 - 12, y - HK - 6], q: [x0 + (i + 1) * L + L / 2 + 12, y - HK - 6], e, i, liegt: 1 });
    }
    if (mit) [[0, 2, TEXTE.standards], [1, 1, TEXTE.ablaeufe], [2, 0, TEXTE.recht]].forEach(([e, i, t]) => { K.find(k => k.e === e && k.i === i && k.r).text = t; });
    this.letzte = K.findIndex(k => k.e === N - 1 && k.r); this.oben = [X, BO - (N - 1) * (HK + 12) - HK];
    K.forEach((k, j) => { k.m = [(k.p[0] + k.q[0]) / 2, (k.p[1] + k.q[1]) / 2]; k.w = Math.atan2(k.q[1] - k.p[1], k.q[0] - k.p[0]); k.l = Math.hypot(k.q[0] - k.p[0], k.q[1] - k.p[1]); const z = zufall(j + 3); k.zx = X + (k.m[0] - X) * 1.35 + (z - 0.5) * 260; k.zx = Math.min(Math.max(k.zx, 480), 1390); k.zy = BO + 16 - 40 * zufall(j + 40) - 12 * k.e; k.zw = (zufall(j + 70) - 0.5) * 0.35 + (k.w < -1.6 ? Math.PI : 0) * (z > 0.5 ? 1 : -1); k.ab = 176 + (N - 1 - k.e) * 3 + 6 * z; });
  },
  karte(m, w, l, text) {
    const [dx, dy] = this.D, c = Math.cos(w) * l / 2, s = Math.sin(w) * l / 2, P = [[m[0] - c, m[1] - s], [m[0] + c, m[1] + s]], q = (u, v) => [P[0][0] + (P[1][0] - P[0][0]) * u + dx * v, P[0][1] + (P[1][1] - P[0][1]) * u + dy * v];
    let z = ""; for (const [a, b] of [[0.2, 0.82], [0.38, 0.6], [0.56, 0.82], [0.74, 0.5]]) z += "M" + ecken([q(a, 0.18)]) + "L" + ecken([q(a, b)]);
    // Schrift folgt der Karte: Zeile nach hinten, Höhe an der Schräge entlang
    if (text) { const n = Math.hypot(dx, dy), o = q(.5, .5); z = ""; return vieleck([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], WEISS, 5) + `<text transform="matrix(${[dx / n, dy / n, -Math.cos(w), -Math.sin(w), ...o].map(v => Math.round(v * 1000) / 1000).join(" ")})" text-anchor="middle" y="11" font-family="Space Mono" font-weight="700" font-size="31" fill="${INK}">${text}</text>`; }
    return vieleck([q(0, 0), q(1, 0), q(1, 1), q(0, 1)], WEISS, 5) + strich(z, 3.5);
  },
  zeige(f) {
    // Ankunft der letzten Karte, Stille, ein Blatt landet, alles fällt
    const kommt = weg(f, 6, 40), da = f >= 50, land = 150, mit = this.mit, wank = mit && f >= land ? 3.4 * Math.sin((f - land) * 0.5) * Math.exp(-(f - land) / 15) : f < 50 ? 0 : f < 72 ? 2.4 * Math.sin((f - 50) * 0.9) * Math.exp(-(f - 50) / 9) : f < land ? 0 : f < 176 ? (0.6 + (f - land) * 0.26) * Math.sin((f - land) * 0.55) : 0;
    let g = "", griff = null;
    const reihe = this.K.map((k, j) => [k, j]).sort((a, b) => (a[0].e - b[0].e) || ((a[0].liegt || 0) - (b[0].liegt || 0)) || (a[0].i - b[0].i) || ((a[0].r || 0) - (b[0].r || 0)));
    for (const [k, j] of reihe) {
      let m = k.m, w = k.w; const h = (this.BO - k.m[1]) / 640;
      if (j === this.letzte && !da) { m = [mische(k.m[0] + 300, k.m[0], kommt), mische(k.m[1] - 460, k.m[1], kommt)]; w = mische(k.w + 0.4, k.w, kommt); }
      else if (!mit && f >= k.ab) { const t = Math.min((f - k.ab) / (13 + 12 * h), 1), n = f - k.ab - 13 - 12 * h; m = [mische(k.m[0], k.zx, t), mische(k.m[1], k.zy, t * t) - 40 * Math.sin(Math.PI * t) * zufall(j) - (n > 0 && n < 8 ? 10 * Math.sin(Math.PI * n / 8) : 0)]; w = mische(k.w, k.zw, t) + (1 - t) * t * 3 * (zufall(j + 9) - 0.5); }
      else m = [k.m[0] + wank * 7 * h, k.m[1]], w = k.w + wank * 0.006 * (k.liegt ? 0 : 1);
      g += this.karte(m, w, k.l, k.text);
      if (j === this.letzte) griff = [m, w];
    }
    this.k.innerHTML = g;
    /* Die Hand (HAND.md) hält die Karte an der rechten Kante: Zeigefinger dahinter, Daumen davor. Sie lässt los und zieht sich zurück */
    const los = weg(f, 50, 8), fort = sanft(anteil(f, 56, 26)), [m, w] = griff; zeig(this.hand, f < 84); zeig(this.finger, f < 58);
    if (f < 84) {
      const x = m[0] + 58 + 700 * fort, y = m[1] - 20 - 560 * fort;
      const h = handZeichnen({ haltung: handMischen("greift", "offen", 0.42 * los), ansicht: "seite", x, y, g: 0.42, dreh: mische(-128, -122, kommt) + (f < 50 ? (w - this.K[this.letzte].w) * 40 : 0), an: "daumen", strich: 5, vor: ["daumen"] });
      this.hand.innerHTML = h.ganz; this.finger.innerHTML = h.vorn;
    }
    // Das Blatt segelt herab
    const [ox, oy] = this.oben, t = anteil(f, 84, land - 84), nach = f >= 176 && !mit ? Math.min((f - 176) / 26, 1) : 0, sw = (1 - t) * Math.sin(t * 13), x = ox + 30 + 230 * sw + 120 * nach, y = mische(-90, oy - 24, t) + 26 * Math.abs(sw) + nach * nach * (this.BO - oy - 60);
    this.blatt.innerHTML = f >= 80 ? `<g transform="${ort(x + (f < 176 || mit ? wank * 8 : 0), y)} rotate(${r1(24 * (1 - t) * Math.cos(t * 13) + 160 * nach * (1 - nach))})">${vieleck([[-74, 12], [44, 12], [84, -22], [-34, -22]], GRUEN, 5)}${strich("M-34,2H30M-16,-10H46", 3.5)}</g>` : "";
    // Zwei Leute halten den Atem an und schauen dem Blatt nach
    [["a", 250, 50, ""], ["b", 1690, 310, "dutt"]].forEach(([n, px, blick, wer], i) => {
      const s = i ? -1 : 1, Y = 910, G = 3.1, ab = i * 5, hebt = 1.2 * Math.sin(Math.PI * anteil(f, 12 + ab, 20)), auge = f < 84 ? [0.35 * s, -0.45] : [0.35 * s, mische(-0.7, -0.35, anteil(f, 100, 50))];
      const plan = [[0, { h: RUHT, blick, brauen: "keine" }], [12 + ab, { h: [[-4 + 4 * s, -54], [4 + 4 * s, -51]], blick, augen: "gross", brauen: "hoch", mund: "gepresst" }, 14], mit ? [182 + ab, { h: RUHT, blick, augen: "punkt", brauen: "hoch", mund: "klein" }, 16] : [178 + ab, { h: RAUFT, blick: blick > 180 ? 340 : 20, augen: "gross", brauen: "sorge", mund: "staunen" }, 9]];
      setze(this[n], MENSCH.zeichne({ x: px, y: Y, g: G, wer, seh: f < 178 ? auge : [0.3 * s, 0.3 * weg(f, 178, 20)], ...haltung(f, plan, [px, Y, G]), lid: f > 84 && f < 178 ? 0 : MENSCH.lid(f, 3 + i), kopf: { dy: -hebt } }));
    });
  }
};

/* ---- 283 Kaffee als Treibstoff ----------------------------------------- */
const p27Kaffee = {
  n: 240,
  baue(svg) {
    /* Alles flach von vorn: links die Maschine auf dem Schrank, ein dünner durchsichtiger Schlauch über eine Astgabel, rechts der Server */
    const Y = this.Y = 930;
    svg.innerHTML = grundflaeche("p27c-r") + NATUR.platte(60, 1870, Y, { tiefe: 110 }) + `<g class="schrank"></g><g class="kanne"></g><g class="gabelh"></g><g class="server"></g><g class="schlauch"></g><g class="gabel"></g><g class="stutzen"></g><g class="kopf"></g><g class="dampf"></g><g class="fig"></g>`;
    for (const k of ["schrank", "kanne", "gabelh", "server", "schlauch", "gabel", "stutzen", "kopf", "dampf", "fig"]) this[k] = svg.querySelector("." + k);
    const X = this.X = 340, T = this.T = 610;
    this.schrank.innerHTML = `${viereck(X - 230, T + 22, 460, Y - T - 22, WEISS, 5)}${viereck(X - 250, T, 500, 24, WEISS, 5)}${viereck(X - 206, T + 48, 196, Y - T - 78, WEISS, 3.5)}${viereck(X + 10, T + 48, 196, Y - T - 78, WEISS, 3.5)}${viereck(X - 34, T + 130, 10, 50, INK, 3)}${viereck(X + 24, T + 130, 10, 50, INK, 3)}
      ${viereck(X - 170, T - 30, 330, 30, WEISS, 5)}${viereck(X - 170, T - 400, 92, 372, INK, 5)}${viereck(X - 62, T - 36, 200, 8, INK, 3)}<circle cx="${X - 124}" cy="${T - 60}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`;
    this.kopf.innerHTML = `${viereck(X - 170, T - 420, 330, 92, WEISS, 5)}${viereck(X - 150, T - 442, 290, 22, WEISS, 5)}${vieleck([[X - 44, T - 328], [X + 124, T - 328], [X + 84, T - 256], [X - 4, T - 256]], WEISS, 5)}${strich(`M${X - 30},${T - 304}H${X + 110}`, 3.5)}${viereck(X + 30, T - 256, 20, 12, INK, 3)}`;
    // Server: vier Einschübe, oben der Einfüllstutzen
    const S = this.S = [1205, 560, 270, 354]; this.server.innerHTML = `${viereck(S[0] + 16, Y - 18, 40, 18, INK, 3)}${viereck(S[0] + S[2] - 56, Y - 18, 40, 18, INK, 3)}${viereck(...S, INK, 5)}${[0, 1, 2, 3].map(i => viereck(S[0] + 22, S[1] + 26 + i * 80, S[2] - 44, 60, WEISS, 3.5) + strich([0, 1, 2, 3, 4, 5].map(q => `M${S[0] + 104 + q * 21},${S[1] + 40 + i * 80}v32`).join(""), 3.5)).join("")}<g class="lampen"></g>`;
    this.lampen = svg.querySelector(".lampen"); const m = this.m = S[0] + 90;
    this.stutzen.innerHTML = vieleck([[m - 44, S[1] - 58], [m + 44, S[1] - 58], [m + 18, S[1] - 18], [m + 18, S[1]], [m - 18, S[1]], [m - 18, S[1] - 18]], WEISS, 5);
    // Schlauch: taucht in die Kanne, hängt durch, liegt in der Gabel, hängt wieder durch und mündet im Stutzen
    const G = [825, 520]; this.k = kurve([[X + 52, T - 52], [X + 66, T - 130], [X + 118, T - 222], [X + 186, T - 196], [X + 290, T - 20], [X + 410, T - 14], [G[0] - 30, G[1] + 10], G, [G[0] + 34, G[1] + 14], [G[0] + 170, 666], [G[0] + 300, 646], [m - 60, 470], [m - 14, 440], [m, 474], [m, S[1] - 48]]);
    const e = document.createElementNS(NS, "path"); e.setAttribute("d", this.k); this.L = e.getTotalLength(); this.bei = u => { const q = e.getPointAtLength(u * this.L); return [q.x, q.y]; };
    // Astgabel, unten in einem Eimer
    this.gabel.innerHTML = flaeche(`M${G[0] - 9},${Y - 90}L${G[0] - 8},${G[1] + 66}L${G[0] - 44},${G[1] - 18}L${G[0] - 30},${G[1] - 24}L${G[0]},${G[1] + 34}L${G[0] + 30},${G[1] - 24}L${G[0] + 44},${G[1] - 18}L${G[0] + 9},${G[1] + 66}L${G[0] + 9},${Y - 90}Z`, WEISS, 5) + strich(`M${G[0]},${G[1] + 90}V${Y - 110}`, 3) + vieleck([[G[0] - 62, Y - 104], [G[0] + 62, Y - 104], [G[0] + 48, Y], [G[0] - 48, Y]], WEISS, 5) + strich(`M${G[0] - 59},${Y - 84}H${G[0] + 59}`, 3.5);
  },
  zeige(f) {
    // Die Kanne leert sich durch den Schlauch; ist sie leer, läuft der Rest durch, dann stehen die Lampen still
    const { X, T, S, Y } = this, LEER = 158, voll = 1 - anteil(f, 8, LEER - 8), aus = LEER + 14, lebt = f < aus, o = T - 178, h = 128 * voll, breit = y => 74 + 18 * Math.sin(Math.PI * Math.min(Math.max((T - 40 - y) / 150, 0), 1)), y0 = T - 40, y1 = y0 - h;
    const glas = `M${X - 34},${y0}Q${X - 62},${y0 - 70} ${X - 34},${o}H${X + 110}Q${X + 138},${y0 - 70} ${X + 110},${y0}Z`;
    this.kanne.innerHTML = `<clipPath id="p27c-k"><path d="${glas}"/></clipPath>${flaeche(glas, WEISS, 5)}<g clip-path="url(#p27c-k)"><rect x="${X - 80}" y="${r1(y1)}" width="240" height="${r1(h + 2)}" fill="${INK}"/></g>${strich(glas, 5)}${flaeche(`M${X + 122},${o + 22}h46v82h-40v-18h22v-46h-28Z`, WEISS, 5)}${viereck(X - 42, o - 14, 104, 14, WEISS, 5)}`;
    // Kaffee im Schlauch wandert als Strichfolge; Wellen im Stand der Flüssigkeit gibt es keine
    const lauf = Math.min(f, 400), start = f > LEER ? anteil(f, LEER, 15) * this.L : 0, d = this.k;
    this.schlauch.innerHTML = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="22" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="13" stroke-linejoin="round"/>` + (start < this.L - 2 ? `<mask id="p27c-m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path d="${d}" fill="none" stroke="#fff" stroke-width="22" stroke-dasharray="${r1(this.L)} ${r1(this.L)}" stroke-dashoffset="${r1(-start)}"/></mask><g mask="url(#p27c-m)"><path d="${d}" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="46 16" stroke-dashoffset="${r1(-(lauf * 9) % 62)}"/></g>` : "");
    // Geflickt mit Klebeband
    for (const u of [0.33, 0.7]) { const [x, y] = this.bei(u), [a, b] = this.bei(u + 0.01); this.schlauch.innerHTML += `<g transform="${ort(x, y)} rotate(${r1(Math.atan2(b - y, a - x) * 180 / Math.PI)})">${viereck(-22, -15, 44, 30, "url(#p27c-r)", 3.5)}${strich("M-6,-15V15M8,-15V15", 3)}</g>`; }
    // Der Server brummt, solange Kaffee kommt
    const br = lebt ? 1.6 * Math.sin(f * 2.4) : 0; schiebe(this.server, br, 0); schiebe(this.stutzen, br, 0);
    this.lampen.innerHTML = [0, 1, 2, 3].map(i => { const an = lebt && (i === 0 || (Math.floor(f / 5) + i * 2) % 3 !== 0) && !(f > LEER && Math.floor(f / 3) % 2); return viereck(S[0] + 40, S[1] + 44 + i * 80, 24, 24, an ? (i ? WEISS : GRUEN) : INK, 3.5) + (an && i ? `<rect x="${S[0] + 47}" y="${S[1] + 51 + i * 80}" width="10" height="10"/>` : ""); }).join("");
    // Gebrüht wird in der Maschine: Tropfen aus dem Filter in die Kanne, Dampf oben aus dem Deckel; beides endet, wenn das Wasser verbraucht ist
    let dm = "", tr = ""; const brueht = 1 - anteil(f, 60, 16);
    if (f < 60) for (let i = 0; i < 2; i++) { const q = ((f + i * 9) % 18) / 18; tr += `<circle cx="${X + 40}" cy="${r1(T - 240 + (y1 - T + 238) * q * q)}" r="5"/>`; }
    if (brueht > 0) for (let i = 0; i < 3; i++) { const q = (f / 34 + i / 3) % 1, x = X - 60 + 56 * i, y = T - 456 - 60 * q, l = 34 * Math.sin(Math.PI * q) * brueht; if (l > 5) dm += `M${x},${r1(y)}q-11,${r1(-l / 2)} 0,${r1(-l)}t0,${r1(-l)}`; }
    this.dampf.innerHTML = tr + (dm ? strich(dm, 5, rund) : "");
    // Die Person daneben ist erst sehr zufrieden
    const px = 1640, G = 3.4, ab = aus + 4, plan = [[0, { h: RUHT, blick: 330 }], [22, { h: [[-31, -62], RUHT[1]], hand: ["daumen", "locker"], augen: "froh", mund: "froh", blick: 330 }, 14], [96, { h: RUHT, blick: 305 }, 16], [ab, { h: RAUFT, hand: ["offen", "offen"], augen: "gross", brauen: "sorge", mund: "staunen", blick: 335 }, 10]];
    setze(this.fig, MENSCH.zeichne({ x: px, y: Y, g: G, seh: f > 96 && f < ab ? [-0.4, -0.1] : [0, 0], ...haltung(f, plan, [px, Y, G]), lid: MENSCH.lid(f, 5) }));
  }
};

Object.assign(EFFEKTE, { p27Mixer, p27Sieb, p27Wasch, p27Toaster, p27Zwiebel, p27Rad, p27Spiegel, p27Bahn, p27Greifer, p27Karten, p27Kaffee });
}
