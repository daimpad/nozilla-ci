/* Spezialeffekte, Paket 1 „Bildfläche falten und wenden“. Aufbau: pipeline/LIESMICH.md */
"use strict";
{
/* Bild aus einem SVG-Text, einmal gerastert */
const p1bild = async svg => {
  const i = svgBild(svg);
  await i.decode();
  return gerastert(i);
};
const p1szene = async name => { const i = alsBild(name); await i.decode(); return gerastert(i); };
const sanft = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };

/* Ein flaches Blatt, das auf dem Boden steht und um seine Unterkante kippt.
   phi: 0 steht, 90 Grad liegt nach rechts vorn; k: Höhe. Die Bodenrichtung l bleibt, wie sie ist. */
function kippen(phi, k, [x, y]) {
  const S = Math.sin(phi) * k, C = Math.cos(phi) * k, c = -24 * S / 29.4, d = C - 12 * S / 29.4, a = 1 + c / 2, b = (d - 1) / 2;
  return `matrix(${a} ${b} ${c} ${d} ${x - a * x - c * y} ${y - b * x - d * y})`;
}

/* ---- Falten: Ein Blatt ist eine Liste von Flächen mit Ort auf dem Blatt (q) und im Bild (p) ---- */
const blattVoll = (b = W, h = H) => [{ q: [[0, 0], [b, 0], [b, h], [0, h]], p: [[0, 0], [b, 0], [b, h], [0, h]], m: [1, 0, 0, 1, 0, 0] }];
/* Faltet alles jenseits der Linie durch P mit der Normalen n; c = 1 liegt noch flach, c = -1 ist umgelegt */
function falten(flaechen, P, n, c, gilt = () => true, unten = false) {
  const l = Math.hypot(...n), [nx, ny] = [n[0] / l, n[1] / l], t = c - 1, fest = [], bewegt = [];
  const T = [1 + t * nx * nx, t * nx * ny, t * nx * ny, 1 + t * ny * ny], o = P[0] * nx + P[1] * ny; T.push(-t * o * nx, -t * o * ny);
  for (const F of flaechen) {
    if (!gilt(F)) { fest.push(F); continue; }
    const teil = [{ q: [], p: [] }, { q: [], p: [] }], N = F.p.length, weit = F.p.map(p => p[0] * nx + p[1] * ny - o);
    for (let i = 0; i < N; i++) {
      const j = (i + 1) % N, s = weit[i] > 0 ? 1 : 0;
      teil[s].q.push(F.q[i]); teil[s].p.push(F.p[i]);
      if ((weit[i] > 0) !== (weit[j] > 0)) {
        const u = weit[i] / (weit[i] - weit[j]), q = [0, 1].map(k => mische(F.q[i][k], F.q[j][k], u)), p = [0, 1].map(k => mische(F.p[i][k], F.p[j][k], u));
        teil.forEach(x => { x.q.push(q); x.p.push(p); });
      }
    }
    if (teil[0].q.length > 2) fest.push({ ...F, ...teil[0] });
    if (teil[1].q.length > 2) {
      const [a, b, C, d, e, f] = F.m, ab = p => [T[0] * p[0] + T[2] * p[1] + T[4], T[1] * p[0] + T[3] * p[1] + T[5]];
      bewegt.push({ ...F, q: teil[1].q, p: teil[1].p.map(ab), lage: (F.lage || 0) + 1, m: [T[0] * a + T[2] * b, T[1] * a + T[3] * b, T[0] * C + T[2] * d, T[1] * C + T[3] * d, ...ab([e, f])] });
    }
  }
  if (c < 0) bewegt.reverse();
  return unten ? [...bewegt, ...fest] : [...fest, ...bewegt];
}
/* Zeichnet das gefaltete Blatt: Vorderseite mit Bild, Rückseite weiß oder mit eigenem Bild */
function maleBlatt(c, flaechen, vorn, hinten, strich = 5, breite = W) {
  for (const F of flaechen) {
    const det = F.m[0] * F.m[3] - F.m[1] * F.m[2];
    c.beginPath(); F.p.forEach(p => c.lineTo(...p)); c.closePath();
    c.fillStyle = det > 0 ? PAPIER : WEISS; c.fill();
    const bild = det > 0 ? vorn : hinten;
    if (bild && Math.abs(det) > 0.01) {
      c.save(); c.clip(); c.transform(...F.m);
      if (det < 0) c.transform(-1, 0, 0, 1, breite, 0);
      c.drawImage(bild, 0, 0); c.restore();
    }
    c.beginPath(); F.p.forEach(p => c.lineTo(...p)); c.closePath();
    c.lineWidth = strich; c.lineJoin = "round"; c.strokeStyle = INK; c.stroke();
  }
}

/* ---- 8 Kulisse fällt um ------------------------------------------------ */
const p1kulisse = {
  n: 190,
  baue(svg) {
    const M = MASS.p1platz, s = this.s = M.s, [r, l, , a, b, h] = M.fuss.rathaus;
    svg.innerHTML = szene("p1leer", "p1ku");
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const w = weltIn(svg), quelle = document.createElementNS(NS, "g");
    quelle.innerHTML = szene("p1platz", "p1ku");
    const haus = ding(quelle, "rathaus");
    neu(w, `<filter id="p1ku-weiss" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="4" result="r"/><feFlood flood-color="#fff"/><feComposite in2="SourceAlpha" operator="in" result="w"/><feMerge><feMergeNode in="r"/><feMergeNode in="w"/></feMerge></filter>`, w.firstChild);
    this.fig = neu(w, ""); this.stuetze = neu(w, "");
    this.wand = neu(w, `<g></g><g filter="url(#p1ku-weiss)"></g><g></g>`);
    const [vorn, hinten, latten] = this.wand.children;
    vorn.append(haus); hinten.innerHTML = haus.outerHTML.replaceAll('data-id="rathaus"', "");
    const e = q => ipw(r + a, q[0], q[1], s), latte = (p, q) => zug([e(p), e(q)], 26, INK) + zug([e(p), e(q)], 18, WEISS);
    latten.innerHTML = latte([l + 0.5, 96], [l + b - 0.5, 8]) + latte([l + 0.5, 8], [l + b - 0.5, 96]) + latte([l + 0.25, 98], [l + b - 0.25, 98]) + latte([l + 0.25, 8], [l + b - 0.25, 8]);
    [this.vorn, this.hinten, this.latten] = [vorn, hinten, latten];
    this.fuss = ipw(r + a, l, 0, s); this.r = r + a; this.l = l; this.b = b;
    this.staub = neu(w, "");
  },
  zeige(f) {
    // erst wackelt die Wand, dann kippt sie nach vorn, federt nach und steht am Ende wieder auf
    // Wer dahinter arbeitet, erschrickt, wenn die Wand fällt, und zuckt danach ertappt mit den Schultern
    { const g = 2.05, [x, y] = ipw(1.4, 5.7, 0, this.s), u = (ab, n) => MENSCH.weich((f - ab) / n);
      const ruhig = { g, x, y, strich: 3.8, blick: 45, beine: MENSCH.stand(x, y, 45, g), arme: [{}, {}], mund: "gerade", augen: "punkt", lehne: 0, kopf: { neig: 5 } }, schreck = { ...ruhig, arme: [{ winkel: [58, 74], hand: "offen" }, { winkel: [66, 66], hand: "offen" }], augen: "gross", brauen: "hoch", mund: "staunen", lehne: -8, kopf: { neig: -4 } };
      const ertappt = { ...ruhig, blick: 28, beine: MENSCH.stand(x, y, 28, g), arme: [{ winkel: [24, 88], hand: "offen" }, { winkel: [24, 88], hand: "offen" }], mund: "schief", brauen: "sorge", kopf: { neig: 6 } };
      const q = f < 104 ? MENSCH.misch(ruhig, schreck, u(68, 8)) : f < 140 ? MENSCH.wechsel(schreck, ertappt, Math.min((f - 104) / 13, 1)) : MENSCH.wechsel(ertappt, ruhig, Math.min((f - 140) / 13, 1));
      this.fig.innerHTML = MENSCH.zeichne({ ...q, lid: MENSCH.lid(f, 4) }); }
    const t = anteil(f, 52, 26), faellt = Math.PI / 2 * t * t * t, prall = f >= 78 && f < 92 ? 0.09 * Math.sin(Math.PI * (f - 78) / 14) : 0, zurueck = sanft(f, 146, 30);
    const phi = Math.max((faellt - prall) * (1 - zurueck), 0) + (f > 24 && f < 52 ? 0.035 * Math.sin((f - 24) * 0.62) ** 2 * (1 + (f - 24) / 12) : 0);
    this.wand.setAttribute("transform", kippen(phi, 1, this.fuss));
    const vorne = phi < 0.88;                              // ab gut 50 Grad ist die Rückseite zu sehen
    this.vorn.style.display = vorne ? "" : "none"; this.hinten.style.display = this.latten.style.display = vorne ? "none" : "";
    const s = this.s, C = Math.cos(phi), S = Math.sin(phi);
    // zwei schräge Stützen, die mit der Wand mitgehen
    this.stuetze.innerHTML = [0.16, 0.84].map(q => { const l = this.l + this.b * q, o = ipw(this.r + 2.6 * S, l, 2.6 * 29.4 * C, s), u = ipw(this.r - 1.9 * C + 0.2, l, Math.max(1.9 * 29.4 * S, 0), s); return zug([o, u], 22, INK) + zug([o, u], 14, WEISS); }).join("");
    const d = f - 78;
    this.staub.innerHTML = d >= 0 && d < 12 ? [0, 1, 2, 3, 4, 5, 6].map(i => { const l = this.l + this.b * i / 6, p = ipw(this.r + 4.4 + d * 0.06, l, 0, s), q = ipw(this.r + 5.2 + d * 0.13, l + (i - 3) * 0.12, 6 + d, s); return zug([p, q], 9, INK); }).join("") : "";
  }
};

/* ---- 11 Über den Rand -------------------------------------------------- */
/* Gehen auf einer geraden Bahn durch den Raum: pt(d) gibt den Ort nach d Bildpunkten, die Füße setzen auf der Bahn auf */
function raumgang(f, { pt, L, ab, g, takt, schritt, blick }) {
  const s = MENSCH.gang(f, { von: [0, 0], bis: [L, 0], blick: 90, ab, g, takt, schritt }), o = pt(s.x), q = 7.5 * Math.cos(blick * Math.PI / 180) * g;
  return { ...s, x: o[0], y: o[1], blick, weg: s.x, beine: s.beine.map((e, i) => { const p = pt(e.fuss[0]); return { fuss: [p[0] + (i ? 1 : -1) * q, p[1] + e.fuss[1]], winkel: e.winkel }; }) };
}
const p1rand = {
  n: 230, varianten: { auf: "Rand fährt auf", handbreit: "Eine Handbreit, mehr nicht" },
  baue(svg, variante) {
    this.s = MASS.p1steg.s; this.knapp = variante === "handbreit";
    svg.innerHTML = `<defs>${RASTER("p1ra-r")}<clipPath id="p1ra-c"><rect x="90" y="70" height="850"/></clipPath></defs><rect width="${W}" height="${H}" fill="${WEISS}"/><rect width="${W}" height="${H}" fill="url(#p1ra-r)"/>
      <g clip-path="url(#p1ra-c)"><rect width="${W}" height="${H}" fill="${PAPIER}"/><g transform="translate(0 50)">${szene("p1steg", "p1ra")}</g><g></g></g><g></g>`;
    // Die Person geht vor allen Möbeln entlang: Sie liegt deshalb über der ganzen Szene
    const c = svg.querySelector("#p1ra-c rect"); this.c = c; this.rahmen = svg.lastElementChild; this.fig = svg.querySelector("g[clip-path]").lastElementChild;
    this.o = versatz(weltIn(svg));
  },
  zeige(f) {
    if (this.knapp) return this.handbreit(f);
    const g = 2.12, o = this.o, a = ipw(1.5, 3, 0, this.s), b = ipw(2.5, 3, 0, this.s), dx = b[0] - a[0], dy = b[1] - a[1], pt = d => [a[0] + o[0] + d, a[1] + o[1] + 50 + d * dy / dx];
    const D1 = 2.1 * dx, D2 = 2.7 * dx, AN = 14, blick = 72, M = MENSCH, k1 = raumgang(f, { pt, L: D1, ab: AN, g, takt: 7, schritt: 21, blick }), HIN = AN + k1.dauer, LOS = HIN + 38;
    const vor = 35 * g, druck = weg(f, HIN + 22, 12), k2 = raumgang(f, { pt: d => pt(D1 + d), L: D2, ab: LOS, g, takt: 9, schritt: 13, blick }), FREI = LOS + k2.dauer, los = weg(f, FREI, 8);
    // Der Rand steht dort, wo die Hände liegen; zum Schluss gibt er nach und fährt ganz auf
    const R0 = pt(D1)[0] + vor, prall = f >= HIN - 3 && f < HIN + 16 ? 9 * Math.exp(-(f - HIN + 3) / 5) * Math.sin((f - HIN + 3) * .9) : 0, wx = f < LOS ? R0 : k2.x + vor, rand = mische(wx, 1810, weg(f, FREI + 2, 18)) + prall;
    let h = f < HIN ? k1 : k2; const r = { arme: [{}, {}] };
    const hand = (x, y) => [-46, -58].map((q, i) => ({ zu: [x - 17, y + q * g], hand: "offen", handwinkel: -30, lage: i ? "hinten" : "vorn" }));
    h = { ...h, g, strich: 3.6, mund: "ruhig", lid: M.lid(f, 2) };
    if (f >= HIN - 8) {
      // Anstoßen: Kopf und Oberkörper federn zurück, dann ein Blick auf den Rand, dann beide Hände an den Rand und das Gewicht hinein
      const st = Math.sin(Math.PI * anteil(f, HIN - 4, 16)), staunt = { ...h, lehne: f < HIN + 2 ? 17 * weg(f, HIN - 8, 8) : 17 - 26 * weg(f, HIN + 2, 5) + 9 * weg(f, HIN + 9, 10), kopf: { neig: -10 * st }, augen: f < HIN + 6 ? "kneifen" : "gross", brauen: "hoch", mund: "klein", lid: 0, ...(f >= HIN ? r : {}) };
      const last = { ...h, lehne: 13 + 2 * Math.sin(f * .35), kruemme: 0, huefte: [-9, 1.5], arme: hand(h.x + vor, h.y), kopf: { neig: 2, dx: -2 }, augen: "kneifen", brauen: "aerger", mund: "gepresst", lid: 0 };
      const frei = { ...h, ...r, huefte: [0, 0], blick: 45, augen: "gross", brauen: "hoch", mund: "staunen", lid: 0 }, froh = { ...frei, ...M.freude(f, { blick: 45 }), augen: "froh", brauen: "keine", mund: "lachen" };
      if (f < LOS) { const m = M.misch({ ...staunt, arme: [{}, {}] }, last, druck); h = { ...m, arme: [0, 1].map(i => ({ von: f < HIN ? h.arme[i] : {}, nach: last.arme[i], t: druck })) }; }
      else if (f < FREI) h = last;
      else { h = M.misch({ ...last, arme: r.arme }, frei, los); h.arme = [0, 1].map(i => ({ von: {}, nach: last.arme[i], t: 1 - los })); if (f > FREI + 24) h = M.misch(frei, froh, weg(f, FREI + 24, 10)); }
    }
    this.fig.innerHTML = M.zeichne(h);
    this.c.setAttribute("width", r1(rand - 90));
    this.rahmen.innerHTML = `<rect x="90" y="70" width="${r1(rand - 90)}" height="850" fill="none" stroke="${INK}" stroke-width="12"/><path d="M${r1(rand + 14)},84V934H104" fill="none" stroke="${INK}" stroke-width="16"/>`;
  }
};

/* Fassung handbreit: Der Rand gibt einmal kurz nach und steht dann fest. Die Figur drückt weiter, lässt los und sieht ihn an */
p1rand.handbreit = function (f) {
  const g = 2.12, o = this.o, a = ipw(1.5, 3, 0, this.s), b = ipw(2.5, 3, 0, this.s), dx = b[0] - a[0], dy = b[1] - a[1], pt = d => [a[0] + o[0] + d, a[1] + o[1] + 50 + d * dy / dx], M = MENSCH, blick = 72;
  const D1 = 2.1 * dx, HAND = 58, k1 = raumgang(f, { pt, L: D1, ab: 14, g, takt: 7, schritt: 21, blick }), HIN = 14 + k1.dauer, LOS = HIN + 38, k2 = raumgang(f, { pt: d => pt(D1 + d), L: HAND, ab: LOS, g, takt: 12, schritt: 14, blick }), FEST = LOS + k2.dauer, AUS = FEST + 34;
  const vor = 35 * g, R0 = pt(D1)[0] + vor, prall = (ab, n, h) => f >= ab && f < ab + n ? h * Math.exp(-(f - ab) / 5) * Math.sin((f - ab) * .9) : 0, drueckt = f >= FEST && f < AUS ? 2.5 * Math.sin(f * 1.7) * weg(f, FEST, 6) : 0;
  const rand = (f < LOS ? R0 : k2.x + vor) + prall(HIN - 3, 19, 9) + prall(FEST, 14, 12) + drueckt, basis = { ...(f < LOS ? k1 : k2), g, strich: 3.6, mund: "ruhig", lid: M.lid(f, 2) };
  let h = basis;
  if (f >= HIN - 8) {
    const st = Math.sin(Math.PI * anteil(f, HIN - 4, 16)), staunt = { ...basis, lehne: f < HIN + 2 ? 17 * weg(f, HIN - 8, 8) : 17 - 26 * weg(f, HIN + 2, 5) + 9 * weg(f, HIN + 9, 10), kopf: { neig: -10 * st }, augen: f < HIN + 6 ? "kneifen" : "gross", brauen: "hoch", mund: "klein", lid: 0, ...(f >= HIN ? { arme: [{}, {}] } : {}) };
    const fest = weg(f, FEST, 8), greift = [-46, -58].map((q, i) => ({ zu: [rand - 17, basis.y + q * g], hand: "offen", handwinkel: -30, lage: i ? "hinten" : "vorn" }));
    const last = { ...basis, lehne: 13 + 6 * fest + 2 * Math.sin(f * .35), kruemme: 0, huefte: [-9 - 3 * fest, 1.5 + 1.5 * fest], arme: greift, kopf: { neig: 2 + 6 * fest, dx: -2 }, augen: "kneifen", brauen: "aerger", mund: "gepresst", lid: 0 };
    // Ausatmen, einen Blick auf den Rand, die Schultern sinken
    const muede = { ...basis, arme: [{}, {}], blick: 60, lehne: 3 - 2 * weg(f, AUS + 14, 12), kruemme: 5, huefte: [0, 1], kopf: { neig: 5 }, seh: [.7, -.1], augen: "halb", brauen: "sorge", mund: "schief", lid: M.lid(f, 2) };
    if (f < LOS) { const t = weg(f, HIN + 22, 12); h = { ...M.misch({ ...staunt, arme: [{}, {}] }, last, t), arme: [0, 1].map(i => ({ von: f < HIN ? basis.arme[i] : {}, nach: greift[i], t })) }; }
    else if (f < AUS) h = last;
    else { const t = M.weich(anteil(f, AUS, 14)); h = { ...M.misch({ ...last, arme: [{}, {}] }, muede, t), arme: [0, 1].map(i => ({ von: {}, nach: greift[i], t: 1 - t })) }; }
  }
  this.fig.innerHTML = M.zeichne(h);
  this.c.setAttribute("width", r1(rand - 90));
  this.rahmen.innerHTML = `<rect x="90" y="70" width="${r1(rand - 90)}" height="850" fill="none" stroke="${INK}" stroke-width="12"/><path d="M${r1(rand + 14)},84V934H104" fill="none" stroke="${INK}" stroke-width="16"/>`;
};

/* ---- 17 Klappbuch ------------------------------------------------------ */
const p1klapp = {
  n: 200,
  baue(svg) {
    const M = MASS.p1platz, s = this.s = M.s;
    svg.innerHTML = szene("p1platz", "p1kl");
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    const w = weltIn(svg), namen = ["rathaus", "fahne", "baum", "laterne", "a"];
    this.d = namen.map(k => { const e = viele(w, k), q = M.fuss[k] || [M.figuren.a[0] - 0.3, M.figuren.a[1] - 0.3, 0, 0.6, 0.6]; return { e, p: ipw(q[0] + q[3], q[1] + q[4], 0, s) }; });
    // Boden der Szene wird durch das Buch ersetzt
    const erstes = this.d[0].e[0];
    while (w.firstChild !== erstes) w.firstChild.remove();
    this.buch = neu(w, "", erstes); this.deckel = neu(w, "");
  },
  seite(theta, z = 0) {
    const s = this.s, R = 4.35, B = 4.75, C = Math.cos(theta), S = Math.sin(theta), P = (r, l, h) => ipw(R + r * C - h * S / 29.4, l, z + r * 29.4 * S + h * C, s);
    const v = [P(0, 0, 0), P(B, 0, 0), P(B, 8, 0), P(0, 8, 0)], linie = `stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"`;
    return `<polygon points="${ecken(v)}" fill="${WEISS}" ${linie}/>`;
  },
  zeige(f) {
    const s = this.s, auf = sanft(f, 16, 34) - sanft(f, 164, 28), theta = Math.PI * (1 - auf);
    const lage = r => kasten(r, 0, -14, 4.75, 8, 14, s, "url(#p1kl-raster)");
    this.buch.innerHTML = lage(-0.4) + (theta < 0.02 ? lage(4.35) : theta < Math.PI / 2 ? this.seite(theta) : "");
    this.deckel.innerHTML = theta >= Math.PI / 2 ? this.seite(theta, theta > Math.PI - 0.02 ? 5 : 0) : "";
    this.d.forEach((d, i) => {
      const u = weg(f, 46 + i * 9, 22) - weg(f, 142 + (4 - i) * 4, 16), feder = f > 46 + i * 9 && f < 90 + i * 9 ? 0.16 * Math.sin((f - 46 - i * 9) * 0.45) * Math.exp(-(f - 46 - i * 9) / 9) : 0;
      d.e.forEach(e => { e.style.display = u > 0.01 ? "" : "none"; if (u > 0.01) e.setAttribute("transform", kippen(Math.PI / 2 * (1 - u) + feder, Math.min(u * 3, 1), d.p)); });
    });
  }
};

/* ---- 37 Reißverschluss ------------------------------------------------- */
const p1zip = {
  n: 180, leinwand: true, vorlage: { bild: "buero", zu: "tal" },
  async baue(c, v, o) { this.c = c.getContext("2d"); this.a = await p1szene(o.bild); this.b = await p1szene(o.zu); },
  zeige(f) {
    const c = this.c, Y = -260 + 1510 * (sanft(f, 12, 50) - sanft(f, 122, 50)), ganz = 1000 * (sanft(f, 54, 18) - sanft(f, 112, 18));
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.b, 0, 0);
    // halbe Öffnung in jeder Zeile: über dem Schieber klafft das Bild auseinander
    const g = y => y >= Y ? 0 : 0.62 * Math.pow(Y - y, 1.08) * Math.min((Y - y) / 260, 1) + 2 + ganz;
    for (let y = 0; y < H; y += 3) {
      const q = g(y);
      if (q > 990) continue;
      c.drawImage(this.a, 0, y, 960, 3, -q, y, 960, 3);
      c.drawImage(this.a, 960, y, 960, 3, 960 + q, y, 960, 3);
    }
    // Das Band läuft erst von oben ins Bild, davor und danach ist die Szene unberührt
    const E = -20 + (H + 60) * (weg(f, 0, 14) - weg(f, 168, 11));
    if (E > -20) for (const v of [-1, 1]) {
      // Band und Zähne
      c.beginPath(); for (let y = -20; y <= E; y += 12) c.lineTo(960 + v * (g(y) + 5), y); for (let y = E; y >= -20; y -= 12) c.lineTo(960 + v * (g(y) + 44), y);
      c.closePath(); c.fillStyle = WEISS; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
      c.fillStyle = INK;
      for (let i = 0; i < 42; i++) {
        const y = i * 28 + (v > 0 ? 14 : 0) - 20; if (y > E - 14) break;
        const x = 960 + v * g(y), dx = v * (g(y - 6) - g(y + 6)) / 12;
        c.save(); c.translate(x, y); c.rotate(Math.atan(-dx) * 0.9); c.fillRect(v > 0 ? -9 : -19, -8, 28, 16); c.restore();
      }
    }
    // Schieber mit Anhänger
    c.save(); c.translate(960, Y); c.lineWidth = 7; c.strokeStyle = INK; c.fillStyle = WEISS; c.lineJoin = "round";
    c.beginPath(); [[-62, -66], [62, -66], [44, 44], [-44, 44]].forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); c.stroke();
    const pendel = 0.16 * Math.sin(f * 0.35) * (f > 18 && f < 72 || f > 116 && f < 168 ? 1 : 0);
    c.rotate(pendel); c.fillRect(-26, -8, 52, 190); c.strokeRect(-26, -8, 52, 190); c.strokeRect(-9, 130, 18, 30); c.fillStyle = INK; c.fillRect(-26, -8, 52, 22);
    c.restore();
  }
};

/* ---- 38 Papierflieger -------------------------------------------------- */
const p1flieger = {
  n: 190, leinwand: true, vorlage: { bild: "buero", zu: "quartier" },
  async baue(c, v, o) { this.c = c.getContext("2d"); this.a = await p1szene(o.bild); this.b = await p1szene(o.zu); },
  zeige(f) {
    const c = this.c, u = weg(f, 14, 18), k = (ab, n) => Math.cos(Math.PI * sanft(f, ab, n)), M = H / 2;
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (u <= 0) { c.drawImage(this.a, 0, 0); return; }
    c.drawImage(this.b, 0, 0);
    let F = blattVoll(); const nase = [W, M], t8 = Math.PI / 8;
    if (f > 36) { const q = k(36, 14); F = falten(F, nase, [1, -1], q); F = falten(F, nase, [1, 1], q); }
    if (f > 54) { const q = k(54, 14); F = falten(F, nase, [Math.sin(t8), -Math.cos(t8)], q); F = falten(F, nase, [Math.sin(t8), Math.cos(t8)], q); }
    if (f > 72) { F = falten(F, [0, M], [0, 1], k(72, 14), undefined, true); }
    if (f >= 86) {
      // Flügel: die vordere Lage klappt zu uns herab, die hintere weicht nach hinten
      const v = sanft(f, 88, 10), nach = F.length / 2;
      F = F.map((x, i) => ({ ...x, vorn: i >= nach }));
      const fluegel = (x, q) => falten(x, [0, M - 74], [0.05, -1], q);
      F = [...fluegel(F.filter(x => !x.vorn), 1 - 0.45 * v), ...fluegel(F.filter(x => x.vorn), 1 - 1.42 * v)];
    }
    // Flug: kurzer Rückzug, dann im Bogen hinaus in das nächste Bild
    const z = 0.62, zug0 = sanft(f, 100, 10), flug = Math.pow(anteil(f, 110, 62), 1.25), gross = mische(1, z, u) * (1 - 0.62 * flug);
    const x = 960 - 90 * zug0 * (1 - flug) + 1350 * flug, y = M - 40 * u + 60 * Math.sin(Math.PI * flug * 1.1) - 560 * flug * flug, w = -0.06 * zug0 - 0.3 * flug + 0.22 * Math.sin(flug * 6);
    const C = Math.cos(w) * gross, S = Math.sin(w) * gross;
    c.save(); c.setTransform(C, S, -S, C, x - C * 960 + S * M, y - S * 960 - C * M);
    maleBlatt(c, F, this.a, null, 6 / Math.max(gross, 0.3));
    c.restore();
  }
};

/* ---- 39 Wegwischen ----------------------------------------------------- */
const p1wisch = {
  n: 180, vorlage: { bild: "buero", zu: "quartier" },
  baue(svg, v, o) {
    const b = (n, k, x) => `<g transform="translate(${x} 0)">${szene(n, k)}<path d="M0,0V${H}" stroke="${INK}" stroke-width="8"/></g>`;
    svg.innerHTML = `<g>${b(o.bild, "p1wa", 0)}${b(o.zu, "p1wb", W)}${b(o.bild, "p1wc", 2 * W)}</g><g></g>`;
    [this.g, this.h] = svg.children;
    this.linien = this.g.querySelectorAll(":scope > g > path:last-child");
  },
  zeige(f) {
    // zwei Wischer je Schleife: aufsetzen, ziehen, loslassen, das Bild rastet ein
    const k = f < 90 ? 0 : 1, i = f - 90 * k, zieht = sanft(i, 26, 16), rastet = weg(i, 40, 16), klebt = 1130 * zieht, x = klebt + (W - 1130) * rastet;
    this.g.setAttribute("transform", `translate(${r1(-(k * W + x))} 0)`);
    this.linien.forEach(l => { l.style.display = x > 0 && x < W ? "" : "none"; });
    const da = weg(i, 6, 16), fort = weg(i, 44, 20), hx = 1560 - klebt - 260 * fort, hy = 610 + 700 * (1 - da) + 800 * fort;
    this.h.innerHTML = da > 0 && fort < 1 ? handZeichnen({ haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", x: hx, y: hy, g: 0.86, dreh: -16 - 8 * zieht, strich: 8 }).ganz : "";
  }
};

/* ---- 40 Drehtür -------------------------------------------------------- */
/* Eine Bildfläche, die um ihre senkrechte Mitte gedreht ist, in schmalen Streifen */
function drehflaeche(c, vorn, hinten, w, g) {
  const C = Math.cos(w), S = Math.sin(w), D = 2600, seite = C >= 0, bild = seite ? vorn : hinten, n = 160, b = W / n;
  const ort = X => { const p = D / (D + X * S); return [960 + g * X * C * p, g * H / 2 * p]; };
  for (let i = 0; i < n; i++) {
    const X = -960 + i * b, [x0, h0] = ort(X), [x1] = ort(X + b), q = seite ? i * b : W - (i + 1) * b;
    c.drawImage(bild, q, 0, b, H, Math.min(x0, x1) - 0.4, H / 2 - h0, Math.abs(x1 - x0) + 0.8, 2 * h0);
  }
  const [a, ha] = ort(-960), [e, he] = ort(960);
  return [[a, H / 2 - ha], [e, H / 2 - he], [e, H / 2 + he], [a, H / 2 + ha]];
}
const p1dreh = {
  n: 200, leinwand: true, vorlage: { bild: "buero", zu: "p1vor" },
  async baue(c, v, o) { this.c = c.getContext("2d"); this.a = await p1szene(o.bild); this.b = await p1szene(o.zu); },
  zeige(f) {
    const c = this.c, w = Math.PI * (sanft(f, 24, 56) + sanft(f, 124, 56)), g = 1 - 0.24 * Math.abs(Math.sin(w)) ** 0.7;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    if (Math.abs(Math.sin(w)) > 0.004) {
      c.lineWidth = 7; c.strokeStyle = INK;
      for (const y of [H / 2 - g * H / 2, H / 2 + g * H / 2]) { c.beginPath(); c.ellipse(960, y, 960 * g, 330 * g * Math.abs(Math.sin(w)) ** 0.7 * 0.55, 0, 0, PI2); c.stroke(); }
    }
    const e = drehflaeche(c, this.a, this.b, w, g);
    if (Math.abs(Math.sin(w)) > 0.004) {
      c.lineWidth = 12; c.lineJoin = "round"; c.beginPath(); e.forEach(p => c.lineTo(...p)); c.closePath(); c.stroke();
      c.fillStyle = INK; c.fillRect(960 - 9, 0, 18, H / 2 - g * H / 2 + 4); c.fillRect(960 - 9, H / 2 + g * H / 2 - 4, 18, H);
    }
  }
};

/* ---- 54 Rückseite des Blatts ------------------------------------------- */
const p1rueck = {
  n: 200, leinwand: true, vorlage: { bild: "buero" },
  async baue(c, v, o) {
    this.c = c.getContext("2d"); this.a = await p1szene(o.bild);
    const st = (d, w = 7) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const zeilen = (x, y, n, b) => Array.from({ length: n }, (_, i) => { let d = `M${x},${y + i * 46}`; for (let q = 0; q < b * (0.7 + 0.3 * zufall(i + x)); q += 22) d += `q11,${-18 * zufall(q + i * 7 + x)} 22,0`; return st(d, 6); }).join("");
    const klebe = (x, y, w) => `<g transform="translate(${x} ${y}) rotate(${w})"><path d="M-120,-32H120L112,-16L120,0L112,16L120,32H-120L-112,16L-120,0L-112,-16Z" fill="url(#p1ru-r)" stroke="${INK}" stroke-width="5"/></g>`;
    const zettel = (x, y, w, i, f = WEISS) => `<g transform="translate(${x} ${y}) rotate(${w})"><rect x="8" y="8" width="230" height="230"/><rect width="230" height="230" fill="${f}" stroke="${INK}" stroke-width="6"/>${i}</g>`;
    const zeichen = t => `<text x="115" y="180" font-family="'Zilla Slab',Georgia,serif" font-weight="700" font-size="190" text-anchor="middle">${t}</text>`;
    this.b = await p1bild(`<defs>${RASTER("p1ru-r")}</defs><rect width="${W}" height="${H}" fill="${WEISS}"/>` +
      zeilen(170, 190, 5, 520) + st("M165,325L640,300M165,330L640,310", 9) + zeilen(200, 640, 3, 420) +
      st("M760,300C900,220 1010,250 1090,360M1090,360l-52,-22M1090,360l8,-58", 11) + st("M610,700C760,860 1010,830 1130,640M1130,640l-56,14M1130,640l14,58", 11) +
      st("M960,410h330v230h-330zM960,410l165,-110l165,110M1080,640v-120h90v120", 8) + st("M930,300L1330,680M1330,300L930,680", 13) +
      zettel(1440, 190, 7, zeichen("?")) + zettel(1490, 560, -5, `<path d="M52,122l44,48l86,-106" fill="none" stroke="${INK}" stroke-width="26"/>`, GRUEN) + zettel(690, 440, -8, zeichen("!")) +
      klebe(130, 70, -38) + klebe(1790, 74, 36) + klebe(126, 1000, 40) + klebe(1796, 1006, -40) + st("M250,880h360M250,880l26,-22M250,880l26,22M610,880l-26,-22M610,880l-26,22", 8));
  },
  zeige(f) {
    // Die Faltkante wandert schräg über das Blatt; dabei rückt es nach, bis die Rückseite am selben Platz liegt
    const c = this.c, u = sanft(f, 26, 46), v = sanft(f, 134, 46);
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (u <= 0 || v >= 1) { c.drawImage(this.a, 0, 0); return; }
    if (u >= 1 && v <= 0) { c.drawImage(this.b, 0, 0); return; }
    const hin = v <= 0, t = hin ? u : v, schraeg = 0.2 * Math.sin(Math.PI * t), L = W * (1 - t);
    c.fillStyle = "#fff"; c.fillRect(0, 0, W, H); c.fillStyle = this.r || (this.r = this.muster()); c.fillRect(0, 0, W, H);
    const g = 1 - 0.1 * Math.sin(Math.PI * t);
    c.setTransform(g, 0, 0, g, 960 * (1 - g) + W * t * g, 540 * (1 - g));
    const F = falten(blattVoll(), [L, H * 0.5], [1, schraeg], -1);
    maleBlatt(c, F, hin ? this.a : this.b, hin ? this.b : this.a, 7);
  },
  muster() { const m = document.createElement("canvas"); m.width = m.height = 12; const x = m.getContext("2d"); x.fillStyle = WEISS; x.fillRect(0, 0, 12, 12); x.fillStyle = INK; x.beginPath(); x.arc(6, 6, 2, 0, PI2); x.fill(); return this.c.createPattern(m, "repeat"); }
};

/* ---- 55 Abgerissenes Kalenderblatt ------------------------------------- */
const p1kalender = {
  n: 200,
  baue(svg) {
    const B = 1180, O = 830, X = 370, Y = 130, zack = Array.from({ length: 30 }, (_, i) => [i * B / 29, 58 + (i % 2 ? 16 : 0) + 8 * zufall(i)]);
    const eins = (k, unten) => `<g transform="translate(${X} ${Y})"><g><polygon points="${ecken([...zack, [B, O], [0, O]])}" fill="${PAPIER}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>
      <svg x="180" y="130" width="960" height="660" viewBox="330 0 1260 960" preserveAspectRatio="xMidYMid slice">${szene("buero", "p1k" + k)}</svg><text x="60" y="235" font-family="'Zilla Slab',Georgia,serif" font-weight="700" font-size="190">${14 + k}</text></g></g>`;
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${WEISS}"/><rect width="${W}" height="${H}" fill="url(#p1k-r)"/><defs>${RASTER("p1k-r")}</defs>
      <rect x="${X + 18}" y="${Y + 10}" width="${B}" height="${O + 8}"/>${[14, 7].map(q => `<rect x="${X + q - 7}" y="${Y + 40}" width="${B}" height="${O - 40 + q}" fill="${WEISS}" stroke="${INK}" stroke-width="4"/>`).join("")}` +
      [3, 2, 1, 0].map(k => eins(k)).join("") +
      `<g transform="translate(${X} ${Y})"><rect x="-14" y="-24" width="${B + 28}" height="92" fill="${WEISS}" stroke="${INK}" stroke-width="7"/>${[0.18, 0.5, 0.82].map(q => `<rect x="${B * q - 14}" y="-62" width="28" height="86" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`).join("")}<path d="M10,40H${B - 10}" stroke="${INK}" stroke-width="4" stroke-dasharray="16 12"/></g>`;
    this.b = [...svg.querySelectorAll("svg > g > g")].filter(g => g.querySelector("svg")).reverse();
    // Jeden Tag liegt ein Stapel mehr auf dem Tisch, sonst ändert sich nichts
    this.b.forEach((g, k) => { const a = ding(g, "akten"), h = 15 * 3.2; let oben = a; for (let i = 1; i <= k; i++) { const c = a.cloneNode(true); c.removeAttribute("data-id"); c.setAttribute("transform", `translate(${i % 2 ? 5 : -3} ${-h * i})`); oben.after(c); oben = c; } });
  },
  zeige(f) {
    this.b.forEach((g, k) => {
      if (k === 3) return;
      // anreißen, kurz hängen, dann trudelt das Blatt hinunter
      const ab = 30 + k * 50, ruck = sanft(f, ab, 7), t = Math.max(f - ab - 9, 0), y = 46 * ruck + 1.15 * t * t, w = 3.2 * ruck + 0.75 * t * (k % 2 ? -1 : 1) - (k % 2 ? 6.4 * ruck : 0);
      g.style.display = y > 1300 ? "none" : "";
      g.setAttribute("transform", `translate(${r1((k % 2 ? -5 : 5) * t)} ${r1(y)}) rotate(${r1(w)} ${k % 2 ? 1100 : 80} 60)`);
    });
  }
};

Object.assign(EFFEKTE, { p1kulisse, p1rand, p1klapp, p1zip, p1flieger, p1wisch, p1dreh, p1rueck, p1kalender });
}
