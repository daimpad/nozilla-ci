/* Paket 26: Wetter, Wasser, Natur. Entwürfe, nicht Teil des CI. Bauweise siehe pipeline/LIESMICH.md. */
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


/* ---- 217 Wetter im Zimmer ---------------------------------------------- */
/* Wolke in Stufen wie im CI (build-orte.py, WOLKE), Mitte unten bei (0, 0) */
const WOLKE = "-20,4 20,4 20,-6 14,-6 14,-11 4,-11 4,-13 -12,-13 -12,-6 -20,-6";
const wolke = (g, fill = WEISS, w = 6) => `<polygon points="${ecken(WOLKE.split(" ").map(p => p.split(",").map(x => x * g)))}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const p26Wetter = {
  n: 240,
  baue(svg) {
    svg.innerHTML = `<defs>${RASTER("p26w-r")}</defs>` + `<g class="kam">${szene("p26-zimmer", "p26w")}</g>`; this.kam = svg.querySelector(".kam");
    const M = MASS["p26-zimmer"], s = this.s = M.s, w = welt(svg), t = M.fuss.tisch1;
    this.fig = {}; for (const k of "abc") this.fig[k] = viele(svg, k);
    this.kopf = ipw(3.2, 4.0, 0, s); { const [ox, oy] = versatz(w); this.o = [ox + this.kopf[0] + 60, oy + this.kopf[1] - 130]; } this.tisch = ipw(t[0] + t[3] / 2, t[1] + t[4] / 2, 24, s);
    this.pf = neu(w, "", viele(svg, "platz0")[0]);
    this.regen = neu(w, strich("", 4.5, rund)).firstChild;
    this.spritz = neu(w, strich("", 4, rund)).firstChild;
    this.w = neu(w, `<g>${wolke(5.7, WEISS, 5)}</g><g>${wolke(5.7, "url(#p26w-r)", 5)}</g>`);
  },
  zeige(f) {
    const nah = 1 + 0.42 * (weg(f, 26, 40) - weg(f, 200, 34)), [ox, oy] = this.o; this.kam.setAttribute('transform', `translate(960 540) scale(${nah.toFixed(4)}) translate(${r1(mische(-960, -ox, (nah - 1) / 0.42))} ${r1(mische(-540, -oy, (nah - 1) / 0.42))})`);
    const [kx, ky] = this.kopf, zu = weg(f, 8, 44), raus = weg(f, 200, 38), x = kx - 4 + 1300 * (1 - zu) - 1500 * raus, y = ky - 318 + 5 * Math.sin(f / 240 * PI2 * 4) - 120 * (1 - zu) - 60 * raus;
    schiebe(this.w, x, y);
    const nass = f >= 62 && f < 196; zeig(this.w.children[1], nass); zeig(this.w.children[0], !nass);
    // Tropfen fallen senkrecht aus der Wolke, jeder hat seine Spalte und seinen Takt
    let d = "", e = "";
    for (let i = 0; i < 26; i++) {
      const sp = (i * 0.618) % 1, tx = x - 96 + 192 * sp, T = 20, ph = Math.floor(zufall(i) * T), k = Math.floor((f - ph) / T), t0 = k * T + ph, t = (f - t0) / T;
      if (t0 < 62 || t0 >= 186) continue;
      const ziel = ky + (sp > 0.42 ? -58 + (sp - 0.42) * 260 : 26 - sp * 70), von = y + 28, yy = mische(von, ziel, t * t * 0.4 + t * 0.6);
      if (yy + 34 < ziel) d += `M${r1(tx)},${r1(yy)}v${r1(Math.min(30, ziel - yy))}`;
      if (t > 0.86) e += `M${r1(tx - 9)},${r1(ziel - 4)}l-8,-9M${r1(tx + 9)},${r1(ziel - 4)}l8,-9`;
    }
    this.regen.setAttribute("d", d); this.spritz.setAttribute("d", e);
    // Pfütze unter dem Platz
    const p = weg(f, 80, 100) * (1 - weg(f, 214, 24)), q = ipw(4.0, 5.0, 0, this.s);
    this.pf.innerHTML = p > 0.03 ? `<ellipse cx="${r1(q[0] - 40)}" cy="${r1(q[1] - 34)}" rx="${r1(170 * p)}" ry="${r1(80 * p)}" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>${strich(`M${r1(q[0] - 40 - 90 * p)},${r1(q[1] - 34 + 8 * p)}h${r1(60 * p)}M${r1(q[0] + 10 * p)},${r1(q[1] - 34 + 36 * p)}h${r1(44 * p)}`, 3.5)}` : "";
    const setz = (k, name) => this.fig[k].forEach((g, i) => setze(g, figur("p26-zimmer-" + k, name, i)));
    setz("b", f < 54 ? "ruht" : f < 92 ? "hoch" : f < 206 ? (f > 130 && f < 168 ? "zu" : "nass") : f < 226 ? "hoch" : "ruht");
    setz("a", f < 70 || f > 210 ? "ruht" : "schaut"); setz("c", f < 76 || f > 214 ? "ruht" : "schaut");
  }
};

/* ---- 220 Jahreszeiten im Schnelldurchlauf ------------------------------ */
const p26Jahr = {
  n: 264,
  baue(svg) {
    const X = 640, Y = 70, B = 1080, HH = 600, Q = 66;             // Fenster; Q Bilder je Jahreszeit
    this.Q = Q; this.fx = [X, Y, B, HH];
    // Baum: Äste verzweigen sich fest vorgegeben, an den Spitzen sitzen Blätter
    const aeste = [], spitzen = [], bx = X + B * 0.735, by = Y + HH - 74;
    const ast = (x, y, a, l, d, k) => {
      const x2 = x + l * Math.cos(a), y2 = y + l * Math.sin(a); aeste.push([x, y, x2, y2, d]);
      if (d < 4) spitzen.push([(x + x2) / 2, (y + y2) / 2]);
      if (d === 0) { spitzen.push([x2, y2]); return; }
      const n = d > 3 ? 3 : 2; for (let i = 0; i < n; i++) ast(x2, y2, a + (i - (n - 1) / 2) * (d > 3 ? 0.72 : 0.62) + (zufall(k * 3 + i) - 0.5) * 0.3, l * (0.7 + 0.12 * zufall(k * 5 + i)), d - 1, k * 3 + i + 1);
    };
    ast(bx, by, -Math.PI / 2, 150, 4, 1);
    this.sp = []; spitzen.forEach(([x, y], i) => { for (let j = 0; j < 2; j++) { const a = zufall(i * 9 + j) * PI2, r = 26 * zufall(i * 7 + j + 3); this.sp.push({ x: x + r * Math.cos(a), y: y + r * Math.sin(a) * 0.8, w: zufall(i + j * 50) * 180, z: zufall(i * 3 + j * 17 + 8), b: zufall(i * 5 + j * 31) }); } });
    const dick = d => [7, 9, 14, 20, 36][d], stamm = (w, f) => aeste.map(a => `<path d="M${r1(a[0])},${r1(a[1])}L${r1(a[2])},${r1(a[3])}" stroke="${f}" stroke-width="${w(a[4])}" stroke-linecap="round"/>`).join("");
    this.schneeAst = aeste.filter(a => a[4] < 4).map(a => `M${r1(a[0])},${r1(a[1] - dick(a[4]) / 2)}L${r1(a[2])},${r1(a[3] - dick(a[4]) / 2)}`).join("");
    const boden = by + 6;
    svg.innerHTML = grundflaeche("p26j-r") + `<clipPath id="p26j-f"><rect x="${X}" y="${Y}" width="${B}" height="${HH}"/></clipPath>
      ${viereck(X - 34, Y - 34, B + 68, HH + 68, WEISS, 6)}<rect x="${X}" y="${Y}" width="${B}" height="${HH}" fill="${PAPIER}"/>
      <g clip-path="url(#p26j-f)"><g class="sonne"></g>${flaeche(`M${X - 20},${boden + 14}Q${X + B * 0.3},${boden - 26} ${X + B * 0.55},${boden + 4}T${X + B + 20},${boden - 8}V${Y + HH + 40}H${X - 20}Z`, WEISS, 5)}
      <g class="schneeboden"></g><g fill="none">${stamm(d => dick(d) + 8, INK)}${stamm(d => dick(d), WEISS)}</g><g class="schnee"></g><g class="laub"></g><g class="flocken"></g></g>
      ${viereck(X, Y, B, HH, "none", 6)}${viereck(X + B / 2 - 13, Y, 26, HH, WEISS, 6)}
      ${viereck(X - 62, Y + HH + 34, B + 124, 30, WEISS, 6)}`;
    // Tisch mit dem Antrag, davor nichts, was sich ändert
    const T = 800;
    neu(svg, vieleck([[600, T - 20], [1760, T - 20], [1830, T + 62], [530, T + 62]], WEISS, 6) + viereck(530, T + 62, 1300, 26, INK, 6) + strich(`M590,${T + 90}V1000M1770,${T + 90}V1000`, 14));
    // Antrag liegt schräg auf dem Tisch, das Feld für den Stempel bleibt leer
    const p = (u, v) => { const y = T - 10 + 60 * v; return [1010 - 14 * v + u * (300 + 28 * v), y]; };
    neu(svg, `<g>${vieleck([p(0, 0), p(1, 0), p(1, 1), p(0, 1)], PAPIER, 6)}${strich([[0.08, 0.5, 0.2], [0.08, 0.56, 0.42], [0.08, 0.46, 0.64], [0.08, 0.52, 0.84]].map(([a, b, v]) => "M" + ecken([p(a, v)]) + "L" + ecken([p(b, v)])).join(""), 5)}${vieleck([p(0.68, 0.34), p(0.93, 0.34), p(0.94, 0.84), p(0.68, 0.84)], WEISS, 5, ' stroke-dasharray="12 9"')}</g>`);
    // Stempel daneben, wartet
    neu(svg, `<g transform="translate(1520 ${T + 14})">${viereck(-52, -16, 104, 34, WEISS, 6)}${vieleck([[-20, -16], [20, -16], [14, -62], [-14, -62]], WEISS, 6)}${kreis(0, -78, 24, WEISS, 6)}</g>`);
    this.netz = neu(svg, strich(`M1324,${T - 4}Q1400,${T + 6} 1496,${T - 62}M1322,${T + 20}Q1400,${T + 14} 1472,${T + 2}M1364,${T + 2}Q1372,${T + 10} 1366,${T + 17}M1420,${T - 12}Q1432,${T + 2} 1424,${T + 11}M1392,${T - 5}Q1402,${T + 5} 1396,${T + 14}`, 3));
    this.fig = neu(svg, ""); schiebe(this.fig, 330, 960);
    for (const k of ["sonne", "schneeboden", "schnee", "laub", "flocken"]) this[k] = svg.querySelector("." + k);
    this.boden = boden;
  },
  zeige(f) {
    const [X, Y, B, HH] = this.fx, Q = this.Q, bo = this.boden;
    // Sonne läuft je Jahreszeit einmal über den Himmel, im Winter flach
    const q = Math.floor(f / Q), u = (f % Q) / Q, hoch = [300, 420, 300, 170][q];
    this.sonne.innerHTML = `<g transform="${ort(X - 80 + (B + 160) * u, Y + HH - 90 - hoch * Math.sin(Math.PI * u))}">${kreis(0, 0, 38, WEISS, 5)}${strich([0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * PI2 / 8; return `M${r1(54 * Math.cos(a))},${r1(54 * Math.sin(a))}L${r1(74 * Math.cos(a))},${r1(74 * Math.sin(a))}`; }).join(""), 5)}</g>`;
    let g = "";
    for (const b of this.sp) {
      const auf = plopp(f, 4 + 44 * b.z, 14), gross = 0.62 + 0.38 * weg(f, Q * 0.8 + 20 * b.b, 24);
      if (auf <= 0) continue;
      const welk = f > Q * 2 - 14 + 26 * b.b, ab = Q * 2 + 8 + 50 * b.z, t = (f - ab) / 34;
      let x = b.x, y = b.y, w = b.w, m = auf * gross;
      if (t > 0) {
        const z = bo + 8 + 34 * b.b, d = Math.min(t, 1); y = mische(b.y, z, d); x += 46 * Math.sin(d * 7 + b.w) * Math.min(d * 2, 1) + 50 * (b.b - 0.5) * d; w += d * 260;
        if (f > Q * 3 + 6 + 20 * b.b) continue;                      // unter dem Schnee
      }
      g += `<ellipse rx="${r1(33 * m)}" ry="${r1(19 * m)}" transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})" fill="${welk ? "url(#p26j-r)" : WEISS}" stroke="${INK}" stroke-width="4"/>`;
      if (f < Q * 0.95 && b.b > 0.45 && f > 18 + 40 * b.z) g += `<circle cx="${r1(x)}" cy="${r1(y)}" r="7" fill="${INK}"/>`;
    }
    this.laub.innerHTML = g;
    // Winter: Flocken, Schnee auf Ästen und Boden, am Ende taut es
    const da = f >= Q * 3 - 8, taut = weg(f, Q * 4 - 26, 24), liegt = weg(f, Q * 3, 34) * (1 - taut);
    let d = "", k = "";
    if (da) for (let i = 0; i < 46; i++) { const tt = (f - Q * 3 + 8 - 1.1 * i % 40) / 40; if (tt < 0 || f > Q * 4 - 26 + 20 * zufall(i)) continue; const y = Y - 20 + ((tt + zufall(i + 9)) % 1) * (HH - 40), x = X + ((zufall(i) * B + 24 * Math.sin(tt * 5 + i)) % B); d += `M${r1(x - 7)},${r1(y)}h14M${r1(x)},${r1(y - 7)}v14`; }
    this.flocken.innerHTML = d ? strich(d, 4) : "";
    this.schnee.innerHTML = liegt > 0.04 ? `<path d="${this.schneeAst}" stroke="${INK}" stroke-width="${r1(20 * liegt)}" stroke-linecap="round"/><path d="${this.schneeAst}" stroke="${WEISS}" stroke-width="${r1(Math.max(20 * liegt - 8, 0))}" stroke-linecap="round"/>` : "";
    if (liegt > 0.04) k = flaeche(`M${X - 20},${r1(bo + 14 - 34 * liegt)}Q${X + B * 0.3},${r1(bo - 26 - 44 * liegt)} ${X + B * 0.55},${r1(bo + 4 - 36 * liegt)}T${X + B + 20},${r1(bo - 8 - 40 * liegt)}V${Y + HH + 40}H${X - 20}Z`, WEISS, 5);
    this.schneeboden.innerHTML = k;
    zeig(this.netz, f > Q * 2.4);
    setze(this.fig, akt("p26-jahr" + q, f % Q, q % 2 ? [[0, "wartet"], [Q - 12, "-wartet"]] : [[0, "steht"]]));
  }
};

/* ---- 221 Vulkan im Posteingang ----------------------------------------- */
/* Briefumschlag, frei im Raum gedreht, Mitte (0, 0) */
function brief(a, b, g = 1, w = 5) {
  const p = (x, y) => [g * (x * Math.cos(a) - y * Math.sin(a) * Math.cos(b)), g * (x * Math.sin(a) + y * Math.cos(a) * Math.cos(b)) * 0.85];
  return vieleck([p(-54, -36), p(54, -36), p(54, 36), p(-54, 36)], WEISS, w) + strich("M" + ecken([p(-54, -36), p(0, 8), p(54, -36)]).replace(/ /g, "L"), w * 0.8);
}
const p26Vulkan = {
  n: 240,
  baue(svg) {
    const s = this.s = 6.2, P = (r, l, z) => ipw(r, l, z, s);
    svg.innerHTML = grundflaeche("p26v-r") + `<g transform="translate(860 425)"><g class="tisch">${kasten(-0.9, -1.1, -7, 4.3, 5.2, 7, s, "url(#p26v-r)", PAPIER, WEISS, 6)}</g><g class="liegt"></g><g class="korb"></g><g class="rauch"></g><g class="flug"></g><g class="fig"></g></g>`;
    for (const k of ["liegt", "korb", "rauch", "flug", "fig"]) this[k] = svg.querySelector("." + k);
    // Ablagekorb: hinten Wände, darin der Kegel aus Briefen, vorn Wände mit Griffmulde
    const A = 2.1, B = 1.9, HK = 15, wand = (a, b, f) => vieleck([P(...a, 0), P(...b, 0), P(...b, HK), P(...a, HK)], f, 6);
    let kegel = "";
    for (let e = 0; e < 7; e++) for (let i = 0; i < 9 - e; i++) { const q = i / (9 - e) * PI2 + e * 0.8, r = (0.66 - e * 0.095), m = P(A / 2 + r * Math.cos(q), B / 2 + r * Math.sin(q), 5 + e * 5.6); kegel += `<g data-t="${r1(m[1] + e * 60)}" transform="${ort(m[0], m[1])}">${brief(q + 0.6 + zufall(i + e * 9), 0.95 - 0.5 * zufall(i * 3 + e), 0.92, 5)}</g>`; }
    this.korb.innerHTML = wand([0, 0], [A, 0], "url(#p26v-r)") + wand([0, 0], [0, B], WEISS) + `<g class="kegel">${kegel}</g>` + `<ellipse class="schlund" cx="${r1(P(A / 2, B / 2, 0)[0])}" cy="${r1(P(A / 2, B / 2, 45)[1])}" rx="44" ry="20" fill="${INK}"/>` + wand([0, B], [A, B], "url(#p26v-r)") + wand([A, 0], [A, B], WEISS) + (() => { const a = P(A, B * 0.34, HK), b = P(A, B * 0.66, HK), c = P(A, B * 0.62, HK - 5), d = P(A, B * 0.38, HK - 5); return vieleck([a, b, c, d], PAPIER, 5); })();
    this.kegel = this.korb.querySelector(".kegel"); [...this.kegel.children].sort((a, b) => a.dataset.t - b.dataset.t).forEach(x => this.kegel.append(x));
    this.mund = [P(A / 2, B / 2, 0)[0], P(A / 2, B / 2, 45)[1]];
    // Flugbahnen: Ziel auf dem Tisch oder daneben, eine auf dem Kopf der Person
    const ziele = [[3.0, 0.3], [0.4, 3.4], [2.9, 2.6], [1.9, 3.5], [-0.4, 2.6], [2.6, -0.5], [2.6, 3.7], [3.1, 1.4], [0.9, 2.9], [3.3, 3.3], [-0.5, 3.6], [3.2, -0.7], [1.4, 3.1], [2.8, 0.9]];
    this.fx = [430, 262];
    this.b = ziele.map(([r, l], i) => ({ ab: 62 + i * 6.4, n: 30 + 8 * zufall(i), z: P(r, l, 1), h: 300 + 130 * zufall(i + 4), a: zufall(i + 20) * PI2, da: (zufall(i + 30) - 0.5) * 9 }));
    this.b.push({ ab: 128, n: 40, z: [this.fx[0] + 4, this.fx[1] - 346], h: 190, a: 0.1, da: 6, kopf: 1 });
    for (let i = 0; i < 5; i++) this.b.push({ ab: 70 + i * 13, n: 40, z: [(i % 2 ? 1 : -1) * (900 + 120 * i), 700], h: 420, a: i, da: 7, weg: 1 });
    this.fig.setAttribute("transform", ort(...this.fx));
  },
  zeige(f) {
    // Grollen wächst, beim Ausbruch stößt der Korb nach jedem Brief zurück
    const g = f < 150 ? Math.min(f / 60, 1) * (f < 62 ? (f % 30 < 18 ? 1 : 0.15) : 0.8) : Math.max(1 - (f - 150) / 24, 0);
    schiebe(this.korb, 3.4 * g * Math.sin(f * 2.1), 2.6 * g * Math.sin(f * 1.7 + 1));
    schiebe(this.kegel, 0, f >= 62 && f < 158 ? -5 * Math.abs(Math.sin(f * 0.49)) : 0);
    // Rauch in Ballen, die aufsteigen, wachsen und zergehen
    let r = ""; const [mx, my] = this.mund;
    for (let i = 0; i < 17; i++) { const ab = 12 + i * 12, t = (f - ab) / 46; if (t <= 0 || t >= 1) continue; const q = zufall(i * 7), x = mx + 60 * t * Math.sin(t * 4 + i * 2) + 90 * t * (q - 0.4), y = my - 14 - 300 * t, R = (24 + 34 * t) * Math.min(1, (1 - t) * 3.4) * (f < 62 ? 0.8 : 1.1); r += kreis(x, y, R, WEISS, 5) + (R > 14 ? strich(`M${r1(x - R * 0.6)},${r1(y + R * 0.05)}A${r1(R * 0.6)},${r1(R * 0.6)} 0 0 1 ${r1(x - R * 0.05)},${r1(y - R * 0.6)}`, 4, rund) : ""); }
    this.rauch.innerHTML = r;
    let liegt = "", flug = "", kopf = "";
    for (const b of this.b) {
      if (f < b.ab) continue; const t = Math.min((f - b.ab) / b.n, 1), x = mische(mx, b.z[0], t), y = mische(my - 10, b.z[1], t) - 4 * b.h * t * (1 - t);
      if (t >= 1 && b.weg) continue;
      const s = `<g transform="${ort(x, y)}">${brief(b.a + b.da * (1 - t), t < 1 ? 0.95 + 6 * (1 - t) : (b.kopf ? 1.1 : 0.95), mische(0.6, 0.92, Math.min(t * 3, 1)), 5)}</g>`;
      if (t < 1) flug += s; else if (b.kopf) kopf = s; else liegt += s;
    }
    this.liegt.innerHTML = liegt; this.flug.innerHTML = flug + kopf;
    setze(this.fig, akt("p26-vulkan", f, [[0, "steht"], [30, "schreck"], [118, "deckt"]], 2.4));
  }
};

/* ---- 222 Eisberg ------------------------------------------------------- */
const p26Eisberg = {
  n: 234,
  baue(svg) {
    svg.innerHTML = grundflaeche("p26e-r") + `<g class="w"></g>`;
    const w = this.w = svg.querySelector(".w");
    // Weltpunkte: Wasserlinie bei y = 0, Berg von −230 bis 2050
    const spitze = [[-190, 14], [-150, -70], [-96, -96], [-60, -190], [70, -196], [104, -120], [168, -88], [214, 14]];
    const bauch = [[-190, 0], [-420, 120], [-610, 380], [-1010, 620], [-1180, 1010], [-1010, 1420], [-640, 1700], [-330, 2010], [90, 2120], [420, 1900], [860, 1640], [1130, 1230], [1060, 800], [720, 520], [520, 220], [214, 0]];
    let tief = ""; for (let i = 0; i < 70; i++) { const y = 90 + 2300 * zufall(i), x = -2900 + 5800 * zufall(i + 200), l = 60 + 90 * zufall(i + 400); tief += `M${r1(x)},${r1(y)}q${r1(l / 4)},-14 ${r1(l / 2)},0t${r1(l / 2)},0`; }
    w.innerHTML = strich(tief, 5) + vieleck(bauch, WEISS, 9) + `<g class="dinge"></g>` + `<g class="tip">${vieleck(spitze, WEISS, 7)}${strich("M-60,-190L-20,-96L-46,14M-20,-96L104,-120M-96,-96L-20,-96", 4)}</g><g class="fig"></g><g class="see"></g>`;
    // Kanten des Eises
    neu(w, strich("M-190,20L-300,330L-610,380M-300,330L-60,470L214,20M-60,470L520,220M-60,470L-300,330M-1010,620L-760,760M1060,800L820,900L720,520M-1010,1420L-800,1330M-330,2010L-240,1840L-640,1700M-240,1840L90,2120M-240,1840L160,1800L420,1900M160,1800L90,2120M860,1640L800,1500", 5), w.querySelector(".dinge"));
    const D = w.querySelector(".dinge"), setz = (n, x, y, h) => { const g = dingBei(D, n, "p26e-r", h, 1); schiebe(g, x, y); };
    // eingefroren: was den kleinen Auftritt oben trägt
    const kabel = [[[-560, 1040], [-300, 1180], [-60, 1040]], [[90, 1010], [300, 1170], [560, 960]], [[-420, 1560], [-120, 1660], [160, 1560]], [[-620, 1060], [-660, 1300], [-560, 1440]], [[640, 1000], [700, 1240], [560, 1420]], [[0, 1080], [40, 1300], [20, 1440]]];
    neu(D, strich(kabel.map(k => kurve(k)).join(""), 9) );
    setz("p26-regal", -640, 1090, 470); setz("p26-server", -140, 1080, 440); setz("p26-server", 120, 1130, 440); setz("p26-karteikasten", 640, 1060, 330); setz("p26-schrank", 520, 1560, 380); setz("akten", 50, 1590, 260); setz("p26-tresor", -470, 1610, 370); setz("telefon", 380, 800, 270);
    this.fig = w.querySelector(".fig"); schiebe(this.fig, 4, -176);
    this.see = w.querySelector(".see");
  },
  zeige(f) {
    // Kamera: erst nah an der Spitze, dann hinab, zuletzt so weit zurück, dass beides im Bild ist
    const a = sanft((f - 34) / 86), b = sanft((f - 140) / 46), z = mische(mische(1.75, 1.0, a), 0.39, b), cy = mische(mische(-130, 1240, a), 712, b);
    this.w.setAttribute("transform", `translate(960 470) scale(${z.toFixed(4)}) translate(0 ${r1(-cy)})`);
    const p = f / this.n * PI2 * 3; let d = "";
    for (const [dy, l, ph] of [[14, 1, 0], [44, 0.6, 2]]) { d += `M-2600,${dy}`; for (let x = -2600; x < 2600; x += 90) { if (dy > 20 && (Math.floor(x / 90) % 3)) { d += `m90,0`; continue; } d += `q22.5,${r1(-13 * Math.cos(p + ph))} 45,0t45,0`; } }
    this.see.innerHTML = strich(d, 7);
    setze(this.fig, f < 12 ? figur("p26-eisberg", "steht") : f < 22 ? figur("p26-eisberg", "winkt", (f - 12) / 2) : figur("p26-eisberg", Math.floor(f / 8) % 2 ? "winkt2" : "winkt", 9));
  }
};

/* ---- 260 Bohnenranke --------------------------------------------------- */
const p26Ranke = {
  n: 246,
  baue(svg) {
    const L = 520, R = 1400, B = 880, D = 500;                       // Haus im Schnitt: Wände, Boden, Decke
    svg.innerHTML = grundflaeche("p26b-r") + `<g class="himmel"></g>
      ${strich(`M0,${B}H1920`, 6)}${flaeche(`M${L},${B}V${D}L${(L + R) / 2},${D - 250}L${R},${D}V${B}Z`, WEISS, 6)}<g class="fenster"></g>
      ${viereck(L - 14, D - 8, R - L + 28, 18, INK, 0)}<g class="dach"></g><g class="hinten"></g><g class="ranke"></g><g class="topf"></g><g class="vorn"></g><g class="fig"></g>`;
    for (const k of ["himmel", "fenster", "dach", "ranke", "topf", "vorn", "fig"]) this[k] = svg.querySelector("." + k);
    this.fenster.innerHTML = viereck(1150, 590, 150, 150, PAPIER, 6) + strich("M1225,590V740M1150,665H1300", 5) + viereck(1136, 740, 178, 14, WEISS, 5);
    // Topf mit dem Datensatz: eine Karte mit drei Zeilen
    this.topf.innerHTML = `${vieleck([[-70, -84], [70, -84], [52, 0], [-52, 0]], WEISS, 6)}${viereck(-80, -104, 160, 28, WEISS, 6)}`; schiebe(this.topf, 960, B);
    schiebe(this.fig, 690, B, " scale(.94)");
    // Verlauf der Ranke: windet sich nach oben aus dem Bild
    this.p = []; for (let i = 0; i <= 90; i++) { const u = i / 90, y = B - 96 - u * 930; this.p.push([960 + (12 + 62 * Math.min(u * 3, 1)) * Math.sin(u * 15.5), y]); }
    this.l = [0]; this.p.slice(1).forEach((q, i) => this.l.push(this.l[i] + Math.hypot(q[0] - this.p[i][0], q[1] - this.p[i][1])));
    // Blätter der Ranke sind selbst Karten mit Zeilen
    this.b = []; for (let i = 0; i < 17; i++) this.b.push({ i: 5 + i * 5, s: i % 2 ? 1 : -1, g: 0.72 + 0.4 * zufall(i) });
  },
  karte: (g, fill, w = 5) => `<g transform="scale(${g.toFixed(3)})">${viereck(0, -34, 104, 68, fill, w)}${strich("M16,-14H70M16,4H88M16,20H58", w)}</g>`,
  zeige(f) {
    const D = 500, u = 0.04 * weg(f, 22, 20) + 0.96 * sanft((f - 44) / 104), M = (960), n = this.p.length - 1;
    // Nacht: Mond zieht über den Himmel, Sterne; am Morgen die Sonne
    const m = anteil(f, 0, 150), nacht = f < 150; let h = "";
    if (nacht) { const x = 120 + 1500 * m, y = 330 - 230 * Math.sin(Math.PI * (0.12 + 0.76 * m)); h = flaeche(`M${r1(x + 18)},${r1(y - 52)}A56,56 0 1 0 ${r1(x + 18)},${r1(y + 52)}A66,66 0 0 1 ${r1(x + 18)},${r1(y - 52)}Z`, WEISS, 6); for (let i = 0; i < 16; i++) { const sx = 70 + 1780 * zufall(i + 2), sy = 50 + 420 * zufall(i + 60); if (Math.hypot(sx - x, sy - y) < 110 || (Math.abs(sx - 960) < 500 && sy > 160)) continue; h += strich(`M${r1(sx - 11)},${r1(sy)}h22M${r1(sx)},${r1(sy - 11)}v22`, 5); } }
    else { const t = weg(f, 150, 40), x = 230, y = 900 - 640 * t; h = kreis(x, y, 62, WEISS, 6) + strich([...Array(10).keys()].map(i => { const a = i * PI2 / 10; return `M${r1(x + 84 * Math.cos(a))},${r1(y + 84 * Math.sin(a))}L${r1(x + 116 * Math.cos(a))},${r1(y + 116 * Math.sin(a))}`; }).join(""), 6); h += `<rect y="883" width="500" height="200" fill="${PAPIER}"/>`; }
    this.himmel.innerHTML = h;
    // Ranke bis zur Spitze
    const L = u * this.l[n]; let k = 0; while (k < n && this.l[k + 1] <= L) k++;
    const spitze = k < n ? [0, 1].map(i => mische(this.p[k][i], this.p[k + 1][i], (L - this.l[k]) / (this.l[k + 1] - this.l[k]))) : this.p[n], pts = [...this.p.slice(0, k + 1), spitze], d = u > 0.002 ? kurve(pts) : "";
    let hin = "", vor = "", fest = "";
    const dick = 10 + 20 * Math.min(u * 1.6, 1);
    if (d) vor = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(dick + 11)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(dick)}" stroke-linecap="round"/>`;
    for (const b of this.b) {
      const auf = L > this.l[Math.min(b.i, n)] ? Math.min((L - this.l[b.i]) / 150, 1) : 0; if (auf <= 0) continue;
      const [x, y] = this.p[b.i], g = b.g * (haus(auf) + 0.08 * Math.sin(Math.PI * auf)), wi = b.s > 0 ? -24 + 5 * Math.sin(f / 246 * PI2 * 4 + b.i) : 204 + 5 * Math.sin(f / 246 * PI2 * 4 + b.i);
      fest += `<g transform="${ort(x + b.s * dick * 0.4, y)} rotate(${r1(wi)})">${strich(`M0,0H${r1(34 * g)}`, 7)}<g transform="translate(${r1(30 * g)} 0)${b.s < 0 ? " scale(1 -1)" : ""}">${this.karte(g, WEISS, 5)}</g></g>`;
    }
    this.ranke.innerHTML = vor; this.vorn.innerHTML = fest + (() => { const t = 1 + 0.04 * Math.sin(Math.PI * anteil(f, 14, 16)) * 4; return `<g transform="translate(908 786) scale(${t.toFixed(3)})">${this.karte(1, GRUEN, 6)}</g>`; })();
    // Dach: Loch reißt auf, wenn die Spitze ankommt, Ziegel fliegen
    const durch = (B => B)(this.p.findIndex(q => q[1] < 262)), ab = this.ab = this.ab || (() => { for (let i = 0; i < this.n; i++) if ((0.04 * weg(i, 22, 20) + 0.96 * sanft((i - 44) / 104)) * this.l[n] > this.l[durch]) return i; })();
    const offen = f >= ab - 3; let da = strich(`M480,${D + 18}L${offen ? "880,292" : "960,246"}M1440,${D + 18}L${offen ? "1036,290" : "960,246"}`, 30) + strich(`M486,${D + 12}L${offen ? "876,295" : "960,250"}M1434,${D + 12}L${offen ? "1040,293" : "960,250"}`, 18).replace(`stroke="${INK}"`, `stroke="${WEISS}"`);
    if (offen) da += strich("M880,292l14,-26l12,20l14,-34M1036,290l-10,-28l-14,16l-10,-26", 6);
    if (offen) for (let i = 0; i < 9; i++) { const t = (f - ab + 3) / 30, s = i % 2 ? 1 : -1, x = 960 + s * (30 + 34 * i) * t * 1.6 + s * 20, y = 280 - 520 * t * (0.6 + 0.5 * zufall(i)) + 640 * t * t; if (y < 940) da += `<g transform="${ort(x, y)} rotate(${r1(s * 300 * t + i * 30)})">${viereck(-22, -13, 44, 26, WEISS, 5)}</g>`; }
    this.dach.innerHTML = da;
    setze(this.fig, akt("p26-ranke", f, [[0, "atmet"], [26, "-atmet"], [52, "atmet"], [78, "-atmet"], [104, "atmet"], [130, "-atmet"], [160, "staunt"], [192, "zeigt"]], f < 150 ? 4 : 2));
  }
};

/* ---- 271 Tauchgang ----------------------------------------------------- */
const p26Tauchgang = {
  n: 255,
  baue(svg) {
    // Welt: Schubladenwand 1920 breit und 2700 hoch, oben links eine Empore mit Schreibtisch
    const B = 192, HB = 132, MX = 960; this.hand = [84, -268];
    let wand = "", griffe = ""; for (let j = -1; j < 21; j++) for (let i = 0; i < 10; i++) { const x = i * B, y = j * HB; wand += `M${x + 8},${y + 8}h${B - 16}v${HB - 16}h${16 - B}Z`; griffe += `M${x + 62},${y + 40}h${B - 124}v26h${124 - B}ZM${x + 78},${y + 90}h${B - 156}`; }
    const Z = this.z = [7 * B, 15 * HB];                               // die gesuchte Schublade
    svg.innerHTML = grundflaeche("p26t-r") + `<defs><mask id="p26t-m" maskUnits="userSpaceOnUse" x="0" y="-300" width="1920" height="3300"><rect y="-300" width="1920" height="3300" fill="#fff"/><g class="kegel"></g></mask></defs><g class="w"><rect y="-140" width="1920" height="2900" fill="${WEISS}"/>${strich(wand, 4)}${strich(griffe, 3.5)}<g class="fach"></g>
      <g class="empore">${viereck(-20, -200, 800, 960, PAPIER, 6)}${viereck(-20, 740, 820, 34, WEISS, 6)}<rect x="-20" y="774" width="800" height="16" fill="${INK}"/>
        ${viereck(90, 110, 210, 210, WEISS, 6)}${strich("M195,110V320M90,215H300", 5)}${viereck(74, 320, 242, 16, WEISS, 5)}
        ${viereck(80, 560, 330, 22, WEISS, 6)}${strich("M104,582V738M386,582V738", 12)}<g class="treibt"></g></g>
      <g class="dunkel"><rect class="nacht" x="-10" width="1940" height="3000" fill="url(#p26t-r)" mask="url(#p26t-m)"/></g><g class="blasen"></g><g class="fig"></g><g class="linie"></g></g>`;
    for (const k of ["w", "kegel", "fach", "treibt", "nacht", "blasen", "fig", "linie"]) this[k] = svg.querySelector("." + k);
    this.treibt.innerHTML = `<g>${viereck(-60, -78, 120, 74, WEISS, 6)}${strich("M-36,-54h50M-36,-36h70", 5)}${vieleck([[-76, -4], [76, -4], [66, 8], [-66, 8]], WEISS, 6)}</g><g>${viereck(-15, -34, 30, 34, WEISS, 5)}${strich("M15,-27h13v18h-13", 5)}</g>`;
  },
  zeige(f) {
    // Wasser steigt, dann Sprung über die Kante und Fahrt in die Tiefe
    const wasser = f < 14 ? 1150 : mische(1150, -110, sanft((f - 14) / 62)), [zx, zy] = this.z;
    const ab = 92, t = sanft((f - ab) / 104), drin = f >= ab;
    const P = u => { const q = 1 - u; return [q * q * q * 560 + 3 * q * q * u * 1050 + 3 * q * u * u * 760 + u * u * u * (zx - 250), q * q * q * 560 + 3 * q * q * u * 250 + 3 * q * u * u * 1500 + u * u * u * (zy - 20)]; };
    const p = P(t), v = P(Math.min(t + 0.01, 1)), v0 = P(Math.max(t - 0.01, 0)), ri = Math.atan2(v[1] - v0[1], v[0] - v0[0]), cam = drin ? Math.max(0, mische(0, zy - 520, sanft((f - ab - 14) / 92))) : 0;
    this.w.setAttribute("transform", ort(0, -cam));
    // Dinge auf dem Tisch schwimmen auf, sobald das Wasser sie erreicht
    const heb = Math.max(0, 560 - wasser - 20), wo = Math.sin(f * 0.13);
    [[215, 0.5], [350, 0.8]].forEach(([x, q], i) => { const g = this.treibt.children[i], h = Math.min(heb, 560 + 60); g.setAttribute("transform", ort(x + (h ? 14 * wo * q + h * 0.12 * (i ? 1 : -0.4) : 0), 556 - h + (h ? 6 * Math.sin(f * 0.2 + i * 2) : 0), ` rotate(${r1(h ? 9 * Math.sin(f * 0.11 + i) : 0)})`)); });
    // Wasserlinie mit zwei Wellen
    const linie = wasser > cam - 60 && wasser < cam + 1140; let d = "";
    if (linie) { d = `M-60,${r1(wasser)}`; const ph = (f * 5) % 120; d = `M${-180 + ph},${r1(wasser)}`; for (let x = -180; x < 1980; x += 120) d += "q30,-22 60,0t60,0"; this.linie.innerHTML = strich(d, 7) + strich(d, 5, ` stroke-dasharray="70 90" transform="translate(50 34)"`); } else this.linie.innerHTML = "";
    // Dunkel wächst mit der Tiefe; der Lichtkegel der Lampe nimmt es weg
    const nachtAb = mische(1400, 760, weg(f, ab, 40)); this.nacht.setAttribute("y", r1(nachtAb)); zeig(this.nacht, f >= ab - 20);
    let F;
    if (!drin) { schiebe(this.fig, 580, 738); F = akt("p26-tauchen", f, [[0, "steht"], [30, "merkt"], [66, "haelt"]]); this.kegel.innerHTML = ""; }
    else {
      const an = f >= 200, deg = f < ab + 10 ? mische(-60, ri * 180 / Math.PI, (f - ab) / 10) : an ? mische(ri * 180 / Math.PI, 0, weg(f, 196, 16)) : ri * 180 / Math.PI, dx = 0;
      this.fig.setAttribute("transform", ort(p[0], p[1] + (an ? 5 * Math.sin((f - 196) * 0.18) : 0), ` rotate(${r1(deg + 90)}) translate(${dx} 170)`));
      const wi = (deg + 90) * Math.PI / 180, um = (x, y) => [p[0] + (an ? 0 : 0) + x * Math.cos(wi) - (y + 170) * Math.sin(wi), p[1] + x * Math.sin(wi) + (y + 170) * Math.cos(wi)];
      F = figur("p26-tauchen", "schwimmt", ((f - ab) / (an ? 3 : 1.7)) % 12);
      // Lampe in der Hand: im Bild der Figur nach vorn unten, also in Schwimmrichtung
      const w = deg * Math.PI / 180, [lx, ly] = um(...this.hand);
      this.lx = [lx, ly, deg];
      const K = (a, r) => [lx + r * Math.cos(w + a), ly + r * Math.sin(w + a)];
      this.kegel.innerHTML = `<polygon points="${ecken([K(-1.2, 20), K(-0.36, 640), K(-0.2, 700), K(0, 720), K(0.2, 700), K(0.36, 640), K(1.2, 20)])}" fill="#000"/><circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="190" fill="#000"/>`;
    }
    setze(this.fig, F);
    // gesuchte Schublade geht auf
    const auf = weg(f, 206, 22), B = 192, HB = 132;
    this.fach.innerHTML = auf > 0 ? `${viereck(zx + 8, zy + 8, B - 16, HB - 16, INK, 4)}<g transform="translate(${r1(-26 * auf)} ${r1(34 * auf)})">${auf > 0.3 ? `<g transform="translate(0 ${r1(-64 * weg(f, 214, 22))})">${viereck(zx + 40, zy + 6, B - 80, 80, GRUEN, 6)}${strich(`M${zx + 58},${zy + 28}h62M${zx + 58},${zy + 48}h46`, 5)}</g>` : ""}${viereck(zx + 8, zy + 8, B - 16, HB - 16, WEISS, 6)}${viereck(zx + 62, zy + 40, B - 124, 26, WEISS, 4)}${strich(`M${zx + 78},${zy + 90}h${B - 156}`, 6)}</g>` : "";
    // Luftblasen steigen vom Kopf auf
    let b = "";
    if (f > 70) for (let i = 0; i < 26; i++) { const t0 = 72 + i * 7, q = (f - t0) / 40; if (q <= 0 || q >= 1) continue; const u = sanft((t0 - ab) / 104), o = t0 < ab ? [640, 470] : P(u), x = o[0] + 46 + 22 * Math.sin(q * 8 + i), y = o[1] - 260 * q - 20; if (y < wasser + 10) continue; b += kreis(x, y, 7 + 10 * zufall(i) + 5 * q, WEISS, 4.5); }
    this.blasen.innerHTML = b;
    if (drin) { const [x, y, deg] = this.lx; this.blasen.innerHTML += `<g transform="${ort(x, y, ` rotate(${r1(deg)})`)}">${viereck(-34, -11, 44, 22, WEISS, 6)}${vieleck([[10, -13], [30, -22], [30, 22], [10, 13]], WEISS, 6)}</g>`; }
  }
};

/* ---- 272 Flaschenpost -------------------------------------------------- */
const p26Post = {
  n: 300,
  baue(svg) {
    const Y = this.Y = 650;
    const dreieck = (x, y, g, f = WEISS, w = 6) => vieleck([[x, y - g], [x + g, y + g * 0.72], [x - g, y + g * 0.72]], f, w), quadrat = (x, y, g, f = WEISS, w = 6) => viereck(x - g * 0.8, y - g * 0.8, g * 1.6, g * 1.6, f, w);
    this.dreieck = dreieck;
    const ufer = (x0, x1, li, re) => flaeche(`M${x0 - li},${Y + 60}L${x0},${Y - 64}H${x1}L${x1 + re},${Y + 60}V1120H${x0 - li}Z`, WEISS, 6) + strich(`M${x0 + 40},${Y - 30}h50M${x0 + 150},${Y - 6}h40M${x1 - 120},${Y - 26}h56`, 5);
    const schild = (x, art) => strich(`M${x},${Y - 64}V${Y - 270}`, 12) + viereck(x - 74, Y - 400, 148, 140, WEISS, 6) + (art ? dreieck(x, Y - 322, 44, INK, 2) : quadrat(x, Y - 330, 44, INK, 2));
    svg.innerHTML = grundflaeche("p26f-r") + `<g class="fern"></g><g class="w"><g class="hinten"></g><g class="figs"><g></g><g></g><g></g></g></g><g class="flasche"></g><g class="see"></g><g class="nah"></g>`;
    for (const k of ["fern", "w", "hinten", "flasche", "see", "nah"]) this[k] = svg.querySelector("." + k);
    this.figs = [...svg.querySelector(".figs").children];
    let h = ufer(-300, 480, 0, 190);
    // Leuchtturm auf einem Felsen
    const lx = 1560; h += vieleck([[lx - 210, Y + 80], [lx - 150, Y - 30], [lx - 60, Y - 74], [lx + 90, Y - 66], [lx + 170, Y - 10], [lx + 230, Y + 80]], WEISS, 6) + vieleck([[lx - 52, Y - 70], [lx + 52, Y - 70], [lx + 36, Y - 390], [lx - 36, Y - 390]], WEISS, 6) + vieleck([[lx - 48, Y - 150], [lx + 48, Y - 150], [lx + 43.5, Y - 230], [lx - 43.5, Y - 230]], "url(#p26f-r)", 6) + vieleck([[lx - 40, Y - 310], [lx + 40, Y - 310], [lx + 36, Y - 390], [lx - 36, Y - 390]], "url(#p26f-r)", 6) + viereck(lx - 56, Y - 408, 112, 18, WEISS, 6) + viereck(lx - 30, Y - 466, 60, 58, PAPIER, 6) + vieleck([[lx - 44, Y - 466], [lx + 44, Y - 466], [lx, Y - 510]], WEISS, 6);
    // Steg der richtigen Adresse
    const bx = this.bx = 3000; h += strich([-230, -90, 60, 210].map(q => `M${bx + q},${Y - 60}V${Y + 90}`).join(""), 16) + viereck(bx - 270, Y - 84, 520, 26, WEISS, 6) + schild(bx + 150, 1).replaceAll(`V${Y - 270}`, `V${Y - 270}`);
    const cx = this.cx = 4640; h += ufer(cx - 150, cx + 900, 190, 0) + schild(cx + 420, 0);
    this.hinten.innerHTML = h;
    this.figs.forEach((g, i) => schiebe(g, [330, bx - 90, cx + 130][i], Y - [64, 84, 64][i]));
    this.fern.innerHTML = [...Array(9).keys()].map(i => `<g transform="${ort(300 + i * 560 + 200 * zufall(i), 130 + 120 * zufall(i + 7))}">${wolke(5 + 2.6 * zufall(i + 3), WEISS, 5)}</g>`).join("");
    // Flasche liegt schräg im Wasser, auf dem Brief das Zeichen der Adresse
    this.flasche.innerHTML = `<g>${flaeche("M-150,-52H60C96,-52 100,-24 128,-22H186V22H128C100,24 96,52 60,52H-150C-168,52 -176,40 -176,24V-24C-176,-40 -168,-52 -150,-52Z", WEISS, 7)}${viereck(186, -17, 34, 34, INK, 4)}${viereck(-140, -34, 170, 68, WEISS, 5)}${dreieck(-56, 4, 26, GRUEN, 5)}${strich("M-122,-14h24M-122,4h24M-14,-14h26M-14,4h26", 4)}${strich("M-150,-40H40", 0)}</g>`;
  },
  zeige(f) {
    const Y = this.Y, los = anteil(f, 24, 20), t = anteil(f, 34, 196), u = (t => t * t * (3 - 2 * t) * 0.35 + t * 0.65)(t), cx = this.cx;
    const x = mische(640, cx - 280, u), cam = Math.min(Math.max(x - 900, 0), cx - 1180);
    schiebe(this.w, -cam, 0); schiebe(this.fern, -cam * 0.35, 0);
    // Wurf vom Ufer, dann Treiben mit der Dünung
    const hx = 420, wurf = f < 24 ? [hx, Y - 290] : [mische(hx, 640, los), mische(Y - 290, Y - 8, los) - 4 * 110 * los * (1 - los)], b = los >= 1 ? 1 : 0, wo = Math.sin(f * 0.16), gross = f < 24 ? 0.42 : mische(0.42, 1, los);
    const ende = f > 232, bx = b ? x : wurf[0], by = b ? Y - 6 + 13 * wo : wurf[1], strand = weg(f, 226, 16);
    schiebe(this.flasche, bx - cam + 60 * strand, mische(by, Y - 62, strand), ` rotate(${r1(b ? mische(-14 + 7 * Math.sin(f * 0.16 + 1.2), -36, strand) : -20 + 340 * los)}) scale(${gross.toFixed(3)})`);
    const liest = f >= 252; zeig(this.flasche, true);
    // Wasser: zwei Reihen Wellen, die vordere verdeckt den Bauch der Flasche
    const welle = (y, l, ph, a) => { let d = `M${r1(-2 * l + ((ph - cam) % l + l) % l)},${y}`; for (let q = -2 * l; q < 1920 + l; q += l) d += `q${l / 4},${-a} ${l / 2},0t${l / 2},0`; return d; };
    const uL = 670 - cam, uR = cx - 340 - cam, d1 = welle(Y + 26, 150, f * 1.2, 26);
    this.see.innerHTML = `<clipPath id="p26f-c"><rect x="${r1(Math.max(uL, -10))}" y="${Y - 40}" width="${r1(Math.max(uR - Math.max(uL, -10), 0))}" height="600"/></clipPath><g clip-path="url(#p26f-c)"><path d="${d1}V1100H-300Z" fill="${PAPIER}"/>${strich(d1, 7)}${strich(welle(Y + 110, 230, -f * 0.8, 22), 5, ' stroke-dasharray="150 110"')}${strich(welle(Y + 200, 300, f * 0.7, 20), 5, ' stroke-dasharray="120 260"')}</g>`;
    const vorbei = x > this.bx + 40;
    setze(this.figs[0], akt("p26-post-a", f, [[0, "steht"], [6, "-wirft"], [22, "wirft"], [44, "winkt"]]));
    setze(this.figs[1], x < this.bx - 700 ? akt("p26-post-b", f, [[0, "wartet"]]) : vorbei ? figur("p26-post-b", "dreht", x > this.bx + 260 ? 1 : 0) : figur("p26-post-b", Math.floor(f / 7) % 2 ? "ruft" : "wartet", 9));
    setze(this.figs[2], akt("p26-post-c", f, [[0, "steht"], [238, "liest"], [262, "zuckt"]]));
    // Das falsche Ufer: Zeichen auf dem Brief gegen Zeichen auf dem Schild
    const e = plopp(f, 266, 12);
    this.nah.innerHTML = e ? `<g transform="${ort(cx + 130 - cam, Y - 360)} scale(${e.toFixed(3)})">${blase(-150, -120, 140, 84, 6)}<g transform="translate(-150 -120)">${this.dreieck(-52, 4, 32, WEISS, 6)}${strich("M-6,-12h28M-6,8h28M26,-26l-22,48", 7)}${viereck(40, -26, 52, 52, INK, 4)}</g></g>` : "";
  }
};

/* ---- 273 Anker --------------------------------------------------------- */
const p26Anker = {
  n: 200,
  baue(svg) {
    const Y = this.Y = 520, G = this.G = 960;
    svg.innerHTML = grundflaeche("p26a-r") + `<g class="seil"></g><g class="boot"></g><g class="see"></g>
      ${flaeche(`M-20,${G - 10}Q300,${G - 40} 640,${G - 6}T1300,${G - 14}T1940,${G - 20}V1110H-20Z`, WEISS, 6)}<g class="alt"></g><g class="sand"></g>`;
    for (const k of ["seil", "boot", "see", "alt", "sand"]) this[k] = svg.querySelector("." + k);
    this.see.before(this.alt); svg.append(this.sand);
    this.see.parentNode.insertBefore(this.seil, this.boot);
    // Boot von der Seite, fährt nach rechts
    this.boot.innerHTML = `<g class="fig" transform="translate(40 -52)"></g><g>${viereck(-250, -150, 170, 100, WEISS, 6)}${viereck(-222, -124, 46, 40, PAPIER, 5)}${viereck(-154, -124, 46, 40, PAPIER, 5)}${viereck(-272, -168, 214, 20, WEISS, 6)}${viereck(-206, -236, 40, 68, "url(#p26a-r)", 6)}
      ${strich("M112,-56V-112", 9)}<ellipse cx="112" cy="-122" rx="10" ry="34" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>
      ${flaeche("M-330,-56H330L236,66H-280Z", WEISS, 7)}${strich("M-312,-20H302", 6)}${viereck(-352, -96, 26, 40, INK, 4)}${strich("M-339,30h-40m0,-24v48", 9)}</g>`;
    this.fig = this.boot.querySelector(".fig");
    // Der alte Rechner: Röhrenbildschirm auf Gehäuse, davor die Tastatur
    this.alt.innerHTML = `<g>${viereck(-190, -96, 380, 96, WEISS, 7)}${viereck(40, -72, 120, 16, INK, 3)}${viereck(40, -44, 120, 16, WEISS, 5)}${viereck(-160, -66, 26, 26, WEISS, 5)}${strich("M-110,-70h90M-110,-54h90M-110,-38h90", 5)}${vieleck([[-60, -96], [60, -96], [44, -118], [-44, -118]], WEISS, 6)}
      ${viereck(-156, -366, 312, 250, WEISS, 7)}${flaeche("M-122,-328Q0,-342 122,-328Q130,-242 122,-164Q0,-152 -122,-164Q-130,-242 -122,-328Z", "url(#p26a-r)", 6)}<g class="schirm">${viereck(-92, -300, 60, 14, WEISS, 0)}${viereck(-92, -272, 110, 14, WEISS, 0)}</g>${viereck(94, -146, 30, 12, INK, 0)}
      ${strich("M-156,-300l-24,-10M-156,-330l-18,-22", 0)}</g>`;
    this.knoten = [156, -240];
  },
  zeige(f) {
    const Y = this.Y, G = this.G, T = 100, t = f % T, zug = f >= T ? 1 : 0;
    // Zwei Anläufe: vorwärts bis das Seil straff ist, Ruck, zurück
    const vor = t < 46 ? Math.pow(t / 46, 1.5) : 1, halt = t >= 46 && t < 66, zurueck = weg(t, 66, 34), X = 900 + 260 * vor + (halt ? 10 * Math.sin((t - 46) * 1.5) * (1 - (t - 46) / 20) : 0) - 260 * zurueck;
    const ruck = halt ? Math.max(1 - (t - 46) / 20, 0) : 0, kippt = halt ? -9 * Math.sin(Math.min((t - 46) / 6, 1) * Math.PI / 2) * (1 - 0.3 * (t - 46) / 20) : t >= 66 ? -6.3 * (1 - zurueck) : -3 * vor;
    schiebe(this.boot, X, Y + 4 + 6 * Math.sin(f / 200 * PI2 * 5), ` rotate(${r1(kippt)})`);
    const hops = halt ? 16 * Math.sin(Math.PI * Math.min((t - 46) / 12, 1)) : 0, ax = 470 + (halt ? 6 * ruck * Math.sin(t * 2.2) : 0), ay = G - 4 - hops * 0.7;
    schiebe(this.alt, ax, ay, ` rotate(${r1(hops * 0.28)}) scale(.74)`);
    // Seil vom Heck zum Rechner: hängt durch oder steht straff
    const w = kippt * Math.PI / 180, hx = X - 339 * Math.cos(w) + 90 * Math.sin(w), hy = Y - 339 * Math.sin(w) - 76 * Math.cos(w), zx = ax + 10, zy = ay - 284, spann = t < 46 ? vor * vor : t < 66 ? 1 : 1 - zurueck;
    const c = [mische(hx, zx, 0.5) + 190 * (1 - spann), Math.max(hy, zy) + 210 * (1 - spann) - (1 - (1 - spann)) * Math.abs(hy - zy) * 0.5];
    const S = `M${r1(hx)},${r1(hy)}Q${r1(c[0])},${r1(c[1])} ${r1(zx)},${r1(zy)}`;
    this.seil.innerHTML = strich(S, 17, rund) + `<path d="${S}" fill="none" stroke="${WEISS}" stroke-width="8" stroke-dasharray="16 8"/>` + strich(`M${r1(ax - 108)},${r1(ay - 270)}Q${r1(zx)},${r1(ay - 296)} ${r1(ax + 108)},${r1(ay - 270)}`, 12);
    if (halt && t < 58) { const mx = mische(hx, zx, 0.5), my = mische(hy, zy, 0.5); this.seil.innerHTML += strich(`M${r1(mx - 70)},${r1(my - 60)}l-26,-30M${r1(mx + 70)},${r1(my + 46)}l30,26M${r1(mx - 80)},${r1(my + 26)}l-36,10`, 6); }
    // Wasser und Schraubenschaum
    const p = f / 200 * 150 * 4 % 150; let d = `M${r1(-300 + p)},${Y + 34}`; for (let q = -300; q < 2000; q += 150) d += "q37.5,-22 75,0t75,0";
    let schaum = ""; if (t < 66) for (let i = 0; i < 7; i++) { const q = ((f * 0.05 + i / 7) % 1), sx = hx - 40 - 190 * q, r = (8 + 20 * Math.sin(Math.PI * q)) * (halt ? 1.25 : 0.4 + 0.6 * vor); schaum += kreis(sx, Y + 40 - 16 * Math.sin(q * 6 + i), r, WEISS, 5); }
    this.see.innerHTML = schaum + strich(d, 7) + strich(`M120,${Y + 120}h90M1500,${Y + 170}h110M1050,${Y + 250}h80M1660,${Y + 90}h60`, 5);
    let rauch = ""; for (let i = 0; i < 4; i++) { const q = ((f / 200 * 6 + i / 4) % 1), k = halt ? 1.35 : 1; rauch += kreis(X - 186 - 120 * q, Y - 250 - 150 * q, (12 + 24 * q) * k * Math.min(1, (1 - q) * 3), WEISS, 5); }
    this.seil.innerHTML = rauch + this.seil.innerHTML;
    let sand = ""; if (halt) for (let i = 0; i < 6; i++) { const q = Math.min((t - 46) / 20, 1); sand += kreis(470 + (i - 2.5) * 110 * (0.7 + 0.6 * q), G - 6 - 46 * Math.sin(Math.PI * q) * (0.5 + 0.5 * zufall(i)), 10 * (1 - q) + 3, WEISS, 4); }
    this.sand.innerHTML = sand;
    setze(this.fig, akt("p26-anker", t, zug ? [[0, "-schaut"], [10, "steht"], [46, "ruck"], [62, "-ruck"], [74, "schaut"]] : [[0, "-schaut"], [10, "steht"], [46, "ruck"], [62, "-ruck"], [74, "schaut"]]));
  }
};

/* ---- 274 Sog am Abfluss ------------------------------------------------ */
const p26Abfluss = {
  n: 240,
  baue(svg) {
    const X = 260, Y = 70, B = 1400, HH = 860, D = this.D = [960, 560];
    svg.innerHTML = grundflaeche() + `<rect x="${X + 14}" y="${Y + 14}" width="${B}" height="${HH}"/>${viereck(X, Y, B, HH, WEISS, 7)}${strich(`M${X},${Y + 70}H${X + B}`, 7)}${viereck(X + 100, Y + 18, 900, 34, WEISS, 5)}${strich(`M${X + 30},${Y + 35}h40m-16,-14l16,14l-16,14`, 5)}${viereck(X + B - 60, Y + 20, 32, 32, WEISS, 5)}${kreuz(X + B - 44, Y + 36, 18, 5)}
      <clipPath id="p26s-c"><rect x="${X + 4}" y="${Y + 74}" width="${B - 8}" height="${HH - 78}"/></clipPath><g clip-path="url(#p26s-c)"><g class="sog"></g><g class="abfluss"></g><g class="inhalt"></g></g><g class="stopfen"></g><g class="zeiger">${`<polygon points="${ZEIGER}" transform="translate(12 12)"/><polygon points="${ZEIGER}" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>`}</g>`;
    for (const k of ["sog", "abfluss", "inhalt", "stopfen", "zeiger"]) this[k] = svg.querySelector("." + k);
    let sieb = ""; for (let i = 0; i < 6; i++) { const a = i * PI2 / 6; sieb += `<circle cx="${r1(24 * Math.cos(a))}" cy="${r1(24 * Math.sin(a))}" r="7"/>`; }
    this.abfluss.innerHTML = `${kreis(0, 0, 62, WEISS, 7)}${kreis(0, 0, 46, WEISS, 5)}${sieb}<circle r="7"/>`; schiebe(this.abfluss, ...D);
    // Inhalte der Seite: Bausteine mit ihrer Mitte
    const text = (b, n) => { let d = ""; for (let i = 0; i < n; i++) d += `M${-b / 2},${(i - (n - 1) / 2) * 30}h${i === n - 1 ? b * 0.6 : b}`; return strich(d, 9); };
    const bild = (b, h) => viereck(-b / 2, -h / 2, b, h, PAPIER, 6) + strich(`M${-b / 2},${h * 0.32}L${-b * 0.18},${-h * 0.08}L${b * 0.06},${h * 0.2}L${b * 0.24},${-h * 0.02}L${b / 2},${h * 0.26}`, 6) + kreis(b * 0.26, -h * 0.26, 18, WEISS, 5);
    const teile = [[560, 210, viereck(-240, -26, 480, 52, INK, 0)], [420, 290, text(240, 2)], [500, 460, bild(360, 220)], [1380, 210, viereck(-190, -30, 380, 60, WEISS, 6) + kreis(146, -4, 13, WEISS, 5) + strich("M155,5l14,14", 6)], [1360, 330, text(420, 3)], [1420, 500, viereck(-110, -40, 220, 80, GRUEN, 7) + haken(0, 0, 40, 9)], [440, 660, text(260, 2)], [420, 790, viereck(-120, -60, 240, 120, WEISS, 6) + strich("M-90,-26h120M-90,0h170M-90,26h90", 6)], [720, 790, viereck(-120, -60, 240, 120, WEISS, 6) + strich("M-90,-26h150M-90,0h100M-90,26h140", 6)], [1200, 790, viereck(-120, -60, 240, 120, WEISS, 6) + strich("M-90,-26h90M-90,0h170M-90,26h120", 6)], [1490, 790, viereck(-120, -60, 240, 120, WEISS, 6) + strich("M-90,-26h140M-90,0h80M-90,26h170", 6)], [960, 300, viereck(-70, -70, 140, 140, WEISS, 6) + strich("M-36,30V-6M-12,30V-34M12,30V-16M36,30V-44", 12)], [1440, 650, text(280, 3)]];
    this.t = teile.map(([x, y, s], i) => ({ g: neu(this.inhalt, s), r: Math.hypot(x - D[0], y - D[1]), a: Math.atan2(y - D[1], x - D[0]), x, y, i })).sort((a, b) => a.r - b.r);
    this.t.forEach((t, k) => t.ab = 62 + k * 5.5);
  },
  zeige(f) {
    const [dx, dy] = this.D, zieht = weg(f, 34, 22), da = f < 216;
    // Stöpsel an der Kette, der Mauszeiger zieht ihn heraus und nimmt ihn mit
    const an = weg(f, 6, 24), px = dx + 330 * zieht, py = dy - 330 * zieht + (f >= 30 && f < 38 ? 0 : 0), fort = weg(f, 74, 26), sx = px + 700 * fort, sy = py - 520 * fort, zx = mische(1300, sx + 14 * Math.min(zieht * 8, 1), an), zy = mische(900, sy - 70 * Math.min(zieht * 8, 1), an);
    const haengt = 5 * Math.sin((f - 56) * 0.3) * (f > 56 ? Math.max(1 - (f - 56) / 40, 0) : 0);
    schiebe(this.stopfen, sx, sy, ` rotate(${r1(haengt)})`);
    setze(this.stopfen, `<ellipse cx="0" cy="0" rx="56" ry="${zieht > 0.05 ? 34 : 56}" fill="${INK}"/><ellipse cx="0" cy="${zieht > 0.05 ? -12 : 0}" rx="46" ry="${zieht > 0.05 ? 26 : 46}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>${zieht > 0.05 ? strich("M0,-14L10,-52", 6, ' stroke-dasharray="9 5"') + kreis(14, -70, 17, "none", 7) : kreis(0, 0, 17, WEISS, 7)}`);
    schiebe(this.zeiger, zx, zy + (f >= 30 && f < 34 ? 5 : 0), " scale(.8)");
    // Bausteine: erst zittern, dann kreisend hinab
    for (const t of this.t) {
      const u = anteil(f, t.ab, 78), z = f > 50 && u <= 0 ? Math.min((f - 50) / 20, 1) * 3 : 0;
      zeig(t.g, u < 1);
      if (u <= 0) { schiebe(t.g, t.x + z * Math.sin(f * 1.4 + t.i), t.y + z * Math.cos(f * 1.7 + t.i * 2)); continue; }
      const q = u * u * (1.7 - 0.7 * u), r = t.r * Math.pow(1 - q, 0.9), a = t.a + 9.2 * Math.pow(u, 2.1), m = Math.max(0.03, Math.min(1, 0.06 + 1.05 * Math.pow(r / t.r, 0.72)) * (r < 90 ? 0.4 + 0.6 * r / 90 : 1));
      schiebe(t.g, dx + r * Math.cos(a), dy + r * 0.86 * Math.sin(a), ` rotate(${r1(150 * Math.pow(u, 1.8))}) scale(${m.toFixed(3)})`);
    }
    // Strudel: drei Arme, drehen und ziehen sich zusammen
    const k = Math.min(weg(f, 52, 26), 1 - weg(f, 196, 24)); let d = "";
    if (k > 0.02) for (let arm = 0; arm < 3; arm++) { const p = []; for (let i = 0; i <= 34; i++) { const u = i / 34, r = 66 + (330 * k) * Math.pow(u, 1.3), a = arm * PI2 / 3 + u * 4.4 + f * 0.17; p.push([dx + r * Math.cos(a), dy + r * 0.86 * Math.sin(a)]); } d += kurve(p); }
    this.sog.innerHTML = d ? strich(d, 5, rund + ' stroke-dasharray="90 26 40 26"') : "";
  }
};

/* ---- 275 Periskop ------------------------------------------------------ */
const p26Periskop = {
  n: 240,
  baue(svg) {
    svg.innerHTML = grundflaeche("p26p-r");
    // Aktenmeer: Reihen aus Heftern, die vorderen größer
    const akte = (b, h, art) => art === 0 ? flaeche(`M${-b / 2},0V${-h}H${-b * 0.12}L${-b * 0.04},${-h - 20}H${b * 0.3}L${b * 0.38},${-h}H${b / 2}V0Z`, WEISS, 5) + strich(`M${-b * 0.34},${-h + 30}H${b * 0.1}`, 5)
      : art === 1 ? viereck(-b * 0.42, -h, b * 0.84, h, WEISS, 5) + strich(`M${-b * 0.28},${-h + 26}H${b * 0.28}M${-b * 0.28},${-h + 48}H${b * 0.28}M${-b * 0.28},${-h + 70}H${b * 0.06}`, 5)
      : viereck(-b * 0.2, -h - 14, b * 0.4, h + 14, "url(#p26p-r)", 5) + viereck(-b * 0.11, -h + 14, b * 0.22, 50, WEISS, 4);
    this.reihen = [];
    for (let j = 0; j < 6; j++) {
      const g = neu(svg, ""), q = 0.62 + j * 0.13, abst = 104 * q, n = Math.ceil(2300 / abst), T = [];
      for (let i = 0; i < n; i++) { const z = zufall(i * 7 + j * 131), art = z < 0.5 ? 0 : z < 0.8 ? 1 : 2, e = neu(g, `<g transform="scale(${q.toFixed(2)})">${akte(170 + 40 * zufall(i + j * 17), 130 + 60 * zufall(i * 3 + j), art)}<rect x="-110" y="-4" width="220" height="400" fill="${WEISS}"/></g>`); T.push({ e, x: -180 + i * abst + 30 * zufall(i + 90), w: (zufall(i * 5 + j * 3) - 0.5) * 22 }); }
      this.reihen.push({ g, T, y: 540 + j * 92, a: 15 + j * 5, ph: j * 1.9 });
      if (j === 2) { this.p = neu(svg, `<g class="spur"></g><g class="rohr">${viereck(-42, -330, 84, 900, WEISS, 7)}${viereck(-54, -190, 108, 26, WEISS, 6)}${viereck(-42, -164, 24, 700, "url(#p26p-r)", 5)}<g class="kopf"></g></g>`); this.rohr = this.p.querySelector(".rohr"); this.kopf = this.p.querySelector(".kopf"); this.spur = this.p.querySelector(".spur"); }
      if (j === 3) { this.fund = neu(svg, `${viereck(-78, -190, 156, 210, GRUEN, 7)}${strich("M-46,-150H46M-46,-118H46M-46,-86H10", 7)}`); }
    }
    this.ausruf = neu(svg, "");
  },
  zeige(f) {
    const w = f / this.n * PI2;
    for (const r of this.reihen) r.T.forEach((t, i) => { const x = t.x + 26 * Math.sin(w * 2 + r.ph), y = r.y + r.a * Math.sin(w * 3 + r.ph + t.x * 0.0052); t.e.setAttribute("transform", ort(x, y, ` rotate(${r1(t.w + 5 * Math.cos(w * 3 + r.ph + t.x * 0.0052))})`)); });
    // Sehrohr: taucht auf, sieht sich um, findet, taucht ab
    const auf = weg(f, 14, 34) - weg(f, 208, 28), x = 760, y = 700 + 460 * (1 - auf) + 7 * Math.sin(w * 3);
    schiebe(this.rohr, x, y);
    // Blickrichtung in Grad: 0 nach vorn, +90 nach rechts
    let b = 0; for (const [ab, n, z] of [[50, 26, -80], [84, 40, 78], [130, 26, -40], [160, 16, 62]]) b = mische(b, z, weg(f, ab, n));
    const s = Math.sin(b * Math.PI / 180), c = Math.cos(b * Math.PI / 180), lx = 78 * s, rx = Math.max(58 * c, 9);
    // Kopf: Kasten mit Haube, die Linse wandert um ihn herum, zur Seite steht der Tubus vor
    const tub = Math.abs(s) > 0.25 ? vieleck([[40 * Math.sign(s), -446], [lx * 1.7, -452], [lx * 1.7, -328], [40 * Math.sign(s), -334]], WEISS, 7) : "";
    const zu = f >= 118 && f < 123 || f >= 152 && f < 157;
    const mx = Math.abs(s) > 0.25 ? lx * 1.7 : lx * 0.4;
    this.kopf.innerHTML = tub + viereck(-66, -470, 132, 160, WEISS, 7) + viereck(-78, -484, 156, 22, WEISS, 6) + `<ellipse cx="${r1(mx)}" cy="-390" rx="${r1(rx)}" ry="60" fill="${WEISS}" stroke="${INK}" stroke-width="8"/>` + (zu ? strich(`M${r1(mx - rx)},-390h${r1(2 * rx)}`, 7) : `<ellipse cx="${r1(mx + 0.3 * rx * s)}" cy="-390" rx="${r1(rx * 0.5)}" ry="32"/><ellipse cx="${r1(mx + 0.3 * rx * s - rx * 0.16)}" cy="-402" rx="${r1(rx * 0.14)}" ry="9" fill="${WEISS}"/>`);
    this.spur.innerHTML = "";
    const fund = weg(f, 128, 30) - weg(f, 212, 26);
    schiebe(this.fund, 1330, 830 - 175 * fund + 12 * Math.sin(w * 3 + 1), ` rotate(${r1(7 + 4 * Math.sin(w * 3))})`);
    const e = plopp(f, 178, 10) * (f < 210 ? 1 : 0);
    this.ausruf.innerHTML = e ? `<g transform="${ort(x + 40, y - 520)} scale(${e.toFixed(3)})">${strich("M0,-20V-86", 18)}<rect x="-9" y="-8" width="18" height="18"/></g>` : "";
  }
};

Object.assign(EFFEKTE, { p26Wetter, p26Jahr, p26Vulkan, p26Eisberg, p26Ranke, p26Tauchgang, p26Post, p26Anker, p26Abfluss, p26Periskop });
}
