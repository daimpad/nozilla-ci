/* Paket 28: Zauber und Märchen. Entwürfe, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md. */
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


/* gemeinsame Kleinigkeiten: Schleife einer Folge, Strahlen, Bruchteil einer Zahl */
const kreisend = (k, name, f, je = 2) => { const L = SPUR[k][name].length; return figur(k, name, Math.floor(f / je) % L); };
const strahlen = (x, y, innen, aussen, n, von = 0, bis = PI2) => [...Array(n).keys()].map(i => { const a = von + (bis - von) * i / (bis - von >= PI2 - 0.01 ? n : n - 1); return `M${r1(x + innen * Math.cos(a))},${r1(y + innen * Math.sin(a))}L${r1(x + aussen * Math.cos(a))},${r1(y + aussen * Math.sin(a))}`; }).join("");
const gruppen = (svg, ziel, namen) => { for (const k of namen.split(" ")) ziel[k] = svg.querySelector("." + k); };
const gs = namen => namen.split(" ").map(k => `<g class="${k}"></g>`).join("");

/* ---- 229 Tischdecke weg ------------------------------------------------ */
const p28Decke = {
  n: 225,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28d-r") + strich("M0,960H1920", 6) + gs("tisch decke dinge fig vorn"); gruppen(svg, this, "tisch decke dinge fig vorn");
    schiebe(this.fig, 340, 962);
    this.d = [["laptop", 800, 160], ["akten", 975, 130], ["pflanze", 1150, 210], ["p28-drucker", 1330, 150], ["tasse", 1500, 92]].map(([n, x, h]) => { const g = neu(this.dinge, "<g></g>"), k = dingBei(g, n, "p28d-r", h, 1); g.x = x; g.k = k; return g; });
  },
  zeige(f) {
    // Ruck in sieben Bildern; später gibt der Tisch nach, der Untergrund war die Decke
    const u = Math.min(Math.max((f - 46) / 7, 0), 1) ** 1.6, FALL = 146, t = Math.max(f - FALL, 0), ab = Math.min(t * t * 3.4, 246), L = 262, wank = f > 124 && f < FALL ? 5 * Math.sin((f - 124) * 1.1) * (f - 124) / 22 : 0;
    const P = (q, v) => [mische(mische(710, 620, v), mische(1640, 1730, v), q), mische(580, 686, v) + ab];
    const hoch = L - ab, aus = Math.sqrt(Math.max(L * L - hoch * hoch, 0)) * 0.9;
    let b = ""; for (const [q, v, s] of [[0.05, 0.1, -1], [0.95, 0.1, 1], [0.03, 1, -1], [0.97, 1, 1]]) { const [x, y] = P(q, v), l = (v > 0.5 ? 1 : 0.86); b += zug([[x + wank * 0, y + 10], [x + s * aus * l + wank * s * 2, Math.max(y + 10, y + hoch * l + (v > 0.5 ? 10 : 30))]], 24, INK) + zug([[x, y + 10], [x + s * aus * l + wank * s * 2, Math.max(y + 10, y + hoch * l + (v > 0.5 ? 10 : 30))]], 12, WEISS); }
    const pl = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], w = wank * 0.8, pz = pl.map(([x, y], i) => [x, y + (i === 1 || i === 2 ? w : -w)]);
    this.tisch.innerHTML = b + vieleck([pz[3], pz[2], [pz[2][0], pz[2][1] + 26], [pz[3][0], pz[3][1] + 26]], INK, 5) + vieleck(pz, WEISS, 6);
    // Decke: Fläche auf dem Tisch, Überhang vorn, Zipfel in der Hand
    const holt = weg(f, 26, 10), zr = weg(f, 46, 7), hx = 522 + 16 * holt - 88 * zr, hy = 700 + 10 * holt - 16 * zr; let d = "";
    if (u < 1) {
      const r = 1 - u, a0 = P(0, 0), a1 = P(r, 0), v1 = P(r, 1), v0 = P(0, 1), saum = 132, n = 9; let kante = [];
      for (let i = n; i >= 0; i--) { const x = mische(v0[0], v1[0], i / n); kante.push([x, v1[1] + saum + (i % 2 ? 12 : -6) - 40 * u * (i / n)]); }
      d = vieleck([a0, a1, v1, ...kante, v0], "url(#p28d-r)", 6) + strich(`M${ecken([v0])}L${ecken([v1])}`, 5) + strich(kante.filter((_, i) => i % 2).map(q => `M${ecken([q])}L${r1(q[0])},${v0[1] + 34}`).join(""), 4);
      if (u > 0) d += strich([0, 1, 2, 3].map(i => `M${r1(a1[0] + 40)},${r1(a1[1] + 16 + i * 30)}h${r1(120 + 40 * (i % 2))}`).join(""), 6);
      this.vorn.innerHTML = vieleck([a0, [hx + 40, hy - 34], [hx, hy - 16], [hx - 6, hy + 12], [hx + 26, hy + 78], [mische(hx, v0[0], 0.6), v0[1] + 108], [v0[0], v0[1] + 124], v0], "url(#p28d-r)", 6) + strich(`M${r1(hx + 8)},${r1(hy)}L${ecken([[mische(hx, v0[0], 0.75), v0[1] - 30]])}M${r1(hx + 10)},${r1(hy + 18)}L${ecken([[mische(hx, v0[0], 0.7), v0[1] + 40]])}`, 4) + kreis(hx, hy, 17, WEISS, 6);
    } else {
      // Tuch hängt aus der Hand, schwingt aus und gleitet zu Boden
      const s = f - 53, sw = 46 * Math.cos(s * 0.34) * Math.exp(-s / 12), fallt = Math.min(Math.max((f - 74) / 12, 0), 1) ** 2, y0 = mische(hy, 930, fallt), hh = mische(232, 26, fallt), br = mische(58, 122, fallt), x0 = mische(hx - 4, 560, fallt);
      this.vorn.innerHTML = vieleck([[x0 - 12, y0], [x0 + 14, y0 - 6], [x0 + br * 0.8 + sw * 0.5, y0 + hh * 0.5], [x0 + br + sw, y0 + hh], [x0 + br * 0.4 + sw, y0 + hh - 14], [x0 + sw, y0 + hh + 6], [x0 - br * 0.5 + sw, y0 + hh - 12], [x0 - br + sw, y0 + hh + 2], [x0 - br * 0.7 + sw * 0.5, y0 + hh * 0.5]], "url(#p28d-r)", 6) + (fallt < 1 ? strich(`M${r1(x0)},${r1(y0 + 12)}L${r1(x0 + br * 0.4 + sw)},${r1(y0 + hh - 14)}M${r1(x0 - 4)},${r1(y0 + 12)}L${r1(x0 - br * 0.5 + sw)},${r1(y0 + hh - 12)}`, 4) + kreis(x0, y0, 17, WEISS, 6).replace("<circle", fallt > 0 ? '<circle visibility="hidden"' : "<circle") : "");
    }
    this.decke.innerHTML = d;
    // Dinge: zittern beim Ruck, fallen später mit dem Tisch, die Tasse kippt
    this.d.forEach((g, i) => { const z = f >= 47 && f < 62 ? 4 * Math.sin(f * 2.4 + i) * (62 - f) / 15 : 0, t2 = Math.max(t - 1 - i % 3, 0), y = Math.min(t2 * t2 * 3.0, 246), n = t2 - 9.1, hopp = n > 0 && n < 12 ? 40 * Math.sin(Math.PI * n / 12) * (1 - i % 2 * 0.4) : 0, kipp = i === 4 ? 96 * sanft((t2 - 9) / 12) : 0; schiebe(g, g.x + z + (kipp ? 26 * kipp / 96 : 0), 650 + (i % 2) * 10 + y - hopp + (g.x - 1175) / 555 * wank * 0.8 - (kipp ? 14 * kipp / 96 : 0), ` rotate(${r1(z * 0.5 + kipp + (hopp ? 5 * Math.sin(n) : 0))})`); });
    if (t > 7 && t < 20) this.vorn.innerHTML += strich(`M560,900l-60,-24M548,936l-76,-4M1790,900l60,-24M1802,936l76,-4`, 7);
    setze(this.fig, akt("p28-decke", f, [[0, "fasst"], [26, "holt"], [46, "ruck"], [84, "stolz"], [150, "schreck"]], f >= 46 && f < 56 ? 1 : 2));
  }
};

/* ---- 230 Zersägtes Ding ------------------------------------------------ */
const p28Saege = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28s-r") + strich("M0,940H1920", 6) + gs("blaetter l r schnitt saege staub fig"); gruppen(svg, this, "blaetter l r schnitt saege staub fig"); schiebe(this.fig, 330, 942);
  },
  haelfte(s, f, ab) {
    // rechte Hälfte (s = 1) oder linke (s = −1): Kante bei x = 0, Unterkante y = 0
    const X = (a, b) => s > 0 ? a : -a - b, z = (x, y, b, h, fill, w) => viereck(X(x, b), y, b, h, fill, w); let g = "";
    if (ab) g += vieleck([[0, -600], [-s * 30, -584], [-s * 30, -10], [0, 0]], "url(#p28s-r)", 5) + [120, 250, 380, 500].map((y, i) => strich(`M${-s * 14},${-y}c${-s * 26},0 ${-s * 30},${i % 2 ? 22 : -20} ${-s * 52},${i % 2 ? 16 : -12}`, 7, rund)).join("");
    g += z(0, -600, 290, 600, WEISS, 8);
    for (let i = 0; i < 3; i++) {
      const y = -470 + i * 100; g += z(0, y, 250, 76, PAPIER, 6);
      for (let j = 0; j < 4; j++) { const an = zufall(Math.floor((f + j * 5) / 9) * 7 + i * 31 + j * 3 + (s > 0 ? 100 : 0)) > 0.45; g += z(150 + j * 23, y + 28, 13, 20, an ? INK : WEISS, 4); }
      g += strich(`M${s * 20},${y + 24}h${s * 96}M${s * 20},${y + 48}h${s * 70}`, 5);
    }
    g += `<path d="M0,-572A40,40 0 0 ${s > 0 ? 1 : 0} 0,-492Z" fill="${Math.floor(f / 12) % 3 === 2 ? WEISS : GRUEN}" stroke="${INK}" stroke-width="6"/>` + z(0, -150, 180, 34, INK, 4);
    // Schnittkante: solange beide zusammen sind, liegt hier keine Linie
    return ab ? g : g + `<path d="M0,-596V-4" stroke="${WEISS}" stroke-width="9"/>`;
  },
  zettel(s) { return `${flaeche(s ? `M0,0H${s * 92}V122H0L${s * 12},104L0,86L${s * 14},66L0,46L${s * 11},24Z` : "M-92,0H92V122H-92Z", WEISS, 5)}${s ? strich(`M${s * 26},30H${s * 74}M${s * 26},54H${s * 74}M${s * 26},78H${s * 58}`, 5) : strich("M-66,30H66M-66,54H66M-66,78H40", 5)}`; },
  zeige(f) {
    const X = 1080, B = 930, tief = sanft((f - 30) / 88), ab = f >= 122, weit = ab ? 108 * weg(f, 122, 20) : 0, w = ab && f < 160 ? 2.4 * Math.sin((f - 122) * 0.5) * (1 - (f - 122) / 38) : 0, ruettel = f > 30 && f < 118 ? 2.5 * Math.sin(f * 0.785) : 0;
    schiebe(this.l, X - weit + ruettel, B, ` rotate(${r1(-w)})`); schiebe(this.r, X + weit + ruettel, B, ` rotate(${r1(w)})`);
    this.l.innerHTML = this.haelfte(-1, f, ab); this.r.innerHTML = this.haelfte(1, f, ab);
    if (!ab) { // die Naht der Einschübe schließen, Schnittfuge bis zur Tiefe der Säge
      this.schnitt.innerHTML = `<g transform="translate(${r1(X + ruettel)} ${B})"><rect x="-8" y="-596" width="16" height="592" fill="${WEISS}"/>${[-470, -370, -270].map(y => `<rect x="-10" y="${y}" width="20" height="76" fill="${PAPIER}"/>${strich(`M-10,${y}H10M-10,${y + 76}H10`, 6)}`).join("")}${kreis(0, -532, 40, Math.floor(f / 12) % 3 === 2 ? WEISS : GRUEN, 6)}<rect x="-10" y="-152" width="20" height="38"/>${tief > 0 ? strich(`M0,-600V${r1(-600 + 600 * tief)}`, 12) : ""}</g>`;
    } else this.schnitt.innerHTML = "";
    // Säge: kommt von oben, geht auf und ab, verschwindet wieder
    const zieht = f >= 26 && f < 118, hub = zieht ? 74 * Math.sin((f - 26) * PI2 / 16) : 0, kommt = weg(f, 8, 18), geht = weg(f, 120, 16), y = mische(-760, B - 600, kommt) + 600 * tief * (f < 120 ? 1 : 1) - 1500 * geht;
    zeig(this.saege, f >= 6 && f < 138);
    let z = "M0,0"; for (let i = 0; i < 20; i++) z += `L${-26},${-14 - i * 30}L0,${-30 - i * 30}`;
    this.saege.setAttribute("transform", `translate(${r1(X + ruettel)} ${r1(y)}) rotate(24) translate(6 ${r1(70 + hub)})`);
    this.saege.innerHTML = `${flaeche(z + "L96,-610L44,-10Z", WEISS, 6)}${flaeche("M-14,-600L108,-600L128,-760L78,-800L-6,-770L-30,-690Z", WEISS, 7)}${flaeche("M22,-650L82,-650L92,-730L66,-748L22,-732Z", PAPIER, 6)}${kreis(8, -622, 7, INK, 2)}${kreis(92, -622, 7, INK, 2)}`;
    let s = ""; if (zieht) for (let i = 0; i < 14; i++) { const T = 20, t0 = 30 + i * 1.4, t = ((f - t0) % T + T) % T; if (f < t0) continue; const q = zufall(i + Math.floor((f - t0) / T) * 20), sx = X + (q - 0.5) * 2 * 7.5 * t, sy = y + 12 - 5 * t * q + 0.95 * t * t; if (sy < B) s += viereck(sx - 5, sy - 5, 10, 10, INK, 1); }
    this.staub.innerHTML = s;
    // Papier: vorher ganze Blätter, danach aus jeder Hälfte halbe
    let p = ""; const bl = (sd, t0, i) => { const t = f - t0; if (t < 0) return; const raus = anteil(t, 0, 14), fall = Math.max(t - 14, 0), y = B - 134 + 116 * raus * 0.2 + Math.min(fall * fall * 1.1, 40) - 6 * i * (fall > 5 ? 1 : 0), x = X + sd * (weit + 60) + sd * Math.min(fall * 9, 0); p += `<g transform="${ort(x, y)}"><clipPath id="p28s-c${sd + 1}-${i}"><rect x="-120" y="0" width="240" height="${r1(130 * raus)}"/></clipPath><g clip-path="url(#p28s-c${sd + 1}-${i})">${this.zettel(sd)}</g></g>`; };
    this.papier = this.papier || neu(this.blaetter.parentNode, "", this.schnitt.nextSibling);
    if (f < 122) { if (f < 30) bl(0, 2, 0); else bl(0, 2, 0); } else for (let i = 0; i < 5; i++) { bl(-1, 146 + i * 22, i); bl(1, 157 + i * 22, i); }
    this.papier.innerHTML = p;
    setze(this.fig, akt("p28-saege", f, [[0, "steht"], [20, "bangt"], [128, "staunt"]]));
  }
};

/* ---- 231 Hut ohne Boden ------------------------------------------------ */
const p28Hut = {
  n: 300,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28h-r") + strich("M0,960H1920", 6) + gs("hinten fig kabel vorn haufen"); gruppen(svg, this, "hinten fig kabel vorn haufen"); schiebe(this.fig, 760, 962);
    this.hinten.innerHTML = vieleck([[1090, 860], [1490, 860], [1530, 900], [1050, 900]], WEISS, 6) + viereck(1050, 900, 480, 58, "url(#p28h-r)", 6) + `<ellipse cx="1290" cy="640" rx="222" ry="44" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><ellipse cx="1290" cy="640" rx="142" ry="25" fill="${INK}"/>`;
    // vorderer Teil des Huts deckt das Kabel im Inneren ab
    this.vorn.innerHTML = `<path d="M1148,640A142,25 0 0 0 1432,640L1432,646A142,25 0 0 1 1148,646Z" fill="${WEISS}"/>${flaeche("M1068,640A222,44 0 0 0 1512,640A222,52 0 0 1 1068,640Z", WEISS, 7)}${flaeche("M1160,680L1180,866A112,18 0 0 0 1400,866L1420,680A222,44 0 0 1 1160,680Z", WEISS, 7)}${flaeche("M1161,692L1167,744A128,20 0 0 0 1413,744L1419,692A222,40 0 0 1 1161,692Z", INK, 4)}`;
    const p = this.weg = [[1290, 660], [1280, 560], [1200, 452], [1070, 520], [946, 692], [820, 770], [640, 730], [500, 640], [420, 720], [392, 900]];
    // losgelassen: das Kabel sinkt über die Krempe auf den Boden
    const q = [[1290, 660], [1262, 584], [1150, 572], [1050, 650], [1014, 800], [950, 925], [830, 962], [680, 958], [540, 950], [392, 900]], e = document.createElementNS(NS, "path");
    this.leg = u => { this.d = kurve(p.map((a, i) => [mische(a[0], q[i][0], u), mische(a[1], q[i][1], u)])); e.setAttribute("d", this.d); this.L = e.getTotalLength(); };
    this.at = s => { const a = e.getPointAtLength(s), b = e.getPointAtLength(Math.min(s + 4, this.L)); return [a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI]; };
    // gezogene Länge je Bild: Ruck für Ruck, müde langsamer, am Ende kommt es von allein
    this.z = []; let s = 0; for (let f = 0; f < 301; f++) { this.z.push(s); s += f < 30 ? 0 : f < 146 ? 13 + 9 * Math.sin((f - 30) * PI2 / 10) : f < 196 ? 7 + 6 * Math.sin((f - 30) * PI2 / 20) : f < 236 ? 0 : 15; }
  },
  teil: i => [
    `${viereck(-34, -22, 50, 44, WEISS, 6)}${strich("M16,-10H36M16,10H36", 7)}`,
    `${viereck(-62, -20, 124, 40, WEISS, 6)}${[-38, 0, 38].map(x => kreis(x, 0, 9, INK, 2)).join("")}`,
    `${vieleck([[-30, -16], [20, -16], [34, -8], [34, 8], [20, 16], [-30, 16]], WEISS, 6)}${viereck(34, -7, 14, 14, INK, 3)}`,
    `${viereck(-40, -28, 80, 56, WEISS, 6)}${strich("M-22,-10H22M-22,8H10", 5)}`,
    `${viereck(-24, -24, 48, 48, INK, 6)}${viereck(-10, -10, 20, 20, WEISS, 4)}`][i % 5],
  zeige(f) {
    const los = anteil(f, 197, 11); this.leg(los * los); const z = this.z[f], AB = 190, zuck = f >= 224 && f < 236 ? 5 * Math.sin(f * 2) : 0;
    let k = `<g transform="translate(0 ${r1(zuck)})"><path d="${this.d}" fill="none" stroke="${INK}" stroke-width="24"/><path d="${this.d}" fill="none" stroke="${WEISS}" stroke-width="12"/>`;
    for (let i = -8; i < z / AB; i++) { const s = z - i * AB; if (s < 6 || s > this.L - 4) continue; const [x, y, w] = this.at(s); k += `<g transform="${ort(x, y)} rotate(${r1(w)})">${this.teil(i + 10)}</g>`; }
    this.kabel.innerHTML = k + "</g>";
    // Haufen: Schlingen übereinander, dazwischen Stecker
    const n = 5 + z / 46; let h = "";
    for (let i = 0; i < n; i++) { const auf = Math.min(n - i, 1), e = Math.floor(i / 5), x = 372 + (zufall(i) - 0.5) * (250 - e * 13), y = 936 - e * 30 - 14 * zufall(i + 50), rx = 118 - e * 3 + 34 * zufall(i + 90), ry = 27 + 10 * zufall(i + 120), w = (zufall(i + 7) - 0.5) * 24; h += `<g transform="${ort(x, y - 70 * (1 - auf))} rotate(${r1(w)})"><ellipse rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="${INK}" stroke-width="23"/><ellipse rx="${r1(rx)}" ry="${r1(ry)}" fill="none" stroke="${WEISS}" stroke-width="12"/>${i % 4 === 2 ? `<g transform="translate(${r1((zufall(i + 3) - 0.5) * 120)} ${r1(ry)})">${this.teil(i)}</g>` : ""}</g>`; }
    this.haufen.innerHTML = h;
    setze(this.fig, f < 14 ? figur("p28-hut", "steht") : f < 30 ? akt("p28-hut", f, [[14, "greift"]]) : f < 146 ? kreisend("p28-hut", "zug", f - 30, 1) : f < 196 ? kreisend("p28-hut", "muede", f - 146, 2) : akt("p28-hut", f, [[196, "schaut"], [240, "gibtauf"]]));
  }
};

/* ---- 232 Hütchenspiel -------------------------------------------------- */
const p28Huetchen = {
  n: 285,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28b-r") + gs("fig") + vieleck([[290, 690], [1630, 690], [1760, 840], [160, 840]], WEISS, 7) + viereck(160, 840, 1600, 40, INK, 4) + viereck(230, 880, 1460, 220, "url(#p28b-r)", 6) + gs("spiel"); gruppen(svg, this, "fig spiel"); schiebe(this.fig, 960, 832, " scale(1.25)");
    // Tausche: [Plätze, Beginn, Dauer], immer schneller
    this.t = []; let ab = 62, d = 20; for (const [a, b] of [[0, 1], [1, 2], [0, 2], [0, 1], [1, 2], [0, 1], [0, 2], [1, 2]]) { this.t.push([a, b, ab, d]); ab += d + 1; d = Math.max(d - 2, 9); } this.ende = ab;
  },
  becher: () => `${flaeche("M-92,-236L-126,0A126,24 0 0 0 126,0L92,-236A92,15 0 0 0 -92,-236Z", WEISS, 7)}<ellipse cy="-236" rx="92" ry="15" fill="${WEISS}" stroke="${INK}" stroke-width="7"/><path d="M-120,-44A120,24 0 0 0 120,-44L116,-74A116,23 0 0 1 -116,-74Z" fill="${INK}"/>`,
  zeige(f) {
    const X = [540, 960, 1380], E = this.ende, platz = [0, 1, 2], pos = X.map(x => [x, 800, 1]); let blick = 0;
    for (const [a, b, ab, d] of this.t) {
      if (f < ab) break;
      const u = f >= ab + d ? 1 : sanft((f - ab) / d), i = platz.indexOf(a), j = platz.indexOf(b), h = Math.sin(Math.PI * u);
      pos[i] = [mische(X[a], X[b], u), 800 + 34 * h, 1 + 0.06 * h]; pos[j] = [mische(X[b], X[a], u), 800 - 58 * h, 1 - 0.07 * h];
      if (u >= 1) { platz[i] = b; platz[j] = a; } blick = b === 2 && a === 1 ? 1 : a === 0 && b === 1 ? -1 : 0;
    }
    // zu Beginn offen: das Zeichen liegt unter dem mittleren Becher
    const auf = 1 - weg(f, 30, 14), lz = i => { const p = platz[i]; return f < 60 ? (i === 1 ? auf : 0) : weg(f, E + 18 + p * 15, 12); };
    let s = "", zeichen = f < 46 ? `<g transform="translate(960 786)">${vieleck([[-78, 14], [48, 14], [78, -22], [-48, -22]], GRUEN, 6)}${strich("M-22,-6l16,12l34,-20", 8)}</g>` : "";
    const o = [0, 1, 2].sort((a, b) => pos[a][1] - pos[b][1]);
    if (zeichen) s += zeichen;
    for (const i of o) { const l = lz(i), [x, y, g] = pos[i]; if (l > 0.02 && f > 60) { const t = f - (E + 18 + platz[i] * 15); s += `<ellipse cx="${x}" cy="${y}" rx="126" ry="24" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="16 14"/>`; if (t > 5 && t < 22) s += strich(strahlen(x, y - 10, 150, 186, 5, Math.PI * 1.08, Math.PI * 1.92), 6); } }
    for (const i of o) { const l = lz(i), [x, y, g] = pos[i]; s += `<g transform="${ort(x + (i === 1 && f < 60 ? 0 : 0), y - 118 * l)} rotate(${r1((f > 60 ? [-16, 13, 16][platz[i]] : 0) * l)}) scale(${g.toFixed(3)})">${this.becher()}</g>`; }
    this.spiel.innerHTML = s;
    // Tempostriche
    const lauf = this.t.find(([, , ab, d]) => f >= ab && f < ab + d);
    let q = [0, 1, 2]; const plan = [[0, "steht"], [62, "links"], [84, "rechts"], [104, "-rechts"], [122, "rechts"], [138, "-rechts"], [150, "rechts"], [E + 6, "hebt"], [E + 66, "zuckt"]].filter(p => p[0] <= E + 6 || p[0] > E);
    setze(this.fig, akt("p28-huetchen", f, plan));
  }
};

/* ---- 233 Verschwindetuch ----------------------------------------------- */
/* Tuch über einem Kasten: Höhe h, halbe Breite oben o und am Saum u, Füllung Raster */
function tuch(h, o, u, w, fill) {
  const n = 8, saum = []; for (let i = 0; i <= n; i++) { const x = mische(u, -u, i / n); saum.push([x + (i % 2 ? w : -w) * 0.5, (i % 2 ? 0 : -16) + (i === 0 || i === n ? -6 : 0)]); }
  const f = [1, 3, 5, 7].map(i => `M${ecken([saum[i]])}L${r1(mische(o, -o, i / n) * 0.95)},${r1(-h * (0.62 + 0.14 * (i % 3)))}`).join("");
  return flaeche(`M${-o},${r1(-h)}Q0,${r1(-h - 10)} ${o},${r1(-h)}Q${r1(o + (u - o) * 0.35)},${r1(-h * 0.6)} ${ecken([saum[0]])}L${ecken(saum.slice(1))}Q${r1(-o - (u - o) * 0.35)},${r1(-h * 0.6)} ${-o},${r1(-h)}Z`, fill, 7) + (h > 50 ? strich(f, 5) : strich(`M${r1(-u * 0.6)},-14L${r1(-u * 0.2)},${r1(-h * 0.8)}L${r1(u * 0.1)},-12M${r1(u * 0.25)},${r1(-h * 0.7)}L${r1(u * 0.6)},-12`, 5));
}
const p28Tuch = {
  n: 240,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28t-r") + strich("M0,930H1920", 6) + gs("ding fig tuch striche"); gruppen(svg, this, "ding fig tuch striche"); schiebe(this.fig, 1010, 932);
    this.d = neu(this.ding, "<g></g>"); dingBei(this.d, "p28-server", "p28t-r", 430, 1);
  },
  zeige(f) {
    const X = 420, B = 926, faellt = anteil(f, 26, 13), y = mische(-540, 0, faellt * faellt), da = f >= 39, sink = sanft((f - 68) / 13), t = f - 39, feder = da && f < 68 ? 9 * Math.sin(t * 0.7) * Math.exp(-t / 8) : 0;
    this.tuch.innerHTML = f < 20 ? "" : `<g transform="translate(${X} ${r1(B + 14 + y)})">${da ? tuch(mische(462, 42, sink) + feder, mische(122, 170, sink), mische(176, 262, sink), 10 * Math.sin(f * 0.5) * (1 - sink) * (f < 68 ? Math.exp(-t / 10) : 1), "url(#p28t-r)") : tuch(170, 190, 262, 22 * Math.sin(f * 0.9), "url(#p28t-r)").replace("<path", `<path`)}</g>`;
    // derselbe Kasten: links bis unter das Tuch, rechts wieder herein
    const re = f >= 112, u = weg(f, 112, 26), hopp = re && f < 138 ? 34 * Math.abs(Math.sin((f - 112) / 26 * Math.PI * 3)) : 0, w = re && f < 146 ? 5 * Math.sin((f - 112) * 0.72) * (1 - (f - 112) / 34) : 0;
    zeig(this.d, f < 68 || re); if (f < 68) schiebe(this.d, X, B); else schiebe(this.d, mische(2120, 1610, u), B - hopp, ` rotate(${r1(w)})`);
    let s = ""; if (f >= 80 && f < 94) s = strich(`M${X - 320},860l-54,-20M${X - 330},900l-60,-4M${X + 320},860l54,-20M${X + 330},900l60,-4`, 7); if (re && f < 134) s = strich("M1800,560H1900M1820,650H1900M1800,740H1900", 7); this.striche.innerHTML = s;
    setze(this.fig, akt("p28-tuch", f, [[0, "steht"], [12, "zaubert"], [50, "-zaubert"], [76, "staunt"], [122, "dreht"], [158, "zuckt"]]));
  }
};

/* ---- 234 Gedankenlesen ------------------------------------------------- */
const p28Gedanken = {
  n: 288,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28g-r") + strich("M0,960H1920", 6) + gs("fig sagt denkt"); gruppen(svg, this, "fig sagt denkt"); schiebe(this.fig, 930, 962);
    const f = (x, y, g, r) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="${g}">?</text>`;
    this.r = [
      // sagt: alles klar.  denkt: lauter Fragen
      [`${vieleck([[-86, -86], [86, -86], [86, 86], [-86, 86]], GRUEN, 7)}${haken(0, 6, 116, 22)}`, f(-104, 34, 170, -12) + f(6, 66, 230, 4) + f(116, 20, 150, 14)],
      // sagt: Termin steht.  denkt: Bett
      [`${viereck(-112, -84, 224, 186, WEISS, 7)}${viereck(-112, -84, 224, 44, INK, 7)}${strich("M-64,-104v34M64,-104v34", 9)}${[0, 1, 2, 3, 4, 5, 6, 7].map(i => viereck(-88 + (i % 4) * 47, -18 + Math.floor(i / 4) * 54, 32, 34, WEISS, 5)).join("")}${haken(20, 34, 90, 20)}`,
        `${strich("M-150,-40V92M150,14V92", 13)}${viereck(-150, 22, 300, 42, WEISS, 7)}${flaeche("M-134,22V-6H-62V22Z", WEISS, 6)}${flaeche("M-50,22Q-30,-34 40,-22Q130,-26 146,22Z", "url(#p28g-r)", 6)}${strich("M34,-84H74L34,-44H74M96,-118H126L96,-88H126", 9)}`],
      // sagt: es geht aufwärts.  denkt: Eis
      [`${strich("M-118,-90V84H124", 9)}${strich("M-92,54L-40,10L6,28L96,-66M50,-72L100,-70L98,-20", 13)}`,
        `${flaeche("M-56,0L0,128L56,0Z", WEISS, 7)}${strich("M-34,46L22,4M-14,92L44,26M34,46L-22,4M14,92L-44,26", 5)}${kreis(-30, -26, 42, WEISS, 7)}${kreis(32, -26, 42, "url(#p28g-r)", 7)}${kreis(0, -80, 42, WEISS, 7)}${strich("M8,-122Q14,-146 34,-150", 7)}`]];
  },
  zeige(f) {
    const T = 92, i = Math.min(Math.floor((f - 8) / T), 2), t = f - 8 - i * T, z = 1 - (i < 2 || true ? weg(t, 82, 8) : 0);
    const s = f < 8 ? 0 : plopp(t, 6, 10) * z, d = f < 8 ? 0 : plopp(t, 28, 12) * z, wipp = 6 * Math.sin(f * 0.09), R = this.r[Math.max(i, 0)];
    // Gesagtes rechts am Mund, Gedachtes links über dem Kopf
    this.sagt.innerHTML = s > 0.02 ? `<g transform="translate(1090 440) scale(${s.toFixed(3)})">${blase(430, -150, 300, 190, 7)}<g transform="translate(430 -154)">${R[0]}</g></g>` : "";
    this.denkt.innerHTML = d > 0.02 ? `<g transform="translate(810 340) scale(${d.toFixed(3)})">${gedanke(-500, -50 + wipp, 285, 195, 7)}<g transform="translate(-500 ${r1(-50 + wipp)})">${R[1]}</g></g>` : "";
    setze(this.fig, f < 8 ? figur("p28-gedanken", "steht") : akt("p28-gedanken", t, i === 2 ? [[0, "steht"], [2, "redet"], [44, "still"], [56, "ertappt"], [80, "-ertappt"]] : [[0, "steht"], [2, "redet"], [44, "still"]]));
  }
};

/* ---- 258 Dornröschenamt ------------------------------------------------ */
const p28Amt = {
  n: 300,
  baue(svg) {
    const B = 940; svg.innerHTML = grundflaeche("p28a-r") + viereck(-20, 846, 1960, 30, WEISS, 6) + strich(`M0,${B}H1920`, 6) + gs("fenster uhr licht hinten a b tresen ranken zs prinz laden"); gruppen(svg, this, "fenster uhr licht hinten a b tresen ranken zs prinz laden");
    schiebe(this.a, 380, 900); schiebe(this.b, 810, 900);
    this.tresen.innerHTML = viereck(130, 700, 950, 34, WEISS, 7) + viereck(160, 734, 890, B - 734, WEISS, 7) + viereck(196, 774, 250, 126, "url(#p28a-r)", 5) + viereck(480, 774, 250, 126, "url(#p28a-r)", 5) + viereck(764, 774, 250, 126, "url(#p28a-r)", 5);
    const auf = (n, x, h) => { const g = neu(this.tresen, "<g></g>"); dingBei(g, n, "p28a-r", h, 1); schiebe(g, x, 712); }; auf("akten", 590, 130); auf("tasse", 985, 74); auf("p28-drucker", 215, 120);
    const q = this.tresen.lastChild;
    // Ranken: Verlauf, Beginn und Seite der Blätter
    this.r = [[[60, 960], [70, 800], [150, 690], [270, 740], [360, 820], [500, 760], [600, 690], [700, 640], [790, 720], [900, 800], [1010, 760], [1120, 650]],
      [[1180, 960], [1130, 830], [1160, 660], [1110, 520], [1190, 380], [1140, 230], [1230, 110], [1400, 90], [1560, 130], [1640, 240]],
      [[20, 960], [36, 700], [90, 520], [40, 360], [120, 210], [260, 130], [420, 170], [560, 100], [720, 150], [860, 90]],
      [[1300, 960], [1330, 820], [1260, 690], [1340, 610], [1460, 650], [1560, 580], [1640, 480]]].map((p, i) => { const d = kurve(p), e = document.createElementNS(NS, "path"); e.setAttribute("d", d); const L = e.getTotalLength(), b = []; for (let s = 46, j = 0; s < L - 20; s += 58, j++) { const a = e.getPointAtLength(s), c = e.getPointAtLength(s + 3); b.push([s, a.x, a.y, Math.atan2(c.y - a.y, c.x - a.x) * 180 / Math.PI + (j % 2 ? 58 : -58), 0.8 + 0.4 * zufall(j + i * 20)]); } return { d, L, b, ab: 12 + i * 9 }; });
  },
  zeige(f) {
    const OFF = 166, B = 940, auf = weg(f, OFF, 14), wach = f >= OFF + 12;
    // Fenster mit zwei Läden; dahinter die Sonne
    const wx = 1230, wy = 250, wb = 360, wh = 380;
    this.fenster.innerHTML = viereck(wx, wy, wb, wh, PAPIER, 8) + (auf > 0 ? kreis(wx + 180, wy + 170, 62, WEISS, 7) + strich(strahlen(wx + 180, wy + 170, 84, 84 + 40 * auf + 5 * Math.sin(f * 0.3), 12), 7) : "") + strich(`M${wx + wb / 2},${wy}V${wy + wh}`, 7) + viereck(wx - 26, wy + wh, wb + 52, 22, WEISS, 6);
    const lb = mische(wb / 2, -120, auf), schraeg = 34 * Math.sin(Math.PI * Math.min(auf, 1) * 0.5), laden = s => { const x0 = s > 0 ? wx : wx + wb, x1 = x0 + s * lb; let g = vieleck([[x0, wy], [x1, wy - schraeg], [x1, wy + wh + schraeg], [x0, wy + wh]], WEISS, 7); if (Math.abs(lb) > 30) g += strich([...Array(8).keys()].map(i => { const v = 0.1 + i * 0.115, y0 = wy + wh * v, y1 = wy - schraeg + (wh + 2 * schraeg) * v; return `M${r1(mische(x0, x1, 0.16))},${r1(mische(y0, y1, 0.16))}L${r1(mische(x0, x1, 0.84))},${r1(mische(y0, y1, 0.84))}`; }).join(""), 6); return g; };
    this.fenster.innerHTML += laden(1) + laden(-1);
    // Licht fällt als weiße Fläche mit Tintenkante auf Wand und Boden
    this.licht.innerHTML = auf > 0.1 ? vieleck([[wx - 40 - 180 * auf, B + 22], [wx + wb - 90, B + 22], [wx + wb - 170, B + 130], [wx - 200 - 260 * auf, B + 130]], WEISS, 5) : "";
    // Uhr: steht, läuft nach dem Öffnen nach
    const w = wach ? (f - OFF - 12) * 9 : 0; this.uhr.innerHTML = `<g transform="translate(-330 20)">` + viereck(530, 220, 170, 170, WEISS, 7) + strich("M615,236v14M615,360v14M546,305h14M670,305h14", 6) + `<g transform="translate(615 305)"><g transform="rotate(${r1(-60 + w / 12)})">${strich("M0,8V-38", 10)}</g><g transform="rotate(${r1(48 + w)})">${strich("M0,10V-56", 7)}</g></g>${kreis(615, 305, 7, INK, 2)}</g>`;
    // Ranken wachsen, bis das Licht kommt, dann schnellen sie zurück
    let r = "", bl = ""; for (const q of this.r) {
      const l = q.L * sanft((f - q.ab) / 118) * (1 - sanft((f - OFF - 8) / 32)); if (l < 6) continue;
      const da = ` fill="none" stroke-dasharray="${r1(l)} ${r1(q.L + 50)}"`;
      r += `<path d="${q.d}"${da} stroke="${INK}" stroke-width="24" stroke-linecap="round"/><path d="${q.d}" fill="none" stroke-linecap="round" stroke-dasharray="${r1(Math.max(l - 0, 0))} ${r1(q.L + 50)}" stroke="${WEISS}" stroke-width="12"/>`;
      q.b.forEach(([s, x, y, wi, g], j) => { const a = Math.min(Math.max((l - s) / 60, 0), 1); if (a > 0.05) bl += j % 3 === 2 ? `<g transform="${ort(x, y)} rotate(${r1(wi)}) scale(${(a * g).toFixed(2)})">${vieleck([[4, -9], [38, 0], [4, 9]], INK, 3)}</g>` : `<g transform="${ort(x, y)} rotate(${r1(wi + 4 * Math.sin(f * 0.07 + j))}) scale(${(a * g).toFixed(2)})">${flaeche("M6,0Q30,-34 78,0Q30,34 6,0Z", j % 2 ? WEISS : "url(#p28a-r)", 6)}${strich("M10,0H54", 4)}</g>`; });
    }
    this.ranken.innerHTML = r + bl;
    // Schlaf: aufsteigende Z
    let z = ""; if (f < OFF + 14) for (const [x, y, v] of [[470, 440, 0], [730, 450, 0.45]]) for (let i = 0; i < 3; i++) { const t = ((f / 66 + v + i / 3) % 1), g = 0.5 + 0.8 * t, s = x < 600 ? 1 : -1; if (t > 0.08 && t < 0.9) z += `<g transform="${ort(x + s * 96 * t, y - 190 * t)} scale(${g.toFixed(2)})">${strich("M-20,-22H20L-20,22H20", 10)}</g>`; }
    this.zs.innerHTML = z;
    const atem = (k, v) => { const L = SPUR[k].schlaeft.length, t = (Math.sin(f / 66 * PI2 + v) + 1) / 2; return figur(k, "schlaeft", Math.round(t * (L - 1))); };
    setze(this.a, f < OFF + 16 ? atem("p28-schlaf-a", 0) : akt("p28-schlaf-a", f, [[OFF + 16, "wach"], [OFF + 54, "froh"]]));
    setze(this.b, f < OFF + 24 ? atem("p28-schlaf-b", 2) : akt("p28-schlaf-b", f, [[OFF + 24, "wach"], [OFF + 62, "froh"]]));
    // jemand kommt von rechts und öffnet
    const gx = mische(2080, 1712, anteil(f, 96, 42)); schiebe(this.prinz, gx, 1000, " scale(-1 1)");
    zeig(this.prinz, f >= 94); setze(this.prinz, f < 138 ? kreisend("p28-prinz", "geht", f - 96, 2) : akt("p28-prinz", f, [[138, "schaut"], [156, "oeffnet"], [204, "froh"]]));
  }
};

/* ---- 259 Spiegel an der Wand ------------------------------------------- */
const p28Spiegel = {
  n: 270,
  baue(svg) {
    const [x, y, b, h] = [1010, 170, 600, 640], rahmen = (r, w, fill) => vieleck([[x - r, y + h + r], [x - r, y - r * 0.6], [x + b / 2 - 90, y - r * 0.6], [x + b / 2, y - 110 - r * 0.4], [x + b / 2 + 90, y - r * 0.6], [x + b + r, y - r * 0.6], [x + b + r, y + h + r]], fill, w);
    svg.innerHTML = grundflaeche("p28m-r") + strich("M0,950H1920", 6) + rahmen(44, 8, WEISS) + rahmen(24, 5, WEISS) + `<clipPath id="p28m-c"><rect x="${x}" y="${y}" width="${b}" height="${h}"/></clipPath>${viereck(x, y, b, h, PAPIER, 7)}<g clip-path="url(#p28m-c)">${strich(`M${x},${y + h - 76}H${x + b}`, 5)}${gs("stapel bild")}</g>${viereck(x, y, b, h, "none", 7)}${strich(`M${x + 26},${y + 120}L${x + 120},${y + 26}M${x + 26},${y + 170}L${x + 170},${y + 26}`, 6)}${[[x - 22, y + h + 22], [x + b + 22, y + h + 22], [x - 22, y + 8], [x + b + 22, y + 8]].map(([a, c]) => vieleck([[a - 30, c], [a, c - 30], [a + 30, c], [a, c + 30]], WEISS, 6)).join("")}${gs("fig marken")}`;
    gruppen(svg, this, "stapel bild fig marken"); schiebe(this.fig, 520, 962); schiebe(this.bild, 1230, 780);
  },
  zeige(f) {
    // Was die Figur nicht zeigt, zeigt der Spiegel: ein wachsender Stapel Unerledigtes
    let s = ""; const turm = (x, n, ab, sd) => { const wank = 1.6 * Math.sin(f * 0.13 + sd); for (let i = 0; i < n; i++) { const t = anteil(f, ab + i * 4, 7); if (t <= 0) continue; const y = 786 - (i + 1) * 46 - 220 * (1 - t) * (1 - t), dx = 16 * (zufall(i + sd) - 0.5) + wank * i * 0.5; s += viereck(x - 80 + dx, y, 160, 46, i % 3 === 1 ? "url(#p28m-r)" : WEISS, 6) + viereck(x - 58 + dx, y + 13, 54, 20, WEISS, 4) + (i % 4 === 2 ? vieleck([[x + 80 + dx, y + 12], [x + 116 + dx, y + 30], [x + 80 + dx, y + 36]], WEISS, 5) : ""); } };
    turm(1500, 11, 92, 3); turm(1392, 7, 108, 11); this.stapel.innerHTML = s;
    setze(this.fig, akt("p28-eitel", f, [[0, "steht"], [12, "stolz"], [74, "stutzt"], [128, "doch"], [172, "ertappt"], [206, "sinkt"]]));
    const nein = f >= 136 && f < 166 ? kreisend("p28-ehrlich", "nein", f - 136, 1) : null;
    setze(this.bild, nein || akt("p28-ehrlich", f, [[0, "steht"], [12, "stolz"], [58, "ernst"], [92, "zeigt"], [126, "-zeigt"], [136, "ernst"], [166, "zeigt"], [214, "zuckt"]].map(p => p[1] === "ernst" && f >= 136 ? [130, "ernst"] : p)));
    this.marken.innerHTML = f >= 18 && f < 56 ? strich(strahlen(545, 640, 330, 372, 5, -2.5, -0.64), 7) : "";
  }
};

/* ---- 261 Des Kaisers neue Software ------------------------------------- */
const p28Kaiser = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28k-r") + strich("M0,940H1920", 6) + `${vieleck([[1090, 690], [1190, 690], [1210, 916], [1070, 916]], "url(#p28k-r)", 7)}${viereck(960, 912, 360, 30, WEISS, 7)}${viereck(760, 120, 760, 570, WEISS, 9)}${viereck(792, 152, 696, 480, PAPIER, 7)}${viereck(1110, 652, 60, 16, INK, 3)}` + gs("glanz a b k marken"); gruppen(svg, this, "glanz a b k marken"); schiebe(this.a, 250, 950); schiebe(this.b, 545, 990);
  },
  zeige(f) {
    // leerer Schirm: nur ein Lichtstreif wandert darüber
    const g = (f % 90) / 34, x = 792 + 696 * g; this.glanz.innerHTML = g < 0.86 && f < 150 ? strich(`M${r1(Math.min(x + 90, 1482))},${160}L${r1(Math.max(x - 40, 800))},${624}`, 5).replace("M", "M") : "";
    let m = ""; if (f >= 24 && f < 150) for (let i = 0; i < 5; i++) { const t = ((f + i * 14) % 44) / 44, x = [150, 330, 440, 650, 420][i], y = [420, 380, 470, 500, 330][i], r = 24 * Math.sin(Math.PI * t); if (r > 4) m += vieleck([[x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y], [x + r * 0.28, y + r * 0.28], [x, y + r], [x - r * 0.28, y + r * 0.28], [x - r, y], [x - r * 0.28, y - r * 0.28]], WEISS, 5); }
    // die Frage des Kindes
    const q = plopp(f, 148, 11) * (1 - weg(f, 222, 8)); if (q > 0.02) m += `<g transform="translate(1610 700) scale(${q.toFixed(3)})">${blase(104, -214, 120, 118, 7)}<text x="104" y="-158" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="172">?</text></g>`;
    this.marken.innerHTML = m;
    const nick = (n, v) => f < 14 + v ? figur("p28-kaiser-" + n, "steht") : f < 30 + v ? akt("p28-kaiser-" + n, f, [[14 + v, "schwaermt"]]) : f < 160 + v ? kreisend("p28-kaiser-" + n, "nickt", f - 30 - v, 3) : akt("p28-kaiser-" + n, f, [[160 + v, "stutzt"], [196 + v * 1.5, "denkt"]]);
    setze(this.a, nick("a", 0)); setze(this.b, nick("b", 8));
    schiebe(this.k, mische(2040, 1660, anteil(f, 84, 48)), 1000); zeig(this.k, f >= 82);
    setze(this.k, f < 132 ? kreisend("p28-kind", "geht", f - 84, 2) : akt("p28-kind", f, [[132, "steht"], [142, "fragt"], [226, "wartet"]]));
  }
};

/* ---- 262 Hase und Igel, ohne Tiere ------------------------------------- */
const p28Igel = {
  n: 300,
  baue(svg) {
    svg.innerHTML = grundflaeche("p28i-r") + strich("M0,930H1920", 6) + gs("fl fr tafeln fig marken"); gruppen(svg, this, "fl fr tafeln fig marken");
    let k = ""; for (let z = 0; z < 3; z++) for (let i = 0; i < 6; i++) if ((i + z) % 2) k += `<rect x="${i * 34}" y="${z * 34}" width="34" height="34"/>`;
    const tafel = x => viereck(x + 18, 400, 18, 530, WEISS, 6) + viereck(x + 168, 400, 18, 530, WEISS, 6) + viereck(x, 560, 204, 330, WEISS, 7) + `<g transform="translate(${x} 420)">${viereck(0, 0, 204, 102, WEISS, 7)}${k}</g>` + strich(`M${x + 30},640h144M${x + 30},690h144M${x + 30},740h90`, 6);
    this.tafeln.innerHTML = tafel(60) + tafel(1656);
    // Läufe: [Beginn, Ende, von, nach]
    this.l = [[14, 56, 420, 1370], [86, 122, 1370, 550], [148, 178, 550, 1370], [200, 236, 1370, 930]];
  },
  formular(f, s, wink, v) {
    // Formular mit Beinen: hüpft, winkt mit einem Arm, das Feld für die Unterschrift bleibt leer
    const h = -10 * Math.abs(Math.sin(f * 0.17 + v)), a = -50 + 24 * Math.sin(f * 0.42 + v) * wink;
    return `${glied([[-34, -112], [-36, -60], [-36, -6]], 13)}${glied([[30, -112], [34, -60], [34, -6]], 13)}${zug([[-40, -4], [-40 + s * 26, -4]], 26, INK)}${zug([[32, -4], [32 + s * 26, -4]], 26, INK)}<g transform="translate(0 ${r1(h)})">${glied([[s * 70, -240], [s * (70 + 60 * Math.cos(a * Math.PI / 180)), -240 + 60 * Math.sin(a * Math.PI / 180)], [s * (82 + 90 * Math.cos((a - 20) * Math.PI / 180)), -240 + 104 * Math.sin((a - 20) * Math.PI / 180)]], 13)}${vieleck([[-84, -360], [46, -360], [84, -322], [84, -100], [-84, -100]], WEISS, 7)}${strich("M46,-360V-322H84M-56,-310H20M-56,-276H56M-56,-242H56M-56,-208H26", 6)}${viereck(-56, -180, 112, 48, PAPIER, 6)}${strich("M-42,-144H42", 4)}</g>`;
  },
  zeige(f) {
    let x = 420, i = -1; this.l.forEach(([a, b, v, n], j) => { if (f >= a) { x = mische(v, n, j === 3 ? 1 - (1 - anteil(f, a, b - a)) ** 1.6 : anteil(f, a, b - a)); i = j; } });
    const L = this.l, li = i % 2 === 1, rennt = i >= 0 && f < L[i][1], zu = i < 0 ? 0 : anteil(f, L[i][0], L[i][1] - L[i][0]);
    // jedes Formular tritt hinter seiner Tafel hervor, sobald die Figur ihm entgegenläuft
    const da = (rechts) => { let u = 0; for (let j = 0; j < 4; j++) { const [a, b] = L[j], hin = (j % 2 === 0) === rechts; if (hin) u = f >= a + (b - a) * 0.5 ? weg(f, a + (b - a) * 0.5, 9) : u; else if (f >= a + (b - a) * 0.25) u = u * (1 - weg(f, a + (b - a) * 0.25, 9)); } return Math.max(u, weg(f, 238, 14)); };
    const ur = da(true), ul = da(false), nah = 90 * weg(f, 254, 26);
    schiebe(this.fr, 1758 - 218 * ur - nah * 2.2, 926); schiebe(this.fl, 162 + 218 * ul + nah * 2.2, 926);
    zeig(this.fr, ur > 0.02); zeig(this.fl, ul > 0.02); this.fr.innerHTML = this.formular(f, -1, 1, 0); this.fl.innerHTML = this.formular(f, 1, 1, 2);
    const m = i >= 2 ? "rennt2" : "rennt"; let g, sp = li ? -1 : 1;
    if (i < 0) g = figur("p28-lauf", "steht"); else if (rennt) g = kreisend("p28-lauf", m, f - L[i][0], i === 3 ? 2 : 1); else if (i === 3) g = akt("p28-lauf", f, [[L[3][1], "fertig"]]); else g = akt("p28-lauf", f, [[L[i][1], "stutzt"], [L[i][1] + 20, "dreht"]]);
    schiebe(this.fig, x, 940, ` scale(${sp} 1)`); setze(this.fig, g);
    let z = ""; if (rennt && i < 3 && zu > 0.06) z = strich(`M${r1(x - sp * 130)},690h${-sp * 110}M${r1(x - sp * 140)},760h${-sp * 160}M${r1(x - sp * 120)},830h${-sp * 100}`, 7);
    if (i >= 0 && !rennt && i < 3 && f < L[i][1] + 16) z = strich(strahlen(x, 560, 60, 104, 3, -2.2, -0.95), 8);
    if (i === 3 && !rennt) for (let j = 0; j < 3; j++) { const t = ((f - 236) / 26 + j / 3) % 1; z += flaeche(`M${r1(x + 60 + 50 * j * 0.6)},${r1(560 + 130 * t)}q-13,20 0,28q13,-8 0,-28Z`, WEISS, 4); }
    this.marken.innerHTML = z;
  }
};

/* ---- 264 Flaschengeist ------------------------------------------------- */
const p28Geist = {
  n: 330,
  baue(svg) {
    const B = this.B = 930, Q = -128;
    svg.innerHTML = grundflaeche("p28f-r") + strich(`M0,${B}H1920`, 6) + gs("werk schweif") + `<g class="g"><clipPath id="p28f-c"><rect x="-300" y="-700" width="600" height="${700 + Q}"/></clipPath><g clip-path="url(#p28f-c)"><g class="geist"></g></g></g>` + `<g transform="translate(1610 ${B})">${viereck(-150, -96, 300, 96, "url(#p28f-r)", 7)}${viereck(-170, -120, 340, 28, WEISS, 6)}${flaeche("M-42,-126H42L30,-148H-30Z", WEISS, 6)}${flaeche("M-196,-236L-120,-196L-96,-214H96L112,-196Q90,-146 0,-146Q-90,-146 -122,-172L-206,-222Z", WEISS, 7)}${flaeche("M-46,-214L-26,-238H26L46,-214Z", WEISS, 6)}${kreis(0, -248, 10, INK, 3)}${strich("M100,-200Q176,-220 166,-176Q150,-150 82,-164", 10)}</g>` + gs("fig regen blase marken");
    gruppen(svg, this, "werk schweif g geist fig regen blase marken"); schiebe(this.fig, 330, B + 4);
    const w = (g, x = 0, y = 0) => `<g transform="translate(${x} ${y})">${"<polygon points=\"" + ecken("-20,4 20,4 20,-6 14,-6 14,-11 4,-11 4,-13 -12,-13 -12,-6 -20,-6".split(" ").map(p => p.split(",").map(v => v * g))) + `" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`}</g>`; this.wolke = w;
    // gewünscht: Datenwolke, Vorhängeschloss, Programmfenster
    this.icon = [w(5, 0, 24) + strich("M0,30V-14M-18,2L0,-18L18,2", 9),
      `${strich("M-34,-8V-36A34,34 0 0 1 34,-36V-8", 13)}${viereck(-54, -10, 108, 82, WEISS, 8)}${kreis(0, 22, 9, INK, 3)}${strich("M0,24V48", 8)}`,
      `${viereck(-92, -62, 184, 130, WEISS, 7)}${viereck(-92, -62, 184, 30, INK, 6)}${[-74, -54, -34].map(x => `<circle cx="${x}" cy="-47" r="6" fill="${WEISS}"/>`).join("")}${strich("M-66,-6H10M-66,18H44M-66,42H-10", 7)}`];
    // geliefert: Regenwolke, Burg, Holzfenster
    const zinnen = (x, b, y, n) => { const s = b / (2 * n - 1); let d = `M${x},${y}`; for (let i = 0; i < n; i++) d += `v-34h${r1(s)}v34` + (i < n - 1 ? `h${r1(s)}` : ""); return d; };
    const turm = (x, b, h, n) => flaeche(`M${x},0V${-h}${zinnen(x, b, -h, n).slice(1).replace(/^[^v]*/, "")}V0Z`, WEISS, 7);
    this.stueck = ["", `${turm(-120, 240, 300, 4)}${turm(-250, 140, 400, 3)}${turm(110, 140, 400, 3)}${flaeche("M-52,0V-100A52,52 0 0 1 52,-100V0Z", INK, 5)}${strich("M-24,-148V0M0,-150V0M24,-148V0M-50,-96H50M-50,-50H50", 5).replaceAll(INK, WEISS)}${[-180, 180].map(x => viereck(x - 13, -310, 26, 60, INK, 4)).join("")}${strich("M-180,-434V-540M180,-434V-540", 7)}${vieleck([[-180, -540], [-100, -512], [-180, -486]], WEISS, 6)}${vieleck([[180, -540], [260, -512], [180, -486]], WEISS, 6)}${strich("M-90,-220h40M-20,-250h44M50,-210h40M-90,-170h30", 5)}`,
      `${viereck(-170, -470, 340, 400, WEISS, 8)}${viereck(-140, -440, 280, 340, PAPIER, 6)}${strich("M0,-440V-100M-140,-270H140", 12)}${strich("M-160,-400l0,60M-160,-250l0,80M160,-420l0,80M160,-200l0,60", 4)}${viereck(-196, -82, 392, 30, WEISS, 7)}${flaeche("M-150,-82L-136,-20H136L150,-82Z", "url(#p28f-r)", 6)}${[-96, -32, 32, 96].map((x, i) => strich(`M${x},-82V-${124 + (i % 2) * 16}`, 6) + vieleck([[x - 22, -132 - (i % 2) * 16], [x, -166 - (i % 2) * 16], [x + 22, -132 - (i % 2) * 16], [x, -112 - (i % 2) * 16]], WEISS, 5)).join("")}`];
  },
  zeige(f) {
    const T = 104, r = Math.min(Math.floor((f - 10) / T), 2), t = f - 10 - r * T, B = this.B, an = f >= 10, letzte = r === 2;
    // Geist schwebt über der Lampe, Schweif aus der Tülle
    const gx = 1430 + 10 * Math.sin(f * 0.06), gy = 640 + 14 * Math.sin(f * 0.09), a = [1410, B - 230], b = [gx, gy - 128]; schiebe(this.g, gx, gy);
    const m = []; for (let i = 0; i <= 16; i++) { const u = i / 16, br = mische(8, 84, u ** 1.5), x = mische(a[0], b[0], u) + 58 * Math.sin(u * Math.PI * 1.5 + f * 0.1) * Math.sin(Math.PI * u), y = mische(a[1], b[1], u); m.push([x, y, br]); }
    this.schweif.innerHTML = flaeche(kurve(m.map(q => [q[0] - q[2], q[1]])) + "L" + kurve(m.map(q => [q[0] + q[2], q[1]]).reverse()).slice(1) + "Z", WEISS, 7) + strich([0.3, 0.52, 0.74].map(u => { const q = m[Math.round(u * 16)]; return `M${r1(q[0] - q[2] * 0.6)},${r1(q[1] + 6)}Q${r1(q[0])},${r1(q[1] + 26)} ${r1(q[0] + q[2] * 0.4)},${r1(q[1] + 2)}`; }).join(""), 5);
    setze(this.geist, an ? akt("p28-geist", t, [[0, "wartet"], [28, "zaubert"], [46, "zeigt"], [88, "zurueck"]]) : figur("p28-geist", "wartet"));
    // Wunsch als Zeichen in der Sprechblase
    const bl = an ? plopp(t, 6, 10) * (1 - weg(t, 34, 7)) : 0; this.blase.innerHTML = bl > 0.02 ? `<g transform="translate(430 620) scale(${bl.toFixed(3)})">${blase(240, -230, 190, 150, 7)}<g transform="translate(240 -232)">${this.icon[r]}</g></g>` : "";
    // Lieferung: erscheint mit einem Schlag, wörtlich genommen
    const da = an ? plopp(t, 40, 9) * (letzte ? 1 : 1 - weg(t, 92, 9)) : 0, mitte = 880; let w = "", re = "";
    if (da > 0.02 && r > 0) w = `<g transform="translate(${mitte} ${B}) scale(${da.toFixed(3)})">${this.stueck[r]}</g>`;
    if (da > 0.02 && r === 0) { re = `<g transform="translate(345 300) scale(${da.toFixed(3)})">${this.wolke(9)}</g>`; let d = ""; if (t > 48 && t < 92) for (let i = 0; i < 16; i++) { const v = ((t / 15 + zufall(i)) % 1), x = 190 + i * 20, y = 350 + 540 * v, kopf = Math.abs(x - 345) < 74; if (!kopf || y < 500) d += `M${x},${r1(y)}v34`; else if (v < 0.42) d += `M${x - 8},520l-10,-12M${x + 8},520l10,-12`; } re += d ? strich(d, 6, rund) : ""; }
    this.werk.innerHTML = w; this.regen.innerHTML = re;
    let z = ""; if (an && t >= 40 && t < 52) z = r ? strich(strahlen(mitte, B - 260, 330, 400, 9, Math.PI, PI2), 8) : strich(strahlen(345, 290, 230, 280, 9, Math.PI, PI2), 8); if (an && t >= 30 && t < 42) z += strich(strahlen(gx, gy - 230, 210, 250, 7, Math.PI * 1.1, Math.PI * 1.9), 7); this.marken.innerHTML = z;
    setze(this.fig, an ? akt("p28-wunsch", t, letzte ? [[0, "steht"], [4, "wuenscht"], [46, "stutzt"], [66, "kopf"]] : [[0, "steht"], [4, "wuenscht"], [46, "stutzt"], [58, r ? "nein" : "kopf"], [90, r ? "-nein" : "-kopf"]]) : figur("p28-wunsch", "steht"));
  }
};

Object.assign(EFFEKTE, { p28Decke, p28Saege, p28Hut, p28Huetchen, p28Tuch, p28Gedanken, p28Amt, p28Spiegel, p28Kaiser, p28Igel, p28Geist });
}
