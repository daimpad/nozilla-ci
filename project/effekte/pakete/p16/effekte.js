/* Paket 16: Licht und Maske. Bauweise siehe pipeline/LIESMICH.md.
   Alle Effekte nehmen eine beliebige Szene. Was nur in der Musterszene spielt (Posen der Figur), steht hinter „eigen“. */
"use strict";
{
const strich = (w = 3.8) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
/* Dunkelheit: Tinte mit feinen Papierpunkten, damit die Fläche nicht als Loch wirkt */
const DUNKEL = id => `<pattern id="${id}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10"/><circle cx="5" cy="5" r=".9" fill="${PAPIER}"/></pattern>`;
/* offenes Raster aus Tintenpunkten, das Bild darunter bleibt zu sehen */
const PUNKTE = (id, r, w = 6) => `<pattern id="${id}" width="${w}" height="${w}" patternUnits="userSpaceOnUse"><circle cx="${w / 2}" cy="${w / 2}" r="${r}"/></pattern>`;
const GANZ = `M-40,-40H${W + 40}V${H + 40}H-40Z`;
const kreis = (x, y, r) => `M${r1(x - r)},${r1(y)}a${r1(r)},${r1(r)} 0 1 0 ${r1(2 * r)},0a${r1(r)},${r1(r)} 0 1 0 ${r1(-2 * r)},0Z`;
/* Rahmen eines Dings im Bild: Mitte, Breite, Höhe */
const ort = (g, id) => {
  const b = viele(g, id).map(d => d.getBBox()), [ox, oy] = versatz(weltIn(g)), x0 = Math.min(...b.map(q => q.x)), y0 = Math.min(...b.map(q => q.y));
  const b1 = Math.max(...b.map(q => q.x + q.width)) - x0, h = Math.max(...b.map(q => q.y + q.height)) - y0;
  return { x: x0 + b1 / 2 + ox, y: y0 + h / 2 + oy, b: b1, h };
};
/* Pose einer Figur: tauscht nur das Bild in ihrer verschobenen Gruppe */
const pose = (g, id, svg) => { const t = ding(g, id).firstElementChild; if (t.pose !== svg) { t.innerHTML = svg; t.pose = svg; } };
const reihe = (liste, t) => liste[Math.min(Math.max(Math.floor(t), 0), liste.length - 1)];
/* Szene ohne ihren Rand, damit sie beim Bewegen nicht abgeschnitten wirkt */
const inhalt = g => [...weltIn(g).querySelectorAll(":scope > [data-id]")];
/* alle Farben eines Dings durch eine ersetzen */
const einfarbig = (svg, farbe) => svg.replace(/(fill|stroke)="(?!none)[^"]*"/g, `$1="${farbe}"`);
/* Schwarz wie einfarbig, aber die inneren Kanten bleiben als weiße Schnittlinien: für große Dinge, deren Umriss allein zu wenig sagt */
const scherenschnitt = svg => svg.replace(/fill="(?!none)[^"]*"/g, `fill="${INK}"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${WEISS}"`);
/* konvexe Hülle */
function huelle(p) {
  p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const k = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const halb = q => { const s = []; for (const x of q) { while (s.length > 1 && k(s[s.length - 2], s[s.length - 1], x) <= 0) s.pop(); s.push(x); } s.pop(); return s; };
  return [...halb(p), ...halb([...p].reverse())];
}

/* ---- 145 Taschenlampe --------------------------------------------------- */
const taschenlampe = {
  n: 220, vorlage: { bild: "p16-keller", motive: ["regal1", "karton2", "schrank", "a"] },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild;
    const K = [48, 0, 76], rippen = [0, 1, 2].map(i => `M${-132 - i * 16},-52V52`).join("");
    svg.innerHTML = `<g>${szene(o.bild, "p16t")}</g><defs>${DUNKEL("p16t-d")}${PUNKTE("p16t-p", 2.3)}${RASTER("p16t-r")}</defs>
      <g class="nacht"><path class="d" fill="url(#p16t-d)" fill-rule="evenodd"/><path class="k" fill="url(#p16t-p)" fill-rule="evenodd"/><g class="augen" fill="${PAPIER}"></g></g>
      <g class="lampe"><polygon points="0,-80 -34,-80 -120,-52 -760,-52 -760,52 -120,52 -34,80 0,80" fill="${WEISS}"${strich(7)}/><polygon points="-34,80 -120,52 -760,52 -760,22 -120,22 -34,38 0,38 0,80" fill="url(#p16t-r)"/><path d="M-34,-80V80M-120,-52V52${rippen}" fill="none"${strich(5)}/><rect x="-270" y="-24" width="70" height="26" fill="${WEISS}"${strich(5)}/>
        ${[0, 1, 2, 3].map(i => glied([[-330 - i * 54, 58], [-322 - i * 54, -34 + i * 4]], 44)).join("")}</g>`;
    this.g = svg.firstElementChild; this.nacht = svg.querySelector(".nacht"); this.lampe = svg.querySelector(".lampe");
    this.o = o.motive.map(id => ort(this.g, id));
    this.id = o.motive[o.motive.length - 1];
    if (this.eigen) { const q = ding(this.g, "a").firstElementChild; this.ruhe = q.innerHTML; q.pose = this.ruhe; this.P = SPUR["p16-lampe"]; }
    // Augen, die im Dunkeln blinzeln: nur in der Musterszene, an der Stelle des Gesichts
    const z = this.o[this.o.length - 1]; this.aug = [z.x, z.y - z.h * 0.355, z.h * 0.066];
  },
  zeige(f) {
    const AN = 26, N = this.o.length, TAKT = 40, aus = f >= 10 && f < 206;
    this.nacht.style.display = aus ? "" : "none";
    // Weg des Lichts: von Ding zu Ding, mit ruhiger Hand
    let x = 1240, y = 880, r = 120;
    this.o.forEach((q, i) => { const u = weg(f, AN + i * TAKT, 22), R = Math.min(Math.max(Math.hypot(q.b, q.h) * 0.52, 130), 260); x = mische(x, q.x, u); y = mische(y, q.y, u); r = mische(r, R, u); });
    const ruck = f >= AN + 22 && f < 200 ? 1 : 0; x += ruck * 7 * Math.sin(f * 0.21); y += ruck * 5 * Math.sin(f * 0.33 + 1);
    const da = weg(f, 12, 14) - weg(f, 200, 14), lx = 1330 + (x - 960) * 0.22, ly = 880 + 420 * (1 - da), a = Math.atan2(y - ly, x - lx), c = Math.cos(a), s = Math.sin(a);
    this.lampe.style.display = da > 0.01 ? "" : "none";
    this.lampe.setAttribute("transform", `translate(${r1(lx)} ${r1(ly)}) rotate(${r1(a * 180 / Math.PI)})`);
    if (this.eigen) {
      const t = f - (AN + (N - 1) * TAKT + 14);
      pose(this.g, "a", f < 10 || f >= 206 ? this.ruhe : t >= 0 ? reihe(this.P.schreck, t) : this.P.steht[0]);
    }
    if (!aus) return;
    const an = f >= AN, spitz = [[lx - s * -76, ly + c * -76], [lx - s * 76, ly + c * 76]], punkte = [];
    for (let i = 0; i < 40; i++) { const w = i * PI2 / 40; punkte.push([x + r * Math.cos(w), y + r * Math.sin(w)]); }
    const kegel = "M" + ecken(huelle([...spitz, ...punkte])) + "Z", loch = kreis(x, y, r);
    this.nacht.children[0].setAttribute("d", GANZ + (an ? kegel : ""));
    this.nacht.children[1].setAttribute("d", an ? kegel + loch : "");
    const [ax, ay, ar] = this.aug, zu = f % 34 < 4 || Math.hypot(ax - x, ay - y) < r + 20, blick = ar * 0.35 * Math.sign(x - ax) * Math.min(Math.abs(x - ax) / 200, 1);
    this.nacht.children[2].innerHTML = !this.eigen || zu || !an ? "" : [-1, 1].map(q => `<circle cx="${r1(ax + q * ar * 0.95)}" cy="${r1(ay)}" r="${r1(ar * 0.62)}"/><circle cx="${r1(ax + q * ar * 0.95 + blick)}" cy="${r1(ay)}" r="${r1(ar * 0.3)}" fill="${INK}"/>`).join("");
  }
};

/* ---- 146 Schattentheater ------------------------------------------------ */
const schatten = {
  n: 220, vorlage: { bild: "p16-platz", motiv: "a" },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild; this.motiv = o.motiv;
    const T = [90, 1830];
    svg.innerHTML = `<g>${szene(o.bild, "p16s")}</g><defs>${RASTER("p16s-r")}<clipPath id="p16s-c"><rect x="${T[0]}" y="-20" width="${T[1] - T[0]}" height="0"/></clipPath></defs>
      <g class="tuch"><g clip-path="url(#p16s-c)"><rect x="${T[0]}" y="-20" width="${T[1] - T[0]}" height="1100" fill="url(#p16s-r)"/><ellipse cx="960" cy="470" rx="900" ry="620" fill="${WEISS}"/><g class="w"></g></g>
      <path class="r"${strich(6)} fill="none"/><g class="s"><rect x="${T[0] - 34}" y="-15" width="${T[1] - T[0] + 68}" height="30" fill="${WEISS}"${strich(6)}/><rect x="${T[0] - 34}" y="1" width="${T[1] - T[0] + 68}" height="14"/></g></g>`;
    this.g = svg.firstElementChild; this.tuch = svg.querySelector(".tuch"); this.c = svg.querySelector("#p16s-c rect"); this.r = svg.querySelector(".r"); this.s = svg.querySelector(".s");
    const w = svg.querySelector(".w"), [ox, oy] = versatz(weltIn(this.g)); w.setAttribute("transform", `translate(${ox} ${oy})`);
    // Jede Gruppe wird eine Figur aus Pappe an einem Stab; ein weißer Saum trennt, was sich auf fremden Szenen überdeckt
    this.p = inhalt(this.g).map((d, i) => {
      const b = d.getBBox(), e = neu(w, `<rect x="${r1(b.x + b.width / 2 - 4)}" y="${r1(b.y + b.height * 0.8)}" width="8" height="1100"/>${this.eigen ? "" : `<g>${einfarbig(d.innerHTML, WEISS).replace(/stroke-width="([^"]*)"/g, (_, w) => `stroke-width="${+w + 11}"`)}</g>`}<g>${b.width * b.height > 200000 && !/^[a-z]$/.test(d.dataset.id) ? scherenschnitt(d.innerHTML) : einfarbig(d.innerHTML, INK)}</g>`);
      return { e, id: d.dataset.id, x: b.x + b.width / 2, y: b.y + b.height, h: b.height, i };
    });
    this.P = this.eigen && Object.fromEntries(Object.entries(SPUR["p16-streit"]).map(([k, q]) => [k, q.map(x => einfarbig(x, INK))]));
  },
  zeige(f) {
    const u = weg(f, 12, 34) - weg(f, 178, 28), y = -40 + 1000 * u;
    this.tuch.style.display = u > 0.002 ? "" : "none";
    this.c.setAttribute("height", r1(Math.max(y + 20, 0)));
    this.r.setAttribute("d", `M90,-20V${r1(y)}M1830,-20V${r1(y)}`);
    this.s.setAttribute("transform", `translate(0 ${r1(y)})`);
    const gross = weg(f, 86, 26) - weg(f, 148, 16);
    for (const p of this.p) {
      const held = p.id === this.motiv, spielt = anteil(f, 40, 12) * (1 - anteil(f, 164, 12));
      let g = 1, dx = 0, dy = -7 * Math.abs(Math.sin(f * 0.13 + p.i * 1.7)) * spielt, w = 1.6 * Math.sin(f * 0.11 + p.i * 2.1) * spielt;
      if (held) { g = 1 + 0.95 * gross; w += 9 * gross; dy *= 1 - gross; }
      else { const na = Math.max(0, 1 - Math.abs(p.x - (this.held?.x ?? 0)) / 700); dx = gross * na * 40 * Math.sign(p.x - (this.held?.x ?? 0)) + gross * na * 3.5 * Math.sin(f * 2.1 + p.i); }
      if (held) this.held = p;
      p.e.setAttribute("transform", `translate(${r1(p.x + dx)} ${r1(p.y + dy)}) rotate(${r1(w)}) scale(${g.toFixed(3)}) translate(${r1(-p.x)} ${r1(-p.y)})`);
      if (held) p.e.parentNode.append(p.e);
      if (this.eigen && (held || p.id === "b")) {
        const t = f < 148 ? (f - 84) / 2 : 5 - (f - 148) / 2, s = held ? (f > 50 && f < 80 ? reihe(this.P.redet, f < 68 ? (f - 50) / 2 : 5 - (f - 68) / 2) : t < 0 ? this.P.a[0] : reihe(this.P.droht, t)) : t < 1 ? this.P.b[0] : reihe(this.P.duckt, t - 1);
        const q = p.e.lastElementChild.firstElementChild; if (q.pose !== s) { q.innerHTML = s; q.pose = s; }
      }
    }
  }
};

/* ---- 147 Scheinwerfer --------------------------------------------------- */
const scheinwerfer = {
  n: 220, vorlage: { bild: "p16-schau", motive: ["schrank", "akten", "karton", "regal", "a", "truhe"] },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild;
    const s = szene(o.bild, "p16w"), n = szene(o.bild, "p16w2");
    svg.innerHTML = `<g>${s}</g><defs><clipPath id="p16w-c"><path clip-rule="evenodd"/></clipPath><pattern id="p16w-p" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.7" fill="${PAPIER}"/></pattern></defs>
      <g class="n"><g clip-path="url(#p16w-c)"><g>${umgekehrt(n)}</g></g><path class="k" fill="url(#p16w-p)"/><path class="l" fill="${WEISS}" stroke="${PAPIER}" stroke-width="5"/></g>`;
    this.g = svg.firstElementChild; this.n2 = svg.querySelector(".n"); this.c = svg.querySelector("#p16w-c path"); this.k = svg.querySelector(".k"); this.l = svg.querySelector(".l");
    this.o = o.motive.map(id => { const q = ort(this.g, id); return { ...q, r: Math.min(Math.max(Math.hypot(q.b, q.h) / 2 + 26, 110), 300) }; });
    if (this.eigen) {
      this.P = SPUR["p16-schau"]; this.ruhe = this.P.steht[0];
      this.truhe = [ding(this.g, "truhe"), ding(this.n2, "truhe")]; const zu = document.createElementNS(NS, "g"); zu.innerHTML = szene("p16-schau-zu", "p16w"); const t = ding(zu, "truhe").innerHTML;
      this.t = this.truhe.map((d, i) => ({ d, auf: d.innerHTML, zu: i ? umgekehrt(t) : t }));
    }
  },
  zeige(f) {
    const AN = 18, TAKT = [16, 16, 16, 16, 34], start = [AN]; TAKT.forEach(t => start.push(start[start.length - 1] + t));
    const N = this.o.length, ab = start.slice(0, N), dunkel = f >= 10 && f < 206; let i = 0;
    for (let k = 0; k < N; k++) if (f >= ab[k]) i = k;
    const q = this.o[i], p = this.o[Math.max(i - 1, 0)], u = i ? weg(f, ab[i], 5) : 1, x = mische(p.x, q.x, u), y = mische(p.y, q.y, u);
    const letzt = i === N - 1, r = mische(p.r, q.r, u) * (letzt ? 1 + 0.05 * Math.sin((f - ab[i]) * 0.22) * Math.max(0, 1 - (f - ab[i]) / 60) : 1), an = f >= AN;
    this.n2.style.display = dunkel ? "" : "none";
    if (this.eigen) {
      const t = f - ab[4] - 5, z = f - ab[4] - 19, auf = f >= ab[5] + 14 && dunkel;
      const s = !dunkel || t < 0 ? this.ruhe : z < 0 ? reihe(this.P.schreck, t) : reihe(this.P.zeigt, z / 1.5);
      pose(this.g, "a", s); const h = ding(this.n2, "a").firstElementChild; if (h.pose !== s) { h.innerHTML = umgekehrt(s); h.pose = s; }
      this.t.forEach(q => { const w = auf ? q.auf : q.zu; if (q.w !== w) { q.d.innerHTML = w; q.w = w; } });
    }
    if (!dunkel) return;
    const L = [960, -70], a = Math.atan2(y - L[1], x - L[0]), w = Math.hypot(x - L[0], y - L[1]), b = Math.asin(Math.min(r / w, 0.98)), l = Math.sqrt(Math.max(w * w - r * r, 1)), P = d => [L[0] + l * Math.cos(a + d), L[1] + l * Math.sin(a + d)], A = P(b), B = P(-b);
    this.c.setAttribute("d", GANZ + (an ? kreis(x, y, r) : ""));
    this.k.setAttribute("d", an ? `M${ecken([L, A])}A${r1(r)},${r1(r)} 0 0 0 ${ecken([B])}Z` : "");
    const c = Math.cos(a), s = Math.sin(a), e = (h, v) => [L[0] + h * c - v * s, L[1] + h * s + v * c];
    this.l.setAttribute("d", `M${ecken([e(40, -34), e(118, -34), e(150, -62), e(150, 62), e(118, 34), e(40, 34)])}Z`);
    // der dunkle Teil des Kegels nur bis zum Kreis
    this.k.style.display = an ? "" : "none";
  }
};

/* ---- 148 Blitzeinschlag -------------------------------------------------- */
const blitz = {
  n: 200, vorlage: { bild: "p16-blitz", motiv: "server" },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild; this.motiv = o.motiv;
    svg.innerHTML = `<g class="t">${szene(o.bild, "p16b")}</g><g class="i">${umgekehrt(szene(o.bild, "p16b2"))}</g><defs>${RASTER("p16b-r")}</defs><g class="wolke"></g><g class="b"><path fill="none" stroke="${INK}" stroke-width="46" stroke-linejoin="miter" stroke-miterlimit="12"/><path fill="none" stroke="${WEISS}" stroke-width="28" stroke-linejoin="miter" stroke-miterlimit="12"/><path stroke="${INK}" stroke-width="8" fill="none"/></g>`;
    this.g = svg.querySelector(".t"); this.i = svg.querySelector(".i"); this.b = svg.querySelector(".b");
    const d = this.d = ding(this.g, o.motiv), q = this.q = ort(this.g, o.motiv), [mx, my, b, h] = mitteVon(d), w = d.parentNode;
    // verkohlt: dieselbe Zeichnung in Tinte, dazu Ruß am Boden, Risse und Rauch
    this.kohle = neu(d, umgekehrt(d.innerHTML).replace(/url\(#[^)]*-raster\)/g, "#000000")); this.heil = [...d.children].slice(0, -1);
    const R = Math.min(b, 230);
    let russ = "M"; for (let k = 0; k < 26; k++) { const a = k * PI2 / 26, r = (k % 2 ? 0.62 : 0.86 + 0.28 * zufall(k)) * R; russ += (k ? "L" : "") + ecken([[mx + r * Math.cos(a) * 1.05, my + h / 2 - R * 0.24 + r * Math.sin(a) * 0.5]]); }
    this.russ = neu(w, `<path d="${russ}Z"/>`, d);
    this.rauch = neu(w, `<path fill="none" stroke="${WEISS}" stroke-width="13" stroke-linecap="round"/><path fill="none"${strich(4.5)} stroke-linecap="round"/>`); this.oben = [mx, my - h / 2, b, h]; this.mitte = [mx, my + h / 2];
    // Wolke aus kantigen Stufen
    const wolke = (g, r) => { let p = [[-430, -260], [430, -260]]; const s = [[430, 20], [300, 20], [300, 74], [150, 74], [150, 118], [-70, 118], [-70, 84], [-230, 84], [-230, 40], [-430, 40]]; return `<polygon points="${ecken([...p, ...s].map(q => [q[0] * g, q[1]]))}" fill="${r}"${strich(6)}/>`; };
    this.w = svg.querySelector(".wolke"); this.w.innerHTML = `<g transform="translate(-150 -34)">${wolke(0.8, WEISS)}</g>${wolke(1, "url(#p16b-r)")}`;
    // Zacken vom Wolkenrand bis ins Ding
    const A = [q.x + 60, 70], B = [q.x, q.y - q.h * 0.3], n = 4; this.z = [A];
    for (let k = 1; k < n; k++) { const t = k / n; this.z.push([mische(A[0], B[0], t) + (k % 2 ? -1 : 1) * (112 - 50 * t), mische(A[1], B[1], t) + (k % 2 ? 22 : -14)]); }
    this.z.push(B);
    if (this.eigen) this.P = [SPUR["p16-blitz"], SPUR["p16-blitz2"]];
  },
  zeige(f) {
    const T = 46, q = this.q, t = f - T, ein = t >= 0;
    this.w.setAttribute("transform", `translate(${r1(q.x + 30 - 1700 * (1 - weg(f, 6, 30)) + 1900 * weg(f, 78, 34))} 0)`);
    this.i.style.display = t >= 0 && t < 5 ? "" : "none";              // ein einziger Wechsel der Töne
    const da = t >= 0 && t < 13; this.b.style.display = da ? "" : "none";
    if (da) { const n = Math.min(3 + t * 2, this.z.length), d = "M" + ecken(this.z.slice(0, n)); for (const p of this.b.children) p.setAttribute("d", d); this.b.children[2].setAttribute("d", ""); }
    this.kohle.style.display = ein ? "" : "none"; this.heil.forEach(h => { h.style.display = ein ? "none" : ""; }); this.russ.style.display = ein ? "" : "none";
    const st = ein ? Math.exp(-t / 7) : 0;
    this.d.setAttribute("transform", `translate(${r1(10 * st * Math.sin(t * 2.2))} ${r1(-54 * (t > 0 && t < 11 ? Math.sin(Math.PI * t / 11) : 0))})`);
    const [x, y, b, h] = this.oben; let rauch = "";
    if (t > 14) for (let k = 0; k < 3; k++) {
      const lang = Math.min((t - 14) * 5, 150 + 40 * k), p = [], x0 = x + (k - 1) * b * 0.24, y0 = y + b * 0.16;
      for (let i = 0; i <= 14; i++) { const u = i / 14; p.push([x0 + 17 * u * Math.sin(u * 8 - f * 0.16 + k * 2), y0 - lang * u]); }
      rauch += "M" + ecken(p);
    }
    [...this.rauch.children].forEach(p => p.setAttribute("d", rauch));
    if (this.eigen) { const [vor, nach] = this.P; pose(this.g, "a", !ein ? vor.steht[0] : t < 40 ? nach.schreck[0] : t % 46 < 4 ? nach.zu[0] : nach.starr[0]); ding(this.g, "a").setAttribute("transform", `translate(0 ${r1(-40 * (t > 1 && t < 12 ? Math.sin(Math.PI * (t - 1) / 11) : 0))})`); }
  }
};

/* ---- 171 Durchs Schlüsselloch ------------------------------------------- */
const schluessel = {
  n: 230, vorlage: { bild: "p16-zimmer", motiv: "a" },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild;
    // Loch, Kopf mit Halbmesser 100 um (0, 0); Tür und Beschlag in Papierlinien auf Tinte
    const L = "M-46,89A100,100 0 1 1 46,89L84,290H-84Z", s = w => ` fill="none" stroke="${PAPIER}" stroke-width="${w}" stroke-linejoin="miter"`;
    svg.innerHTML = `<g>${szene(o.bild, "p16k")}</g><g class="tuer"><path d="M-1300,-2400H2600V2400H-1300Z${L}" fill-rule="evenodd"/><path d="${L}"${s(9)}/><path d="M-196,-290H196V470H-196Z"${s(6)}/><path d="M-172,-266H172V446H-172Z"${s(3)}/>
      ${[[-1, -240], [1, -240], [-1, 420], [1, 420]].map(([a, y]) => `<circle cx="${a * 142}" cy="${y}" r="15"${s(4)}/><path d="M${a * 142 - 9},${y - 9}l18,18"${s(4)}/>`).join("")}
      <path d="M330,-1500V1500M420,-1300H1500M420,-620H1500V-560M420,-620V1400M-1300,-1500"${s(5)}/><path d="M480,-560H1440V1340H480Z"${s(3)}/></g>`;
    this.g = svg.firstElementChild; this.t = svg.querySelector(".tuer"); this.o = ort(this.g, o.motiv);
    if (this.eigen) { this.P = SPUR["p16-tanz"]; }
  },
  zeige(f) {
    // Die Tür schiebt sich vor das Bild, dann wächst das Loch, langsam und dann immer schneller
    const u = anteil(f, 66, 100), g = 1.12 * Math.pow(13.5, u * u * (3 - 2 * u)), zu = weg(f, 8, 16), k = Math.min(u * 1.4, 1);
    this.t.style.display = zu <= 0 || u >= 1 ? "none" : "";
    const wank = zu >= 1 && u < 0.2 ? 5 * Math.sin(f * 0.17) * (1 - u * 5) : 0;
    this.t.setAttribute("transform", `translate(${r1(this.o.x + wank - 2800 * (1 - zu))} ${r1(mische(this.o.y - this.o.h * 0.22, this.o.y - 20 * k, k))}) scale(${g.toFixed(3)})`);
    if (this.eigen) {
      const T = 150, t = f - T, m = f < T ? this.P.tanz[f % 18] : t < 34 ? reihe(this.P.schreck, t) : t < 72 ? reihe(this.P.steht, (t - 34) / 1.5) : this.P.steht[5];
      pose(this.g, "a", m); ding(this.g, "a").setAttribute("transform", `translate(0 ${r1(f < T ? -16 * Math.abs(Math.sin(Math.PI * f / 9)) : t < 9 ? -20 * Math.sin(Math.PI * t / 9) : 0)})`);
    }
  }
};

/* ---- 172 Wärmebild ------------------------------------------------------- */
const waermebild = {
  n: 210, vorlage: { bild: "p16-abend", motive: ["server", "bildschirm", "maschine"] },
  baue(svg, v, o) {
    // Fünf Stufen, von kalt (feine Punkte) bis heiß (fast geschlossen)
    const stufe = (i, r) => `<pattern id="p16h-${i}" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="${r > 6 ? INK : PAPIER}"/>${r > 6 ? `<path d="M0,-2.6l2.6,2.6l-2.6,2.6l-2.6,-2.6ZM12,-2.6l2.6,2.6l-2.6,2.6l-2.6,-2.6ZM0,9.4l2.6,2.6l-2.6,2.6l-2.6,-2.6ZM12,9.4l2.6,2.6l-2.6,2.6l-2.6,-2.6Z" fill="${PAPIER}"/>` : `<circle cx="6" cy="6" r="${r}"/>`}</pattern>`;
    svg.innerHTML = `<g>${szene(o.bild, "p16h")}</g><defs>${[0.9, 1.9, 3, 4.2, 5.4, 7].map((r, i) => stufe(i, r)).join("")}<clipPath id="p16h-c"><rect y="-10" height="1100"/></clipPath></defs>
      <g clip-path="url(#p16h-c)"><rect width="${W}" height="${H}" fill="url(#p16h-0)"/><g class="w"></g><g class="z"></g></g><g class="kante"><rect x="-9" y="-10" width="18" height="1100" fill="${WEISS}"${strich(6)}/></g>`;
    this.g = svg.firstElementChild; this.c = svg.querySelector("#p16h-c rect"); this.kante = svg.querySelector(".kante"); this.z = svg.querySelector(".z");
    const w = svg.querySelector(".w"), q = weltIn(this.g), [ox, oy] = versatz(q); w.setAttribute("transform", `translate(${ox} ${oy})`);
    // Der Raum: nur Flächen, keine Linien; kalte Dinge eine Stufe dichter, durch Papierlinien getrennt
    const flach = (s, st, linie, b) => s.replace(/fill="(?!none)[^"]*"/g, `fill="url(#p16h-${st})"`).replace(/stroke="(?!none)[^"]*"/g, `stroke="${linie}"`).replace(/stroke-width="[^"]*"/g, `stroke-width="${b}"`);
    const raum = [...q.children].filter(d => !d.dataset.id).map(d => d.outerHTML).join("").replace(/<path[^>]*stroke-width="1\.\d*"[^>]*\/>/g, "");
    w.innerHTML = `<g>${flach(raum, 0, INK, 1.6)}</g>` + inhalt(this.g).filter(d => !o.motive.includes(d.dataset.id)).map(d => `<g>${flach(d.innerHTML, 1, PAPIER, 3)}</g>`).join("");
    this.h = o.motive.map((id, i) => {
      const s = viele(this.g, id).map(d => d.innerHTML).join(""), form = einfarbig(s, "@F").replace(/stroke-width="[^"]*"/g, "").replace(/stroke-linejoin="[^"]*"/g, "");
      const hof = [2, 3, 4].map(k => `<g stroke-linejoin="round" stroke-linecap="round">${form.replaceAll("@F", `url(#p16h-${k})`)}</g>`);
      return { hof: neu(w, hof.join("")), id, s, i };
    });
    for (const h of this.h) h.kern = neu(w, flach(h.s, 5, PAPIER, 3.5));
    // Sucher auf der heißesten Stelle, Skala rechts
    const m = this.m = ort(this.g, o.motive[0]), a = m.b / 2 + 46, b = m.h / 2 + 46, e = 44, eck = (x, y, sx, sy) => `M${r1(x + sx * e)},${r1(y)}H${r1(x)}V${r1(y + sy * e)}`, d = eck(-a, -b, 1, 1) + eck(a, -b, -1, 1) + eck(-a, b, 1, -1) + eck(a, b, -1, -1);
    this.z.innerHTML = `<g class="s"><path d="${d}" fill="none" stroke="${WEISS}" stroke-width="20"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="9"/></g><g transform="translate(1770 210)"><rect x="-6" y="-6" width="72" height="462" fill="${WEISS}"${strich(6)}/>${[5, 4, 3, 2, 1].map((k, i) => `<rect y="${i * 90}" width="60" height="90" fill="url(#p16h-${k})"${strich(4)}/>`).join("")}</g>`;
    this.s = this.z.firstElementChild;
  },
  zeige(f) {
    const x = -20 + 1960 * (weg(f, 12, 40) - weg(f, 168, 36));
    this.c.setAttribute("width", r1(Math.max(x, 0))); this.kante.setAttribute("transform", `translate(${r1(x)} 0)`); this.kante.style.display = x > -19 && x < 1939 ? "" : "none";
    for (const h of this.h) { const p = 1 + 0.16 * Math.sin(f * 0.19 - h.i * 1.6), g = 1 - 0.28 * h.i; [150, 92, 44].forEach((b, k) => h.hof.children[k].setAttribute("stroke-width", r1(b * p * g))); }
    // Alle Höfe gemeinsam von außen nach innen, damit keiner den Kern eines anderen verdeckt: Reihenfolge steht im Aufbau
    const u = weg(f, 62, 20); this.s.style.display = f >= 62 ? "" : "none";
    this.s.setAttribute("transform", `translate(${r1(this.m.x)} ${r1(this.m.y)}) scale(${(2.6 - 1.6 * u + (f > 84 ? 0.03 * Math.sin(f * 0.19) : 0)).toFixed(3)})`);
  }
};

/* ---- 187 Trennlinie der Zeit --------------------------------------------- */
/* Ohne passendes Gegenstück (zu) entsteht „früher“ aus der Szene selbst: Bäume sind kleiner, neuere Dinge und jedes zweite übrige fehlen.
   Wer es genauer will, nennt die fehlenden Dinge in weg: ["traktor", …] oder gibt mit zu eine eigene Szene am selben Ort. */
const frueher = (g, weg) => {
  const alle = inhalt(g).filter(d => !/^[a-z]$/.test(d.dataset.id)).map(d => ({ d, id: d.dataset.id, b: d.getBBox() })), baum = q => /^(baum|pflanze)/.test(q.id), neu = q => /^(hochhaus|block|traktor|bus|server|bildschirm|laptop|telefon|drucker|anzeige|station|wartehaus)/.test(q.id);
  alle.filter(baum).forEach(({ d, b }) => { const x = b.x + b.width / 2, y = b.y + b.height; d.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) scale(.5) translate(${r1(-x)} ${r1(-y)})`); });
  const rest = alle.filter(q => !baum(q) && !neu(q)).sort((p, q) => q.b.width * q.b.height - p.b.width * p.b.height);
  alle.filter(q => weg ? weg.includes(q.id) : neu(q) || rest.indexOf(q) % 2 === 1).forEach(q => { q.d.style.display = "none"; });
};
const zeitlinie = {
  n: 220, vorlage: { bild: "p16-heute", zu: "p16-frueher" },
  baue(svg, v, o) {
    let zeiger = ""; for (let i = 0; i < 12; i++) { const a = i * PI2 / 12; zeiger += `M${r1(52 * Math.cos(a))},${r1(52 * Math.sin(a))}L${r1((i % 3 ? 60 : 44) * Math.cos(a))},${r1((i % 3 ? 60 : 44) * Math.sin(a))}`; }
    const paar = o.zu && (o.bild === this.vorlage.bild || o.zu !== this.vorlage.zu);
    svg.innerHTML = `<g>${szene(o.bild, "p16z")}</g><defs><clipPath id="p16z-c"><rect y="-10" height="1100"/></clipPath></defs><g clip-path="url(#p16z-c)"><g class="alt">${szene(paar ? o.zu : o.bild, "p16z2")}</g></g>
      <g class="l"><rect x="-10" y="-10" width="20" height="1100" fill="${WEISS}"${strich(6)}/><g transform="translate(0 880)"><circle r="74" fill="${WEISS}"${strich(8)}/><path d="${zeiger}"${strich(5)}/><g class="u" stroke-linecap="round"><path d="M0,9V-34"${strich(9)}/><path d="M0,9V-50"${strich(6)}/></g><circle r="7"/><path d="M-94,-22L-122,0L-94,22M94,-22L122,0L94,22" fill="none"${strich(8)}/></g></g>`;
    if (!paar) frueher(svg.querySelector(".alt"), o.weg);
    this.c = svg.querySelector("#p16z-c rect"); this.l = svg.querySelector(".l"); this.u = [...svg.querySelector(".u").children];
  },
  zeige(f) {
    const x = -150 + 1540 * weg(f, 12, 58) - 780 * weg(f, 88, 40) + 480 * weg(f, 138, 26) - 1240 * weg(f, 172, 42);
    this.c.setAttribute("width", r1(Math.max(x, 0))); this.l.setAttribute("transform", `translate(${r1(x)} 0)`);
    const a = -(x + 150) / 1.6; this.u[1].setAttribute("transform", `rotate(${r1(a)})`); this.u[0].setAttribute("transform", `rotate(${r1(a / 12 + 60)})`);
  }
};

/* ---- 197 Lautstärkeregler ------------------------------------------------ */
const lautstaerke = {
  n: 230, vorlage: { bild: "p16-halt", motiv: "a" },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild; this.motiv = o.motiv;
    svg.innerHTML = `<g class="g">${szene(o.bild, "p16r")}</g><defs>${RASTER("p16r-r")}</defs><g class="wellen"></g><g class="k"></g>`;
    this.g = svg.querySelector(".g"); this.k = svg.querySelector(".k"); this.wl = svg.querySelector(".wellen");
    const [ox, oy] = versatz(weltIn(this.g)), alle = inhalt(this.g).map((d, i) => { const b = d.getBBox(); return { d, id: d.dataset.id, x: b.x + b.width / 2, y: b.y + b.height, h: b.height, i }; }), held = alle.find(p => p.id === o.motiv) || alle[0];
    // Was der Figur am fernsten ist, verstummt zuerst
    const folge = alle.filter(p => p !== held).sort((a, b) => Math.hypot(a.x - held.x, a.y - held.y) - Math.hypot(b.x - held.x, b.y - held.y));
    folge.forEach((p, i) => { p.ab = 0.12 + 0.72 * i / folge.length; }); held.ab = -1;
    this.p = alle; this.quellen = folge.filter(p => Math.hypot(p.x - held.x, p.y - p.h - held.y + held.h) > 230).filter((p, i) => i % Math.max(Math.floor(folge.length / 5), 1) === 0).slice(0, 6).map(p => [p.x + ox, p.y - p.h + oy, p]);
    // Regler: Knopf mit Kerbe und Riffelung, darum die Anzeige
    this.X = 1625; this.Y = 610;
    let rif = ""; for (let i = 0; i < 40; i++) { const a = i * PI2 / 40; rif += `M${r1(112 * Math.cos(a))},${r1(112 * Math.sin(a))}L${r1(126 * Math.cos(a))},${r1(126 * Math.sin(a))}`; }
    this.k.innerHTML = `<circle r="212" fill="${PAPIER}"${strich(6)}/><g class="t"></g><circle r="128" transform="translate(9 11)"/><g class="d"><circle r="128" fill="${WEISS}"${strich(7)}/><path d="${rif}"${strich(4)}/><circle r="84" fill="url(#p16r-r)"${strich(5)}/><rect x="-10" y="-118" width="20" height="58"/></g><g class="h"></g>`;
    this.t = this.k.querySelector(".t"); this.d = this.k.querySelector(".d"); this.h = this.k.querySelector(".h");
    let t = ""; for (let i = 0; i <= 14; i++) t += `<path d="M0,-150V-192" stroke="${INK}" transform="rotate(${-126 + i * 18})"/>`; this.t.innerHTML = t;
    if (this.eigen) this.P = SPUR["p16-halt"];
  },
  zeige(f) {
    // 0,62 ist der Ausgangsstand: leise bis leer, dann voll auf, zurück
    const v = 0.62 - 0.62 * weg(f, 20, 40) + 1.0 * weg(f, 84, 44) - 0.38 * weg(f, 182, 26), laut = Math.max(v - 0.66, 0) / 0.34;
    for (const p of this.p) {
      const immer = p.ab <= 0.62 * 1 || f < 20 || f >= 208, t = p.ab < 0 ? 1 : f < 20 || f >= 208 ? 1 : f < 84 ? Math.min(Math.max((v - p.ab * 0.7) / 0.07, 0), 1) : Math.min(Math.max((v - p.ab * 0.7) / 0.07, 0), 1);
      p.d.style.display = t > 0.02 ? "" : "none";
      const huepf = laut * 15 * Math.abs(Math.sin(f * 0.42 + p.i * 1.3)), w = laut * 2.6 * Math.sin(f * 0.84 + p.i * 2), g = 0.3 + 0.7 * t;
      p.d.setAttribute("transform", t >= 1 && laut <= 0 ? "" : `translate(${r1(p.x)} ${r1(p.y - (p.ab < 0 ? 0 : huepf))}) rotate(${r1(p.ab < 0 ? 0 : w)}) scale(${g.toFixed(3)}) translate(${r1(-p.x)} ${r1(-p.y)})`);
    }
    // Schall: kantige Bögen über den lautesten Dingen
    let s = "";
    if (laut > 0.05) for (const [x, y, q] of this.quellen) for (let k = 0; k < 3; k++) { const r = 46 + 34 * ((k + f / 9) % 3), z = r * 0.72; if (k / 3 < laut) for (const m of [-1, 1]) s += `M${r1(x + m * z)},${r1(y - r * 0.75)}L${r1(x + m * r * 1.18)},${r1(y - r * 0.18)}`; }
    this.wl.innerHTML = s ? `<path d="${s}" fill="none" stroke="${WEISS}" stroke-width="17"/><path d="${s}" fill="none"${strich(7)}/>` : "";
    const a = -126 + 252 * v; [...this.t.children].forEach((p, i) => p.setAttribute("stroke-width", -126 + i * 18 <= a + 1 ? 15 : 3.5)); this.d.setAttribute("transform", `rotate(${r1(a)})`);
    const raus = 1 - weg(f, 2, 16) + weg(f, 212, 16); this.k.setAttribute("transform", `translate(${r1(this.X + 520 * raus)} ${this.Y}) scale(.86)`); this.k.style.display = raus < 1 ? "" : "none";
    // Die Hand dreht mit, ihr Weg ist kürzer als der des Knopfs: Sie greift nach
    const da = weg(f, 10, 16) - weg(f, 202, 16), w = (a - 30) * 0.34, c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180), fern = 620 * (1 - da), P = (x, y) => [x * c - y * n + fern, x * n + y * c + fern * 0.25];
    const ball = [P(236, -40), P(262, 74), P(330, 92), P(340, -40)], ell = [900 + fern, 330 + fern * 0.25], flaeche = (r, q) => zug([P(320, 28), ell], 118 + r, q) + `<polygon points="${ecken(ball)}" fill="${q}" stroke="${q}" stroke-width="${64 + r}" stroke-linejoin="round"/>`;
    this.h.innerHTML = da > 0.01 ? finger3([P(250, 84), P(150, 178), P(20, 140)], 50) + flaeche(12, INK) + finger3([P(270, 0), P(196, -132), P(76, -128)], 46) + finger3([P(262, -38), P(150, -196), P(4, -146)], 48) + flaeche(0, WEISS) : "";
    if (this.eigen) {
      const m = f >= 208 || f < 20; const l = Math.floor(f / 2) % 14, hin = l < 6 ? l : l < 8 ? 5 : l < 13 ? 12 - l : 0;
      pose(this.g, "a", laut > 0.25 ? reihe(this.P.ohren, f < 150 ? (f - 112) / 2 : 5) : this.P.a[0]);
      pose(this.g, "b", this.P.b1[Math.max(Math.min(hin, 5), 0)]); pose(this.g, "c", this.P.c1[Math.max(Math.min(5 - hin, 5), 0)]);
    }
  }
};

/* ---- 218 Nebel aus Papier ------------------------------------------------ */
const papiernebel = {
  n: 230, vorlage: { bild: "p16-nebel", motiv: "a" },
  baue(svg, v, o) {
    this.eigen = o.bild === this.vorlage.bild;
    svg.innerHTML = szene(o.bild, "p16n");
    const w = weltIn(svg), [ox, oy] = versatz(w), alle = [...w.querySelectorAll(":scope > [data-id]")], fuss = d => d.fuss;
    // Was auf einem anderen Ding steht, liegt so weit vorn wie dieses
    alle.forEach((d, i) => { const b = d.getBBox(), x = b.x + b.width / 2, y = b.y + b.height; d.fuss = y; for (const e of alle.slice(0, i)) { const q = e.getBBox(); if (x > q.x && x < q.x + q.width && y > q.y && y < q.y + q.height) d.fuss = Math.max(d.fuss, e.fuss); } });
    const a = this.a = ding(svg, o.motiv), b = a.getBBox(), brust = b.y + b.height * 0.52, unten = b.y + b.height, N = this.N = 10, VORN = 3;
    neu(w, `<filter id="p16n-u" color-interpolation-filters="sRGB" x="-10%" y="-10%" width="120%" height="120%"><feMorphology in="SourceAlpha" operator="dilate" radius="2"/><feComposite in2="SourceAlpha" operator="out"/></filter>`, w.firstChild);
    this.s = [];
    // Lagen von hinten nach vorn. Hinter der Figur steigen sie bis an den oberen Bildrand, vor ihr nur bis zur Brust
    for (let k = 0; k < N; k++) {
      const vorn = k - (N - VORN), hoch = vorn < 0 ? mische(-oy - 70, brust - 70, (k + 1) % (N - VORN) / (N - VORN)) : mische(brust, Math.min(brust + 190, H - oy - 60), vorn / (VORN - 1)), start = Math.max(hoch, vorn < 0 ? mische(-oy + 260, unten + 30, k / (N - VORN)) : unten + 40 + vorn * 70);
      const p = [[-1400, 1600]]; let x = -1400, i = 0;
      while (x < 2100) { p.push([x, 34 * (zufall(k * 31 + i) - 0.5)]); x += 80 + 150 * zufall(k * 17 + i + 7); i++; if (i % 3 === 0) p.push([x, p[p.length - 1][1]]); }
      p.push([2100, 1600]);
      const vor = vorn >= 0 ? a.nextSibling : (q => q && q.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING ? q : a)(alle[alle.reduce((n, d, i) => fuss(d) <= start ? i + 1 : n, 0)]);
      const e = neu(w, `<polygon points="${ecken(p)}" fill="${WEISS}"${strich(3)}/>`, vorn >= 0 ? null : vor);
      // Die vorderste Lage hinter der Figur steigt zuletzt über alles; auf ihr liegen die Kanten weiterer Lagen
      if (vorn === -1) { let d = ""; for (let q = 1; q < 9; q++) { let y = q * 92, t = `M-1400,${y}`; for (let x = -1300, i = 0; x < 2100; x += 90 + 150 * zufall(i * 7 + q * 19), i++) { y = q * 92 + 30 * (zufall(i + q * 41) - 0.5); t += `L${r1(x)},${r1(y)}${i % 3 ? "" : `v${r1(24 * (zufall(i * 3 + q) - 0.5))}`}`; } d += t; } e.innerHTML += `<path d="${d}" fill="none"${strich(3)}/>`; }
      this.s.push({ e, ab: vorn === -1 ? 84 : 62 + (N - 1 - k) * 4, k, hoch, start, seite: k % 2 ? 1 : -1 });
    }
    // Außenlinien der verdeckten Dinge schimmern durch; wo ein Ding noch zu sehen ist, fallen sie mit seinem Rand zusammen
    this.u = neu(w, alle.filter(d => d !== a).map(d => `<g filter="url(#p16n-u)">${d.innerHTML}</g>`).join(""), a);
    if (this.eigen) this.P = SPUR["p16-nebel"];
  },
  zeige(f) {
    for (const s of this.s) {
      const j = this.N - 1 - s.k, ein = weg(f, 12 + j * 6, 30), auf = weg(f, s.ab, 44), aus = weg(f, 176 + s.k * 2, 34);
      const x = s.seite * 3400 * (1 - ein + aus) + 26 * Math.sin(f * 0.05 + s.k * 2), y = mische(s.start, s.hoch, auf) + 5 * Math.sin(f * 0.07 + s.k);
      s.e.style.display = ein > 0 && aus < 1 ? "" : "none"; s.e.setAttribute("transform", `translate(${r1(x)} ${r1(y)})`);
    }
    this.u.style.display = f >= 84 && f < 184 ? "" : "none";
    if (this.eigen) {
      const t = f - 122, m = Math.floor(f / 5) % 2, s = f < 34 || f >= 206 ? this.P.steht[0] : f < 66 ? this.P.schaut[0] : f < 122 ? reihe(this.P.sorge, (f - 66) / 2) : t < 10 ? reihe(this.P.winkt, t / 2) : this.P.winkt[m ? 4 : 2];
      const q = this.a.firstElementChild; if (q.pose !== s) { q.innerHTML = s; q.pose = s; }
    }
  }
};

/* ---- 312 Schwärzung ------------------------------------------------------ */
const schwaerzung = {
  n: 200, vorlage: { bild: "p16-sitzung", motiv: "pflanze" },
  async baue(svg, v, o) {
    svg.innerHTML = `<g>${szene(o.bild, "p16x")}</g><g class="b"></g>`;
    this.d = ding(svg, o.motiv); this.m = mitteVon(this.d);
    const q = ort(svg, o.motiv), b = alsBild(o.bild); await b.decode();
    const px = gerastert(b).getContext("2d").getImageData(0, 0, W, H).data, HOCH = 58, TAKT = 72, z = [];
    // Zeilen wie in einem Schriftstück, so breit wie das Bild an dieser Stelle; das Ding bleibt frei
    for (let k = 0; k < 15; k++) {
      const y = 12 + k * TAKT; let l = W, r = 0;
      for (let j = y; j < y + HOCH; j += 4) for (let x = 0; x < W; x += 3) if (px[(j * W + x) * 4 + 2] < 60 || px[(j * W + x) * 4 + 2] > 250) { l = Math.min(l, x); r = Math.max(r, x); }
      if (r - l < 60) continue;
      l = Math.max(l - 24 - 40 * zufall(k), 24); r = Math.min(r + 24 + 40 * zufall(k + 40), W - 24);
      const frei = y + HOCH > q.y - q.h / 2 - 14 && y < q.y + q.h / 2 + 14 ? [q.x - q.b / 2 - 26, q.x + q.b / 2 + 26] : null;
      for (const [a, e] of frei ? [[l, frei[0]], [frei[1], r]] : [[l, r]]) {
        let x = a, i = 0;
        while (x < e - 30) { const n = Math.min(x + 220 + 520 * zufall(k * 13 + i + 3), e), bis = e - n < 120 ? e : n; z.push([x, y, bis - x]); x = bis + 20; i++; }
      }
    }
    z.map((x, i) => [zufall(i * 3 + 5), x]).sort((a, b) => a[0] - b[0]).forEach((x, i) => { x[1].push(i / z.length); });
    this.z = z; this.g = svg.querySelector(".b"); this.g.innerHTML = z.map(([x, y, b]) => `<rect x="${r1(x)}" y="${y}" height="${HOCH}"/>`).join("");
  },
  zeige(f) {
    // Beschleunigt: erst einzelne Striche, dann immer dichter
    this.z.forEach(([x, y, b, i], k) => {
      const u = anteil(f, 16 + 100 * Math.pow(i, 0.62), 9), weg2 = anteil(f, 180 + 10 * i, 8), r = this.g.children[k];
      r.style.display = u > 0 && weg2 < 1 ? "" : "none"; r.setAttribute("width", r1(b * (1 - (1 - u) ** 2) * (1 - weg2))); r.setAttribute("x", r1(x + b * weg2));
    });
    const [x, y, , h] = this.m, t = f - 132, w = t > 0 && t < 40 ? 7 * Math.sin(t * 0.5) * (1 - t / 40) : 0;
    this.d.setAttribute("transform", w ? `rotate(${r1(w)} ${r1(x)} ${r1(y + h / 2)})` : "");
  }
};

Object.assign(EFFEKTE, { taschenlampe, schatten, scheinwerfer, blitz, schluessel, waermebild, zeitlinie, lautstaerke, papiernebel, schwaerzung });
}
