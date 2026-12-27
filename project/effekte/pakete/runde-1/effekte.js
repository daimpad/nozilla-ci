/* Spezialeffekte, Paket „Erste Runde“. Aufbau: siehe ANLEITUNG.md */
"use strict";
{
/* ---- 1 Glühen ---------------------------------------------------------- */
const gluehen = {
  n: 72, vorlage: { bild: "keller", motiv: "truhe" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "glu");
    const t = ding(svg, o.motiv), [x, y, b, h] = mitteVon(t), w = t.parentNode;
    this.g = Math.min(Math.max(Math.max(b, h) / 280, 0.55), 1.5);      // der Schein wächst mit dem Ding
    // Der Schein folgt dem Umriss: dieselbe Form, geweitet und weichgezeichnet, hinter dem Ding
    const R = 260 * this.g, rahmen = `filterUnits="userSpaceOnUse" x="${x - b / 2 - R}" y="${y - h / 2 - R}" width="${b + 2 * R}" height="${h + 2 * R}" color-interpolation-filters="sRGB"`, schicht = i => `<filter id="glu-${i}" ${rahmen}><feMorphology in="SourceAlpha" operator="dilate" radius="8"/><feGaussianBlur stdDeviation="4"/><feComponentTransfer><feFuncA type="linear" slope="1.4"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="over" result="a"/><feFlood flood-color="${GRUEN}"/><feComposite in2="a" operator="in"/></filter>`;
    this.schein = neu(w, `<defs>${[0, 1, 2].map(schicht).join("")}</defs>` + [2, 1, 0].map(i => `<g filter="url(#glu-${i})">${t.innerHTML}</g>`).join(""), t);
    const lage = t.getAttribute("transform"); if (lage) this.schein.setAttribute("transform", lage);
    this.schein.style.mixBlendMode = "multiply";                       // Linien hinter dem Schein bleiben stehen
    this.weit = [0, 1, 2].map(i => this.schein.querySelector(`#glu-${i} feMorphology`)); this.weich = [0, 1, 2].map(i => this.schein.querySelector(`#glu-${i} feGaussianBlur`)); this.schicht = [2, 1, 0].map((_, k) => this.schein.children[1 + k]);
  },
  zeige(f, an = 1) {
    // zwei Schläge je Schleife (0,8 Schläge in der Sekunde): schnell hell, langsamer dunkel
    const t = (f % 36) / 36, p = t < 0.28 ? Math.sin(t / 0.28 * Math.PI / 2) ** 2 : 0.5 + 0.5 * Math.cos((t - 0.28) / 0.72 * Math.PI), g = this.g * an;
    const W = [4 + 6 * p, 10 + 20 * p, 14 + 34 * p], B = [2.5 + 2 * p, 9 + 9 * p, 18 + 17 * p], D = [1, 0.55 + 0.4 * p, 0.25 + 0.45 * p];
    this.schein.style.display = an > 0 ? "" : "none";
    [0, 1, 2].forEach(i => { this.weit[i].setAttribute("radius", r1(Math.max(W[i] * g, 0.1))); this.weich[i].setAttribute("stdDeviation", r1(Math.max(B[i] * g, 0.1))); });
    [2, 1, 0].forEach((i, k) => this.schicht[k].setAttribute("opacity", r1(D[i] * 100) / 100));
  }
};

/* ---- 2 Strahlen -------------------------------------------------------- */
const strahlen = {
  n: 60, vorlage: { bild: "server", motiv: "server" },
  varianten: { sonne: "Sonne", kranz: "Strahlenkranz", "sonne-schwarz": "Sonne, schwarze Strahlen", "sonne-weiss": "Sonne, weiße Strahlen", "sonne-gelb": "Sonne, gelbe Strahlen", "kranz-schwarz": "Kranz, schwarze Strahlen", "kranz-weiss": "Kranz, weiße Strahlen", "kranz-gelb": "Kranz, gelbe Strahlen" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "str");
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const d = ding(svg, o.motiv), w = d.parentNode, [x, y, b, h] = mitteVon(d);
    const [art, ton = "gruen"] = v.split("-"), F = { gruen: GRUEN, schwarz: INK, weiss: "#fff", gelb: PAPIER }[ton]; this.ton = ton;
    this.v = v = art; this.m = [x, y]; this.halb = Math.hypot(b, h) / 2;
    if (v === "sonne") {
      // auf einer freien Bühne hinter allem, in einem Raum auf Wand und Boden
      const g = neu(w, (ton === "gelb" ? `<rect x="-4000" y="-4000" width="8000" height="8000" fill="#fff"/>` : "") + `<path fill="${F}"${ton === "gruen" || ton === "schwarz" ? "" : ` stroke="${INK}" stroke-width="4" stroke-linejoin="round"`}/>`, o.ort ? w.querySelector("[data-id]") : w.firstChild);
      if (o.ort) g.style.mixBlendMode = "multiply";
      this.g = g.lastChild;
    }
    else this.g = neu(w, `<path fill="none" stroke="${INK}" stroke-width="26"/><path fill="none" stroke="${F}" stroke-width="18"/>`, d);
  },
  zeige(f, an = 1) {
    const [x, y] = this.m, u = f / this.n;
    let d = "";
    if (this.v === "sonne") {
      const n = 16;
      for (let i = 0; i < n; i++) {
        const a = (i + u) * PI2 / n, b = a + PI2 / n / (this.ton === "schwarz" ? 5 : 2);
        d += `M${x} ${y}L${r1(x + 2300 * an * Math.cos(a))} ${r1(y + 2300 * an * Math.sin(a))}L${r1(x + 2300 * an * Math.cos(b))} ${r1(y + 2300 * an * Math.sin(b))}Z`;
      }
      this.g.setAttribute("d", d);
      return;
    }
    const n = 20, p = 0.5 - 0.5 * Math.cos(PI2 * u);
    let aussen = "";
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * PI2 / n, c = Math.cos(a), s = Math.sin(a), lang = i % 2 ? 1 : 0.55;
      const r0 = this.halb + 60 + 25 * p, r2 = r0 + (60 + 130 * lang * (i % 2 ? p : 1 - p * 0.6)) * an;
      d += `M${r1(x + r0 * c)} ${r1(y + r0 * s)}L${r1(x + r2 * c)} ${r1(y + r2 * s)}`;
      aussen += `M${r1(x + (r0 - 4) * c)} ${r1(y + (r0 - 4) * s)}L${r1(x + (r2 + 4) * c)} ${r1(y + (r2 + 4) * s)}`;
    }
    this.g.style.display = an > 0 ? "" : "none";
    this.g.children[0].setAttribute("d", aussen);
    this.g.children[1].setAttribute("d", d);
  }
};

/* ---- 3 Schwarzes Loch -------------------------------------------------- */
const loch = {
  n: 180,
  baue(svg) {
    const namen = ["akten", "umschlag", "telefon", "ordner", "uhr", "laptop", "karton", "klemmbrett", "pflanze", "buch", "tasse", "kalender", "umschlag", "akten"];
    svg.innerHTML = `<defs><pattern id="server-raster" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.3"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(960 520)"><g></g>${namen.map(k => `<g class="t"><g>${TEILE[k]}</g></g>`).join("")}
      <g class="ringe" fill="none" stroke="${INK}"></g><g class="kern"><circle r="150"/></g></g>`;
    this.sog = svg.querySelector("g > g");
    this.sog.innerHTML = '<path fill="none" stroke="#000" stroke-linecap="round"/>'.repeat(25);
    this.teile = [...svg.querySelectorAll(".t")];
    this.teile.forEach(t => { const [x, y] = mitteVon(t.firstChild); t.firstChild.setAttribute("transform", `translate(${-x} ${-y})`); });
    this.ringe = svg.querySelector(".ringe");
    this.ringe.innerHTML = [0, 1, 2].map(i => `<circle r="${172 + 26 * i}" stroke-width="${9 - 3 * i}" pathLength="100" stroke-dasharray="${["38 12 30 20", "22 28 34 16", "14 20 26 40"][i]}"/>`).join("");
    this.kern = svg.querySelector(".kern");
  },
  zeige(f) {
    const u = f / this.n;
    // Das Punktraster fließt als Spirale nach innen, sechs Ringe je Schleife
    [...this.sog.children].forEach((p, k) => {
      const e = (k + (u * 6) % 1) / 25, r = 1250 * Math.pow(1 - e, 1.7) + 130 * e, dreh = 2.6 * e * e + (k - Math.floor(u * 6)) * 0;
      let d = "";
      for (let j = 0; j < 64; j++) { const a = j * PI2 / 64 + dreh; d += `M${r1(r * Math.cos(a))} ${r1(r * Math.sin(a))}h0`; }
      p.setAttribute("d", d);
      p.setAttribute("stroke-width", r1(mische(7, 3.5, e)));
    });
    this.teile.forEach((t, i) => {
      const e = (u + i / this.teile.length) % 1, q = Math.pow(e, 1.9), r = 1180 * (1 - q), a = i * 2.4 + 5.2 * q;
      const s = 1.5 * Math.pow(1 - q, 0.75), zug = 1 + 0.9 * q * q, aw = a * 180 / Math.PI;
      // nahe am Loch wird das Ding in Richtung der Mitte in die Länge gezogen
      t.setAttribute("transform", `translate(${r1(r * Math.cos(a))} ${r1(r * Math.sin(a) * 0.8)}) rotate(${r1(aw)}) scale(${(s * zug).toFixed(3)} ${(s / zug).toFixed(3)}) rotate(${r1(-aw + 200 * q)})`);
    });
    [...this.ringe.children].forEach((c, i) => c.setAttribute("transform", `rotate(${r1(360 * u * (3 - i))})`));
    this.kern.setAttribute("transform", `scale(${(1 + 0.035 * Math.sin(PI2 * u * 3)).toFixed(4)})`);
  }
};

/* ---- 4 Schere ---------------------------------------------------------- */
const schere = {
  n: 210, vorlage: { bild: "buero", zu: "tal" },
  baue(svg, v, o) {
    // Schnittlinie leicht ansteigend; obere und untere Hälfte sind dieselbe Szene, zweimal beschnitten
    const m = Math.tan(-6 * Math.PI / 180), y = x => 500 + (x - 960) * m;
    this.y = y;
    const oben = `-200,-900 2120,-900 2120,${r1(y(2120))} -200,${r1(y(-200))}`, unten = `-200,1980 2120,1980 2120,${r1(y(2120))} -200,${r1(y(-200))}`;
    svg.innerHTML = `<g>${szene(o.zu, "sb")}</g><defs><g id="sch-a">${szene(o.bild, "sa")}</g>
      <clipPath id="sch-o"><polygon points="${oben}"/></clipPath><clipPath id="sch-u"><polygon points="${unten}"/></clipPath></defs>
      ${[["o", oben, 14], ["u", unten, -14]].map(([k, p, s]) => `<g class="h"><g clip-path="url(#sch-${k})"><rect x="-200" y="-900" width="2400" height="2900" fill="${PAPIER}"/><use href="#sch-a"/></g><line x1="-200" y1="${r1(y(-200))}" x2="2120" y2="${r1(y(2120))}" stroke="${INK}" stroke-width="5"/></g>`).join("")}
      <line class="naht" stroke="${INK}" stroke-width="5"/><g class="s"></g>`;
    this.h = [...svg.querySelectorAll(".h")];
    this.naht = svg.querySelector(".naht");
    this.s = svg.querySelector(".s");
    const halb = `<path d="M-60,-26 L70,-44 L330,-40 L620,-4 L620,4 L70,14 L-40,22 L-150,64 L-176,24 Z" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="miter"/><path d="M70,-14 L560,-3" stroke="${INK}" stroke-width="3"/>
      <ellipse cx="-280" cy="98" rx="142" ry="88" transform="rotate(-20 -280 98)" fill="none" stroke="${INK}" stroke-width="54"/><path d="M-150,0A150,96 0 0 1 -62,-73" transform="translate(-280 98) rotate(-20)" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
    this.s.innerHTML = `<g>${halb}</g><g><g transform="scale(1 -1)">${halb}</g></g><circle r="17" fill="${INK}"/>`;
  },
  zeige(f) {
    // je Schnitt 16 Bilder: 7 öffnen und vorrücken, 9 schließen; dabei läuft der Schnitt zur Spitze
    const START = 12, TAKT = 16, WEG = 590, l = Math.max(f - START, 0), k = Math.floor(l / TAKT), i = l - k * TAKT;
    const vor = haus(Math.min(i / 7, 1)), zu = Math.min(Math.max((i - 7) / 9, 0), 1);
    const dreh = -900 + WEG * (k + (f >= START ? vor : 0)), winkel = 3 + 19 * (i < 7 ? vor : 1 - zu);
    const front = Math.max(dreh + 30 + (i < 7 ? (1 - vor) * WEG : zu * WEG), -900);
    const x = Math.min(front, 2120), fertig = START + TAKT * 6;
    this.s.style.display = dreh > 2500 ? "none" : "";
    this.s.setAttribute("transform", `translate(${r1(dreh)} ${r1(this.y(dreh))}) rotate(-6)`);
    this.s.children[0].setAttribute("transform", `rotate(${r1(-winkel)})`);
    this.s.children[1].setAttribute("transform", `rotate(${r1(winkel)})`);
    // Hälften: erst ein Spalt, dann gehen sie auseinander
    const auf = Math.pow(anteil(f, fertig + 6, 26), 2.2), spalt = 7 * anteil(f, fertig - 2, 4);
    const w1 = -spalt - 900 * auf, w2 = spalt + 900 * auf;
    this.h[0].setAttribute("transform", `translate(${r1(-60 * auf)} ${r1(w1)}) rotate(${r1(-7 * auf)} 960 500)`);
    this.h[1].setAttribute("transform", `translate(${r1(60 * auf)} ${r1(w2)}) rotate(${r1(6 * auf)} 960 500)`);
    this.h.forEach(h => { h.style.display = auf >= 1 ? "none" : ""; h.lastChild.style.display = f >= fertig - 2 ? "" : "none"; });
    this.naht.style.display = f < fertig - 2 && x > -200 ? "" : "none";
    for (const [a, v] of [["x1", -200], ["y1", this.y(-200)], ["x2", x], ["y2", this.y(x)]]) this.naht.setAttribute(a, r1(v));
  }
};

/* ---- 5 Erdbeben -------------------------------------------------------- */
const RISS = [[1010, -60], [950, 90], [1060, 210], [975, 330], [1085, 470], [1000, 600], [1070, 720], [960, 850], [1040, 980], [985, 1140]];
const beben = {
  n: 180, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    const z = RISS.map(p => p.join(",")).join(" ");
    svg.innerHTML = `<rect width="${W}" height="${H}"/><defs><g id="beb-a">${szene(o.bild, "beb")}</g>
      <clipPath id="beb-l"><polygon points="-200,-60 ${z} -200,1140"/></clipPath><clipPath id="beb-r"><polygon points="2120,-60 ${z} 2120,1140"/></clipPath></defs>
      ${["l", "r"].map(k => `<g class="h"><g clip-path="url(#beb-${k})"><rect x="-200" y="-60" width="2400" height="1200" fill="${PAPIER}"/><use href="#beb-a"/></g></g>`).join("")}
      <polyline points="${z}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="miter" pathLength="100"/>`;
    this.h = [...svg.querySelectorAll(".h")];
    this.riss = svg.lastElementChild;
    this.dinge = [...svg.querySelectorAll("#beb-a [data-id]")];
  },
  zeige(f) {
    // zwei Stöße: der erste klein, der zweite reißt das Bild auf
    const stark = f < 20 ? 0 : f < 55 ? 9 * (1 - (f - 20) / 35) : f < 70 ? 0 : f < 145 ? 34 * Math.pow(1 - (f - 70) / 75, 1.4) : 0;
    const x = stark * Math.sin(f * 2.35), y = stark * 0.7 * Math.sin(f * 2.9 + 1);
    const reisst = anteil(f, 74, 12), auf = weg(f, 86, 16), zu = weg(f, 156, 15), s = auf * (1 - zu);
    this.h[0].setAttribute("transform", `translate(${r1(x - 34 * s)} ${r1(y - 10 * s)})`);
    this.h[1].setAttribute("transform", `translate(${r1(x + 34 * s)} ${r1(y + 34 * s)})`);
    this.riss.style.display = reisst > 0 && s < 0.02 && f < 156 ? "" : "none";
    this.riss.setAttribute("transform", `translate(${r1(x)} ${r1(y)})`);
    this.riss.setAttribute("stroke-dasharray", `${r1(100 * reisst)} 200`);
    this.dinge.forEach((d, i) => {
      const h = stark * 0.45 * Math.abs(Math.sin(f * 1.3 + i * 1.9));
      d.setAttribute("transform", `translate(${r1(stark * 0.18 * Math.sin(f * 2 + i))} ${r1(-h)})`);
    });
  }
};

/* ---- 6 Epizentrum ------------------------------------------------------ */
const epizentrum = {
  n: 150,
  baue(svg) {
    svg.innerHTML = szene("quartier", "epi");
    this.bild = svg.querySelector("g[clip-path]");
    const w = welt(svg), alle = [...w.querySelectorAll("[data-id]")];
    const b = alle.map(d => { const q = d.getBBox(); return [q.x + q.width / 2, q.y + q.height - 14]; });
    this.m = [30, 372];
    this.d = alle.map((d, i) => [d, Math.hypot(b[i][0] - this.m[0], (b[i][1] - this.m[1]) * 2)]);
    const platte = [...w.querySelectorAll("polygon")].find(p => p.getAttribute("fill") === PAPIER && p.getBBox().width > 1200);
    svg.insertAdjacentHTML("afterbegin", `<clipPath id="epi-p">${platte ? `<polygon points="${platte.getAttribute("points")}"/>` : '<rect x="-2000" y="-2000" width="5000" height="5000"/>'}</clipPath>`);
    this.r = neu(w, `<g clip-path="url(#epi-p)"><g transform="translate(${this.m[0]} ${this.m[1]}) scale(1 .5)" fill="none" stroke="${INK}">${'<circle/>'.repeat(4)}</g></g>`, alle[0]).querySelectorAll("circle");
    this.punkt = neu(w, `<g transform="translate(${this.m[0]} ${this.m[1]}) scale(1 .5)"><circle fill="${GRUEN}" stroke="${INK}" stroke-width="7"/></g>`, alle[0]).querySelector("circle");
  },
  zeige(f) {
    const V = 15, START = 20;
    this.punkt.setAttribute("r", r1(26 * haus(f / 12) * (1 - haus((f - 132) / 14)) + 20 * Math.max(0, 1 - Math.abs(f - START - 4) / 6)));
    this.r.forEach((c, i) => {
      const r = (f - START - i * 9) * V;
      c.style.display = r > 0 && r < 1500 ? "" : "none";
      c.setAttribute("r", Math.max(r, 0));
      c.setAttribute("stroke-width", r1(Math.max(16 - r / 85 - i * 2.5, 1)));
    });
    for (const [d, weit] of this.d) {
      let h = 0;
      for (let i = 0; i < 3; i++) {
        const t = f - START - i * 9 - weit / V;
        if (t > 0 && t < 11) h += Math.sin(Math.PI * t / 11) * 62 * Math.exp(-weit / 650) * [1, 0.55, 0.25][i];
      }
      d.setAttribute("transform", `translate(0 ${r1(-h)})`);
    }
    const s = f > START ? 11 * Math.exp(-(f - START) / 14) : 0;
    this.bild.setAttribute("transform", `translate(${r1(s * Math.sin(f * 2.3))} ${r1(s * Math.sin(f * 3.1))})`);
  }
};

/* ---- 7 Mauszeiger ------------------------------------------------------ */
const maus = {
  n: 210,
  baue(svg) {
    svg.innerHTML = szene("buero", "mau");
    const w = welt(svg);
    this.p = ding(svg, "pflanze"); this.b = ding(svg, "bildschirm");
    this.mp = mitteVon(this.p); this.mb = mitteVon(this.b);
    const rahmen = ([x, y, b, h]) => {
      const x0 = x - b / 2 - 16, y0 = y - h / 2 - 16, x1 = x + b / 2 + 16, y1 = y + h / 2 + 16;
      return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="none" stroke="${INK}" stroke-width="4" stroke-dasharray="14 10"/>` +
        [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(q => `<rect x="${q[0] - 9}" y="${q[1] - 9}" width="18" height="18" fill="#fff" stroke="${INK}" stroke-width="4"/>`).join("");
    };
    this.o = neu(w, `<g class="ra">${rahmen(this.mp)}</g><g class="rb">${rahmen(this.mb).replaceAll('stroke-dasharray="14 10"', "").replace(`stroke="${INK}"`, `stroke="${GRUEN}"`).replace('stroke-width="4"', 'stroke-width="12"')}</g>
      <g class="k" stroke="${INK}" stroke-width="8">${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI * (0.62 + i * 0.21); return `<line x1="${r1(34 * Math.cos(a))}" y1="${r1(34 * Math.sin(a))}" x2="${r1(74 * Math.cos(a))}" y2="${r1(74 * Math.sin(a))}"/>`; }).join("")}</g>
      <g class="z"><polygon points="${ZEIGER}" transform="translate(12 12)"/><polygon points="${ZEIGER}" fill="#fff" stroke="${INK}" stroke-width="7" stroke-linejoin="miter"/></g>`);
    [this.ra, this.rb, this.k, this.z] = this.o.children;
    this.eltern = w;
    this.vor = this.p.nextSibling;
  },
  zeige(f) {
    const [px, py] = this.mp, [bx, by] = this.mb, ZIEH = [-470, 95];
    const orte = [[820, 760, 0], [px, py, 14, 26], [px + ZIEH[0], py + ZIEH[1], 62, 34], [bx, by, 112, 24], [bx, by, 150, 1], [820, 760, 176, 26]];
    let x = orte[0][0], y = orte[0][1];
    for (const o of orte.slice(1)) { const u = weg(f, o[2], o[3]); x = mische(x, o[0], u); y = mische(y, o[1], u); }
    const zieht = f >= 48 && f < 100, u = weg(f, 62, 34), zurueck = f >= 196 ? 0 : 1;
    const klick = [48, 142].find(k => f >= k && f < k + 8);
    const druck = zieht || (f >= 142 && f < 147) ? 0.9 : 1;
    this.z.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) scale(${druck * 1.15})`);
    this.k.style.display = klick === undefined ? "none" : "";
    this.k.setAttribute("transform", `translate(${r1(x)} ${r1(y)}) scale(${klick === undefined ? 1 : r1(0.8 + 0.07 * (f - klick))})`);
    const t = `translate(${r1(ZIEH[0] * u * zurueck)} ${r1(ZIEH[1] * u * zurueck)})`;
    this.p.setAttribute("transform", t); this.ra.setAttribute("transform", t);
    if (f >= 48) this.eltern.insertBefore(this.p, this.o); else this.eltern.insertBefore(this.p, this.vor);
    this.ra.style.display = f >= 48 && f < 106 ? "" : "none";
    this.rb.style.display = f >= 144 && f < 196 ? "" : "none";
  }
};

/* ---- 896 Der Zeiger hält das Blatt hoch: aus der falschen Straße, in der anderen fehlt es ---- */
const zeigerHaelt = {
  n: 192,
  baue(svg) {
    const s = this.s = 3.3, id = "zha-r", R = `url(#${id})`, P = (...q) => ecken(q.map(x => ipw(...x, s))), flach = (q, fill, w = 3.5, mehr = "") => `<polygon points="${P(...q)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
    this.o = [880, 178]; this.R = P;
    // Haus mit Satteldach, der First läuft längs der Straße
    const haus_ = (r, l) => { const a = 1.7, b = 1.3, h = 15, t = 11; return kasten(r, l, 0, a, b, h, s, R, WEISS, WEISS) + flach([[r + a, l, h], [r + a, l + b / 2, h + t], [r + a, l + b, h]], WEISS) + flach([[r - .1, l + b + .12, h - 1], [r + a + .1, l + b + .12, h - 1], [r + a + .1, l + b / 2, h + t], [r - .1, l + b / 2, h + t]], INK) + flach([[r + .65, l + b, 0], [r + 1.05, l + b, 0], [r + 1.05, l + b, 9], [r + .65, l + b, 9]], WEISS); };
    const strasse = l => flach([[0, l, 0], [12, l, 0], [12, l + 1.5, 0], [0, l + 1.5, 0]], R) + [0, 1, 2, 3, 4, 5].map(i => flach([[.6 + i * 2, l + .7, 0], [1.6 + i * 2, l + .7, 0], [1.6 + i * 2, l + .84, 0], [.6 + i * 2, l + .84, 0]], WEISS, 0)).join("");
    this.blatt = (r, l, fill, mehr) => flach([[r, l, 0], [r + .75, l, 0], [r + .75, l + 1.02, 0], [r, l + 1.02, 0]], fill, 4, mehr); const zeilen = (r, l) => [.25, .5, .75].map(t => flach([[r + .16, l + t, 0], [r + .58, l + t, 0]], "none", 3)).join("");
    let d = `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(${this.o[0]} ${this.o[1]})">${kasten(0, 0, -8, 12, 9.4, 8, s, R, WEISS, WEISS, 5)}`;
    for (const [l, hl] of [[1.75, .15], [6.45, 4.85]]) { d += strasse(l); for (let i = 0; i < 5; i++) d += haus_(.5 + i * 2.35, hl); for (let i = 0; i < 5; i++) { const r = 1 + i * 2.35, q = l + 1.62; d += l > 3 && i === 2 ? this.blatt(r, q, "none", ' stroke-dasharray="11 9"') : this.blatt(r, q, WEISS) + zeilen(r, q); } }
    svg.innerHTML = d + "</g><g></g>"; this.v = svg.lastElementChild; this.start = [6.9, 3.42];
  },
  zeige(f) {
    const s = this.s, [r, l] = this.start, L = [[r, l, 0], [r + .75, l, 0], [r + .75, l + 1.02, 0], [r, l + 1.02, 0]].map(q => { const z = ipw(...q, s); return [z[0] + this.o[0], z[1] + this.o[1]]; });
    // aufrecht im Bild: 230 breit, 312 hoch; die Ecken wandern von der Straße dorthin
    const u = weg(f, 66, 34), M = [1180 + 4 * Math.sin(f * .07) * weg(f, 104, 20), 318 + 7 * Math.sin(f * .09) * weg(f, 104, 20)], Z = [[-115, -156], [115, -156], [115, 156], [-115, 156]].map(q => [q[0] + M[0], q[1] + M[1]]), Q = L.map((q, i) => [mische(q[0], Z[i][0], u), mische(q[1], Z[i][1], u) - 60 * Math.sin(Math.PI * u)]);
    const an = (x, y) => [0, 1].map(k => mische(mische(Q[0][k], Q[1][k], x), mische(Q[3][k], Q[2][k], x), y)), z = weg(f, 14, 32), griff = an(.8, .82), sp = f < 62 ? [mische(1980, griff[0], z), mische(980, griff[1], z)] : griff, druck = f >= 48 && f < 100 ? .92 : 1, klick = f >= 50 && f < 60, m = 2.1 * druck;
    const zeile = y => `M${ecken([an(.16, y)])}L${ecken([an(y > .6 ? .5 : .84, y)])}`;
    this.v.innerHTML = `<polygon points="${ecken(Q)}" fill="${GRUEN}" stroke="${INK}" stroke-width="${r1(mische(4, 7, u))}" stroke-linejoin="round"/><path d="${[.2, .34, .48, .62].map(zeile).join("")}" stroke="${INK}" stroke-width="${r1(mische(3, 9, u))}" fill="none"/>` +
      (klick ? `<g transform="translate(${r1(sp[0])} ${r1(sp[1])})" stroke="${INK}" stroke-width="8">${[0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI * (.62 + i * .21), k = .9 + .06 * (f - 50); return `<line x1="${r1(44 * k * Math.cos(a))}" y1="${r1(44 * k * Math.sin(a))}" x2="${r1(88 * k * Math.cos(a))}" y2="${r1(88 * k * Math.sin(a))}"/>`; }).join("")}</g>` : "") +
      `<g transform="translate(${r1(sp[0])} ${r1(sp[1])}) scale(${m})"><polygon points="${ZEIGER}" transform="translate(9 9)"/><polygon points="${ZEIGER}" fill="#fff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="miter"/></g>`;
  }
};

/* ---- 8 Tastatur -------------------------------------------------------- */
const tastatur = {
  n: 168,
  baue(svg) {
    svg.innerHTML = `<defs><pattern id="tas-r" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.3"/></pattern></defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g></g><g></g>`;
    [this.tasten, this.hand] = svg.querySelectorAll("svg > g");
    const E = 70;                                               // halbe Tastenbreite im Bild
    this.ip = (r, l, z) => [720 + E * (r - l), 200 + E / 2 * (r + l) - z];
    this.E = E;
    const reihen = ["1234567890", "QWERTZUIOP", "ASDFGHJKLÖ", "YXCVBNM,.-"];
    this.t = [];
    reihen.forEach((z, l) => { [...z].forEach((c, r) => this.t.push({ c, r, l, b: 1 })); });
    this.t.push({ c: "⌫", r: 10, l: 0, b: 1.6 }, { c: "", r: 10, l: 1, b: 1.6, ein: 1 }, { c: "", r: 10, l: 2, b: 1.6 }, { c: "", r: 10, l: 3, b: 1.6 },
      { c: "", r: 0, l: 4, b: 2 }, { c: "", r: 2, l: 4, b: 6.6 }, { c: "", r: 8.6, l: 4, b: 3 });
    this.t.sort((a, b) => a.r + a.l - b.r - b.l || a.l - b.l);
    // Anschläge: [Bild, Finger, Zeichen]; der Finger schwebt über seiner Taste
    this.an = [[10, 0, "F"], [21, 2, "H"], [32, 1, "G"], [41, 0, "F"], [52, 1, "G"], [63, 2, "H"], [98, 3, "EIN"]];
    // Wo das Handgelenk steht, damit der gedrückte Finger die Mitte seiner Taste trifft
    this.lage = { g: 0.72, ansicht: [-12, 180, 0], dreh: 35, arm: 1500 };
    const trifft = (i, name, r, l) => { const z = this.ip(r, l, 3), h = handZeichnen({ ...this.lage, haltung: this.griff([0, 1, 2, 3].map(j => +(j === i))), an: name, x: z[0], y: z[1] }); return h.p.gelenk; };
    this.gelenk = trifft(1, "mittelfinger", 4.5, 2.5); const e = trifft(3, "kleiner", 10.45, 1.8); this.rueckt = [e[0] - this.gelenk[0], e[1] - this.gelenk[1]];
  },
  quader(r, l, z, b, t, h, oben, links, rechts = "#fff") {
    const P = (...q) => q.map(x => this.ip(...x).map(r1).join(",")).join(" ");
    const s = ` stroke="${INK}" stroke-width="4" stroke-linejoin="round"`;
    return `<polygon points="${P([r, l + t, z], [r + b, l + t, z], [r + b, l + t, z + h], [r, l + t, z + h])}" fill="${links}"${s}/>` +
      `<polygon points="${P([r + b, l, z], [r + b, l + t, z], [r + b, l + t, z + h], [r + b, l, z + h])}" fill="${rechts}"${s}/>` +
      `<polygon points="${P([r, l, z + h], [r + b, l, z + h], [r + b, l + t, z + h], [r, l + t, z + h])}" fill="${oben}"${s}/>`;
  },
  zeige(f) {
    // Druck je Anschlag: 4 Bilder hinab, 3 halten, 5 hinauf
    const druck = ab => { const i = f - ab; return i < 0 || i > 12 ? 0 : i < 4 ? haus(i / 4) : i < 7 ? 1 : 1 - (i - 7) / 5; };
    const gedrueckt = {}, finger = [0, 0, 0, 0];
    for (const [ab, n, c] of this.an) { const d = c === "EIN" && f > ab + 4 && f < 140 ? 1 : druck(ab); gedrueckt[c] = Math.max(gedrueckt[c] || 0, d); finger[n] = Math.max(finger[n], d); }
    const gruen = f >= 101 && f < 146, E = this.E;
    let s = this.quader(-0.35, -0.35, -46, 12.3, 5.7, 40, INK, INK, INK);
    for (const k of this.t) {
      const d = gedrueckt[k.ein ? "EIN" : k.c] || 0, h = 34 - 25 * d;
      s += this.quader(k.r + 0.07, k.l + 0.07, -6, k.b - 0.14, 0.86, h, k.ein && gruen ? GRUEN : "#fff", "url(#tas-r)");
      const [x, y] = this.ip(k.r + (k.ein ? 0.8 : 0.5), k.l + 0.5, h - 6);
      if (k.ein) s += `<path transform="matrix(${E} ${E / 2} ${-E} ${E / 2} ${r1(x)} ${r1(y)})" d="M.4,-.25V.08H-.4M-.2,-.12L-.4,.08L-.2,.28" fill="none" stroke="${INK}" stroke-width="0.09"/>`;
      else if (k.c) s += `<text transform="matrix(1 .5 -1 .5 ${r1(x)} ${r1(y)})" text-anchor="middle" dominant-baseline="central" font-family="'Space Mono',monospace" font-weight="700" font-size="${E * 0.56}">${k.c}</text>`;
    }
    this.tasten.innerHTML = s;
    // Hand: Zeige-, Mittel- und Ringfinger liegen über F, G und H; für die Eingabetaste rückt die ganze Hand hinüber
    const u = weg(f, 78, 18) - weg(f, 146, 18), wippt = 4 * Math.sin(PI2 * f / 84), h = handZeichnen({ ...this.lage, haltung: this.griff(finger), an: "gelenk", x: this.gelenk[0] + this.rueckt[0] * u, y: this.gelenk[1] + this.rueckt[1] * u - 46 * Math.sin(Math.PI * u) + wippt });
    this.hand.innerHTML = h.ganz;
  },
  /* Fingerhaltung: d 0 schwebt, 1 drückt. Weit gespreizt und fast gestreckt: So steht jeder Finger frei, auch wenn der daneben drückt */
  griff: d => ({ f: [[4, 10, 6, 14], [2, 10, 6, 3], [4, 10, 6, -9], [6, 12, 8, -24]].map((q, i) => [q[0] + 15 * d[i], q[1] + 12 * d[i], q[2] + 6 * d[i], q[3]]), d: [[48, 14], [42, 8], [34, 4]], h: [-4, 0] })
};

/* ---- 9 Zerfall in Quadrate, 10 Bildstörung: auf Leinwand -------------- */
const zerfall = {
  n: 180, leinwand: true, vorlage: { bild: "buero" },
  baue(c, v, o) {
    this.c = c.getContext("2d");
    return alsBild(o.bild).decode().then(() => {
      this.b = gerastert(alsBild(o.bild));
      /* nur Quadrate, die etwas von der Szene tragen, bekommen eine Kante */
      const p = this.b.getContext("2d").getImageData(0, 0, W, H).data;
      this.voll = Array.from({ length: 27 * 48 }, (_, k) => {
        const i = k % 48, j = Math.floor(k / 48);
        for (let y = j * 40 + 2; y < j * 40 + 40; y += 5) for (let x = i * 40 + 2; x < i * 40 + 40; x += 5) if (p[(y * W + x) * 4 + 2] !== 229) return true;
        return false;
      });
    });
  },
  zeige(f) {
    const c = this.c, A = 40;
    c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    const vor = f < 100 ? f - 18 : 168 - f;                     // hin, dann derselbe Weg zurück
    for (let j = 0; j < 27; j++) for (let i = 0; i < 48; i++) {
      const z = zufall(i * 31 + j * 7), ab = (47 - i) * 0.75 + j * 0.3 + z * 16, e = Math.min(Math.max((vor - ab) / 30, 0), 1);
      if (e >= 1) continue;
      const q = e * e, s = A * (1 - q), x = i * A + q * (420 + 360 * z), y = j * A - q * (260 + 420 * zufall(i + j * 53));
      c.drawImage(this.b, i * A, j * A, A, A, x + (A - s) / 2, y + (A - s) / 2, e ? s : A + 0.5, e ? s : A + 0.5);
      if (e > 0.02 && this.voll[j * 48 + i]) { c.lineWidth = 3; c.strokeStyle = INK; c.strokeRect(x + (A - s) / 2, y + (A - s) / 2, s, s); }
    }
  }
};
const stoerung = {
  n: 150, leinwand: true, vorlage: { bild: "buero" },
  baue(c, v, o) { this.c = c.getContext("2d"); return alsBild(o.bild).decode().then(() => { this.b = gerastert(alsBild(o.bild)); }); },
  zeige(f) {
    const c = this.c;
    c.drawImage(this.b, 0, 0, W, H);
    const an = (f >= 30 && f < 54) || (f >= 96 && f < 126);
    if (!an) return;
    const t = Math.floor(f / 4), stark = f < 60 ? 0.6 : 1;      // alle 4 Bilder ein neues Muster, kein Blitzen der ganzen Fläche
    for (let k = 0, y = 0; y < H; k++) {
      const h = 24 + Math.floor(zufall(t * 17 + k) * 110), z = zufall(t * 5 + k * 3);
      if (z > 0.45) {
        const dx = Math.round((zufall(t * 9 + k * 11) - 0.5) * 420 * stark);
        c.fillStyle = PAPIER; c.fillRect(0, y, W, h);
        c.drawImage(this.b, 0, y, W, Math.min(h, H - y), dx, y, W, Math.min(h, H - y));
        if (z > 0.86) { c.globalCompositeOperation = "multiply"; c.fillStyle = GRUEN; c.fillRect(960 + dx - 300 * z, y, 620 * zufall(k + t) + 80, Math.min(h, 60)); c.globalCompositeOperation = "source-over"; }
        if (z > 0.72 && z < 0.8) { c.fillStyle = INK; c.fillRect(700 + dx, y + h / 2, 480, 14); }
      }
      y += h;
    }
  }
};

Object.assign(EFFEKTE, { gluehen, strahlen, loch, schere, beben, epizentrum, maus, zeigerHaelt, tastatur, zerfall, stoerung });
}
