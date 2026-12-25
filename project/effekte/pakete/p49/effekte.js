/* Paket 49: Aufbruch und Notfall. Aufbau: EFFEKTE.md, Bauweise */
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
const ort = (x, y, mehr = "") => `translate(${r1(x)} ${r1(y)})${mehr}`;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", ort(x, y, mehr));
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const grundflaeche = (id = "") => `${id ? `<defs>${RASTER(id)}</defs>` : ""}<rect width="${W}" height="${H}" fill="${PAPIER}"/>`;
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
/* Ort der Hände zu dem Bild, das akt() gerade zeigt: [[lx, ly], [rx, ry]] vom Fußpunkt aus */
function hand(k, name, i = 0) { const l = MASS[k][name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)]; return [[h[0], h[1]], [h[2], h[3]]]; }
const huepf = (f, ab, n, h) => { const u = anteil(f, ab, n); return 4 * h * u * (1 - u); };
const boden = (y, x0 = -20, x1 = 1940) => strich(`M${x0},${y}H${x1}`, 7);
/* Wolke in Stufen wie im CI (build-orte.py, WOLKE), Mitte unten bei (0, 0) */
const WOLKE = "-20,4 20,4 20,-6 14,-6 14,-11 4,-11 4,-13 -12,-13 -12,-6 -20,-6";
const wolke = (g, fill = WEISS, w = 5) => `<polygon points="${ecken(WOLKE.split(" ").map(p => p.split(",").map(x => x * g)))}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
/* fällt beschleunigt von a nach b und federt zweimal kurz nach */
function fall(f, ab, n, a, b, feder = 0.12) {
  if (f <= ab) return a;
  const t = (f - ab) / n, h = b - a;
  if (t < 1) return a + h * t * t;
  if (t < 1.5) return b - h * feder * 4 * (t - 1) * 2 * (1 - (t - 1) * 2);
  if (t < 1.8) return b - h * feder * 0.3 * 4 * ((t - 1.5) / 0.3) * (1 - (t - 1.5) / 0.3);
  return b;
}


/* Rauch, Schaum, Staub: Kreise [x, y, r], die zu einer Wolke mit gemeinsamem Rand verschmelzen */
const schwaden = (l, w = 6, fill = WEISS) => l.filter(c => c[2] > w).map(([x, y, r]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r + w / 2)}" fill="${INK}"/>`).join("") + l.filter(c => c[2] > w).map(([x, y, r]) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r - w / 2)}" fill="${fill}"/>`).join("");
/* Gang nach dem zurückgelegten Weg, damit kein Fuß rutscht: Ein Doppelschritt trägt 81,5 · z Bildpunkte weit */
const geht = (k, name, x, z) => { const n = SPUR[k][name].length; return figur(k, name, Math.floor((((Math.abs(x) / (81.5 * z)) % 1) + 1) % 1 * n)); };

/* ---- 337 Koffer zu ----------------------------------------------------- */
/* Was alles mit soll, jedes Stück mit seiner Mitte bei (0, 0) */
const SACHEN = {
  schirm: viereck(-92, -66, 184, 124, WEISS, 6) + viereck(-74, -48, 148, 88, PAPIER, 5) + strich("M-34,76H34M0,58V76", 7),
  ordner: flaeche("M-84,-54H-24L-8,-38H84V56H-84Z", GRUEN, 6) + strich("M-84,-16H84", 5),
  tastatur: viereck(-112, -30, 224, 60, WEISS, 6) + strich("M-92,-10H92M-92,10H92", 9, ' stroke-dasharray="14 9"'),
  lampe: flaeche("M-60,-20L-30,-78H30L60,-20Z", WEISS, 6) + strich("M0,-20V58", 8) + viereck(-42, 56, 84, 16, INK, 0),
  laptop: viereck(-74, -58, 148, 94, WEISS, 6) + viereck(-58, -44, 116, 66, PAPIER, 5) + flaeche("M-98,36H98L84,56H-84Z", WEISS, 6),
  tasse: flaeche("M-40,-40H32V26Q32,42 16,42H-24Q-40,42 -40,26Z", WEISS, 6) + strich("M32,-24h14q16,0 16,18t-16,18h-14", 6),
  telefon: flaeche("M-80,44L-58,-14H58L80,44Z", WEISS, 6) + kreis(0, 14, 24, WEISS, 5) + flaeche("M-92,-14q0,-40 30,-40h124q30,0 30,40h-40v-12h-104v12z", WEISS, 6),
  papier: vieleck([[-60, -70], [44, -78], [58, 62], [-46, 70]], WEISS, 6) + strich("M-34,-40L32,-45M-32,-14L34,-19M-30,12L10,9", 6),
  kabel: `<circle r="56" fill="none" stroke="${INK}" stroke-width="7"/><circle r="40" fill="none" stroke="${INK}" stroke-width="7"/><circle r="24" fill="none" stroke="${INK}" stroke-width="7"/>` + strich("M56,0q30,40 6,76", 7) + viereck(46, 72, 34, 26, INK, 0),
  topf: flaeche("M-44,-6H44L32,62H-32Z", WEISS, 6) + strich("M0,-6V-74M0,-30Q-46,-34 -48,-72M0,-44Q40,-46 44,-84", 8, rund),
  uhr: kreis(0, 0, 54, WEISS, 6) + strich("M0,0V-34M0,0L24,14", 7, rund),
  stiefel: flaeche("M-40,-70H20V6Q66,10 70,46H-40Z", WEISS, 6) + viereck(-46, 44, 122, 16, INK, 0)
};
const KOFFERINHALT = [ // Name, Ort im Haufen, Drehung, Landeplatz, Drehung am Boden, im zweiten Anlauf dabei
  ["schirm", -300, -96, -14, 120, -8], ["papier", -150, -150, 9, 236, 78], ["lampe", 20, -150, -8, 1836, 96], ["topf", 180, -140, 12, 1870, 12], ["kabel", 330, -100, 0, 60, -90], ["tastatur", -210, -34, 7, 150, 5], ["stiefel", 372, -34, 34, 1786, -8],
  ["telefon", 236, -44, -10, 214, 0], ["uhr", -384, -28, 0, 1640, 20], ["laptop", 90, -48, 4, 1525, 0, 0], ["ordner", -70, -64, -6, 501, 0, 1], ["tasse", -2, -14, 16, 1419, 0, 2]];
/* Der zweite Anlauf, je Stück: wer es nimmt, Griff, Loslassen, Abstand zur Hand, Platz im Koffer */
const GEPACKT = [[1, 172, 186, 70, 1000], [0, 184, 198, 70, 770], [1, 210, 222, 40, 1180]];
const p49koffer = {
  n: 286,
  baue(svg) {
    const G = this.G = 872; this.k = 1.44 * 2.35;
    svg.innerHTML = grundflaeche("p49k-r") + boden(G) + `<g class="hinten"></g><g class="innen"></g><g class="schale"></g><g class="deckel"></g><g class="siegel"></g><g class="liegt"></g><g class="leute"><g></g><g></g></g><g class="vorn"></g><g class="linien"></g>`;
    for (const q of ["hinten", "innen", "schale", "deckel", "siegel", "liegt", "leute", "vorn", "linien"]) this[q] = svg.querySelector("." + q);
    this.dinge = KOFFERINHALT.map(t => ({ t, g: neu(this.innen, SACHEN[t[0]]) }));
    const ecke = (x, y, a, b) => flaeche(`M${x},${y}h${a}q0,${b} ${-a},${b}Z`, "url(#p49k-r)", 5);
    this.schale.innerHTML = viereck(550, G - 190, 820, 190, WEISS, 7) + ecke(550, G - 190, 70, 70) + ecke(1370, G - 190, -70, 70) + ecke(550, G, 70, -70) + ecke(1370, G, -70, -70) + [720, 1200].map(x => viereck(x - 34, G - 206, 68, 48, WEISS, 6)).join("") + "";
  },
  /* Wer im zweiten Anlauf wo steht und was tut: bücken, heben, werfen; b geht dann zur Tasse */
  packt(wer, f) {
    const k = "p49-packen-" + "ab"[wer], folge = (ab, x) => f < ab + 10 ? { k, x, n: "greift", i: (f - ab) / 2 } : f < ab + 20 ? { k, x, n: "hebt", i: (f - ab - 10) / 2 } : { k, x, n: "wirft", i: (f - ab - 20) / 2 };
    if (!wer) return f < 176 || f >= 210 ? null : folge(176, 330);
    if (f < 164) return null;
    if (f < 192) return folge(164, 1700);
    if (f < 202) { const x = 1700 - 14 * (f - 192); return { k, x, n: "geht", i: Math.floor(((1700 - x) / (81.5 * 2.35)) % 1 * 12) }; }
    return f < 234 ? folge(202, 1560) : { x: 1560 };
  },
  zeige(f) {
    const G = this.G, OBEN = G - 190, k = this.k, POPP = 124;
    // Höhe des Spalts: Aufsetzen, drei Hüpfer, Zittern
    const drueck = (ab, tief) => tief * Math.min(haus((f - ab) / 5), 1) - tief * 0.45 * Math.sin(Math.min(Math.max((f - ab - 5) / 14, 0), 1) * Math.PI) * Math.exp(-(f - ab - 5) / 20);
    let spalt = 236 - drueck(30, 26) - drueck(40, 26);
    const hue = [58, 80, 102].map(a => huepf(f, a - 16, 16, 58));
    for (const a of [58, 80, 102]) if (f >= a) spalt -= drueck(a, 34);
    const zitter = f > 106 && f < POPP ? (f - 106) / 18 * 7 * Math.sin(f * 2.4) : 0;
    const zu = weg(f, 240, 10), offen = f < POPP ? 0 : Math.min(weg(f, POPP, 12), 1 - zu);
    // Deckel: liegt auf dem Haufen, klappt auf, zeigt sein Futter, klappt zu
    const knall = f >= POPP && f < POPP + 26 ? 26 * Math.sin((f - POPP) * 0.55) * (1 - (f - POPP) / 26) : 0;
    const uk = f < POPP ? OBEN - spalt + zitter : mische(OBEN - 60, OBEN, Math.max(weg(f, POPP, 14), zu)), hoch = mische(90, 330, offen) + knall;
    const x0 = 550 - 10 * offen;
    this.deckel.innerHTML = this.hinten.innerHTML = "";
    const D = `<g transform="rotate(${r1(f < 122 ? 1.6 * Math.sin(f * 0.21) * (spalt - 40) / 200 : 0)} 960 ${r1(uk)})">${viereck(x0, uk - hoch, 1920 - 2 * x0, hoch, WEISS, 7)}` + (offen > 0.4 ? viereck(x0 + 34, uk - hoch + 30, 1920 - 2 * x0 - 68, hoch - 46, "url(#p49k-r)", 5) + strich(`M${x0 + 34},${r1(uk - hoch * 0.45)}Q960,${r1(uk - hoch * 0.45 + 46)} ${1920 - x0 - 34},${r1(uk - hoch * 0.45)}`, 6)
      : viereck(886, uk - 30 - 24 * (1 - offen), 148, 22, WEISS, 6) + strich(`M${x0 + 90},${r1(uk - hoch)}V${r1(uk)}M${1920 - x0 - 90},${r1(uk - hoch)}V${r1(uk)}`, 6)) + "</g>";
    this[offen > 0.4 ? "hinten" : "deckel"].innerHTML = D;
    // Inhalt: gestaucht unter dem Deckel, fliegt heraus, drei Stücke kommen zurück
    const q = Math.max(spalt, 60) / 236;
    this.dinge.forEach(({ t, g }, i) => {
      const [name, dx, dy, a, lx, la, platz] = t, klein = ["schirm", "tastatur", "laptop", "telefon"].includes(name) ? 0.92 : 1;
      if (f < POPP) {
        if (g.parentNode !== this.innen) this.innen.append(g);
        const quer = 1 + 0.16 * (1 - q);
        schiebe(g, 960 + dx * quer + zitter * 0.4 * (i % 2 ? 1 : -1), OBEN + 18 + (dy - 18) * q, ` rotate(${a}) scale(${klein},${r1(klein * (0.5 + 0.5 * q) * 100) / 100})`); return;
      }
      const T = 26 + 10 * zufall(i), u = Math.min((f - POPP) / T, 1), lage = u < 1 ? this.vorn : this.liegt;
      const griff = platz !== undefined && f >= GEPACKT[platz][1];
      if (g.parentNode !== lage && !griff) lage.append(g);
      const hoehe = 330 + 260 * zufall(i + 7), ly = G - { schirm: 78, papier: 26, lampe: 40, topf: 62, kabel: 60, tastatur: 30, stiefel: 60, telefon: 44, uhr: 54, laptop: 56, ordner: 56, tasse: 42 }[name] * klein;
      let x = mische(960 + dx, lx, u), y = mische(OBEN - 40, ly, u * u * 0.5 + u * 0.5) - 4 * hoehe * u * (1 - u), w = mische(a, la + (lx < 960 ? -360 : 360), u);
      if (griff) {                                     // die drei, die wirklich gebraucht werden: gegriffen, gehoben, geworfen
        const [wer, ab, los, weit, zx] = GEPACKT[platz], v = anteil(f, los, 14), p = this.packt(wer, Math.min(f, los)), h = hand(p.k, p.n, p.i)[wer ? 0 : 1], e = Math.min((f - ab) / 4, 1);
        x = mische(mische(x, p.x + h[0] + (wer ? -weit : weit), e), zx, v); y = mische(mische(y, G + h[1] - 12, e), OBEN + 30, v * v) - 4 * 110 * v * (1 - v); w = (wer ? 1 : -1) * 10 * Math.sin(Math.PI * anteil(f, ab, los + 6 - ab));
        if (v > 0.6) { if (g.parentNode !== this.innen) this.innen.append(g); if (v >= 1) y += 30 * zu; }
        else if (g.parentNode !== this.vorn) this.vorn.append(g);
        zeig(g, !(v >= 1 && zu > 0.8));
      }
      schiebe(g, x, y, ` rotate(${r1(w)}) scale(${klein})`);
    });
    if (f < POPP) this.dinge.forEach(d => zeig(d.g, true));
    // Zwei Leute: hinauf, drücken, fliegen, landen
    const sitzHoehe = 21 * k;
    [["a", 330, 770, 16, -1], ["b", 1700, 1150, 26, 1]].forEach(([wer, steh, sitz, ab, s], i) => {
      const n = "p49-koffer-" + wer, g = this.leute.children[i], auf = anteil(f, ab, 14); let x, y, b;
      const deckelOben = OBEN - spalt - 90 + zitter;
      if (f < ab) { x = steh; y = G; b = figur(n, "steht"); }
      else if (f < ab + 14) { x = mische(steh, sitz, auf); y = mische(G, deckelOben + sitzHoehe, auf) - 4 * 170 * auf * (1 - auf); b = figur(n, "huepft", auf * 6); }
      else if (f < POPP) { x = sitz; y = deckelOben + sitzHoehe - Math.max(...hue); const h = Math.max(...hue); b = h > 4 ? figur(n, "sitzt") : figur(n, "drueckt", (f - 44) / 3); }
      else { const u = Math.min((f - POPP) / 26, 1); x = mische(sitz, steh, u); y = mische(OBEN - 100, G, u * u * 0.6 + u * 0.4) - 4 * 230 * u * (1 - u); b = u < 1 ? figur(n, "fliegt") : akt(n, f, i ? [[POPP + 26, "landet"], [234, "steht"], [248, "froh"]] : [[POPP + 26, "landet"], [POPP + 38, "denkt"], [210, "steht"], [248, "froh"]]);
        const p = this.packt(i, f); if (p) { x = p.x; if (p.n) b = figur(p.k, p.n, p.i); } }
      setze(g, b); schiebe(g, x, y, f >= POPP && f < POPP + 26 ? ` rotate(${r1(s * 16 * Math.sin((f - POPP) / 26 * Math.PI))} 0 -150)` : "");
    });
    // Aufkleber: passt
    const s = plopp(f, 256, 12); this.siegel.innerHTML = s ? `<g transform="translate(960 ${G - 98}) rotate(-6) scale(${r1(s * 100) / 100})">${viereck(-62, -62, 124, 124, GRUEN, 7)}${haken(0, 2, 88, 15)}</g>` : "";
    // Knall und Klick
    let d = "";
    if (f >= POPP && f < POPP + 9) { const r = 120 + 34 * (f - POPP); for (let i = 0; i < 11; i++) { const a = Math.PI * (0.05 + 0.09 * i); d += `M${r1(960 - 1.7 * r * Math.cos(a))},${r1(OBEN - 40 - r * Math.sin(a))}l${r1(-70 * Math.cos(a))},${r1(-60 * Math.sin(a))}`; } }
    if (f >= 247 && f < 256) for (const x of [720, 1200]) d += `M${x - 44},${OBEN - 24}l-22,-20M${x},${OBEN - 40}v-28M${x + 44},${OBEN - 24}l22,-20`;
    this.linien.innerHTML = d ? strich(d, 7, rund) : "";
  }
};

/* ---- 377 Gepäck für den Briefkasten ------------------------------------ */
const brief = (b, farbe = GRUEN) => viereck(-b / 2, -b * 0.33, b, b * 0.66, farbe, 6) + strich(`M${-b / 2},${-b * 0.33}L0,${b * 0.08}L${b / 2},${-b * 0.33}`, 6);
const p49post = {
  n: 256,
  baue(svg) {
    const G = this.G = 860, Z = this.Z = 2.1; this.k = 1.44 * Z;
    let huegel = strich(`M-20,${G - 150}Q300,${G - 300} 640,${G - 190}T1240,${G - 230}T1940,${G - 170}`, 5);
    svg.innerHTML = grundflaeche("p49p-r") + huegel + `<g class="himmel"></g><g class="tuerflaeche"></g><g class="haus">
      ${flaeche(`M60,${G}V${G - 430}H400V${G}H346V${G - 300}H196V${G}Z`, WEISS, 7)}${vieleck([[20, G - 420], [230, G - 600], [440, G - 420]], "url(#p49p-r)", 7)}${viereck(86, G - 300, 78, 96, PAPIER, 6)}${strich(`M125,${G - 300}v96M86,${G - 252}h78`, 5)}</g>
      ${boden(G)}${strich(`M470,${G + 60}h70M620,${G + 60}h70M770,${G + 60}h70M920,${G + 60}h70M1070,${G + 60}h70M1220,${G + 60}h70M1370,${G + 60}h70M1520,${G + 60}h70`, 6)}
      <g class="kasten"></g><g class="last"></g><g class="fig"></g><g class="brief">${brief(74)}</g><g class="fahne"></g><g class="mehr"></g>`;
    for (const q of ["himmel", "tuerflaeche", "kasten", "last", "fig", "brief", "fahne", "mehr"]) this[q] = svg.querySelector("." + q);
    const B = this.B = 1640;
    this.kasten.innerHTML = viereck(B - 16, G - 200, 32, 200, WEISS, 6) + flaeche(`M${B - 96},${G - 200}V${G - 350}Q${B - 96},${G - 410} ${B - 36},${G - 410}H${B + 60}Q${B + 120},${G - 410} ${B + 120},${G - 350}V${G - 200}Z`, WEISS, 7) + viereck(B - 72, G - 346, 116, 20, INK, 0) + strich(`M${B - 60},${G - 276}h92M${B - 60},${G - 248}h60`, 7);
    // Gepäckturm, Fuß bei (0, 0): Zelt, Kisten, Kessel, Ski, Schirm, Lampe
    this.turm = [
      [0, 0, viereck(-92, -118, 184, 118, WEISS, 7) + strich("M-50,-118V0M50,-118V0", 7) + viereck(-22, -72, 44, 34, WEISS, 6)],
      [0, -118, `<g transform="translate(0 -44)">${viereck(-130, -42, 260, 84, WEISS, 7)}${strich("M-74,-42V42M74,-42V42", 7)}${kreis(-130, 0, 40, WEISS, 7)}${kreis(-130, 0, 18, WEISS, 5)}</g>`],
      [0, -204, `<g transform="translate(-14 -64)">${flaeche("M-70,64Q-92,-40 0,-44Q92,-40 70,64Z", WEISS, 7)}${strich("M68,20Q120,10 118,-34", 9)}${strich("M-46,-34Q0,-120 46,-34", 8)}${viereck(-14, -64, 28, 20, INK, 0)}</g>`],
      [0, -314, `<g transform="translate(6 0)">${flaeche("M-64,0L-34,-92H34L64,0Z", WEISS, 7)}${strich("M0,-92v-20", 8)}</g>`]
    ];
    this.last.innerHTML = `<g class="ski">${flaeche("M-118,10L-96,8L-22,-520Q-14,-566 26,-566Q0,-556 -2,-516L-74,12Z", WEISS, 6)}${flaeche("M-86,14L-64,12L28,-500Q36,-546 76,-546Q50,-536 48,-496L-42,16Z", WEISS, 6)}</g>` + this.turm.map(() => "<g></g>").join("");
    this.stufen = [...this.last.children].slice(1); this.turm.forEach((t, i) => this.stufen[i].innerHTML = t[2]);
  },
  zeige(f) {
    const G = this.G, Z = this.Z, k = this.k, B = this.B, E1 = 1440, E2 = 1410;
    const eins = f < 150;
    // Himmel: Die Sonne wandert, beim zweiten Gang ist ein neuer Tag
    const tag = f < 150 ? 0.16 + 0.84 * f / 150 : 0.52 * weg(f, 150, 90), sx = -90 + 2100 * tag, sy = 470 - 330 * Math.sin(Math.PI * tag);
    let strahl = ""; for (let i = 0; i < 8; i++) { const a = i * PI2 / 8 + f * 0.008; strahl += `M${r1(sx + 70 * Math.cos(a))},${r1(sy + 70 * Math.sin(a))}l${r1(28 * Math.cos(a))},${r1(28 * Math.sin(a))}`; }
    this.himmel.innerHTML = kreis(sx, sy, 50, WEISS, 6) + strich(strahl, 6, rund);
    // Haustür: geht für jeden Gang auf und zu
    const auf = Math.max(weg(f, 0, 8) - weg(f, 34, 10), weg(f, 144, 8) - weg(f, 170, 10));
    this.tuerflaeche.innerHTML = viereck(196, G - 300, 150, 300, "url(#p49p-r)", 6) + (auf > 0.03 ? vieleck([[196, G - 300], [196 + 150 * (1 - 0.72 * auf), G - 300 + 24 * auf], [196 + 150 * (1 - 0.72 * auf), G - 0], [196, G]], WEISS, 6) : viereck(196, G - 300, 150, 300, WEISS, 6) + kreis(322, G - 146, 8, INK, 0));
    if (eins) {
      // Erster Gang: der Turm schwankt, jede Lage etwas später
      const x = f < 104 ? mische(330, E1, anteil(f, 0, 104)) : f < 126 ? E1 : E1 + 640 * Math.pow(anteil(f, 126, 24), 1.15), steht = f >= 104 && f < 126;
      zeig(this.last, true); const rx = x - 104, ry = G - 26 * k * 0.72 + 5 * Math.abs(Math.sin(x / (81.5 * Z) * PI2));
      this.stufen.forEach((g, i) => { const w = (steht ? 0.35 : 1) * Math.sin(f * 0.17 - i * 0.55) * (i + 1) * 5.5, [ox, oy] = this.turm[i]; schiebe(g, rx + ox - (i + 1) * 9 + w, ry + oy, ` rotate(${r1(-7 + w * 0.32)})`); });
      schiebe(this.last.firstElementChild, rx - 26, ry - 4, ` rotate(${r1(-9 + 2.6 * Math.sin(f * 0.17))})`);
      this.mehr.innerHTML = strich(`M${r1(rx + 88)},${r1(ry - 96)}Q${r1(rx + 150)},${r1(ry - 110)} ${r1(x + 26)},${r1(G - 52 * k)}`, 9) + (f > 24 && f < 126 ? strich([0, 1, 2].map(i => { const u = ((f / 26 + i / 3) % 1); return `M${r1(x + 96 + 46 * u + i * 8)},${r1(G - 86 * k - 40 * u + i * 16)}q12,16 0,22q-12,-6 0,-22`; }).join(""), 5) : "");
      setze(this.fig, steht ? akt("p49-post", f, [[104, "stoehnt"], [112, "wirft"]]) : geht("p49-post", "schwer", x, Z)); schiebe(this.fig, x, G);
      const h = steht ? hand("p49-post", f < 112 ? "stoehnt" : "wirft", f < 112 ? 4 : (f - 112) / 2) : [[0, 0], [70, -56 * k]], u = weg(f, 114, 9);
      zeig(this.brief, f < 123); schiebe(this.brief, mische(x + (steht ? h[1][0] + 16 : 92), B - 24, u), mische(G + h[1][1] - 18, G - 336, u), ` scale(${r1(mische(0.8, 0.72, u) * 100) / 100},${r1((0.8 - 0.6 * weg(f, 118, 5)) * 100) / 100})`);
    } else {
      // Zweiter Gang: nur der Brief
      const x = mische(290, E2, anteil(f, 152, 58)), da = f >= 210; zeig(this.last, false); this.mehr.innerHTML = "";
      zeig(this.fig, f >= 152); setze(this.fig, da ? akt("p49-post", f, [[210, "wirft"], [224, "froh"]]) : geht("p49-post", "leicht", x, Z)); schiebe(this.fig, x, G - (da ? 0 : 7 * Math.abs(Math.sin(x / (81.5 * Z) * PI2))));
      const h = da ? hand("p49-post", "wirft", (f - 210) / 2) : hand("p49-post", "leicht", 0), u = weg(f, 213, 9);
      zeig(this.brief, f >= 152 && f < 222); schiebe(this.brief, mische(x + h[1][0] + 20, B - 24, u), mische(G + h[1][1] - 14, G - 336, u), ` scale(${r1(mische(0.95, 0.72, u) * 100) / 100},${r1((0.9 - 0.7 * weg(f, 217, 5)) * 100) / 100})`);
    }
    zeig(this.fig, eins || f >= 152);
    // Fähnchen am Kasten: erst mit dem zweiten Brief grün
    const hoch = weg(f, 224, 10), schlag = f >= 122 && f < 134 ? 8 * Math.sin((f - 122) * 1.1) * (1 - (f - 122) / 12) : f >= 221 && f < 233 ? 8 * Math.sin((f - 221) * 1.1) * (1 - (f - 221) / 12) : 0;
    this.kasten.setAttribute("transform", `rotate(${r1(schlag * 0.25)} ${B} ${G})`);
    this.fahne.innerHTML = `<g transform="translate(${B + 122} ${G - 300}) rotate(${r1(90 - 90 * hoch)})">${strich("M0,0V-96", 9)}${viereck(0, -100, 62, 40, hoch > 0.05 ? GRUEN : WEISS, 6)}</g>`;
  }
};

/* ---- 383 Reißleine ----------------------------------------------------- */
const p49leine = {
  n: 144,
  baue(svg) {
    svg.innerHTML = grundflaeche("p49l-r") + `<g class="himmel"></g><g class="boden"></g><g class="pack"></g><g class="fig"></g><g class="vorn"></g>`;
    for (const q of ["himmel", "boden", "pack", "fig", "vorn"]) this[q] = svg.querySelector("." + q);
    // zurückgelegter Fallweg je Bild
    this.weg = [0]; for (let f = 1; f <= this.n; f++) this.weg.push(this.weg[f - 1] + this.tempo(f));
  },
  tempo(f) { return f < 48 ? 44 : f < 56 ? 44 - 39 * haus((f - 48) / 8) : f < 96 ? 5 : 5 * Math.max(1 - (f - 96) / 18, 0); },
  zeige(f) {
    const k = 1.44 * 2.7, G = 872, v = this.tempo(f), w = this.weg[f], ende = this.weg[this.n];
    // Himmel zieht nach oben vorbei
    let h = ""; const N = [[270, 330, 11], [1620, 520, 14], [540, -150, 8], [1400, 190, 8], [150, 1500, 13], [1740, -160, 9]];   // Ort am Ende, Größe
    for (const [x, yf, g] of N) { const y = ((yf + 200 + (ende - w) * g / 13) % 1900) - 200; h += `<g transform="${ort(x, y)}">${wolke(g)}</g>`; }
    if (v > 12) for (let i = 0; i < 16; i++) { const x = 90 + ((i * 367) % 1740), y = 1250 - ((w * (1.5 + 0.5 * zufall(i)) + 700 * zufall(i + 20)) % 1500); if (Math.abs(x - 960) > 190) h += strich(`M${x},${r1(y)}v${r1(-v * 3.4)}`, 5); }
    this.himmel.innerHTML = h;
    // Boden kommt herauf
    const by = G + (ende - w) * 4.2 * (f < 56 ? 40 : 1);
    this.boden.innerHTML = by < 1250 ? flaeche(`M-20,${r1(by + 14)}Q500,${r1(by - 14)} 960,${r1(by)}T1940,${r1(by + 6)}V1100H-20Z`, PAPIER, 7) + strich([170, 330, 610, 1290, 1530, 1800].map((x, i) => `M${x - 14},${r1(by + 34 + (i % 3) * 18)}l-8,-28m14,28v-36m14,36l8,-28`).join(""), 6, rund) : "";
    // Haltung: zappeln, ziehen, Ruck, zweifelnder Blick, Lächeln
    let b, y = G - 74 + 12 * Math.sin(f * 0.5), a = 0, s = 1, hd;
    const P = "p49-leine";
    if (f < 34) { b = figur(P, "faellt", Math.floor(f / 4) % 2); a = 11 * Math.sin(f * 0.42); }
    else if (f < 48) { b = akt(P, f, [[34, "zieht"]]); a = 11 * Math.sin(34 * 0.42) * (1 - anteil(f, 34, 10)); hd = hand(P, "zieht", (f - 34) / 2); }
    else {
      const t = f - 48; b = akt(P, f, [[48, "ruckt"], [62, "schaut"], [92, "froh"]]);
      y = G - 74 - 120 * Math.sin(Math.min(t / 10, 1) * Math.PI) * 0.8 + 74 * weg(f, 98, 16); s = 1 + 0.09 * Math.sin(Math.min(t / 8, 1) * Math.PI); a = f < 112 ? 5 * Math.sin(t * 0.13) * (1 - anteil(f, 100, 12)) : 0;
      if (f >= 62) hd = f < 92 ? hand(P, "schaut", (f - 62) / 2) : hand(P, "froh", (f - 92) / 2);
    }
    if (f >= 114 && f < 122) s = 1 - 0.05 * Math.sin((f - 114) / 8 * Math.PI);
    const T = `translate(960 ${r1(y)}) rotate(${r1(a)} 0 ${r1(-50 * k)}) scale(1 ${r1(s * 1000) / 1000})`;
    setze(this.fig, b); this.fig.setAttribute("transform", T); this.pack.setAttribute("transform", T); this.vorn.setAttribute("transform", T);
    // Rucksack hinter dem Körper, Leine und Griff in der Hand
    this.pack.innerHTML = viereck(-21 * k, -61 * k, 42 * k, 34 * k, "url(#p49l-r)", 6);
    // Der Schirm: viel zu klein, aber er hält
    const auf = plopp(f, 46, 9), hut = weg(f, 116, 14);
    let d = strich(`M${r1(-9 * k)},${r1(-61 * k)}V${r1(-34 * k)}M${r1(9 * k)},${r1(-61 * k)}V${r1(-34 * k)}`, 7);
    if (f >= 38) {
      const oben = mische(-62 * k, -138 * k, Math.min(anteil(f, 38, 10), 1)), sy = mische(oben, -95 * k, hut), br = 34 + 84 * auf, hh = 26 + 62 * auf, kipp = 7 * Math.sin(f * 0.17) * (1 - hut) + 9 * hut;
      const haende = f >= 66 && hut < 0.25 && hd ? hd : [[-12 * k, -62 * k], [12 * k, -62 * k]];
      const schlaff = hut * 60, faden = (x0, y0, x1) => `M${r1(x0)},${r1(y0)}Q${r1((x0 + x1) / 2 + (x0 < 0 ? -1 : 1) * schlaff)},${r1((y0 + sy) / 2 + schlaff * 0.5)} ${r1(x1)},${r1(sy)}`;
      d += strich(faden(...haende[0], -br) + faden(...haende[0], -br / 3) + faden(...haende[1], br / 3) + faden(...haende[1], br), 5);
      let saum = `M${r1(-br)},${r1(sy)}C${r1(-br)},${r1(sy - hh * 1.35)} ${r1(br)},${r1(sy - hh * 1.35)} ${r1(br)},${r1(sy)}`; for (let i = 0; i < 3; i++) saum += `Q${r1(br * (1 - (2 * i + 1) / 3))},${r1(sy - 20 * auf - 3)} ${r1(br * (1 - (2 * i + 2) / 3))},${r1(sy)}`;
      d += `<g transform="rotate(${r1(kipp)} 0 ${r1(sy)})">${flaeche(saum + "Z", GRUEN, 7)}${strich(`M${r1(-br / 3)},${r1(sy)}Q${r1(-br / 3)},${r1(sy - hh * 0.8)} 0,${r1(sy - hh)}Q${r1(br / 3)},${r1(sy - hh * 0.8)} ${r1(br / 3)},${r1(sy)}`, 5)}</g>`;
    }
    if (f >= 36 && f < 52 && hd) { const z = weg(f, 38, 8); d += strich(`M${r1(9 * k)},${r1(-50 * k)}L${r1(hd[1][0] + 40 * z)},${r1(hd[1][1] - 10 * z)}`, 6) + `<g transform="${ort(hd[1][0] + 40 * z, hd[1][1] - 10 * z)}">${viereck(-20, -13, 40, 26, WEISS, 6)}</g>`; }
    if (f >= 48 && f < 57) { const r = 60 + 13 * (f - 48); let q = ""; for (let i = 0; i < 9; i++) { const u = Math.PI * (1 + i / 8); q += `M${r1(1.6 * r * Math.cos(u))},${r1(-142 * k + 1 * r * Math.sin(u))}l${r1(44 * Math.cos(u))},${r1(40 * Math.sin(u))}`; } d += strich(q, 7, rund); }
    this.vorn.innerHTML = d;
  }
};

/* ---- 461 Eieruhr ------------------------------------------------------- */
const p49uhr = {
  n: 124,
  baue(svg) {
    svg.innerHTML = grundflaeche("p49u-r") + boden(880) + `<g class="uhr"></g><g class="leute"><g></g><g></g></g><g class="blasen"></g><g class="klang"></g>`;
    for (const q of ["uhr", "leute", "blasen", "klang"]) this[q] = svg.querySelector("." + q);
  },
  zeige(f) {
    const G = 880, RING = 62, AUS = 90, rest = 1 - anteil(f, 0, RING), cx = 960, cy = 590, R = 176;
    const laeutet = f >= RING && f < AUS, ruettel = laeutet ? 4.2 * Math.sin((f - RING) * 1.9) * (1 - 0.5 * (f - RING) / (AUS - RING)) : f < RING ? 0.7 * (Math.floor(f / 6) % 2 ? 1 : -1) : 0;
    // Ei mit Zifferblatt, die Restzeit als Fläche
    let z = "";
    for (let i = 0; i < 60; i++) if (i % 5 === 0 || i % 5 === 2.5) { const a = i * PI2 / 60, l = i % 15 ? 20 : 34; z += `M${r1(cx + (R - 14) * Math.sin(a))},${r1(cy - (R - 14) * Math.cos(a))}L${r1(cx + (R - 14 - l) * Math.sin(a))},${r1(cy - (R - 14 - l) * Math.cos(a))}`; }
    const a = PI2 * 0.8 * rest, r = R - 40, stueck = rest > 0.005 ? flaeche(`M${cx},${cy}V${cy - r}A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${r1(cx + r * Math.sin(a))},${r1(cy - r * Math.cos(a))}Z`, GRUEN, 6) : "";
    const ok = plopp(f, AUS + 4, 12);
    this.uhr.setAttribute("transform", `rotate(${r1(ruettel)} ${cx} ${G})`);
    this.uhr.innerHTML = viereck(cx - 120, G - 34, 240, 34, INK, 0)
      + flaeche(`M${cx},150C1130,150 1262,440 1262,620C1262,790 1140,${G - 22} ${cx},${G - 22}C780,${G - 22} 658,790 658,620C658,440 790,150 ${cx},150Z`, WEISS, 8)
      + `<path d="M752,410Q794,296 868,232" fill="none" stroke="url(#p49u-r)" stroke-width="22" stroke-linecap="round"/>`
      + viereck(cx - 46, 116, 92, 52, WEISS, 7) + strich(`M${cx - 18},126v32M${cx + 18},126v32`, 6)
      + kreis(cx, cy, R, PAPIER, 8) + stueck + strich(z, 7)
      + (ok ? `<g transform="translate(${cx} ${cy}) scale(${r1(ok * 100) / 100})">${kreis(0, 0, 104, GRUEN, 8)}${haken(0, 6, 124, 22)}</g>` : `<g transform="rotate(${r1(a * 360 / PI2)} ${cx} ${cy})">${strich(`M${cx},${cy + 26}V${cy - r - 8}`, 12)}</g>${kreis(cx, cy, 18, INK, 0)}`);
    // Zwei reden sich fest, bis es klingelt
    const plan = [[0, "redet"], [36, "redet"], [RING, "stoppt"], [AUS, "fertig"]];
    [["a", 330], ["b", 1590]].forEach(([w, x], i) => {
      const g = this.leute.children[i], n = "p49-uhr-" + w, L = SPUR[n].redet.length;
      setze(g, f < RING ? figur(n, "redet", Math.floor(f / 2) % L) : akt(n, f, plan)); schiebe(g, x, G - (f >= RING && f < RING + 8 ? huepf(f, RING, 8, 26) : 0));
    });
    // Sprechblasen häufen sich und platzen beim Klingeln
    const B = [[4, 330, 1, 330, 300, 170, 76, 3], [14, 1590, -1, 1590, 300, 170, 76, 2], [26, 330, 1, 250, 150, 190, 70, 2], [36, 1590, -1, 1690, 148, 180, 72, 3], [46, 330, 1, 560, 130, 150, 68, 2]];
    let b = "";
    B.forEach(([ab, , , x, y, ra, rb, nz], i) => {
      const s = plopp(f, ab, 9); if (!s) return;
      if (f < RING + 2) { let t = ""; for (let j = 0; j < nz; j++) t += `M${-ra * 0.58},${(j - (nz - 1) / 2) * 32}h${r1(ra * (j === nz - 1 ? 0.7 : 1.14))}`;
        b += `<g transform="${ort(x + 3 * Math.sin(f * 0.3 + i), y)} scale(${r1(s * 100) / 100})">${flaeche(`M${-ra},${-rb}H${ra}V${rb}H${i % 2 ? 26 : -4}L${i % 2 ? 6 : -24},${rb + 34}L${i % 2 ? -14 : -44},${rb}H${-ra}Z`, WEISS, 7)}${strich(t, 9)}</g>`; }
      else if (f < RING + 10) { const u = (f - RING - 2) / 8; let q = ""; for (let j = 0; j < 10; j++) { const w = j * PI2 / 10 + i; q += `M${r1(x + ra * (0.8 + 0.4 * u) * Math.cos(w))},${r1(y + rb * (0.9 + 0.5 * u) * Math.sin(w))}l${r1(40 * (1 - u) * Math.cos(w))},${r1(34 * (1 - u) * Math.sin(w))}`; } b += strich(q, 7, rund); }
    });
    this.blasen.innerHTML = b;
    let q = "";
    if (laeutet) for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const t = ((f - RING) / 9 + j / 3) % 1, rr = 350 + 120 * t; q += `M${r1(cx + s * rr * Math.cos(0.42))},${r1(440 - rr * Math.sin(0.42) * 0.75)}A${r1(rr)},${r1(rr * 0.75)} 0 0 ${s > 0 ? 1 : 0} ${r1(cx + s * rr * Math.cos(0.1))},${r1(440 + rr * 0.1)}`; }
    this.klang.innerHTML = q ? strich(q, 8, rund) : "";
  }
};

/* ---- 399 Mondlandung im Vorgarten -------------------------------------- */
const p49mond = {
  n: 252,
  baue(svg) {
    const G = 868;
    let gras = "", zaun = "", sterne = "";
    for (let x = -30; x < 1960; x += 74) zaun += flaeche(`M${x},${G}V${G - 150}l19,-24l19,24V${G}Z`, WEISS, 5);
    for (let i = 0; i < 26; i++) { const x = 560 + zufall(i) * 800, y = 372 + zufall(i + 40) * 370, r = 7 + 9 * zufall(i + 80); sterne += `<path d="M${r1(x)},${r1(y - r)}L${r1(x + r * 0.3)},${r1(y - r * 0.3)}L${r1(x + r)},${r1(y)}L${r1(x + r * 0.3)},${r1(y + r * 0.3)}L${r1(x)},${r1(y + r)}L${r1(x - r * 0.3)},${r1(y + r * 0.3)}L${r1(x - r)},${r1(y)}L${r1(x - r * 0.3)},${r1(y - r * 0.3)}Z" fill="${INK}"/>`; }
    const krater = (x, y, a, b) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="url(#p49m-r)" stroke="${INK}" stroke-width="5"/><path d="M${x - a},${y}A${a},${b} 0 0 1 ${x + a},${y}" fill="none" stroke="${INK}" stroke-width="9"/>`;
    svg.innerHTML = grundflaeche("p49m-r") + `<g class="kamera">
      ${flaeche(`M-60,${G}V210H400V${G}Z`, WEISS, 7)}${vieleck([[-80, 214], [-80, 60], [330, 60], [450, 214]], "url(#p49m-r)", 7)}${viereck(40, 330, 150, 170, PAPIER, 6)}${strich("M115,330v170M40,415h150", 5)}${viereck(236, 520, 124, G - 520, WEISS, 6)}${kreis(338, 700, 7, INK, 0)}
      ${zaun}${strich(`M-20,${G - 112}H1940M-20,${G - 44}H1940`, 6)}${boden(G)}
      ${strich(`M470,${G}V318M1450,${G}V318`, 12)}${strich("M430,330H510M1410,330H1490", 10)}<g class="leine"></g>
      <g class="laken"></g><g class="sterne">${sterne}</g>
      <g class="rutsche">${flaeche("M568,500L262,846H214L540,470H700V500Z", WEISS, 7)}${strich("M596,500V860M690,500V860M596,560h94M596,622h94M596,684h94M596,746h94M596,806h94", 9)}${strich("M596,470V414H690V470", 8)}</g>
      ${flaeche(`M500,${G + 6}V812Q600,790 700,806T900,800T1120,808T1310,796T1420,812V${G + 6}Z`, PAPIER, 6)}${krater(812, 836, 52, 13)}${krater(1010, 850, 34, 9)}${krater(1240, 832, 62, 15)}${krater(1378, 848, 26, 8)}
      ${viereck(484, G - 14, 954, 40, WEISS, 7)}${strich(`M800,${G - 14}v40M1120,${G - 14}v40`, 5)}
      <g class="fahne"></g><g class="mann"></g><g class="gras"></g><g class="nachbar"></g></g>`;
    for (const q of ["kamera", "leine", "laken", "fahne", "mann", "gras", "nachbar"]) this[q] = svg.querySelector("." + q);
    this.G = G;
  },
  zeige(f) {
    const G = this.G, z = 2.1, k = 1.44 * z, SAND = 834, P = "p49-mond";
    // Kamera: erst dicht am Sand, dann zurück in den Garten
    const u = sanft(anteil(f, 128, 46)), s = Math.pow(2.42, 1 - u), cx = mische(958, 960, u), cy = mische(638, 540, u);
    this.kamera.setAttribute("transform", `translate(960 540) scale(${r1(s * 1000) / 1000}) translate(${r1(-cx)} ${r1(-cy)})`);
    // Bettlaken im leichten Wind
    const w = i => 7 * Math.sin(f * 0.07 + i * 1.3); let saum = ""; const n = 8; for (let i = n; i >= 0; i--) saum += `${i === n ? "L" : " "}${510 + i * 112.5},${r1(826 + w(i))}`;
    this.laken.innerHTML = flaeche(`M510,344Q735,352 960,350T1410,344${saum}Z`, "url(#p49m-r)", 7) + strich([1, 3, 5, 7].map(i => `M${510 + i * 112.5},${r1(822 + w(i))}q${r1(w(i))},-60 ${r1(-w(i))},-120`).join(""), 4) + [530, 740, 960, 1180, 1390].map(x => viereck(x - 8, 326, 16, 40, WEISS, 5)).join("");
    this.leine.innerHTML = strich("M470,330Q960,352 1450,330", 5);
    // Der große Schritt: Leiter hinab, Fahne, Gruß, dann merkt er, dass jemand zusieht
    let x, y, b;
    if (f < 40) { x = 700; y = mische(746, 790, Math.floor(f / 13) / 3 + haus((f % 13) / 13) / 3); b = figur(P, "steht"); }
    else if (f < 62) { const t = anteil(f, 40, 20); x = mische(700, 800, haus(t)); y = mische(790, SAND, t * t) - 60 * Math.sin(t * Math.PI) * 0.4; b = f < 58 ? akt(P, f, [[40, "hebt"]]) : akt(P, f, [[58, "setzt"]]); }
    else if (f < 82) { x = 800 + 170 * anteil(f, 64, 18); y = SAND; b = f < 64 ? akt(P, f, [[58, "setzt"]]) : geht(P, "steigt", x, z); y -= f < 64 ? 0 : 16 * Math.abs(Math.sin((f - 64) / 9 * Math.PI)); }
    else { x = 970; y = SAND; b = akt(P, f, [[82, "pflanzt"], [102, "gruesst"], [206, "merkt"]]); }
    setze(this.mann, "");
    const kopf = f < 102 ? 3 : 0, ky = -84 * k, auf = f >= 102 && f < 206;
    const rucksack = viereck((auf ? -20 : -33) * k, -62 * k, (auf ? 40 : 26) * k, 38 * k, WEISS, 5) + strich(`M${(auf ? -20 : -33) * k},${-50 * k}h${(auf ? 40 : 26) * k}`, 4);
    const helm = `<circle cx="${kopf}" cy="${r1(ky)}" r="${r1(24 * k)}" fill="none" stroke="${INK}" stroke-width="6"/>` + strich(`M${r1(kopf - 17 * k)},${r1(ky - 9 * k)}q${r1(3 * k)},${r1(-7 * k)} ${r1(9 * k)},${r1(-9 * k)}`, 5, rund) + viereck(-15 * k + kopf, -62.5 * k, 30 * k, 5 * k, WEISS, 5);
    this.mann.stand = 0; this.mann.innerHTML = rucksack + `<circle cx="${kopf}" cy="${r1(ky)}" r="${r1(24 * k)}" fill="${WEISS}"/>` + b + viereck(-9 * k + kopf, -46 * k, 18 * k, 11 * k, WEISS, 5) + kreis(-4 * k + kopf, -40.5 * k, 2.4 * k, INK, 0) + strich(`M${1 * k + kopf},${-42 * k}h${5 * k}M${1 * k + kopf},${-39 * k}h${5 * k}`, 3) + helm;
    schiebe(this.mann, x, y);
    // Fahne mit Querstab, wie auf den Bildern
    let F = "";
    {                                                  // von Anfang an in der Hand, dann in den Sand gesteckt
      const steckt = f >= 82, tief = steckt ? 34 * weg(f, 88, 6) - 22 * Math.sin(Math.PI * anteil(f, 82, 6)) : 0, fx = steckt ? 970 + 132 : x + 132, fy = (steckt ? 800 : y - 34) + tief, kipp = f >= 94 && f < 104 ? 5 * Math.sin((f - 94) * 0.9) * (1 - anteil(f, 94, 10)) : 0, ent = weg(f, 90, 12);
      F = `<g transform="${ort(fx, fy, ` rotate(${r1(kipp)})`)}">${strich("M0,0V-330", 8)}${ent > 0 ? strich(`M0,-326h${r1(170 * ent)}`, 7) + flaeche(`M0,-322H${r1(166 * ent)}V-222Q${r1(124 * ent)},-212 ${r1(83 * ent)},-222T0,-222Z`, GRUEN, 6) : viereck(-9, -326, 18, 104, GRUEN, 5)}</g>`;
    }
    // Staub beim Auftreten
    if (f >= 60 && f < 72) { const t = (f - 60) / 12; for (const q of [-1, 1]) for (let i = 0; i < 3; i++) F += kreis(800 + q * (26 + (30 + 26 * i) * haus(t)), SAND - 4 - (10 + 12 * i) * Math.sin(t * Math.PI), (9 - 2 * i) * (1 - t) + 1, WEISS, 4); }
    this.fahne.innerHTML = F;
    // Nachbar mit Mäher: vor ihm hohes Gras, hinter ihm kurzes
    const nx = f < 150 ? 2140 : mische(2140, 1700, anteil(f, 150, 44)), steht = f >= 194, mx = nx - 142;
    let g = ""; for (let i = 0; i < 20; i++) { const X = 1466 + i * 24, h = X < mx - 60 ? 40 + 14 * zufall(i) : 10; g += `M${X},${G}q${i % 2 ? 6 : -6},${r1(-h / 2)} ${i % 2 ? 2 : -2},${r1(-h)}`; }
    this.gras.innerHTML = strich(g, 6, rund);
    const rumpel = steht ? 0 : 3 * Math.sin(f * 1.7);
    this.nachbar.innerHTML = `<g transform="translate(${r1(nx)} ${G})">${steht ? akt("p49-nachbar", f, [[194, "schaut"]]) : geht("p49-nachbar", "maeht", nx, z)}</g><g transform="translate(${r1(mx)} ${r1(G + rumpel)})">${strich(`M30,-52L${steht ? 86 : 88},-172`, 9)}${flaeche("M-82,-22V-60H-40V-92H22V-60H66V-22Z", WEISS, 7)}${strich("M-30,-76h42", 6)}${kreis(-58, -20, 20, WEISS, 7)}${kreis(44, -20, 20, WEISS, 7)}${kreis(-58, -20, 5, INK, 0)}${kreis(44, -20, 5, INK, 0)}</g>`
      + (!steht && f > 150 ? strich([0, 1, 2, 3].map(i => { const t = ((f / 9 + i / 4) % 1); return `M${r1(mx + 70 + 90 * t)},${r1(G - 50 - 60 * Math.sin(t * Math.PI) - i * 6)}l10,-8`; }).join(""), 6, rund) : "");
  }
};

/* ---- 400 Start ohne Besatzung ------------------------------------------ */
const p49start = {
  n: 246,
  baue(svg) {
    const G = this.G = 880;
    svg.innerHTML = grundflaeche("p49s-r") + `<g class="tafel"></g><g class="spur"></g>
      <g class="turm">${strich(`M150,${G}V230M270,${G}V230M150,230H270`, 9)}${strich([0, 1, 2, 3, 4].map(i => `M150,${G - i * 130}L270,${G - 130 - i * 130}M270,${G - i * 130}L150,${G - 130 - i * 130}`).join(""), 5)}</g><g class="arm"></g>
      <g class="rakete"></g>${boden(G)}${flaeche(`M330,${G}l36,-46H674l36,46Z`, WEISS, 7)}<g class="qualm"></g><g class="leute"></g>`;
    for (const q of ["tafel", "spur", "arm", "rakete", "qualm", "leute"]) this[q] = svg.querySelector("." + q);
    this.koerper = flaeche("M-34,-40L-52,0H52L34,-40Z", WEISS, 7) + flaeche("M-88,-150L-170,-60V10L-88,-40Z", "url(#p49s-r)", 7) + flaeche("M88,-150L170,-60V10L88,-40Z", "url(#p49s-r)", 7)
      + flaeche("M-88,-40V-400Q-88,-540 0,-620Q88,-540 88,-400V-40Z", WEISS, 8) + strich("M-88,-400Q0,-380 88,-400M-88,-92H88", 6) + kreis(0, -312, 42, PAPIER, 8) + strich("M0,-620v-44", 8) + viereck(-34, -232, 68, 116, PAPIER, 6) + kreis(20, -172, 5, INK, 0);
  },
  zeige(f) {
    const G = this.G, AN = 56, AB = 80, t = Math.max(f - AB, 0), hoch = 0.24 * t * t, ry = G - 46 - hoch, X = 520;
    // Anzeigetafel: Fortschritt, dann Haken
    const voll = anteil(f, 0, AN), ok = plopp(f, AB + 8, 12);
    let T = viereck(860, 90, 470, 250, WEISS, 8) + strich("M930,90V40M1260,90V40", 8) + flaeche("M944,262L966,226V170Q966,142 990,122Q1014,142 1014,170V226L1036,262H1012V282H968V262Z", WEISS, 6) + kreis(990, 180, 12, PAPIER, 5);
    T += ok ? `<g transform="translate(1190 214) scale(${r1(ok * 100) / 100})">${viereck(-84, -84, 168, 168, GRUEN, 8)}${haken(0, 4, 118, 20)}</g>` : [0, 1, 2, 3].map(i => viereck(1080 + i * 54, 262 - 34 * (i + 1), 38, 34 * (i + 1), voll * 4 > i + 0.5 ? INK : PAPIER, 6)).join("");
    this.tafel.innerHTML = T;
    // Zugangsarm klappt weg, Rakete zittert, steigt
    this.arm.innerHTML = `<g transform="rotate(${r1(-78 * weg(f, 40, 16))} 270 640)">${viereck(270, 626, 158, 28, WEISS, 7)}${strich("M300,626l24,28M350,626l24,28M400,626l20,28", 5)}</g>`;
    const zit = f >= AN && f < AB + 40 ? 3.5 * Math.sin(f * 2.3) : 0;
    let feuer = "";
    if (f >= AN) { const l = Math.min(40 + 170 * weg(f, AN, 24) + 22 * Math.sin(f * 1.9), 44 + hoch), l2 = l * 0.56; feuer = flaeche(`M-46,2Q-70,${r1(l * 0.5)} 0,${r1(l)}Q70,${r1(l * 0.5)} 46,2Z`, "url(#p49s-r)", 7) + flaeche(`M-24,2Q-34,${r1(l2 * 0.5)} 0,${r1(l2)}Q34,${r1(l2 * 0.5)} 24,2Z`, WEISS, 6); }
    zeig(this.rakete, ry > -260); this.rakete.innerHTML = feuer + this.koerper; schiebe(this.rakete, X + zit, ry);
    // Spur am Himmel und der kleine Punkt, der bleibt
    this.spur.innerHTML = "";
    // Qualm auf dem Startplatz
    let q = [];
    if (f >= AN) for (let i = 0; i < 15; i++) {
      const ab = AN + i * 3.2, a = f - ab; if (a < 0) continue;
      const s = i % 2 ? 1 : -1, weit = haus(Math.min(a / 60, 1)), gross = 74 * Math.min(a / 14, 1) * (0.7 + 0.6 * zufall(i)) * (1 - 0.72 * sanft((a - 60) / 90));
      q.push([X + s * (70 + (90 + 220 * zufall(i + 30)) * weit), G - gross * 0.8 - 34 * weit * zufall(i + 60), gross]);
    }
    if (f >= AB) for (let i = 0; i < 12; i++) { const y = G - 60 - i * 84, da = f - AB - Math.sqrt((G - 46 - y + 220) / 0.24); if (da > 0) q.push([X + 24 * Math.sin(i * 2.1) + 0.4 * da * Math.sin(i * 1.3), y, (22 + 30 * haus(Math.min(da / 26, 1))) * (1 - sanft((da - 30) / 60))]); }
    this.qualm.innerHTML = schwaden(q);
    // Besatzung: kommt mit Koffern, bleibt stehen, ruft, sieht auf die Uhr
    const z = 2.1, k = 1.44 * z, HALT = 92, fallen = 104; let L = "";
    [["a", 2010, 1090, 0], ["b", 2230, 1370, 5]].forEach(([w, von, bis, spaet], i) => {
      const n = "p49-crew-" + w, h = HALT + spaet, x = mische(von, bis, anteil(f, 6, h - 6)), ff = f - spaet;
      const b = f < h ? geht(n, "geht", x, z) : akt(n, ff, w === "a" ? [[HALT, "steht"], [HALT + 4, "staunt"], [112, "ruft"], [172, "uhr"]] : [[HALT, "steht"], [HALT + 4, "staunt"], [118, "ruft"], [180, "zuckt"]]);
      const jubel = ff >= 116 && ff < 170 ? huepf((ff - 116) % 18, 0, 11, 34) : 0;
      // Koffer: in der Hand, dann fällt er
      const kf = f < fallen + spaet ? 0 : 1, H = [[-6 * k, -34 * k], [6 * k, -34 * k]], schw = f < h ? 5 * Math.sin(x / (81.5 * z) * PI2) : 0, kx = x + (w === "a" ? 46 : 50), ky = G - 118 + (kf ? 0 : -8), fy = kf ? fall(f, fallen + spaet, 5, -14, 0) : -14;
      const koffer = `<g transform="translate(${r1(kx)} ${r1(ky + fy + 118)}) rotate(${r1(schw)} 0 -110)">${strich("M-22,-96V-114H22V-96", 8)}${viereck(-70, -96, 140, 96, WEISS, 7)}${strich("M-42,-96V0M42,-96V0", 5)}</g>`;
      L += koffer + `<g transform="translate(${r1(x)} ${r1(G - jubel)})">${b}</g>`;
      if (ff >= 116 && ff < 168) L += strich([-0.5, 0, 0.5].map(a => { const e = -2.5 + a * 0.55, r = 96 + 8 * Math.sin(f * 0.5); return `M${r1(x + r * Math.cos(e))},${r1(G - jubel - 84 * k + r * Math.sin(e))}l${r1(38 * Math.cos(e))},${r1(38 * Math.sin(e))}`; }).join(""), 7, rund);
    });
    this.leute.innerHTML = L;
  }
};

/* ---- 415 Seifenblasen und Murmel --------------------------------------- */
/* Was gerade alle haben wollen, jedes Bild um (0, 0), etwa 100 breit */
const MODE = [
  strich("M0,34V50M-14,50H14", 8) + flaeche("M-16,34V18Q-38,4 -38,-16A38,38 0 0 1 38,-16Q38,4 16,18V34Z", WEISS, 7),
  flaeche("M-54,-24H54V24H16L0,8L-16,24H-54Z", WEISS, 7) + viereck(-40, -11, 26, 18, PAPIER, 5) + viereck(14, -11, 26, 18, PAPIER, 5) + strich("M-54,-10H-68M54,-10H68", 7),
  flaeche("M-46,34V-26L-20,2L0,-40L20,2L46,-26V34Z", WEISS, 7) + strich("M-46,18H46", 6),
  flaeche("M0,-54L18,-18V22H-18V-18ZM-18,2L-36,26V38L-18,22ZM18,2L36,26V38L18,22Z", WEISS, 7) + kreis(0, -12, 7, PAPIER, 5),
  strich("M-46,-42V42H48", 8) + strich("M-32,26L-10,4L8,16L42,-34M42,-34H20M42,-34V-12", 8),
  viereck(-38, -30, 76, 60, WEISS, 7) + kreis(-15, -6, 6, INK, 0) + kreis(15, -6, 6, INK, 0) + strich("M-16,14H16M0,-30V-48M-38,-4H-52M38,-4H52", 7),
  flaeche("M0,-46L13,-15L46,-14L20,7L29,40L0,21L-29,40L-20,7L-46,-14L-13,-15Z", WEISS, 7)
];
const p49blasen = {
  n: 246,
  baue(svg) {
    svg.innerHTML = grundflaeche("p49b-r") + `<g class="kamera">${boden(874, -400, 2400)}<g class="fig"></g><g class="blasen"></g><g class="stab"></g><g class="murmel"></g></g>`;
    for (const q of ["kamera", "fig", "blasen", "murmel", "stab"]) this[q] = svg.querySelector("." + q);
    // Beginn, Bild, Ziel, Radius, platzt
    this.B = [[4, 0, 1010, 520, 96, 92], [18, 1, 1330, 330, 124, 108], [33, 2, 860, 210, 104, 140], [48, 4, 1640, 470, 112, 126], [64, 3, 1190, 610, 90, 158], [80, 5, 1560, 190, 116, 174], [96, 6, 1090, 270, 128, 194]];
  },
  zeige(f) {
    const G = 874, z = 2.6, X = 420, P = "p49-blasen", plan = [[0, "pustet"], [104, "schaut"], [140, "schade"], [200, "sieht"]];
    let i = Math.floor(f / 2), b = akt(P, f, plan); setze(this.fig, b); schiebe(this.fig, X, G);
    // Ring in der Hand, mit Haut, solange gepustet wird
    const HD = f < 104 ? hand(P, "pustet", i) : f < 140 ? hand(P, "schaut", (f - 104) / 2) : f < 200 ? hand(P, "schade", (f - 140) / 2) : hand(P, "sieht", (f - 200) / 2);
    const nah = sanft(anteil(f, 200, 30)); this.kamera.setAttribute("transform", `translate(${r1(mische(0, 960 - 620 * 1.5, nah))} ${r1(mische(0, 540 - 630 * 1.5, nah))}) scale(${r1((1 + 0.5 * nah) * 1000) / 1000})`);
    const senk = weg(f, 140, 10), hx = X + HD[1][0], hy = G + HD[1][1], rx = hx + mische(16, 30, senk), ry = hy + mische(-96, 74, senk);
    const wach = f < 104 ? [4, 18, 33, 48, 64, 80, 96].reduce((m, a) => Math.max(m, f >= a - 12 && f < a ? (f - a + 12) / 12 : 0), 0) : 0;
    const faellt = anteil(f, 186, 9);                                           // am Ende lässt sie den Ring fallen
    if (faellt > 0) this.stab.innerHTML = `<g transform="translate(${r1(mische(rx, 236, faellt))} ${r1(mische(ry, G - 9, faellt * faellt))}) rotate(${r1(-200 * faellt)}) scale(1 ${r1((1 - 0.72 * faellt) * 100) / 100})"><circle r="38" fill="none" stroke="${INK}" stroke-width="10"/>${strich("M36,0H112", 10)}</g>`;
    else this.stab.innerHTML = strich(`M${r1(hx)},${r1(hy)}L${r1(rx)},${r1(ry - Math.sign(ry - hy) * 36)}`, 10) + `<circle cx="${r1(rx)}" cy="${r1(ry)}" r="38" fill="none" stroke="${INK}" stroke-width="10"/>` + (wach > 0 ? `<path d="M${r1(rx + 8)},${r1(ry - 32)}Q${r1(rx + 20 + 130 * wach)},${r1(ry)} ${r1(rx + 8)},${r1(ry + 32)}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` : "")
      + (f < 104 ? strich([-1, 0, 1].map(j => { const t = ((f / 12 + (j + 1) / 3) % 1); return `M${r1(X + 78 + 34 * t)},${r1(G - 81 * 1.44 * z + 14 + j * 16)}h16`; }).join(""), 5, rund) : "");
    // Blasen steigen, schillern und platzen
    let B = "";
    for (const [n, [ab, bild, zx, zy, r, platzt]] of this.B.entries()) {
      if (f < ab) continue; const t = f - ab, u = sanft(t / 62), x0 = X + 230, y0 = G - 330;
      const x = mische(x0, zx, u) + 14 * Math.sin(t * 0.09 + n), y = mische(y0, zy, u) - 40 * Math.sin(u * Math.PI) + 12 * Math.sin(t * 0.07 + 2 * n), R = r * (0.35 + 0.65 * haus(Math.min(t / 26, 1)));
      if (f < platzt) {
        const q = 1 + 0.05 * Math.sin(t * 0.32) * Math.max(1 - t / 60, 0.25), dreh = t * 1.6 + n * 40, bogen = (a0, a1, rr) => `M${r1(rr * Math.cos(a0))},${r1(rr * Math.sin(a0))}A${r1(rr)},${r1(rr)} 0 0 1 ${r1(rr * Math.cos(a1))},${r1(rr * Math.sin(a1))}`;
        B += `<g transform="${ort(x, y)} scale(${r1(q * 1000) / 1000} ${r1((2 - q) * 1000) / 1000})"><circle r="${r1(R)}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/><g transform="rotate(${r1(dreh)})"><path d="${bogen(0.2, 1.5, R - 15)}" fill="none" stroke="url(#p49b-r)" stroke-width="16"/><path d="${bogen(3.5, 4.2, R - 15)}" fill="none" stroke="url(#p49b-r)" stroke-width="16"/></g>${strich(bogen(-2.6, -1.9, R - 18), 8, rund)}<g transform="scale(${r1(R / 100 * 100) / 100 * 0.94})">${MODE[bild]}</g></g>`;
      } else if (f < platzt + 9) {
        const p = (f - platzt) / 9; let d = ""; for (let j = 0; j < 14; j++) { const a = j * PI2 / 14, l = 40 * (1 - p), rr = R * (0.92 + 0.5 * haus(p)); d += `M${r1(x + rr * Math.cos(a))},${r1(y + rr * Math.sin(a))}l${r1(l * Math.cos(a))},${r1(l * Math.sin(a))}`; }
        B += strich(d, 7, rund); if (p < 0.4) B += `<g transform="${ort(x, y + 30 * p)} scale(${r1(R / 100 * (1 - p) * 94) / 100})">${MODE[bild]}</g>`;
      }
    }
    this.blasen.innerHTML = B;
    // Die Murmel rollt die ganze Zeit gleich schnell
    const r = 54, bis = 640, mx = f < 204 ? mische(2010, bis, f / 204) : bis, w = -(2010 - mx) / r * 180 / Math.PI;
    let spur = ""; if (f < 204) for (let j = 1; j < 4; j++) spur += `M${r1(mx + 56 + j * 34)},${G - 22 - j * 14}h${46 - 8 * j}`;
    this.murmel.innerHTML = strich(spur, 6, rund) + `<g transform="${ort(mx, G - r - 3)}"><circle r="${r}" fill="${GRUEN}" stroke="${INK}" stroke-width="7"/><g transform="rotate(${r1(w)})">${flaeche(`M-44,-4Q-20,-34 6,-8T44,4Q20,34 -6,8T-44,-4Z`, WEISS, 5)}</g>${strich("M-28,-31Q-16,-41 0,-42", 6, rund)}</g>`
      + (f >= 206 && f < 222 ? strich([0, 1, 2].map(j => { const a = -2.2 + j * 0.62; return `M${r1(bis + 66 * Math.cos(a))},${r1(G - r + 66 * Math.sin(a))}l${r1(24 * Math.cos(a))},${r1(24 * Math.sin(a))}`; }).join(""), 7, rund) : "");
  }
};

/* ---- 422 Kissen um den Rauchmelder ------------------------------------- */
const p49melder = {
  n: 256,
  baue(svg) {
    const G = this.G = 880, D = this.D = 196;
    svg.innerHTML = grundflaeche("p49r-r") + `<rect x="-10" y="-10" width="1940" height="${D + 10}" fill="url(#p49r-r)"/>${strich(`M-20,${D}H1940`, 8)}
      <g class="tuer"></g>${boden(G)}<g class="rauch"></g><g class="leiter"></g><g class="stuhl"></g><g class="melder"></g><g class="ton"></g><g class="fig"></g><g class="kissen"></g>`;
    for (const q of ["tuer", "rauch", "leiter", "stuhl", "melder", "ton", "fig", "kissen"]) this[q] = svg.querySelector("." + q);
    const L = this.L = 900;                                                    // Trittleiter unter dem Melder
    this.leiter.innerHTML = strich(`M${L + 78},${G - 266}L${L + 144},${G}M${L - 60},${G - 266}L${L - 126},${G}`, 10) + strich([0, 1, 2].map(i => `M${L - 112 + i * 18},${G - 58 - i * 74}H${L + 130 - i * 18}`).join(""), 9) + viereck(L - 84, G - 282, 186, 24, WEISS, 7);
    this.stuhl.innerHTML = strich(`M1470,${G - 78}V${G}M1594,${G - 78}V${G}`, 10) + viereck(1452, G - 100, 160, 26, WEISS, 7) + flaeche(`M1590,${G - 100}V${G - 330}h26V${G - 100}Z`, WEISS, 7);
  },
  zeige(f) {
    const G = this.G, D = this.D, L = this.L, z = 2.5, k = 1.44 * z, P = "p49-melder", S = 1526, OBEN = G - 282, sitzY = G - 100 + 21 * k;
    // Figur: hört es piepen, holt die Leiter, bindet das Kissen fest, setzt sich wieder
    let x = S, y = sitzY, b, bei = null;
    if (f < 16) b = figur(P, "sitzt");
    else if (f < 50) b = akt(P, f, [[16, "ohren"]]);
    else if (f < 78) { x = mische(1470, 1060, anteil(f, 50, 28)); y = G; b = geht(P, "steigt", x, z); bei = "traegt"; }
    else if (f < 94) { const t = (f - 78) / 16; x = mische(1060, L + 10, haus(t)); y = mische(G, OBEN, t) - 10 * Math.abs(Math.sin(t * 4 * Math.PI)); b = figur(P, "steigt", f * 1.2 % SPUR[P].steigt.length); bei = "traegt"; }
    else if (f < 130) { x = L + 10; y = OBEN; b = figur(P, "bindet", Math.floor((f - 94) / 5) % 3); }
    else if (f < 142) { const t = (f - 130) / 12; x = mische(L + 10, 1090, t); y = mische(OBEN, G, t * t); b = figur(P, "zurueck", f % SPUR[P].zurueck.length); }
    else if (f < 164) { x = mische(1090, 1470, anteil(f, 142, 22)); y = G; b = geht(P, "zurueck", x, z); }
    else b = akt(P, f, [[164, "ruht"], [212, "schwitzt"]]);
    setze(this.fig, b); schiebe(this.fig, x, y);
    // Melder und sein Ton: höchstens drei Töne je Sekunde
    const zu = weg(f, 100, 12), laut = f < 100 ? 1 : 0.32, takt = f % 12, puls = takt < 5;
    this.melder.innerHTML = `<g transform="translate(${L} ${D})">${flaeche("M-92,4H92L70,48H-70Z", WEISS, 7)}${strich("M-52,28h34M18,28h34", 6)}${kreis(0, 28, 9, puls ? INK : WEISS, 5)}</g>`;
    let t = ""; if (f >= 6 && takt < 9) for (let i = 0; i < 3; i++) { const r = (118 + 46 * i + 5 * takt) * (laut < 1 ? 0.92 : 1); if (laut < 1 && i) break; for (const s of [-1, 1]) { const a0 = 0.16, a1 = laut < 1 ? 0.42 : 0.72; t += `M${r1(L + s * r * Math.cos(a0))},${r1(D + 20 + r * Math.sin(a0))}A${r1(r)},${r1(r)} 0 0 ${s > 0 ? 1 : 0} ${r1(L + s * r * Math.cos(a1))},${r1(D + 20 + r * Math.sin(a1))}`; } }
    this.ton.innerHTML = t ? strich(t, laut < 1 ? 5 : 9, rund) : "";
    // Kissen: liegt am Stuhl, wird getragen, dann um den Melder gebunden
    let K = "";
    const form = (a, h, q) => `M${-a},${-h}Q0,${r1(-h + 16 + q)} ${a},${-h}Q${a - 14},0 ${a},${h}Q0,${r1(h - 16 + q)} ${-a},${h}Q${-a + 14},0 ${-a},${-h}Z`;
    if (f < 50) K = `<g transform="translate(1290 ${G - 62}) rotate(-7)">${flaeche(form(118, 62, 0), GRUEN, 7)}</g>`;
    else if (f < 94) K = `<g transform="translate(${r1(x - 104)} ${r1(y - 53 * k)}) rotate(-4)">${flaeche(form(110, 60, 0), GRUEN, 7)}</g>`;
    else { const q = f < 130 && f > 112 ? 5 * Math.sin((f - 112) * 1.1) : takt < 5 ? 3 : 0, ky = mische(D + 104, D + 64, zu);
      K = `<g transform="translate(${L} ${r1(ky)})">${flaeche(form(152 + q, 58 + q * 0.5, 26 * zu), GRUEN, 7)}` + (f > 112 ? strich("M-58,-46Q-46,8 -62,66M58,-46Q46,8 62,66", 7) + strich("M-6,72q-34,-28 -40,0q8,18 40,0q34,-28 40,0q-8,18 -40,0M-6,74l-18,34M-6,74l20,32", 6) : "") + "</g>"; }
    this.kissen.innerHTML = K;
    const davor = f < 94; if (davor !== this.davor) { this.davor = davor; this.fig[davor ? "after" : "before"](this.kissen); }
    // Tür links: erst ein Spalt, dahinter flackert es, dann zieht Rauch unter der Decke
    const spalt = 0.16 + 0.5 * weg(f, 150, 60), fl = Math.floor(f / 5) % 3, tx = 96, tb = 210, th = 470, ob = G - th;
    let T = viereck(tx, ob, tb, th, "url(#p49r-r)", 8);
    if (f > 120) { const g = 0.35 + 0.65 * weg(f, 120, 70), zunge = (x, h, s) => `<g transform="translate(${x} ${G - 2}) scale(${r1(g * 100) / 100} ${r1(g * h * 100) / 100})">${flaeche(`M-44,0Q-62,-60 ${-20 + s},-104Q${-16 + s},-76 2,-70Q-6,-120 ${22 + s},-164Q${24 + s},-104 44,-74Q56,-34 40,0Z`, WEISS, 7)}</g>`;
      T += zunge(tx + 152, 1 + 0.1 * fl, 6 * fl - 6) + zunge(tx + 104, 0.7 + 0.1 * ((fl + 1) % 3), 8 - 6 * fl); }
    const bl = tb * (1 - spalt * 0.82);
    T += flaeche(`M${tx},${ob}L${r1(tx + bl)},${r1(ob + 46 * spalt)}V${r1(G + 40 * spalt)}L${tx},${G}Z`, WEISS, 8) + kreis(tx + bl - 26, G - 220, 9, INK, 0);
    this.tuer.innerHTML = T;
    let q = [];
    if (f > 128) for (let i = 0; i < 26; i++) {
      const ab = 128 + i * 4.4, a = f - ab; if (a < 0) continue;
      const lauf = a * 9.4, hoch = Math.min(lauf, 210), vor = Math.max(lauf - 170, 0), grenze = 1080 - i * 42, r = (24 + 34 * Math.min(a / 40, 1)) * (0.75 + 0.5 * zufall(i));
      q.push([tx + 150 + 20 * Math.sin(a * 0.1 + i) + Math.min(vor, grenze) + 10 * Math.sin(f * 0.05 + i), Math.max(ob + 60 - hoch, D + r * 0.9 + 8) + 8 * Math.sin(f * 0.06 + 2 * i), r]);
    }
    if (f > 150) for (let j = 0; j < 6; j++) q.push([tx + 150 + 20 * Math.sin(f * 0.09 + j), ob + 60 - ((f * 1.4 + j * 38) % 228), 30 + 6 * Math.sin(j * 2)]);
    this.rauch.innerHTML = schwaden(q);
    if (f > 222) { const u = i => ((f - 222) / 22 + i / 2) % 1; this.fig.stand = 0; this.fig.innerHTML = b + strich([0, 1].map(i => `M${r1(-78 - i * 22)},${r1((-90 + 8 * i) * k + 90 * u(i))}q11,17 0,24q-11,-7 0,-24`).join(""), 5); }
  }
};

/* ---- 423 Feuerwehr ohne Feuer ------------------------------------------ */
const p49wehr = {
  n: 268,
  baue(svg) {
    const G = this.G = 880;
    const fenster = (x, y) => viereck(x, y, 190, 200, PAPIER, 7);
    svg.innerHTML = grundflaeche("p49f-r") + `<defs><clipPath id="p49f-c"><rect x="1494" y="336" width="182" height="192"/></clipPath></defs>
      ${flaeche(`M1130,${G}V230H1790V${G}Z`, WEISS, 8)}${vieleck([[1090, 234], [1210, 90], [1710, 90], [1830, 234]], "url(#p49f-r)", 8)}${fenster(1216, 332)}${fenster(1490, 332)}${strich("M1311,332v200M1216,424h190", 6)}
      ${viereck(1250, 650, 130, G - 650, WEISS, 7)}${kreis(1356, 770, 8, INK, 0)}${viereck(1490, 650, 190, 130, PAPIER, 7)}${strich("M1585,650v130", 6)}
      <g clip-path="url(#p49f-c)"><g class="frau"></g></g>${viereck(1476, 526, 218, 24, WEISS, 7)}${viereck(1202, 526, 218, 24, WEISS, 7)}<g class="feuer"></g>${boden(G)}
      <g class="uhr"></g><g class="schlauch"></g><g class="hydrant">${viereck(58, G - 126, 64, 126, WEISS, 7)}${flaeche(`M50,${G - 126}V${G - 148}H130V${G - 126}Z`, WEISS, 7)}${viereck(76, G - 172, 28, 24, WEISS, 6)}${viereck(120, G - 96, 30, 34, WEISS, 6)}${viereck(46, G - 14, 88, 14, INK, 0)}</g>
      <g class="leute"><g></g><g></g></g><g class="wasser"></g>`;
    for (const q of ["frau", "feuer", "uhr", "schlauch", "leute", "wasser"]) this[q] = svg.querySelector("." + q);
  },
  /* Wasserstrahl als Bogen von (x, y) nach (zx, zy), Scheitel h darüber, zu u Teilen ausgefahren */
  strahl(x, y, zx, zy, h, u, f, b = 30) {
    const P = []; for (let i = 0; i <= 26 * u; i++) { const t = i / 26; P.push([mische(x, zx, t), mische(y, zy, t) - 4 * h * t * (1 - t)]); }
    if (P.length < 2) return "";
    const d = kurve(P); let s = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${b + 12}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${b}" stroke-linecap="round"/>`;
    return s + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-dasharray="34 46" stroke-dashoffset="${r1(-f * 26)}"/>`;
  },
  tropfen(x, y, f, n, weit, hoch) {
    let d = ""; for (let i = 0; i < n; i++) { const t = ((f / 15 + i / n) % 1), w = (zufall(i + 3) * 2 - 1) * weit; d += `M${r1(x + w * t)},${r1(y - 4 * hoch * (0.6 + 0.5 * zufall(i + 50)) * t * (1 - t) + 130 * t * t)}q9,15 0,21q-9,-6 0,-21`; }
    return flaeche(d, WEISS, 5);
  },
  zeige(f) {
    const G = this.G, z = 1.75, k = 1.44 * z, NEU = 138, zwei = f >= NEU, t = f - NEU;
    // Stoppuhr oben links: beim ersten Mal läuft sie voll, beim zweiten bleibt sie früh stehen
    const teil = zwei ? 0.24 * Math.min(anteil(f, NEU + 4, 74), 1) : anteil(f, 4, 104) * (1 - sanft(anteil(f, 118, 19))), ok = zwei ? plopp(f, NEU + 80, 12) : 0, X = 250, Y = 262, R = 122, a = Math.min(teil, 0.9999) * PI2;
    let U = viereck(X - 24, Y - R - 50, 48, 40, WEISS, 7) + `<g transform="rotate(42 ${X} ${Y})">${viereck(X - 16, Y - R - 32, 32, 28, WEISS, 6)}</g>` + kreis(X, Y, R, WEISS, 9);
    if (ok) U += `<g transform="translate(${X} ${Y}) scale(${r1(ok * 100) / 100})">${kreis(0, 0, 96, GRUEN, 7)}${haken(0, 6, 116, 20)}</g>`;
    else { if (teil > 0.004) U += flaeche(`M${X},${Y}V${Y - 88}A88,88 0 ${a > Math.PI ? 1 : 0} 1 ${r1(X + 88 * Math.sin(a))},${r1(Y - 88 * Math.cos(a))}Z`, "url(#p49f-r)", 5); let d = ""; for (let i = 0; i < 12; i++) d += `M${r1(X + 110 * Math.sin(i * PI2 / 12))},${r1(Y - 110 * Math.cos(i * PI2 / 12))}L${r1(X + (i % 3 ? 98 : 90) * Math.sin(i * PI2 / 12))},${r1(Y - (i % 3 ? 98 : 90) * Math.cos(i * PI2 / 12))}`; U += strich(d, 6) + strich(`M${X},${Y}L${r1(X + 92 * Math.sin(a))},${r1(Y - 92 * Math.cos(a))}`, 11, rund) + kreis(X, Y, 11, INK, 0); }
    const klingel = f >= 108 && f < 118 ? 5 * Math.sin(f * 2) : 0; this.uhr.innerHTML = `<g transform="rotate(${r1(klingel)} ${X} ${Y})">${U}</g>`;
    // Frau am Fenster: winkt freundlich, ruft beim zweiten Mal
    const winkt = !zwei ? f > 34 : t > 92;
    this.frau.innerHTML = `<g transform="translate(1585 ${r1(534 + 34 * k)})">${figur("p49-fenster", !zwei && f <= 34 ? "schaut" : winkt ? "winkt" : "ruft", Math.floor(f / 7) % 2)}</g>`;
    // Feuer nur beim zweiten Mal, und nur klein
    let F = "";
    if (zwei) { const g = plopp(f, NEU + 2, 10) * (1 - weg(f, NEU + 62, 16)), s = Math.floor(f / 4) % 3; if (g > 0.02) F += `<g transform="translate(1311 528) scale(${r1(g * 100) / 100} ${r1(g * (1 + 0.08 * s) * 100) / 100})">${flaeche(`M-52,0Q-78,-60 ${-30 + 5 * s},-112Q-24,-84 -4,-80Q-16,-130 ${20 - 5 * s},-172Q22,-116 50,-84Q70,-42 48,0Z`, WEISS, 7)}${flaeche(`M-20,0Q-32,-28 ${-4 + 3 * s},-62Q26,-34 20,0Z`, "url(#p49f-r)", 5)}</g>`;
      if (t > 66 && t < 118) { const l = []; for (let i = 0; i < 6; i++) { const q = t - 66 - i * 5; if (q > 0) l.push([1311 + 22 * Math.sin(q * 0.12 + i), 500 - q * 5.4, 30 * Math.min(q / 8, 1) * (1 - sanft((q - 16) / 24))]); } F += schwaden(l, 6); } }
    this.feuer.innerHTML = F;
    // Zwei Leute: a an der Spritze, b dahinter
    const eins = [[54, 800, 0], [60, 560, 4]], zw = [[36, 800, 0], [40, 600, 2]], KNALL = 84, HEIM = 118; const ort2 = [];
    ["a", "b"].forEach((w, i) => {
      const n = "p49-wehr-" + w, g = this.leute.children[i]; let x, b, y = G;
      if (!zwei) { const [an, ziel, sp] = eins[i], ab = 4 + sp * 2; x = mische(300 - i * 110, ziel, anteil(f, ab, an - ab));
        b = f >= HEIM ? "" : f < an ? geht(n, "rennt", x, z) : akt(n, f, [[an, "haelt"], [an + 10, "wundert"], [KNALL, "nass"]]); if (f > ab && f < an) y -= 10 * Math.abs(Math.sin(x / (81.5 * z) * PI2));
        if (f >= KNALL && f < KNALL + 14) { x -= 40 * haus(anteil(f, KNALL, 10)); y -= huepf(f, KNALL, 10, 40); } else if (f >= KNALL + 14) x -= 40;
        if (f >= HEIM) { x = mische(x, 300 - i * 110, anteil(f, HEIM, NEU - HEIM)); b = geht(n, "eilt", 2000 - x, z); y -= 12 * Math.abs(Math.sin(x / (81.5 * z) * PI2)); } }
      else { const [an, ziel] = zw[i], ab = 4 + i * 3; x = mische(300 - i * 110, ziel, anteil(t, ab, an - ab)); b = t < an ? geht(n, "rennt", x, z) : t < 84 + 5 * i ? akt(n, f, [[NEU + an, "haelt"]]) : akt(n, f, [[NEU + 84 + 5 * i, "froh"]]);
        if (t > ab && t < an) y -= 16 * Math.abs(Math.sin(x / (81.5 * z) * PI2)); }
      ort2.push([x, y]); setze(g, b); schiebe(g, x, y);
    });
    // Schlauch vom Hydranten zur Spritze; beim ersten Mal sitzt ein Knoten darin
    const [ax, ay] = ort2[0], [bx, by] = ort2[1], fertigAb = zwei && t >= 84, hy = ay - (fertigAb ? 8 : 47 * k), sx = ax + (fertigAb ? 60 : 26 * k), druck = zwei ? weg(t, 42, 8) : weg(f, 64, 20) * (1 - weg(f, HEIM, 10)), liegt = !zwei && f >= KNALL && f < HEIM;
    const knotenX = 330, beule = !zwei && f > 64 && f < KNALL ? 1 + 0.9 * anteil(f, 64, KNALL - 64) + 0.05 * Math.sin(f * 2.2) : 1;
    const lang = bx - 150, P = [[150, G - 80], [150 + 0.25 * lang, G - 26], [150 + 0.72 * lang, G - 12], [bx + 14 * k, by - (liegt ? 16 : fertigAb ? 10 : 44 * k)]];
    if (liegt) P.push([ax - 60, G - 14], [ax + 90, G - 26]); else P.push([sx, hy]);
    const d = kurve(P), dick = 20 + 6 * druck;
    let S = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${r1(dick + 12)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="${r1(dick)}" stroke-linecap="round"/>`;
    if (!zwei && f > 34 && f < HEIM + 10) {                                                       // der Knoten: drei Schlingen, dahinter staut es sich
      const g = weg(f, 34, 14) * (1 - weg(f, HEIM, 10)), o = (q, w) => `<path d="M-90,0C-30,0 40,-10 44,-58C46,-96 -34,-98 -34,-54C-34,-14 30,6 60,-22C86,-48 40,-84 6,-62C-24,-40 20,0 96,0" fill="none" stroke="${q}" stroke-width="${r1(w)}" stroke-linecap="round"/>`;
      S += `<g transform="translate(${knotenX} ${G - 16}) scale(${r1((0.4 + 0.6 * g) * 100) / 100})">${o(INK, dick + 12)}${o(WEISS, dick)}</g>`;
      if (f > 64 && f < KNALL) S += `<ellipse cx="${knotenX - 86}" cy="${G - 34}" rx="${r1(34 * beule)}" ry="${r1(28 * beule)}" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>` + strich(`M${knotenX - 86 - 40 * beule},${r1(G - 40 - 30 * beule)}l-14,-14M${knotenX - 86},${r1(G - 46 - 30 * beule)}v-20M${knotenX - 86 + 38 * beule},${r1(G - 40 - 30 * beule)}l14,-14`, 6, rund);
    }
    if (!fertigAb && !liegt) S += `<g transform="translate(${r1(sx)} ${r1(hy)}) rotate(${zwei && t > 40 ? -34 : -12})">${flaeche("M-26,-17L46,-10V10L-26,17Z", WEISS, 7)}${viereck(44, -13, 14, 26, INK, 0)}</g>`;
    this.schlauch.innerHTML = S;
    // Wasser
    let N = "";
    if (!zwei) {
      if (f > 58 && f < KNALL) N += flaeche(`M${r1(sx + 52)},${r1(hy + 6 + ((f * 7) % 90))}q9,15 0,21q-9,-6 0,-21`, WEISS, 5);
      if (f >= KNALL && f < HEIM) { const u = anteil(f, KNALL, 7), aus = 1 - anteil(f, 110, 8); N += this.strahl(knotenX - 86, G - 50, 720, G - 300, 330, u, f, 34 * Math.max(aus, 0.2)) + (u >= 1 ? this.tropfen(700, G - 330, f, 12, 190, 130) + this.tropfen(500, G - 300, f + 7, 7, 120, 110) : ""); }
      const nass = weg(f, 92, 24) * (1 - weg(f, 120, 18)); if (nass > 0.05) N += `<ellipse cx="640" cy="${G + 24}" rx="${r1(300 * nass)}" ry="${r1(22 * nass)}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
    } else if (t >= 48 && t < 84) {
      const u = anteil(t, 48, 8), rest = 1 - anteil(t, 78, 6); N += this.strahl(sx + 48, hy - 34, 1311, 470, 190, u, f, 30 * Math.max(rest, 0.1)) + (u >= 1 ? this.tropfen(1311, 450, f, 9, 130, 90) : "");
    }
    this.wasser.innerHTML = N;
  }
};

/* ---- 424 Rettungsring hinter Glas -------------------------------------- */
const p49ring = {
  n: 268,
  baue(svg) {
    const K = this.K = 706, X = this.X = 700;                                       // Kaimauer oben, Mitte des Kastens
    svg.innerHTML = grundflaeche("p49g-r") + `${strich("M1180,520H1940", 5)}${flaeche("M1560,518l26,-66h60l22,-30h66v30h50l26,66Z", WEISS, 6)}<g class="schwimmer"></g><g class="wasser"></g>
      ${flaeche(`M-20,${K}H1160V1100H-20Z`, WEISS, 8)}${flaeche(`M-20,${K}H1184V${K + 40}H-20Z`, WEISS, 8)}${strich(`M-20,${K + 128}H1160M-20,${K + 216}H1160M-20,${K + 304}H1160M180,${K + 40}v88M560,${K + 40}v88M940,${K + 40}v88M360,${K + 128}v88M750,${K + 128}v88M1040,${K + 128}v88M180,${K + 216}v88M560,${K + 216}v88M940,${K + 216}v88`, 4)}
      <g class="leiter">${strich(`M1172,${K - 60}V${K + 250}M1236,${K - 60}V${K + 250}M1172,${K - 60}q0,-34 -40,-34M1236,${K - 60}q0,-34 -40,-34h-64v34`, 9)}${strich([0, 1, 2, 3, 4].map(i => `M1172,${K + 10 + i * 54}h64`).join(""), 9)}</g>
      ${viereck(X - 13, K - 420, 26, 420, WEISS, 7)}<g class="kasten"></g><clipPath id="p49g-c"><rect x="0" y="-40" width="1920" height="842"/></clipPath><g class="nass"></g><g class="fig"></g>`;
    for (const q of ["schwimmer", "wasser", "kasten", "nass", "fig"]) this[q] = svg.querySelector("." + q);
    const teil = (a0, a1, ra, ri) => `M${r1(ra * Math.cos(a0))},${r1(ra * Math.sin(a0))}A${ra},${ra} 0 0 1 ${r1(ra * Math.cos(a1))},${r1(ra * Math.sin(a1))}L${r1(ri * Math.cos(a1))},${r1(ri * Math.sin(a1))}A${ri},${ri} 0 0 0 ${r1(ri * Math.cos(a0))},${r1(ri * Math.sin(a0))}Z`;
    let ring = `<circle r="92" fill="${GRUEN}" stroke="${INK}" stroke-width="7"/>`; for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; ring += flaeche(teil(a - 0.28, a + 0.28, 92, 46), WEISS, 6); } ring += kreis(0, 0, 46, PAPIER, 7);
    this.ring = ring;
    // Schild: Schlüssel, Rathaus, Uhrzeit
    this.schild = viereck(-150, 0, 300, 96, WEISS, 7) + kreis(-112, 48, 17, WEISS, 7) + strich("M-95,48H-56M-66,48V64M-78,48V60", 7) + strich("M-42,48h20m-9,-9l9,9l-9,9", 6)
      + flaeche("M-12,76V46L24,22L60,46V76Z", WEISS, 6) + strich("M2,76V52M24,76V52M46,76V52M-18,76H66", 6) + kreis(112, 48, 28, WEISS, 6) + strich("M112,48V30M112,48L124,55", 6, rund);
  },
  zeige(f) {
    const K = this.K, X = this.X, z = 2.2, k = 1.44 * z, WL = 838, P = "p49-ring", N = "p49-nass";
    // Kasten: er rappelt, das Schloss hält
    const zug = f >= 44 && f < 98 ? 1 : 0, ruck = zug ? 5 * Math.max(Math.sin((f - 44) * 0.7), 0) : 0;
    this.kasten.innerHTML = `<g transform="translate(${r1(X - ruck)} ${K - 330}) rotate(${r1(-ruck * 0.5)})">${viereck(-128, -122, 256, 244, PAPIER, 10)}${this.ring}${strich("M-100,-40L-46,-96M-100,-4L-10,-96M54,96L102,46", 6, rund)}</g><g transform="translate(${r1(X - 118 - ruck)} ${K - 318}) rotate(${r1(ruck * 5)})">${strich("M-14,6V-14a14,14 0 0 1 28,0V6", 8)}${viereck(-24, 2, 48, 42, INK, 0)}${kreis(0, 20, 6, WEISS, 0)}</g><g transform="translate(${X} ${K - 190})">${this.schild}</g>`;
    // Am Kai: rennen, ziehen, lesen, Schulterzucken
    let x = 470, b;
    if (f < 40) { x = mische(-140, 470, anteil(f, 2, 38)); b = geht(P, "rennt", x, z); }
    else b = akt(P, f, [[40, "zieht"], [100, "liest"], [146, "dreht"]]);
    if (f >= 144) x -= 56 * haus(anteil(f, 144, 9));
    const zuck = zug ? -ruck * 1.6 : 0; setze(this.fig, b); schiebe(this.fig, x + zuck, K - (f < 40 ? 12 * Math.abs(Math.sin(x / (81.5 * z) * PI2)) : huepf(f, 144, 9, 20)));
    // Im Wasser: rufen, selbst losschwimmen, die Leiter hinauf, abtropfen
    let sx, sy, s = 1, sb, trocken = false;
    const wip = 9 * Math.sin(f * 0.16);
    if (f < 108) { sx = 1560; sy = WL + 52 * k + wip; sb = figur(N, "ruft", Math.floor(f / 7) % 2); s = -1; }
    else if (f < 160) { sx = mische(1560, 1236, haus(anteil(f, 108, 52))); sy = WL + 56 * k + wip; sb = figur(N, "schwimmt", Math.floor(f / 8) % 2); s = -1; }
    else if (f < 195) {                                  // Sprosse für Sprosse, die Hände wechseln an den Holmen
      const n = Math.floor((f - 160) / 7), t = (f - 160) % 7, L = [WL + 56 * k + wip * (1 - anteil(f, 160, 7)), K + 226, K + 172, K + 118, K + 64, K + 10];
      sx = mische(1236, 1250, anteil(f, 160, 7)); sy = mische(L[n], L[n + 1], haus(t / 7)); sb = figur(N, "klettert", (n % 2) * 4 + Math.min(t / 1.5, 3)); s = -1; trocken = n > 0; }
    else if (f < 219) { sx = mische(1250, 990, anteil(f, 195, 24)); sy = mische(K + 10, K, anteil(f, 195, 5)); sb = geht(N, "geht", 1250 - sx, z); s = -1; trocken = true; }
    else { sx = 990; sy = K; sb = akt(N, f, [[219, "steht"]]); s = -1; trocken = true; }
    const S = `<g transform="translate(${r1(sx)} ${r1(sy)}) scale(${s} 1)">${sb}</g>`;
    // Unter der Wasserlinie bleibt er hinter den Wellen, darüber liegt er vor der Leiter
    this.schwimmer.innerHTML = f < 195 ? S : "";
    let T = f >= 108 ? (f < 195 ? `<g clip-path="url(#p49g-c)">${S}</g>` : S) : "";
    if (trocken) { for (let i = 0; i < 5; i++) { const u = ((f / 16 + i / 5) % 1); T += flaeche(`M${r1(sx - 46 + i * 23)},${r1(sy - (62 - 9 * (i % 3)) * k * (1 - u) - 14)}q8,13 0,19q-8,-6 0,-19`, WEISS, 5); } if (f > 219) T = `<ellipse cx="${r1(sx)}" cy="${K + 8}" rx="${r1(96 * weg(f, 219, 30))}" ry="${r1(9 * weg(f, 219, 30))}" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + T; }
    this.nass.innerHTML = T;
    if (f < 104 && f % 28 < 18) this.schwimmer.innerHTML += strich([-0.55, 0, 0.55].map(a => { const e = -Math.PI * 0.72 + a * 0.6; return `M${r1(sx + 118 * Math.cos(e))},${r1(sy - 84 * k + 118 * Math.sin(e))}l${r1(40 * Math.cos(e))},${r1(40 * Math.sin(e))}`; }).join(""), 7, rund);
    // Wasser: Fläche mit Wellen, vor dem Schwimmer
    const welle = (y, h, l, ph) => { let d = `M1100,${y}`; for (let q = 0; q < 14; q++) d += `q${l / 4},${-h} ${l / 2},0t${l / 2},0`; return `<g transform="translate(${r1(-((f * ph) % l))} ${r1(3 * Math.sin(f * 0.1 + y))})">${flaeche(d + `V1120H1100Z`, WEISS, 6)}</g>`; };
    this.wasser.innerHTML = welle(WL, 20, 128, 0.8) + welle(WL + 74, 16, 160, -0.6 + 1.2) + welle(WL + 150, 14, 190, 0.4);
  }
};

Object.assign(EFFEKTE, { p49koffer, p49post, p49leine, p49uhr, p49mond, p49start, p49blasen, p49melder, p49wehr, p49ring });
}
