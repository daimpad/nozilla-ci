/* Paket 25: Blatt, Rahmen, Spiel. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
/* ---- Kleine Hilfen ---- */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
const rechteck = (x, y, b, h, fill = WEISS, w = 6, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const strich = (d, w = 6, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}"${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"${mehr}/>`;
const haken = (x, y, g, w = 14) => strich(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 14) => strich(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const stueck = (name, id) => TEILE[name].replaceAll("server-raster", id);
const ausrufe = (r0, r2, von, bis, n, w = 8) => { let d = ""; for (let i = 0; i < n; i++) { const a = mische(von, bis, n > 1 ? i / (n - 1) : 0) * Math.PI / 180; d += `M${r1(r0 * Math.cos(a))},${r1(r0 * Math.sin(a))}L${r1(r2 * Math.cos(a))},${r1(r2 * Math.sin(a))}`; } return strich(d, w); };
/* Sprechblase, Spitze bei (0, 0), Mitte bei (x, y), halbe Maße a und b */
const blase = (x, y, a, b, w = 5) => { const q = x < 0 ? -1 : 1; return `<path d="M0,0L${r1(x - q * a * 0.6)},${r1(y + b * 0.8)}A${a},${b} 0 1 ${q > 0 ? 1 : 0} ${r1(x - q * a * 0.2)},${r1(y + b * 0.98)}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`; };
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
const wippe = (f, ab, n, h) => { const t = anteil(f, ab, n); return h * (1 - t) * Math.sin(t * Math.PI * 4); };      // Nachschwingen, klingt aus
/* Ein Formular von vorn, links oben bei (0, 0) */
const formular = (b, h, w = 5, zeilen = 4) => { let d = ""; for (let i = 0; i < zeilen; i++) d += `M${r1(b * 0.16)},${r1(h * (0.36 + 0.15 * i))}H${r1(b * (i % 2 ? 0.62 : 0.84))}`; return `<rect x="8" y="8" width="${b}" height="${h}"/>` + rechteck(0, 0, b, h, WEISS, w) + `<rect x="${r1(b * 0.16)}" y="${r1(h * 0.12)}" width="${r1(b * 0.44)}" height="${r1(h * 0.09)}"/>` + strich(d, w); };

/* ---- Bewegliche Figuren (kern/mensch.js) ----------------------------------
   POSE[name] = i => Angaben für eine Figur, die nach rechts blickt: [0] ist der nahe Arm oder Fuß. Orte (h: Hände, fuesse) in
   Einheiten ab dem Fußpunkt. i zählt Bilder eines Übergangs oder, beim Gehen, Doppelschritte. */
const EINHEIT = 2.88;                                         // Bildpunkte je Einheit bei Größe 1: rund 270 hoch
const POSE = {}, WER = {};
let JETZT = 0;
const Arm = (a, b, hand = "locker") => ({ winkel: [a, b], hand });
const HAENGT = Arm(-4, 18), HOCH = Arm(150, 12, "offen"), ZUCKT = Arm(16, 98, "offen");
const FROH = { augen: "froh", mund: "lachen" }, STAUNT = { augen: "gross", brauen: "hoch", mund: "staunen" }, SORGE = { augen: "gross", brauen: "sorge", mund: "welle" }, MUEHE = { augen: "kneifen", brauen: "tief", mund: "gepresst" };
/* Gehen aus dem zurückgelegten Weg: ein Fuß am Boden bleibt stehen, während der Körper weiterzieht. u: Doppelschritte */
function schreiten(u, laenge = 34, laeuft = false) {
  const steht = laeuft ? 0.34 : 0.58, a = laenge * steht / 2, sanft = t => t * t * (3 - 2 * t), c = Math.cos(u * PI2);
  const fuesse = [0, 1].map(i => {
    const p = ((u + i * 0.5) % 1 + 1) % 1; if (p < steht) { const q = p / steht; return { fuss: [a - 2 * a * q, 0], winkel: q < 0.2 ? -14 * (1 - q / 0.2) : q > 0.6 ? (laeuft ? 34 : 26) * sanft((q - 0.6) / 0.4) : 0 }; }
    const q = (p - steht) / (1 - steht), hoch = Math.sin(Math.PI * q); return { fuss: [-a + 2 * a * sanft(q), -(laeuft ? 11 : 4.5) * hoch], winkel: mische(laeuft ? 34 : 26, -14, sanft(q)) + (laeuft ? 34 : 10) * hoch };
  });
  return { fuesse, huefte: [0, laeuft ? 1.2 + 1.4 * Math.cos(u * 2 * PI2) : 1.5 + 0.7 * Math.cos(u * 2 * PI2)], h: [-1, 1].map(s => ({ winkel: [s * c * (laeuft ? 36 : 20) - 4, laeuft ? 78 : 16 + Math.max(s * c, 0) * 10], hand: laeuft ? "faust" : "locker" })) };
}
/* Gang mit eigener Haltung der Arme: null schwingt mit */
const gang = (mehr = {}, laenge = 34, laeuft = false) => i => { const s = schreiten(i, laenge, laeuft); return { ...s, ...mehr, h: s.h.map((a, j) => mehr.h && mehr.h[j] || a) }; };
/* zurückgelegter Weg in Bildpunkten → Doppelschritte */
const schritt = (weit, g = 1, laenge = 34) => (weit + 6000) / (laenge * EINHEIT * g);
/* von einer Haltung zur nächsten in n Bildern; ein Arm geht dabei seinen Weg über die Gelenke */
const folge = (a, b, n = 6) => i => zwischen(a, b, MENSCH.weich(i / n));
function zwischen(a, b, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const ohne = q => { const { h, ...r } = q; return { blick: 90, ...r }; }, hand = q => [0, 1].map(j => q.h && q.h[j] || HAENGT), A = hand(a), B = hand(b);
  return { ...MENSCH.misch(ohne(a), ohne(b), t), h: [0, 1].map(j => ({ von: A[j], nach: B[j], t })) };
}
const pose = (wer, l) => { for (const n in l) { WER[n] = wer; POSE[n] = typeof l[n] === "function" ? l[n] : () => l[n]; } };
/* Angaben für MENSCH: Fußpunkt x, y, Größe g, sp = −1 blickt nach links, mehr überschreibt */
function angaben([name, i = 0, x, y, g = 1, sp = 1, mehr = {}], w = 5) {
  const m = EINHEIT * g, { h, fuesse, sitz, ...p } = POSE[name](Math.max(i, 0)), ort = q => [x + sp * q[0] * m, y + q[1] * m], um = l => sp < 0 ? [l[1], l[0]] : l;
  const arm = e => !e ? HAENGT : Array.isArray(e) ? { zu: ort(e), hand: e[2] || "faust" } : e.von ? { ...e, von: arm(e.von), nach: arm(e.nach), hand: e.hand || (e.t < 0.5 ? arm(e.von) : arm(e.nach)).hand } : e;
  const b = p.blick ?? 90, q = { lid: MENSCH.lid(JETZT, name.length + name.charCodeAt(0)), ...p, x, y, g: m, wer: WER[name], strich: w, blick: sp < 0 ? 360 - b : b, arme: um((h || [HAENGT, HAENGT]).map(arm)), ...mehr };
  if (p.huefte) q.huefte = [p.huefte[0] * sp, p.huefte[1]];
  if (sitz) q.sitz = ort(sitz);
  if (fuesse) q.beine = um(fuesse.map(e => ({ winkel: 0, ...e, fuss: ort(e.fuss || e) })));
  return q;
}
/* Die Person zu Bild f: lage(f) nennt Haltung und Ort. An den Bildern in wechsel geht sie in n Bildern von der alten Haltung in die neue. */
function person(f, lage, wechsel = [], n = 6) {
  let q = angaben(lage(f));
  for (const a of wechsel) if (f >= a && f < a + n) { const v = lage(a - 0.001), z = lage(f); v[2] = z[2]; v[3] = z[3]; v[4] = z[4]; q = { ...MENSCH.misch(angaben(v), q, MENSCH.weich((f - a + 1) / (n + 1))), x: q.x, y: q.y, g: q.g, strich: q.strich, lid: q.lid, wer: q.wer }; }
  return q;
}
const zeichne = (q, mehr) => MENSCH.zeichne(mehr ? { ...q, ...mehr } : q);
/* Hände im Bild, [0] die nahe (der Figur, die nach rechts blickt) */
const haende = (q, sp = 1) => { const h = MENSCH.stelle({ ...q, ding: "@@" }).haende; return sp < 0 ? [h[1], h[0]] : h; };

const einstellen = f => { JETZT = f; };
/* Gehen im isometrischen Raum: Füße entlang der Laufrichtung n auf dem Boden. weit: zurückgelegter Weg im Bild, m: Bildpunkte je Einheit */
function isoGang(x, y, m, n, blick, weit, laenge = 27, mehr = {}) {
  const s = schreiten((weit + 3000) / (laenge * m), laenge);
  return { x, y, g: m, blick, huefte: [0, s.huefte[1]], arme: s.h, beine: s.fuesse.map(e => ({ fuss: [x + n[0] * e.fuss[0] * m, y + n[1] * e.fuss[0] * m + e.fuss[1] * m], winkel: e.winkel })), ...mehr };
}
/* Haltung zu Bild f aus lage(f); an den Bildern in wechsel geht die alte in n Bildern in die neue über */
function ueber(f, lage, wechsel, n = 7) {
  const q = lage(f);
  for (const a of wechsel) if (f >= a && f < a + n) { const v = lage(a - 0.001); return { ...MENSCH.misch(v, q, MENSCH.weich((f - a + 1) / (n + 1))), x: q.x, y: q.y, g: q.g, strich: q.strich, lid: q.lid, wer: q.wer }; }
  return q;
}
/* ---- 204 Hindernislauf von der Seite ----------------------------------- */
/* Sprung mit Schwerkraft wie im Jump-and-Run: hinauf bremst STEIGT, hinab zieht FAELLT stärker. Zeiten in Bildern, Höhen in Bildpunkten */
const STEIGT = 3.4, FAELLT = 4.9;
const satz = (gipfel, hoch, von = 0, auf = 0) => ({ gipfel, hoch, von, auf, ab: gipfel - Math.sqrt(2 * (hoch - von) / STEIGT), an: gipfel + Math.sqrt(2 * (hoch - auf) / FAELLT) });
const luft = (fuesse, winkel, h, mehr) => ({ fuesse: fuesse.map((e, i) => ({ fuss: e, winkel: winkel[i] })), h, ...mehr });
pose("", {
  "l-rennt": gang({ lehne: 13, mund: "gerade", brauen: "tief" }, 75.76, true),
  "l-ab": luft([[-19, -6], [13, -17]], [52, 8], [Arm(-46, 60, "faust"), Arm(108, 14, "faust")], { lehne: 16, huefte: [0, -3], mund: "lachen", augen: "gross" }),
  "l-gipfel": luft([[-7, -17], [15, -14]], [36, 0], [Arm(-34, 56, "faust"), Arm(112, 8, "faust")], { lehne: 8, mund: "lachen", augen: "gross" }),
  "l-faellt": luft([[13, -4], [-6, -9]], [-12, 24], [Arm(-70, 24, "offen"), Arm(104, 20, "offen")], { lehne: 4, mund: "staunen", augen: "gross", kopf: { neig: 7 } })
});
const p25Lauf = {
  n: 180,
  baue(svg) {
    const V = this.V = 16, n = this.n, L = this.L = V * n, B = this.B = 800, X = this.X = 560;                       // Die Welt wiederholt sich nach L
    svg.innerHTML = grund("p25l-r", "<g></g><g></g><g></g><g></g><g></g><g></g><g></g><g></g>");
    const [wolken, fern, boden, hind, fig, ding, staub, zahl] = [...svg.children].slice(2);
    Object.assign(this, { wolken, fern, boden, hind, ding, fig, staub });
    const oft = (q, breit, k) => Array.from({ length: k }, (_, i) => `<g transform="translate(${r1((i - 1) * breit)} 0)">${q}</g>`).join("");
    // Himmel ein Viertel, Amtshäuser halb so schnell
    wolken.innerHTML = oft(NATUR.wolke(150, 300, 190, { form: 0, strich: 3.5 }) + NATUR.wolke(520, 236, 140, { form: 1, strich: 3.5 }), L / 4, 5);
    let q = "", x = 0; const P = L / 2;
    for (let i = 0; i < 7; i++) {
      const b = P / 7 - 30 + 36 * (zufall(i + 3) - 0.5), h = 200 + 190 * zufall(i * 3 + 1); let t = rechteck(x, B - h, b, h + 60, i % 2 ? "url(#p25l-r)" : WEISS, 3.5);
      if (i % 3 === 1) t += vieleck([[x - 12, B - h], [x + b / 2, B - h - 66], [x + b + 12, B - h]], WEISS, 3.5);
      for (let a = 0; a < 3; a++) for (let c = 0; c < Math.floor((h - 40) / 62); c++) t += rechteck(x + b * (0.14 + a * 0.27), B - h + 28 + c * 62, b * 0.17, 34, PAPIER, 3);
      q += t; x += P / 7;
    }
    fern.innerHTML = oft(q, P, 4);
    // Boden aus Platten
    const m = 30, a = L / m; let d = ""; for (let i = 0; i < m; i++) d += rechteck(i * a, B, a, 52, i % 2 ? WEISS : "url(#p25l-r)", 5);
    boden.innerHTML = oft(d, L, 3);
    // Sprünge: über ein Formular, auf den Stapel hinauf, von ihm herunter, weit über drei Formulare
    const T = 112; this.T = T;
    this.spr = [satz(30, 240), satz(70, 262, 0, T), satz(102, 250, T, 0), satz(146, 345)];
    const ort = f => X + f * V, blatt = (h, b = 104) => formular(b, h, 5), stapelB = (this.spr[2].ab - this.spr[1].an) * V + 130;
    let s = `<rect x="9" y="9" width="${r1(stapelB)}" height="${T - 9}"/>`; for (let i = 0; i < 4; i++) s += rechteck((i % 2) * 12, T - (i + 1) * T / 4, stapelB - 12, T / 4, WEISS, 5) + strich(`M${r1(stapelB - 78 + (i % 2) * 12)},${r1(T - (i + 0.5) * T / 4)}h44`, 3.5);
    hind.innerHTML = oft([[ort(30) - 46, 134, blatt(134)], [ort(this.spr[1].an) - 74, T, s], [ort(146) - 190, 120, blatt(120)], [ort(146) - 58, 160, blatt(160)], [ort(146) + 74, 120, blatt(120)]].map(([x, h, g]) => `<g transform="translate(${r1(x)} ${B - h})">${g}</g>`).join(""), L, 3);
    // Kamera: Sie läuft der Figur beim Sprung etwas hinterher und hebt sich ein wenig mit; geglättet über den ganzen Umlauf
    const roh = Array.from({ length: n }, (_, f) => this.hoehe(f)[0]), glatt = (l, r) => l.map((_, i) => { let u = 0, w = 0; for (let j = -r; j <= r; j++) { const k = 1 + Math.cos(Math.PI * j / (r + 1)); u += k * l[(i + j + n) % n]; w += k; } return u / w; });
    this.hebt = glatt(roh, 9).map(v => 0.24 * v); this.eilt = glatt(roh.map(h => h > 1 ? 1 : 0), 14).map(v => 150 * (v - 0.35));
    this.hak = [30, 54, 86, 139, 153].map((t, i) => ({ t, x: ort(t) + 104, h: i === 1 ? 170 : this.hoehe(t)[0] + 205 }));
    this.box = i => [130 + i * 92, 78];
    zahl.innerHTML = `<rect x="86" y="42" width="504" height="96"/>` + rechteck(76, 32, 504, 96, WEISS, 6) + "<g></g>";
    this.zahl = zahl.lastChild;
  },
  /* Höhe der Füße über dem Boden und der laufende Sprung */
  hoehe(f) {
    const [, a, b] = this.spr;
    for (const s of this.spr) if (f > s.ab && f < s.an) return [f < s.gipfel ? s.hoch - STEIGT / 2 * (s.gipfel - f) ** 2 : s.hoch - FAELLT / 2 * (f - s.gipfel) ** 2, s];
    return [f >= a.an && f <= b.ab ? this.T : 0, null];
  },
  haltung(f) {
    const rennt = f => POSE["l-rennt"](f * this.V / 240), [, s] = this.hoehe(f); let q = rennt(f);
    if (s) {
      const g = MENSCH.weich((f - s.ab) / (s.gipfel - s.ab)), t = MENSCH.weich((f - s.gipfel) / (s.an - s.gipfel) * 1.3); q = t > 0 ? zwischen(POSE["l-gipfel"](), POSE["l-faellt"](), t) : zwischen(POSE["l-ab"](), POSE["l-gipfel"](), g);
      const e = Math.min((f - s.ab) / 4, (s.an - f) / 3, 1); if (e < 1) q = zwischen(f < s.gipfel ? rennt(f) : rennt(f), q, MENSCH.weich(e));
      return q;
    }
    // in die Knie vor dem Absprung und nach der Landung
    let tief = 0; for (const s of this.spr) { if (f <= s.ab && f > s.ab - 5) tief = Math.max(tief, 5.5 * (1 - (s.ab - f) / 5)); if (f >= s.an && f < s.an + 8) tief = Math.max(tief, 8 * (1 - (f - s.an) / 8)); }
    return tief ? { ...q, huefte: [q.huefte[0], q.huefte[1] + tief], lehne: 13 + tief * 1.2 } : q;
  },
  zeige(f) {
    einstellen(f);
    const { L, B, X, V, n } = this, hebt = this.hebt[f], cam = f * V + 0 - this.eilt[f], [h] = this.hoehe(f), setz = (g, k, y = hebt) => g.setAttribute("transform", `translate(${r1(-cam * k)} ${r1(y)})`);
    setz(this.wolken, 0.25, hebt * 0.3); setz(this.fern, 0.5, hebt * 0.6); setz(this.boden, 1); setz(this.hind, 1);
    POSE["l-jetzt"] = () => this.haltung(f); WER["l-jetzt"] = "";
    this.fig.innerHTML = zeichne(angaben(["l-jetzt", 0, X + this.eilt[f], B - h + hebt, 1.1]));
    // Staub an Absprung und Landung
    let st = ""; for (const s of this.spr) for (const [t, y] of [[s.ab, s.von], [s.an, s.auf]]) { const u = (f - t) / 9; if (u > 0 && u < 1) { const x = X + t * V - cam, r = 14 * (1 - u) + 3; st += [-1, 0.2, 1.3].map((k, i) => `<circle cx="${r1(x - 20 + k * (26 + 34 * u))}" cy="${r1(B - y + hebt - 12 - (i === 1 ? 26 : 10) * u)}" r="${r1(r * (i === 1 ? 1 : 0.75))}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5"/>`).join(""); } }
    this.staub.innerHTML = st;
    // Häkchen: warten in der Luft, fliegen nach dem Einsammeln in die Leiste; nur das neueste ist grün
    let d = "", z = "", flug = "", neu = -1;
    const karte = (x, y, g, farbe) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${g.toFixed(2)})">${rechteck(-34, -34, 68, 68, farbe, 5)}${haken(0, 3, 44, 9)}</g>`;
    this.hak.forEach((o, i) => { if (f >= o.t) neu = i; });
    this.hak.forEach((o, i) => {
      const t = anteil(f, o.t, 16), [bx, by] = this.box(i), wippt = 7 * Math.sin(f / n * PI2 * 4 + i);
      for (const k of [0, L]) { const x = o.x + k - cam; if ((k || f < o.t) && x > -60 && x < W + 60) d += karte(x, B - o.h + wippt + hebt, 1, WEISS); }
      if (f >= o.t && t < 1) { const w = haus(t); flug += karte(mische(X + 104 + this.eilt[o.t], bx, w), mische(B - o.h + this.hebt[o.t], by, w), 1 + 0.35 * Math.sin(Math.PI * t), i === neu ? GRUEN : WEISS); }
      // Vor der Naht leert sich die Leiste Feld für Feld, damit die Schleife ohne Sprung anschließt
      z += t >= 1 && f < n - 9 + i * 2 ? `<g transform="translate(${bx} ${by})">${rechteck(-32, -32, 64, 64, i === neu ? GRUEN : WEISS, 5)}${haken(0, 3, 42, 9)}</g>` : rechteck(bx - 32, by - 32, 64, 64, PAPIER, 3.5, ' stroke-dasharray="10 8"');
    });
    setze(this.ding, d); setze(this.zahl, z + flug);
  }
};

/* ---- 206 Endgegner ------------------------------------------------------ */
/* Die Person steht groß im Vordergrund, vom unteren Bildrand angeschnitten; ihre Hand führt den Stift aus der Ferne */
const FERN = i => ({ blick: 72, brauen: "tief", mund: "gepresst", seh: [0.8, -0.1], lehne: 3 + 2 * Math.sin(i * 0.05) });
pose("", { "g-lenkt": FERN, "g-atmet": i => ({ blick: 50, augen: "gross", brauen: "hoch", mund: "klein", h: [HAENGT, HAENGT], kopf: { neig: 3 } }), "g-jubelt": i => ({ blick: 6, ...FROH, h: [Arm(146 + 9 * Math.sin(i * 0.3), 18, "faust"), Arm(142 - 9 * Math.sin(i * 0.3), 18, "faust")], kopf: { neig: 4 * Math.sin(i * 0.3) } }) });
/* Spielautomat von vorn, mit dünnen Linien, damit er hinter dem Kampf zurückbleibt. x Mitte, y Boden, art: Bild auf dem Schirm */
const automat = (x, y, art) => {
  const w = 2.5, R = "url(#p25g-r)", pix = l => l.map(([a, b, c = 1, e = 1]) => `<rect x="${-54 + a * 12}" y="${-318 + b * 12}" width="${c * 12}" height="${e * 12}"/>`).join("");
  const bild = [[[1, 1, 2], [4, 1, 2], [7, 1, 2], [1, 3, 2], [7, 3, 2], [4, 5], [3, 8, 3]], [[3, 1, 3], [2, 2], [4, 2], [6, 2], [2, 3, 5], [3, 4], [5, 4], [4, 7], [4, 9]], [[0, 2, 1, 3], [8, 5, 1, 3], [5, 4], [4, 0], [4, 2], [4, 6], [4, 8]]][art];
  return `<g transform="translate(${x} ${y})">${rechteck(-92, -470, 184, 470, WEISS, w)}${rechteck(-92, -470, 184, 62, R, w)}${rechteck(-66, -454, 132, 30, WEISS, w)}${rechteck(-74, -392, 148, 176, WEISS, w)}${rechteck(-62, -330, 124, 0, WEISS, 0)}${rechteck(-62, -380, 124, 152, WEISS, w)}<g transform="translate(0 -48)">${pix(bild)}</g>${rechteck(-104, -200, 208, 34, R, w)}${strich("M-58,-200V-222", w + 1)}<circle cx="-58" cy="-228" r="9" fill="${WEISS}" stroke="${INK}" stroke-width="${w}"/>${rechteck(4, -210, 26, 10, WEISS, w)}${rechteck(44, -210, 26, 10, WEISS, w)}${rechteck(-42, -128, 84, 92, WEISS, w)}${strich("M-14,-108v18M14,-108v18", w + 1)}</g>`;
};
const p25Gegner = {
  n: 255,
  baue(svg) {
    svg.innerHTML = grund("p25g-r", `<g>${NATUR.platte(40, 1880, 742, { tiefe: 40, strich: 2.5 })}${[[190, 0], [440, 1], [690, 2], [940, 0], [1190, 1], [1460, 0], [1730, 2]].map(([x, a]) => automat(x, 730, a)).join("")}</g>` + NATUR.platte(1010, 1830, 860, { tiefe: 60 }) + "<g></g><g></g><g></g><g></g>");
    [this.balken, this.gegner, this.stift, this.fig] = [...svg.children].slice(-4);
    this.T = [34, 76, 118, 160];
    // Unterschriften, jede anders
    this.zug = [0, 1, 2, 3].map(k => { const p = [[0, 0]]; for (let i = 1; i < 13; i++) p.push([i * 21, (i % 2 ? -1 : 1) * (10 + 26 * zufall(i * 7 + k * 31)) * (i > 10 ? 0.3 : 1)]); return p; });
    this.balken.innerHTML = `<rect x="438" y="52" width="1064" height="66"/>` + rechteck(428, 42, 1064, 66, WEISS, 7) + `<rect x="437" y="51" height="48" fill="${GRUEN}"/><path d="M694,42v66M960,42v66M1226,42v66" stroke="${INK}" stroke-width="6"/><g transform="translate(338 34)">${formular(64, 82, 5, 3)}</g>`;
    this.leben = this.balken.children[2];
  },
  zeige(f) {
    einstellen(f);
    const T = this.T, treffer = T.filter(t => f >= t + 18).length, tot = f >= 196, B = 860, GX = 1410;
    // Lebensbalken: ein Viertel je Unterschrift
    let l = 1; T.forEach(t => { l -= 0.25 * weg(f, t + 18, 12); });
    this.leben.setAttribute("width", r1(1046 * Math.max(l, 0)));
    const letzte = T[Math.max(treffer - 1, 0)] + 18, sr = treffer && f - letzte < 12;
    schiebe(this.balken, sr ? 9 * Math.sin(f * 2.4) * (1 - (f - letzte) / 12) : 0, 0);
    // Gegner: atmet, zuckt bei jedem Treffer zurück, kippt zuletzt nach hinten um
    const fall = Math.pow(anteil(f, 196, 10), 2), auf = f >= 212 ? 0.05 * Math.abs(Math.sin(anteil(f, 212, 14) * Math.PI)) : 0, hoch = tot ? 1 - 0.8 * fall + auf : 1;
    const ruck = treffer && !tot ? wippe(f, letzte, 22, 7) : 0, atem = tot ? 0 : 0.012 * Math.sin(f / 30 * PI2), wut = treffer / 4;
    const BW = 560, BH = 640, brau = mische(26, -22, wut), auge = (x, q) => rechteck(x - 46, 118, 92, 84, WEISS, 7) + `<rect x="${r1(x - 14 - 20 * (1 - wut * 0.4))}" y="${r1(140 + 16 * wut)}" width="28" height="34"/>` + strich(`M${x - q * 62},${r1(92 - brau)}L${x + q * 62},${r1(92 + brau)}`, 12);
    let g = "", mund = tot || wut > 0.7 ? "M210,268L240,244L270,268L300,244L330,268L360,244" : wut > 0.3 ? "M212,262H350" : "M206,240H356V282H206ZM244,240V282M282,240V282M320,240V282";
    if (!(f >= 212)) {
    // Beine und Arme aus Tinte, die Faust hält einen Stempel
    g += strich(`M170,${BH}V${BH + 58}h-46M400,${BH}V${BH + 58}h-46`, 10);
    const arm = mische(-60, 60, wut) + 12 * Math.sin(f / 15 * Math.PI) * (tot ? 0 : 1);
    g += strich(`M4,330L-96,${r1(300 + arm * 0.6)}L-128,${r1(196 + arm)}`, 10) + `<g transform="translate(-128 ${r1(184 + arm)}) rotate(${r1(-14 + arm * 0.3)})">${rechteck(-70, -96, 140, 40, INK, 6)}${rechteck(-22, -56, 44, 78, WEISS, 6)}<rect x="-76" y="-112" width="152" height="16"/></g>`;
    g += strich(`M${BW - 4},330L${BW + 74},420L${BW + 10},480`, 10);
    }
    g += `<rect x="16" y="16" width="${BW}" height="${BH}"/>` + rechteck(0, 0, BW, BH, WEISS, 8) + rechteck(0, 0, BW, 46, INK, 8) + auge(190, 1) + auge(372, -1) + `<path d="${mund}" fill="${WEISS}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>`;
    T.forEach((t, i) => {
      const x = 60 + (i % 2) * 236, y = 410 + (i >> 1) * 128, u = anteil(f, t + 6, 13), p = this.zug[i], n = u * (p.length - 1), k = Math.floor(n), q = p.slice(0, k + 1).map(e => [x + 6 + e[0] * 0.72, y - 24 + e[1]]);
      if (k < p.length - 1) q.push([x + 6 + mische(p[k][0], p[k + 1][0], n - k) * 0.72, y - 24 + mische(p[k][1], p[k + 1][1], n - k)]);
      g += strich(`M${x},${y + 14}h204`, 6) + kreuz(x + 12, y + 38, 18, 5) + (u > 0 ? `<path d="${kurve(q)}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : "");
      if (f >= t + 6 && f < t + 19) this.spitze = [GX - BW / 2 + q[q.length - 1][0], B - BH - 62 + q[q.length - 1][1]];
    });
    setze(this.gegner, g);
    this.gegner.setAttribute("transform", `translate(${GX} ${B - 4}) rotate(${r1(ruck)}) skewX(${r1(-52 * fall)}) scale(${(1 - atem).toFixed(4)} ${((1 + atem) * hoch).toFixed(4)}) translate(${-BW / 2} ${-BH - (tot ? mische(58, 0, fall) : 58)})`);
    // Stift: ruht neben der Figur, stößt zu, schreibt, kehrt zurück
    const ruhe = [985, 560]; let s = ruhe, w = 0;
    T.forEach((t, i) => {
      const x = GX - BW / 2 + 66 + (i % 2) * 236, y = B - BH - 62 + 386 + (i >> 1) * 128;
      if (f >= t && f < t + 6) { const u = anteil(f, t, 6) ** 2; s = [mische(ruhe[0], x, u), mische(ruhe[1], y, u)]; w = u; }
      else if (f >= t + 6 && f < t + 19) { s = this.spitze; w = 1; }
      else if (f >= t + 19 && f < t + 34) { const u = weg(f, t + 19, 15), e = [x + 181, y]; s = [mische(e[0], ruhe[0], u), mische(e[1], ruhe[1], u) - 60 * Math.sin(Math.PI * u)]; w = 1 - u; }
    });
    setze(this.stift, `<polygon points="0,0 -70,-30 -430,-30 -430,30 -70,30" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="-70,8 -430,8 -430,30 -70,30" fill="url(#p25g-r)" stroke="${INK}" stroke-width="5"/><polygon points="0,0 -24,-10 -24,10"/>${rechteck(-452, -30, 36, 60, INK, 6)}`);
    this.stift.setAttribute("transform", `translate(${r1(s[0])} ${r1(s[1] + (w ? 0 : 7 * Math.sin(f / 15 * Math.PI)))}) rotate(${r1(mische(-16, 14, w))}) scale(0.8)`);
    zeig(this.stift, f < 196);
    // Die Person: die Hand geht mit dem Stift mit, ohne ihn zu berühren
    const PX = 300, PY = 1190, PG = 2.5, hand = [PX + 205 + 0.2 * (s[0] - ruhe[0]), PY - 480 + 0.34 * (s[1] - ruhe[1]) + 5 * Math.sin(f / 15 * Math.PI)];
    POSE["g-jetzt"] = () => FERN(f); WER["g-jetzt"] = "";
    const lage = f => [f < 200 ? "g-jetzt" : f < 218 ? "g-atmet" : "g-jubelt", f, PX, PY, PG, 1, f < 200 ? { arme: [{ zu: hand, hand: "offen", handwinkel: -12 }, Arm(14, 22)] } : {}];
    this.fig.innerHTML = zeichne({ ...person(f, lage, [200, 218], 9), strich: 6.5 });
    if (f >= 211 && f < 224) this.stift.innerHTML = "";
    if (f >= 211 && f < 226) { this.stift.alt = ""; this.stift.innerHTML = strich(`M1080,820l-90,-54M1068,848h-110M1740,820l80,-54M1752,848h100`, 9); this.stift.removeAttribute("transform"); zeig(this.stift, true); }
  }
};

/* ---- 207 Labyrinth von oben -------------------------------------------- */
pose("", { "i-vorn": { blick: 45, mund: "ruhig" }, "i-links": { blick: 318, brauen: "hoch", mund: "klein" }, "i-rechts": { blick: 405, brauen: "sorge", mund: "schief" }, "i-ratlos": { blick: 360, brauen: "sorge", mund: "schief", kopf: { neig: 5 }, h: [ZUCKT, ZUCKT] } });
const p25Irrgarten = {
  n: 270,
  baue(svg) {
    svg.innerHTML = grund("p25i-r", "<g></g>"); this.g = svg.lastElementChild;
    const NR = this.NR = 11, NL = this.NL = 7, offen = new Set(), da = new Set(["0,3"]), stapel = [[0, 3]], k = (a, b) => [a, b].sort().join("|");
    // Irrgarten: Tiefensuche mit festem Zufall
    let z = 5;
    while (stapel.length) {
      const [r, l] = stapel[stapel.length - 1], n = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => [r + a, l + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < NR && b < NL && !da.has(a + "," + b));
      if (!n.length) { stapel.pop(); continue; }
      const w = n[Math.floor(zufall(z++) * n.length)]; offen.add(k(r + "," + l, w + "")); da.add(w + ""); stapel.push(w);
    }
    this.offen = offen; this.k = k;
    const nachbarn = q => { const [r, l] = q.split(",").map(Number); return [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([a, b]) => (r + a) + "," + (l + b)).filter(w => offen.has(k(q, w))); };
    const suche = (a, b) => { const v = { [a]: null }, s = [a]; while (s.length) { const q = s.shift(); if (q === b) { const p = []; for (let x = b; x; x = v[x]) p.unshift(x); return p; } for (const w of nachbarn(q)) if (!(w in v)) { v[w] = q; s.push(w); } } };
    // Ziel: das fernste Feld am rechten Rand; unterwegs ein Irrweg in eine Sackgasse und zurück
    let best = []; for (let l = 0; l < NL; l++) { const p = suche("0,3", (NR - 1) + "," + l); if (p.length > best.length) best = p; }
    const auf = new Set(best); let irr = [], an = 0;
    best.forEach((q, i) => { if (i < 3 || i > best.length * 0.7) return; for (const w of nachbarn(q)) if (!auf.has(w)) { let p = [w], v = q; for (;;) { const n = nachbarn(p[p.length - 1]).filter(x => x !== v); if (!n.length) break; v = p[p.length - 1]; p.push(n[0]); } if (p.length <= 5 && p.length > irr.length) { irr = p; an = i; } } });
    this.weg = [...best.slice(0, an + 1), ...irr, ...irr.slice(0, -1).reverse(), ...best.slice(an)].map(q => q.split(",").map(x => +x + 0.5));
    this.ziel = this.weg[this.weg.length - 1];
    // Wände: je ein Stück zwischen zwei Feldern, dazu der Rand
    this.wand = [];
    for (let r = 0; r <= NR; r++) for (let l = 0; l < NL; l++) if (!offen.has(k((r - 1) + "," + l, r + "," + l))) this.wand.push([r, l, 0]);
    for (let l = 0; l <= NL; l++) for (let r = 0; r < NR; r++) if (!offen.has(k(r + "," + (l - 1), r + "," + l))) this.wand.push([r, l, 1]);
    this.wand = this.wand.filter(([r, l, q]) => !(q === 0 && r === 0 && l === 3));            // Eingang
  },
  zeige(f) {
    einstellen(f);
    // Blick: aus der Isometrie (45 Grad gedreht, 30 Grad geneigt) senkrecht nach unten
    const sanft = t => t * t * (3 - 2 * t), u = sanft(anteil(f, 34, 54)), A = (1 - u) * Math.PI / 4, E = mische(Math.PI / 6, Math.PI / 2, u), S = mische(108, 118, u) - 24 * Math.sin(Math.PI * u), { NR, NL } = this;
    const c = Math.cos(A), s = Math.sin(A), se = Math.sin(E), ce = Math.cos(E), cx = 960, cy = mische(500, 452, u);
    const P = (r, l, z = 0) => { const a = r - NR / 2, b = l - NL / 2; return [cx + S * (a * c - b * s), cy + S * ((a * s + b * c) * se - z * ce)]; };
    const HW = 0.8, D = 0.07; let g = "";
    g += vieleck([P(-0.2, -0.2), P(NR + 0.2, -0.2), P(NR + 0.2, NL + 0.2), P(-0.2, NL + 0.2)], PAPIER, 4);
    if (u < 0.98) g += vieleck([P(-0.2, NL + 0.2), P(NR + 0.2, NL + 0.2), P(NR + 0.2, NL + 0.2, -0.16), P(-0.2, NL + 0.2, -0.16)], "url(#p25i-r)", 4) + (s > 0.02 ? vieleck([P(NR + 0.2, -0.2), P(NR + 0.2, NL + 0.2), P(NR + 0.2, NL + 0.2, -0.16), P(NR + 0.2, -0.2, -0.16)], WEISS, 4) : "");
    // Ziel
    const [zr, zl] = this.ziel, m = 0.3; g += vieleck([P(zr - m, zl - m), P(zr + m, zl - m), P(zr + m, zl + m), P(zr - m, zl + m)], GRUEN, 5);
    const hm = [P(zr - 0.14, zl), P(zr - 0.03, zl + 0.12), P(zr + 0.17, zl - 0.12)]; g += strich("M" + ecken(hm), 9);
    // Weg des Punktes
    const t = anteil(f, 100, 146) * (this.weg.length - 1), i = Math.min(Math.floor(t), this.weg.length - 2), a = this.weg[i], b = this.weg[i + 1], o = [mische(a[0], b[0], t - i), mische(a[1], b[1], t - i)];
    if (t > 0) g += `<polyline points="${ecken([...this.weg.slice(0, i + 1), o].map(q => P(...q)))}" fill="none" stroke="${INK}" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round"/>`;
    // Wände von hinten nach vorn, die Figur dazwischen
    const teile = this.wand.map(([r, l, q]) => {
      const [r0, l0, r9, l9] = q ? [r - D, l - D, r + 1 + D, l + D] : [r - D, l - D, r + D, l + 1 + D]; let t = "";
      if (ce < 0.03) return [0, ""];                             // von oben: ein Zug, siehe unten
      if (ce > 0.03) {
        t += vieleck([P(r0, l9), P(r9, l9), P(r9, l9, HW), P(r0, l9, HW)], "url(#p25i-r)", 3.5);
        if (s > 0.03) t += vieleck([P(r9, l0), P(r9, l9), P(r9, l9, HW), P(r9, l0, HW)], WEISS, 3.5);
        // Bürotüren an manchen Wänden
        if (zufall(r * 13 + l * 7 + q * 3) > 0.45) { const T = q ? (x, z) => P(r + x, l9, z) : (x, z) => P(r9, l + x, z); if (q || s > 0.03) t += vieleck([T(0.3, 0), T(0.72, 0), T(0.72, 0.62), T(0.3, 0.62)], WEISS, 3) + strich(`M${ecken([T(q ? 0.62 : 0.4, 0.28)])}l${q ? 6 : 6},${q ? 2 : -2}`, 5); }
      }
      return [q ? r + 0.5 + l : r + l + 0.5, t + vieleck([P(r0, l0, HW), P(r9, l0, HW), P(r9, l9, HW), P(r0, l9, HW)], INK, 3)];
    });
    const st = this.weg[0], fp = P(...st), k = ce / Math.cos(Math.PI / 6), punkt = weg(f, 46, 16) - weg(f, 252, 10);
    if (f < 58) teile.push([st[0] + st[1], `<g transform="translate(${r1(fp[0])} ${r1(fp[1] + 14)}) scale(1 ${Math.max(k, 0.02).toFixed(3)})">${zeichne({ ...person(f, f => [f < 9 ? "i-vorn" : f < 20 ? "i-links" : f < 31 ? "i-rechts" : "i-ratlos", f, 0, 0, 0.64], [9, 20, 31]), strich: 4 })}</g>`]);
    teile.sort((a, b) => a[0] - b[0]); g += teile.map(x => x[1]).join("");
    if (ce < 0.03) g += strich(this.wand.map(([r, l, q]) => "M" + ecken([P(r, l), q ? P(r + 1, l) : P(r, l + 1)]).replace(" ", "L")).join(""), r1(2 * D * S + 3), ' stroke-linecap="square"');
    if (punkt > 0) { const q = P(...o); g += `<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(27 * punkt)}" fill="${WEISS}" stroke="${INK}" stroke-width="${r1(3 + 11 * punkt)}"/>`; }
    this.g.innerHTML = g;
  }
};

/* ---- 214 Schlagzeile kreist ein ---------------------------------------- */
const p25Zeitung = {
  n: 165, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = grund("p25z-r", szene(o.bild, "p25z") + "<g></g><g></g>");
    this.strahl = svg.children[svg.children.length - 2]; this.z = svg.lastElementChild;
    const B = 800, Hh = 940; let sp = "";
    for (let k = 0; k < 3; k++) for (let i = 0; i < (k ? 15 : 15); i++) { const x = -350 + k * 240, y = 40 + i * 26; if (k > 0 && y < 316) continue; sp += `M${x},${y}h${i % 6 === 5 ? 120 : 210}`; }
    // Kopf, Schlagzeile mit einem einzigen Wort, Bild der Szene, Spalten
    let t = `<rect x="${-B / 2 + 18}" y="${-Hh / 2 + 18}" width="${B}" height="${Hh}"/>` + rechteck(-B / 2, -Hh / 2, B, Hh, WEISS, 7);
    t += `<path d="M-350,-425h120M230,-425h120M-350,-405h120M230,-405h120" stroke="${INK}" stroke-width="5"/>` + [-170, -110, -50, 10, 70, 130].map((x, i) => `<rect x="${x}" y="-440" width="${i === 2 ? 26 : 44}" height="50"/>`).join("") + strich("M-360,-362H360M-360,-350H360", 5);
    t += `<rect x="-344" y="-262" width="560" height="150" fill="${GRUEN}"/>${rechteck(-316, -300, 470, 150, "url(#p25z-r)", 7)}<path d="M228,-306h84l-16,150h-52ZM240,-134h60v-0v52h-60Z"/>`;
    t += strich("M-360,0H360", 5) + strich("M-350,-46h330M20,-46h330", 7);
    t += `<svg x="-110" y="26" width="462" height="276" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">${szene(o.bild, "p25zb")}</svg>` + rechteck(-110, 26, 462, 276, "none", 6);
    this.z.innerHTML = `<g>${t}${strich(sp, 5)}</g>`;
  },
  zeige(f) {
    // Dreht sich dreimal, wird größer, schlägt auf
    const u = anteil(f, 16, 52), da = f >= 16, w = 1 - Math.pow(1 - u, 1.7), g = mische(0.02, 1, Math.pow(u, 1.6)), n = f - 68, stoss = n >= 0 && n < 14 ? 0.05 * Math.sin(n / 14 * Math.PI) * (1 - n / 14) : 0;
    zeig(this.z, da);
    const zu = weg(f, 146, 18);
    this.z.setAttribute("transform", `translate(960 ${r1(540 + 1150 * zu)}) rotate(${r1(-1080 * (1 - w) - 5 + 8 * zu)}) scale(${(g * 1.0 + stoss).toFixed(4)})`);
    this.strahl.innerHTML = n >= 0 && n < 12 ? `<g transform="translate(960 540) rotate(-5)">${ausrufe(560 + n * 12, 640 + n * 22, -36, 36, 5, 12)}${ausrufe(560 + n * 12, 640 + n * 22, 144, 216, 5, 12)}</g>` : "";
  }
};
/* ---- Szenen als Blätter ---- */
/* Die Szene als Blatt mit Tintenrand, links oben bei (0, 0); rand: Rahmenbreite im Maß der Szene */
const blattmit = (bild, pre, rand = 0) => `<rect class="s" x="16" y="16" width="${W}" height="${H}"/><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${szene(bild, pre)}</svg><rect class="r" width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="8"/>`;
/* Hand mit Stift, die Spitze schreibt bei (0, 0); der Arm kommt von rechts oben und lässt die Szene darunter frei */
const schreibhand = () => {
  const h = handZeichnen({ haltung: "stift", ansicht: "seite", dreh: -86, g: 0.62, strich: 6, arm: 2400, vor: ["daumen"] }), { x, y, winkel } = h.stift, w = winkel * Math.PI / 180, vor = 118;
  const stift = `<g transform="translate(${r1(x - vor * Math.cos(w))} ${r1(y - vor * Math.sin(w))}) rotate(${winkel})">${vieleck([[0, 0], [40, -15], [380, -15], [380, 15], [40, 15]], WEISS, 5)}<polygon points="0,0 17,-6 17,6"/>${strich("M40,-15V15M356,-15V15", 3.5)}</g>`;
  return `<g transform="translate(${r1(-x + vor * Math.cos(w))} ${r1(-y + vor * Math.sin(w))})">${h.ganz}${stift}${h.vorn}</g>`;
};
/* Zug, der entsteht: Punkte, Anteil u; gibt den Pfad und die Spitze */
function zugbis(p, u) {
  const n = Math.min(Math.max(u, 0), 1) * (p.length - 1), k = Math.min(Math.floor(n), p.length - 2), a = p[k], b = p[k + 1], s = [mische(a[0], b[0], n - k), mische(a[1], b[1], n - k)];
  return { d: "M" + ecken([...p.slice(0, k + 1), s]).replaceAll(" ", "L"), s };
}
/* Punkte gleichmäßig verteilt auf eine Linie legen */
function dicht(p, schritt = 12) { const q = [p[0]]; for (let i = 1; i < p.length; i++) { const n = Math.max(Math.ceil(Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]) / schritt), 1); for (let j = 1; j <= n; j++) q.push([mische(p[i - 1][0], p[i][0], j / n), mische(p[i - 1][1], p[i][1], j / n)]); } return q; }
const bleistift = id => `<polygon points="0,0 70,-28 460,-28 460,28 70,28" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="70,8 460,8 460,28 70,28" fill="url(#${id})" stroke="${INK}" stroke-width="5"/><polygon points="0,0 26,-10 26,10"/>${rechteck(446, -28, 36, 56, INK, 6)}`;

/* ---- 304 Bild wird Briefmarke ------------------------------------------ */
const p25Briefmarke = {
  n: 190, vorlage: { bild: "quartier" },
  baue(svg, v, o) {
    // Zackenrand: Halbkreise aus dem weißen Rand gebissen
    const R = 27, X = 21, Y = 12, D = (W + 180) / X, E = (H + 180) / Y; let d = `M-90,-90`;
    const seite = (n, dx, dy, a) => { for (let i = 0; i < n; i++) { const g = a - 2 * R; d += `l${r1(dx * g / 2)},${r1(dy * g / 2)}a${R},${R} 0 0 0 ${r1(dx * 2 * R)},${r1(dy * 2 * R)}l${r1(dx * g / 2)},${r1(dy * g / 2)}`; } };
    seite(X, 1, 0, D); seite(Y, 0, 1, E); seite(X, -1, 0, D); seite(Y, 0, -1, E);
    svg.innerHTML = grund("p25m-r", `<g></g><g class="m"><path d="${d}Z" transform="translate(26 26)"/><path d="${d}Z" fill="${WEISS}" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${szene(o.bild, "p25m")}</svg><rect width="${W}" height="${H}" fill="none" stroke="${INK}" stroke-width="11"/></g><g></g><g></g>`);
    [this.brief, this.marke, this.abdruck, this.stempel] = [...svg.children].slice(2);
    this.brief.innerHTML = `<rect x="18" y="18" width="1500" height="820"/>` + rechteck(0, 0, 1500, 820, WEISS, 7) + strich("M70,80h250M70,116h180", 9) + strich("M640,545h470M640,625h560M640,705h330", 14) + strich("M0,0", 1);
    let welle = ""; for (let k = 0; k < 4; k++) welle += `M-150,${-54 + k * 36}` + `q30,-24 60,0t60,0`.repeat(1) + "t60,0t60,0t60,0t60,0".slice(0, 0);
    welle = [0, 1, 2, 3].map(k => `M-545,${-66 + k * 44}q32,-30 64,0t64,0t64,0t64,0t64,0t64,0`).join("");
    this.abdruck.innerHTML = `<circle r="138" fill="none" stroke="${INK}" stroke-width="11"/><circle r="92" fill="none" stroke="${INK}" stroke-width="7"/><path d="M-70,-24h140M-70,24h140" stroke="${INK}" stroke-width="8"/><path d="M-46,0h20m14,0h24m14,0h20" stroke="${INK}" stroke-width="22"/>${strich(welle, 9)}${ausrufe(108, 122, 200, 340, 9, 8)}${ausrufe(108, 122, 20, 160, 9, 8)}`;
    // Stempel von vorn: Fuß, Hals, Griff
    this.stempel.innerHTML = `<rect x="-146" y="-46" width="292" height="46"/>` + rechteck(-160, -92, 320, 56, WEISS, 8) + rechteck(-40, -250, 80, 160, INK, 8) + rechteck(-86, -420, 172, 176, INK, 8) + strich("M-78,-372H78M-78,-292H78", 5).replaceAll(INK, WEISS);
  },
  zeige(f) {
    // Szene schrumpft und bekommt ihren Rand, dann schiebt sich der Umschlag darunter
    zeig(this.marke.lastElementChild, f > 14);
    const a = weg(f, 14, 34), b = weg(f, 56, 32), g = a <= 0 ? 1 : mische(mische(1, 0.56, a), 0.245, b), mx = mische(960, 1420, b), my = mische(mische(540, 470, a), 330, b), k = f - 112, bebt = k >= 0 && k < 12 ? 9 * Math.sin(k * 2.2) * (1 - k / 12) : 0;
    this.marke.setAttribute("transform", `translate(${r1(mx)} ${r1(my + bebt)}) rotate(${r1(mische(0, -4, a) + 6.5 * b)}) scale(${g.toFixed(4)}) translate(-960 -540)`);
    schiebe(this.brief, 210, mische(1130, 130, b) + bebt); zeig(this.brief, b > 0);
    // Stempel fährt herab, drückt, hebt ab
    const y = f < 112 ? mische(-60, 590, Math.pow(anteil(f, 96, 16), 2.2)) : mische(590, -80, weg(f, 122, 22));
    schiebe(this.stempel, 1180, y + bebt); zeig(this.stempel, f >= 96 && f < 146);
    zeig(this.abdruck, f >= 112); this.abdruck.setAttribute("transform", `translate(1180 ${r1(505 + bebt)}) rotate(-7)`);
  }
};

/* ---- 305 Sprechender Briefkopf ----------------------------------------- */
const p25Briefkopf = {
  n: 215, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    // Schreiben 1000 × 1413, das Adressfenster 512 × 288 an der Stelle [84, 116]
    this.F = [84, 116, 512, 288];
    const [x, y, b, h] = this.F, D = 471;
    this.zeilen = [[84, 520, 480, 24], [84, 600, 832], [84, 648, 790], [84, 696, 820], [84, 744, 560], [84, 824, 832], [84, 872, 800], [84, 920, 700], [84, 1000, 820], [84, 1048, 832], [84, 1096, 420], [84, 1190, 250]];
    const bogen = (i, innen) => `<g class="d${i}"><rect width="1000" height="${D}" fill="${WEISS}"/>${innen}<path d="M0,0V${D}M1000,0V${D}${i === 0 ? "M0,0H1000" : ""}${i === 2 ? `M0,${D}H1000` : `M0,${D}h36M964,${D}h36`}" stroke="${INK}" stroke-width="6" stroke-linecap="square" fill="none"/></g>`;
    svg.innerHTML = grund("p25k-r", `<g><rect x="16" y="16" width="1000"/>${bogen(2, `<g class="z"></g>`)}${bogen(1, `<g class="z"></g>`)}${bogen(0, `<path d="M84,58h210" stroke="${INK}" stroke-width="18"/>${rechteck(836, 40, 80, 80, "url(#p25k-r)", 6)}<path d="M700,170h216M700,206h216M700,242h150M700,300h216" stroke="${INK}" stroke-width="9"/><svg x="${x}" y="${y}" width="${b}" height="${h}" viewBox="0 0 ${W} ${H}">${szene(o.bild, "p25k")}</svg><rect class="f" x="${x}" y="${y}" width="${b}" height="${h}" fill="none" stroke="${INK}"/>`)}<g class="u"></g></g>`);
    this.alles = svg.lastElementChild; this.d = [0, 1, 2].map(i => this.alles.querySelector(".d" + i)); this.z = [null, ...[1, 2].map(i => this.d[i].querySelector(".z"))]; this.rahmen = this.alles.querySelector(".f"); this.u = this.alles.querySelector(".u"); this.schatten = this.alles.firstElementChild;
    // Fensterumschlag: vorn ein Loch an der Stelle des Fensters
    const U = [-40, -34, 1080, 545];
    this.u.innerHTML = `<path d="M${U[0] + 16},${U[1] + 16}h${U[2]}v${U[3]}h${-U[2]}ZM${x - 14},${y - 14}v${h + 28}h${b + 28}v${-h - 28}Z" fill="${INK}" fill-rule="evenodd"/><path d="M${U[0]},${U[1]}h${U[2]}v${U[3]}h${-U[2]}ZM${x - 14},${y - 14}v${h + 28}h${b + 28}v${-h - 28}Z" fill="${WEISS}" stroke="${INK}" stroke-width="6" fill-rule="evenodd"/>${rechteck(846, 10, 140, 110, "url(#p25k-r)", 6)}<path d="M${x - 8},${y - 8 + 2}h${b + 16}" stroke="${INK}" stroke-width="0"/>`;
    this.D = D;
  },
  zeige(f) {
    const [x, y, b] = this.F, D = this.D, sanft = t => t * t * (3 - 2 * t), u = sanft(anteil(f, 12, 46)), a1 = weg(f, 118, 18), a2 = weg(f, 136, 18), zu = weg(f, 160, 26), nah = weg(f, 186, 20);
    // Kamera fährt aus der Szene zurück, bis das ganze Schreiben zu sehen ist
    const z0 = W / b, g = Math.pow(z0, 1 - u) * Math.pow(0.7, u), z = mische(mische(g, 1.02, Math.max(a1, a2) * a2), 1.5, nah);
    const start = [-x * z0, -y * z0], ganz = [960 - 500 * 0.7, 540 - 706 * 0.7], klein = [960 - 500 * 1.02, 450 - 235 * 1.02], ende = [960 - 500 * 1.5, 478 - 235 * 1.5];
    // die Mitte des Fensters wandert mit dem Maß, damit die Fahrt gerade bleibt
    const m = (z0 - g) / (z0 - 0.7); let px = mische(start[0], ganz[0], m), py = mische(start[1], ganz[1], m);
    px = mische(mische(px, klein[0], a2), ende[0], nah); py = mische(mische(py, klein[1], a2), ende[1], nah);
    this.alles.setAttribute("transform", `translate(${r1(px)} ${r1(py)}) scale(${z.toFixed(4)})`);
    this.rahmen.setAttribute("stroke-width", r1(6 * Math.min(u * 3, 1))); zeig(this.rahmen, u > 0);
    // Zeilen schreiben sich, solange die Szene spricht
    for (const i of [1, 2]) { let d = "", dick = ""; this.zeilen.forEach(([zx, zy, l, w], k) => { if (Math.floor(zy / D) !== i) return; const t = anteil(f, 56 + k * 4.6, 7); if (t > 0) { const s = `M${zx},${zy - i * D}h${r1(l * t)}`; if (w) dick += s; else d += s; } }); setze(this.z[i], strich(d, 10) + strich(dick, 24)); }
    // Falten: das untere, dann das mittlere Drittel klappt nach hinten
    this.d[1].setAttribute("transform", `translate(0 ${D}) scale(1 ${Math.max(1 - a2, 0.001).toFixed(4)})`); zeig(this.d[1], a2 < 1);
    this.d[2].setAttribute("transform", `translate(0 ${2 * D}) scale(1 ${Math.max(1 - a1, 0.001).toFixed(4)})`); zeig(this.d[2], a1 < 1);
    this.schatten.setAttribute("height", r1(D * (a2 > 0 ? 2 - a2 : 3 - a1)));
    // Umschlag schiebt sich von rechts darüber
    schiebe(this.u, 1500 * (1 - zu), 0); zeig(this.u, zu > 0);
  }
};

/* ---- 306 Lochung -------------------------------------------------------- */
const p25Lochung = {
  n: 225, vorlage: { bild: "keller" },
  baue(svg, v, o) {
    svg.innerHTML = grund("p25o-r", `<g></g><g>${blattmit(o.bild, "p25o")}<g></g></g><g></g><g></g><g></g><g></g>`);
    [this.ordner, this.blatt, this.ringe, this.konfetti, this.locher, this.deckel] = [...svg.children].slice(2);
    this.loch = this.blatt.lastElementChild;
    this.L = [[92, 330], [92, 750]];                              // Löcher im Maß der Szene
    // Locher von oben: Körper, Hebel, zwei Stempel
    this.locher.innerHTML = `<rect x="-212" y="-296" width="330" height="620"/>` + rechteck(-230, -310, 330, 620, INK, 7) + `<g>${rechteck(-206, -262, 190, 524, WEISS, 7)}${strich("M-176,-262V262M-46,-262V262", 5)}</g>` + [-155, 155].map(y => rechteck(-10, y - 44, 92, 88, WEISS, 6) + `<circle cx="36" cy="${y}" r="26" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`).join("");
    this.hebel = this.locher.children[2]; this.st = [...this.locher.querySelectorAll("circle")];
    // Offener Ordner: Rücken und hinterer Deckel
    this.ordner.innerHTML = `<rect x="18" y="18" width="1590" height="880"/>` + rechteck(0, 0, 1590, 880, "url(#p25o-r)", 8) + rechteck(0, 0, 120, 880, WEISS, 8);
    this.deckel.innerHTML = rechteck(0, 0, 1590, 880, WEISS, 8) + `<g>${rechteck(560, 250, 520, 300, PAPIER, 7)}${strich("M620,330h400M620,400h400M620,470h240", 12)}${rechteck(0, 0, 90, 880, "url(#p25o-r)", 8)}</g>`;
  },
  zeige(f) {
    const a = weg(f, 12, 26), b = weg(f, 104, 32), g = mische(1, 0.74, a), px = mische(mische(0, 300, a), 344, b), py = mische(mische(0, 96, a), 100, b), k = f - 64, bebt = k >= 0 && k < 10 ? 8 * Math.sin(k * 2.3) * (1 - k / 10) : 0;
    zeig(this.blatt.children[2], a > 0);
    this.blatt.setAttribute("transform", `translate(${r1(px + bebt)} ${r1(py)}) scale(${g.toFixed(4)})`);
    // Locher greift über den Rand, drückt, zieht sich zurück
    const L = this.L.map(([x, y]) => [mische(0, 300, a) + x * g, mische(0, 96, a) + y * g]), da = weg(f, 40, 18) - weg(f, 80, 18), druck = f >= 60 && f < 74 ? Math.sin(Math.min((f - 60) / 8, 1) * Math.PI / 2) * (f < 70 ? 1 : (74 - f) / 4) : 0;
    schiebe(this.locher, mische(-420, L[0][0] - 36, da) + bebt, (L[0][1] + L[1][1]) / 2); zeig(this.locher, da > 0.001);
    this.hebel.setAttribute("transform", `translate(${r1(20 * druck)} 0) scale(${(1 - 0.05 * druck).toFixed(3)})`); this.st.forEach(c => { c.setAttribute("fill", druck > 0.5 ? INK : WEISS); });
    // Löcher und die beiden runden Schnipsel
    const grundton = b > 0.02 ? "url(#p25o-r)" : PAPIER;
    setze(this.loch, f >= 66 ? this.L.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="35" fill="${grundton}" stroke="${INK}" stroke-width="9"/>`).join("") : "");
    let s = ""; if (f >= 84 && f < 122) L.forEach(([x, y], i) => { const t = f - 84 - i * 4; if (t > 0) s += `<ellipse cx="${r1(x - 7 * t)}" cy="${r1(y - 9 * t + 1.15 * t * t)}" rx="26" ry="${r1(4 + 22 * Math.abs(Math.cos(t * 0.35)))}" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`; }); setze(this.konfetti, s);
    // Ordner fährt unter das Blatt, die Bügel schließen sich
    schiebe(this.ordner, mische(-1700, 196, b), 60); zeig(this.ordner, b > 0);
    const r = weg(f, 140, 12), zu = haus(anteil(f, 164, 32)); let q = "";
    if (b >= 0.98) for (const [x, y] of this.L) { const X = 344 + x * 0.74, Y = 100 + y * 0.74, A = 256; q += `<path d="M${A},${r1(Y)}A${r1((X - A) / 2)},${r1((X - A) / 2 * 0.95)} 0 0 1 ${r1(X)},${r1(Y)}" pathLength="1" stroke-dasharray="${r.toFixed(3)} 2" fill="none" stroke="${INK}" stroke-width="22"/><path d="M${A},${r1(Y)}A${r1((X - A) / 2)},${r1((X - A) / 2 * 0.95)} 0 0 1 ${r1(X)},${r1(Y)}" pathLength="1" stroke-dasharray="${r.toFixed(3)} 2" fill="none" stroke="${WEISS}" stroke-width="10"/><circle cx="${A}" cy="${r1(Y)}" r="15"/>`; }
    setze(this.ringe, q);
    // Deckel klappt über das Blatt: erst von innen (links), dann von außen
    const w = Math.cos(Math.PI * (1 - zu)); zeig(this.deckel, zu > 0); zeig(this.deckel.lastElementChild, w > 0);
    this.deckel.setAttribute("transform", `translate(196 60) skewY(${r1(-9 * Math.sin(Math.PI * zu))}) scale(${(Math.abs(w) < 0.01 ? 0.01 : w).toFixed(4)} 1)`);
  }
};

/* ---- 307 Durchgestrichen ------------------------------------------------ */
const p25Strich = {
  n: 210, vorlage: { bild: "p25-falsch", zu: "p25-richtig" },
  baue(svg, v, o) {
    // Schwung der zweiten Zeichnung: in breiten Zügen hin und her
    const p = [[-80, -40]]; for (let i = 0; i < 9; i++) p.push(i % 2 ? [-80, 70 + i * 130] : [2000, i * 130]);
    this.w = dicht(p, 60);
    svg.innerHTML = grund("p25d-r", `<defs><mask id="p25d-m" maskUnits="userSpaceOnUse" x="-200" y="-200" width="2400" height="1500"><path fill="none" stroke="#fff" stroke-width="250" stroke-linejoin="round"/></mask></defs><g>${blattmit(o.bild, "p25d")}<path fill="none" stroke="${INK}" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/></g><g><rect width="1400" height="${H}" fill="${PAPIER}"/><svg width="1400" height="${H}" viewBox="260 0 1400 ${H}"><g mask="url(#p25d-m)">${szene(o.zu, "p25e")}</g></svg><rect width="1400" height="${H}" fill="none" stroke="${INK}" stroke-width="10"/></g><g>${rechteck(-58, -58, 116, 116, GRUEN, 8)}${haken(0, 6, 76, 17)}</g><g>${bleistift("p25d-r")}</g>`);
    [this.a, this.b, this.haken, this.st] = [...svg.children].slice(3); this.linie = this.a.lastElementChild; this.maske = svg.querySelector("mask path");
    // Strich mit etwas Schwung: hin, zurück
    const q = [[340, 700], [600, 640], [980, 520], [1380, 410], [1570, 350], [1500, 440], [1180, 570], [760, 690], [440, 780]];
    this.q = []; for (let i = 0; i < q.length - 1; i++) for (let j = 0; j < 8; j++) { const t = j / 8, [a, b, c, d] = [q[Math.max(i - 1, 0)], q[i], q[i + 1], q[Math.min(i + 2, q.length - 1)]]; this.q.push([0, 1].map(k => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); }
  },
  zeige(f) {
    const u = anteil(f, 26, 26), r = weg(f, 64, 28), B = 0.645, BL = 1400, g = mische(1, B, r), px = 40 * r, y0 = 190, py = y0 * r, bx = W - 40 - BL * B, br = mische(W, BL, r), v = anteil(f, 100, 62), ux = u * u * (3 - 2 * u);
    const z = zugbis(this.q, ux); this.linie.setAttribute("d", u > 0 ? z.d : ""); zeig(this.linie, u > 0);
    zeig(this.a.children[2], r > 0);
    { const [e, v, k, l] = this.a.children; for (const x of [e, v, k]) x.setAttribute("width", r1(br)); v.setAttribute("viewBox", `${r1((W - br) / 2)} 0 ${r1(br)} ${H}`); l.setAttribute("transform", `translate(${r1((br - W) / 2)} 0)`); }
    zeig(this.haken, f >= 176); this.haken.setAttribute("transform", `translate(${bx + BL * B - 30} ${y0 + 6}) scale(${(haus(anteil(f, 176, 10)) + wippe(f, 182, 14, 0.12)).toFixed(3)})`);
    this.a.setAttribute("transform", `translate(${r1(px)} ${r1(py)}) scale(${g.toFixed(4)})`);
    const w = zugbis(this.w, v); this.maske.setAttribute("d", v > 0 ? w.d : "M-900,-900h1"); this.b.setAttribute("transform", `translate(${r1(mische(1980, bx, r))} ${y0}) scale(${B})`); zeig(this.b, r > 0);
    // Bleistift folgt erst dem Strich, dann der neuen Zeichnung
    let s; const weit = [2500, 1300];
    if (f < 64) { const an = weg(f, 12, 14); s = [mische(weit[0], this.q[0][0], an), mische(weit[1], this.q[0][1], an)]; if (u > 0) s = z.s; if (u >= 1) { const q = weg(f, 52, 14); s = [mische(z.s[0], 1200, q), mische(z.s[1], 860, q)]; } }
    else { const an = weg(f, 86, 14), aus = weg(f, 164, 18), t = [bx + Math.min(Math.max(w.s[0] - 260, 0), BL) * B, y0 + Math.min(Math.max(w.s[1], 0), H) * B]; s = [mische(mische(1200, t[0], an), weit[0], aus), mische(mische(860, t[1], an), weit[1], aus)]; }
    this.st.setAttribute("transform", `translate(${r1(s[0])} ${r1(s[1])}) rotate(${r1(-48 + 5 * Math.sin(f * 0.6) * (u > 0 && u < 1 || v > 0 && v < 1 ? 1 : 0))}) scale(1.15)`);
  }
};

/* ---- 308 Randnotiz ------------------------------------------------------ */
const p25Randnotiz = {
  n: 235,
  baue(svg) {
    const s = this.s = MASS["p25-tueren"].s;
    svg.innerHTML = grund("p25n-r", `<g transform="translate(-20 128)">${szene("p25-tueren", "p25n")}</g><g class="notiz" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"></g><path d="M1560,0V1080M1578,0V1080" stroke="${INK}" stroke-width="4"/><g></g><g>${schreibhand()}</g>`);
    svg.querySelector("g[clip-path]").removeAttribute("clip-path");
    [this.notiz, , this.gruen, this.hand] = [...svg.children].slice(3);
    const w = this.w = weltIn(svg), t1 = ding(svg, "tuer1"), [ox, oy] = versatz(w); this.o = [ox - 20, oy + 128];
    // Wand mit zwei Türen; hinter der zweiten liegt ein dunkler Raum
    const P = (...q) => ecken(q.map(x => ipw(...x, s)));
    neu(w, kasten(0.8, 0, 0, 0.16, 7, 104, s, "url(#p25n-r)", WEISS, WEISS, 4), t1);
    this.zu = ding(svg, "tuer2");
    const h = document.createElementNS(NS, "g"); h.innerHTML = szene("p25-tueren-offen", "p25o2"); this.auf = neu(w, `<polygon points="${P([1, 4.52, 0], [1, 5.78, 0], [1, 5.78, 78], [1, 4.52, 78])}" fill="${INK}"/>` + ding(h, "tuer2").outerHTML);
    neu(w, `<clipPath id="p25n-tuer"><polygon points="${P([1, 4.6, 0], [1, 5.7, 0], [1, 5.7, 76], [1, 4.6, 76])}"/></clipPath>`);
    this.fig = neu(w, "<g></g>"); w.insertBefore(this.fig, this.auf.nextSibling);
    const B = (...q) => { const p = ipw(...q, s); return [p[0] + this.o[0], p[1] + this.o[1]]; }, m = B(1, 1.75, 46), n = B(1, 5.15, 0);
    // Was geschrieben wird: Kreuz über der falschen Tür, Pfeil zur richtigen
    const k = 78, pf = [B(2.0, 2.9, 0), B(2.7, 3.6, 0), B(2.9, 4.4, 0), B(2.3, 5.0, 0), B(1.5, 5.2, 0)], z = pf[4], fein = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) { const t = j / 8, [a, b, c, d] = [pf[Math.max(i - 1, 0)], pf[i], pf[i + 1], pf[Math.min(i + 2, 4)]]; fein.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } fein.push(z);
    this.z = [[30, 9, [[m[0] - k * 0.7, m[1] - k], [m[0] + k * 0.7, m[1] + k]]], [43, 9, [[m[0] + k * 0.7, m[1] - k * 1.1], [m[0] - k * 0.7, m[1] + k * 0.9]]], [66, 22, fein], [92, 8, [[z[0] + 52, z[1] - 26], z, [z[0] + 40, z[1] + 38]]]];
    this.z = this.z.map(([a, d, p]) => [a, d, dicht(p)]);
    this.wurzel = B(1, 5.15, 118);
  },
  zeige(f) {
    einstellen(f);
    const s = this.s;
    let d = "", o = [2150, 420], vor = [2150, 420], vorEnde = 12;
    // Die Hand kommt vom Rand, schreibt Zug um Zug und zieht sich zurück
    for (const [ab, n, p] of this.z) {
      if (f >= vorEnde) { const u = weg(f, vorEnde, ab - vorEnde); o = [mische(vor[0], p[0][0], u), mische(vor[1], p[0][1], u) - 20 * Math.sin(Math.PI * u)]; }
      if (f >= ab) { const q = zugbis(p, anteil(f, ab, n)); d += q.d; o = q.s; }
      vor = p[p.length - 1]; vorEnde = ab + n;
    }
    // zuletzt das Häkchen an der richtigen Tür
    const [hx, hy] = this.wurzel, h = anteil(f, 112, 10), q = [[hx - 36, hy], [hx - 10, hy + 26], [hx + 42, hy - 34]];
    if (f >= 100) { const u = weg(f, 100, 12); o = [mische(vor[0], q[0][0], u), mische(vor[1], q[0][1], u)]; }
    let g = ""; if (h > 0) { const e = zugbis(dicht(q), h); o = e.s; g = rechteck(hx - 62, hy - 60, 124, 112, GRUEN, 6) + strich(e.d, 11); }
    if (f >= 124) { const u = weg(f, 124, 22); o = [mische(q[2][0], 2150, u), mische(q[2][1], 420, u)]; }
    this.notiz.innerHTML = d ? `<path d="${d}"/>` : ""; setze(this.gruen, g); schiebe(this.hand, o[0], o[1], "");
    // Figur: geht auf die falsche Tür zu, stutzt, liest, geht zur richtigen und hindurch
    // Der Weg führt nur über den Boden, die Füße stehen auf der Laufrichtung
    const M = 2.33, je = 26.83 * s, lauf = 0.052, r0 = 5.7, HALT = 56, LOS = 124, r1_ = r0 - lauf * (HALT - 8), quer = Math.min(Math.max(f - LOS, 0) * lauf, 3.4), Q = LOS + Math.ceil(3.4 / lauf), n1 = [-0.894, -0.447], n2 = [-0.894, 0.447];
    const lage = f => {
      const r = r0 - lauf * Math.min(Math.max(f - 8, 0), HALT - 8), qu = Math.min(Math.max(f - LOS, 0) * lauf, 3.4), rein = Math.max(f - Q - 4, 0) * lauf, [x, y] = ipw(r - rein, 1.75 + qu, 0, s), b = { x, y, g: M, wer: "", strich: 4.5, lid: MENSCH.lid(f, 3) };
      if (f >= 8 && f < HALT) return { ...b, ...isoGang(x, y, M, n1, 226, (r0 - r) * je, 25) };
      if (f >= LOS && f < Q) return { ...b, ...isoGang(x, y, M, n2, 314, qu * je, 25, { mund: "laecheln" }) };
      if (f >= Q + 4) return { ...b, ...isoGang(x, y, M, n1, 226, rein * je, 25) };
      if (f < 8) return { ...b, blick: 226 }; if (f < 74) return { ...b, blick: 268, ...STAUNT };
      if (f < 92) return { ...b, blick: 332, brauen: "sorge", mund: "schief", arme: [ZUCKT, ZUCKT], kopf: { neig: 5 } };
      return f < Q ? { ...b, blick: 326, ...(f < 112 ? { brauen: "hoch", mund: "klein" } : { augen: "froh", mund: "laecheln" }) } : { ...b, blick: 270 };
    };
    const rein = Math.max(f - Q - 4, 0) * lauf, tief = r1_ - rein, drin = tief < 1.15;
    this.fig.firstChild.innerHTML = zeichne(ueber(f, lage, [8, HALT, 74, 92, 112, LOS, Q, Q + 4], 6));
    if (drin) this.fig.setAttribute("clip-path", "url(#p25n-tuer)"); else this.fig.removeAttribute("clip-path");
    zeig(this.fig, tief > -1.2); zeig(this.zu, f < Q - 8); zeig(this.auf, f >= Q - 8);
  }
};

/* ---- 309 Büroklammer ---------------------------------------------------- */
const p25Klammer = {
  n: 240, vorlage: { bild: "p25-wohnen", zu: "p25-amt" },
  baue(svg, v, o) {
    const draht = d => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GRUEN}" stroke-width="16" stroke-linecap="round"/>`;
    // Klammer: die innere Zunge liegt vorn, der Rest hinter den Blättern
    svg.innerHTML = grund("p25c-r", `<g>${draht("M-34,150V52A52,52 0 0 1 70,52V300A70,70 0 0 1 -70,300V150")}</g><g>${blattmit(o.zu, "p25c")}</g><g>${blattmit(o.bild, "p25b")}</g><g>${draht("M34,140V262A34,34 0 0 1 -34,262V100")}</g>`);
    [this.hinten, this.b, this.a, this.vorn] = [...svg.children].slice(2);
    // Im Muster leben beide Szenen: zwei Personen, die sich nach dem Heften sehen
    this.f = [[this.a, o.bild, "p25-wohnen", "klammer-a", [4.6, 4.6]], [this.b, o.zu, "p25-amt", "klammer-b", [6.6, 6.6]]].map(([g, n, soll, k, ort]) => { if (n !== soll) return null; const w = weltIn(g), e = neu(w, "<g></g>").firstChild, p = ipw(...ort, 0, MASS[n].s); schiebe(e, p[0], p[1]); return [e, k]; });
  },
  zeige(f) {
    einstellen(f);
    const r = weg(f, 10, 26), G = 0.655, BL = 1400, g = mische(1, G, r), br = mische(W, BL, r), ein = weg(f, 40, 22), k = weg(f, 70, 26), ruck = wippe(f, 92, 18, 7), y = 178, xa = 56, xb = W - 56 - BL * G;
    zeig(this.a.children[2], r > 0);
    // Aus dem breiten Bild wird ein schmaleres Blatt um dieselbe Mitte
    for (const [e, q] of [[this.a, br], [this.b, BL]]) { const [s, v, k] = e.children; s.setAttribute("width", r1(q)); k.setAttribute("width", r1(q)); v.setAttribute("width", r1(q)); v.setAttribute("viewBox", `${r1((W - q) / 2)} 0 ${r1(q)} ${H}`); }
    const los = 1 - k;                                           // bis zum Heften liegt das zweite Blatt noch schräg
    this.a.setAttribute("transform", `translate(${r1(xa * r)} ${r1(y * r + ruck)}) scale(${g.toFixed(4)}) rotate(${r1(-1.5 * r * los)})`);
    this.b.setAttribute("transform", `translate(${r1(mische(2060, xb, ein))} ${r1(y + 22 * los + ruck)}) scale(${G}) rotate(${r1(3 * los)})`); zeig(this.b, ein > 0);
    const kl = `translate(${r1((xa + BL * G + xb) / 2)} ${r1(mische(-460, y - 96, k) + ruck)}) scale(1.05)`;
    for (const e of [this.hinten, this.vorn]) { e.setAttribute("transform", kl); zeig(e, k > 0); }
    // Beide bemerken sich, winken, dann sprechen sie nacheinander
    const lage = i => f => {
      const b = { x: 0, y: 0, g: 2.4, wer: i ? "schnauzer" : "locken", strich: 4.5, blick: i ? 315 : 45, lid: MENSCH.lid(f, 4 + i * 7) }, t = f - i * 7, redet = a => ({ mund: Math.floor(f / 4) % 3 ? "sprechen" : "klein", arme: i ? [HAENGT, Arm(26 + a, 84, "offen")] : [Arm(26 + a, 84, "offen"), HAENGT] });
      if (t < 100) return { ...b, mund: "ruhig" }; if (t < 112) return { ...b, ...STAUNT };
      if (t < 158) { const w = { zu: [(i ? -1 : 1) * b.g * (33 + 4 * Math.sin((t - 112) * 0.42)), -84 * b.g], hand: "offen" }; return { ...b, ...FROH, arme: i ? [w, HAENGT] : [HAENGT, w] }; }
      if (f < 200) return i ? { ...b, mund: "laecheln", kopf: { neig: -4 } } : { ...b, ...redet(7 * Math.sin(f * 0.16)) };
      if (f < 228) return i ? { ...b, ...redet(7 * Math.sin(f * 0.16)) } : { ...b, mund: "laecheln", kopf: { neig: 4 } };
      return { ...b, mund: "laecheln" };
    };
    this.f.forEach((e, i) => { if (e) setze(e[0], zeichne(ueber(f, lage(i), i ? [107, 119, 165, 200, 228] : [100, 112, 158, 200, 228], 7))); });
  }
};

/* ---- 310 Eselsohr ------------------------------------------------------- */
const p25Eselsohr = {
  n: 190, vorlage: { bild: "tal", zu: "keller" },
  baue(svg, v, o) {
    svg.innerHTML = grund("p25h-r", `<defs><clipPath id="p25h-c"><polygon/></clipPath></defs><g transform="translate(1235 -14) scale(0.36)">${szene(o.zu, "p25h")}</g><g clip-path="url(#p25h-c)">${szene(o.bild, "p25i")}</g><g></g>`);
    this.c = svg.querySelector("clipPath polygon"); this.ohr = svg.lastElementChild;
  },
  zeige(f) {
    // Die Ecke hebt sich, blinzelt zweimal und klappt dann weit auf; zum Schluss legt sie sich wieder an
    const k = Math.max(0.36 * weg(f, 14, 14) - 0.3 * weg(f, 32, 9), 0) + 0.34 * weg(f, 44, 12) - 0.3 * weg(f, 60, 9) + 0.9 * weg(f, 74, 24) + 0.03 * Math.sin(Math.max(f - 100, 0) / 22 * Math.PI) * (f >= 100 && f < 144 ? 1 : 0) - weg(f, 150, 24);
    const a = 880 * k, b = 590 * k;
    this.c.setAttribute("points", ecken(k > 0.004 ? [[0, 0], [W - a, 0], [W, b], [W, H], [0, H]] : [[0, 0], [W, 0], [W, H], [0, H]]));
    if (k <= 0.004) { setze(this.ohr, ""); return; }
    // Spiegelbild der Ecke an der Knickkante, etwas angehoben
    const p = [W - a, 0], q = [W, b], n = [b, -a], l = Math.hypot(...n), e = [n[0] / l, n[1] / l], d = (W - p[0]) * e[0] + (0 - p[1]) * e[1], s = [W - 2 * d * e[0] * 0.94, -2 * d * e[1] * 0.94];
    const t = 14 + 14 * k;
    setze(this.ohr, `<polygon points="${ecken([p, q, [s[0] - t, s[1] + t * 1.3]])}"/>` + vieleck([p, q, s], "url(#p25h-r)", 7) + strich(`M${ecken([p])}L${ecken([q])}`, 9));
  }
};

/* ---- 311 Kohlepapier ---------------------------------------------------- */
const p25Kohle = {
  n: 270,
  baue(svg) {
    const s = this.s = 2.15, A = 13, B = 4.4, X = 960 - (A - B) * 12 * s, Y = [132, 330, 606];
    const P = (y, ...q) => ecken(q.map(x => { const p = ipw(...x, s); return [p[0] + X, p[1] + y]; })), blattl = (y, farbe) => `<polygon points="${P(y + 3, [0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0])}"/>` + `<polygon points="${P(y, [0, 0, 0], [A, 0, 0], [A, B, 0], [0, B, 0])}" fill="${farbe}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    // Drei Lagen, an den Ecken mit gestrichelten Linien verbunden
    let eck = ""; for (const q of [[0, B, 0], [A, 0, 0], [A, B, 0]]) { const p = ipw(...q, s); eck += `M${r1(p[0] + X)},${r1(p[1] + Y[0])}V${r1(p[1] + Y[2])}`; }
    const d = (n, r, l, z, y, g = s / 4) => { const p = ipw(r, l, z, s); return `<g transform="translate(${r1(p[0] + X)} ${r1(p[1] + y)}) scale(${g})">${stueck(n, "p25x-r")}</g>`; };
    const eng = `<pattern id="p25x-k" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#fff"/><path d="M0,9L9,0M-2,2L2,-2M7,11L11,7" stroke="#000" stroke-width="1.8"/></pattern>`;
    svg.innerHTML = grund("p25x-r", `<defs>${eng}</defs><path d="${eck}" stroke="${INK}" stroke-width="3" stroke-dasharray="10 9"/>${blattl(Y[2], WEISS)}<g>${d("wohnhaus", 1.2, 0.5, 0, Y[2], 0.86)}${d("baum-klein", 3.4, 0.7, 0, Y[2], 1.02)}${d("wohnhaus", 4.7, 0.5, 0, Y[2], 0.86)}${d("wohnhaus", 7.4, 0.5, 0, Y[2], 0.86)}${d("baum-klein", 9.6, 0.7, 0, Y[2], 1.02)}${d("baum-klein", 11.4, 0.7, 0, Y[2], 1.02)}</g><g></g><g></g>${blattl(Y[1], "url(#p25x-k)")}<g></g>${blattl(Y[0], WEISS)}<g>${d("tisch", 1.0, 0.5, 0, Y[0])}${d("bildschirm", 1.7, 0.55, 24, Y[0])}${d("stuhl", 5.6, 0.6, 0, Y[0])}${d("stuhl", 7.0, 0.6, 0, Y[0])}${d("eingangstuer", 9.6, 0.3, 0, Y[0])}</g><g></g>`);
    const g = [...svg.children].filter(x => x.tagName === "g"); [, this.spur, this.geist, this.druck, , this.fig] = g;
    this.ort = (y, r, l) => { const p = ipw(r, l, 0, s); return [p[0] + X, p[1] + y]; }; this.Y = Y;
  },
  zeige(f) {
    einstellen(f);
    const M = 2.33, L = 3.3, r0 = 1.2, v = 0.055, ab = 12, bis = 190, je = 26.83 * this.s, t = Math.min(Math.max(f - ab, 0), bis - ab), geht = f >= ab && f < bis, n = [0.894, 0.447], S = je / (25 * M);
    const lage = f => {
      const w = v * Math.min(Math.max(f - ab, 0), bis - ab), [x, y] = this.ort(this.Y[0], r0 + w, L), b = { x, y, g: M, wer: "", strich: 4.5, lid: MENSCH.lid(f, 6) };
      if (f >= ab && f < bis) return { ...b, ...isoGang(x, y, M, n, 46, w * je, 25, { mund: "laecheln" }) };
      return f < bis + 10 ? { ...b, blick: 46, mund: "laecheln" } : { ...b, blick: 46, ...FROH, arme: [HAENGT, { zu: [x + M * (33 + 4 * Math.sin((f - bis) * 0.36)), y - 84 * M], hand: "offen" }] };
    };
    const q = ueber(f, lage, [ab, bis, bis + 10], 7), r = r0 + v * t;
    this.fig.innerHTML = zeichne(q);
    // Durchschlag: dieselbe Bewegung, nur gestrichelt und dünn
    this.geist.innerHTML = zeichne({ ...q, strich: 2.6 }).replace(/stroke-linecap="round"/g, "").replace(/stroke="#000(000)?"/g, '$& stroke-dasharray="7 5"'); schiebe(this.geist, 0, this.Y[2] - this.Y[0]);
    // Schritte drücken durch: Delle in der Kohle, Spur auf dem unteren Blatt
    const w = 0.5 / S, m = Math.floor(v * t / w); let sp = "", dr = "";
    for (let j = 0; j <= m; j++) { const rr = r0 + j * w, q = this.ort(this.Y[2], rr, L + (j % 2 ? 0.24 : -0.12)); sp += `<ellipse cx="${r1(q[0])}" cy="${r1(q[1])}" rx="13" ry="7" transform="rotate(26 ${r1(q[0])} ${r1(q[1])})"/>`; }
    if (geht) { const e = this.ort(this.Y[1], r0 + m * w, L + (m % 2 ? 0.24 : -0.12)), a = (v * t / w) % 1; for (const g of [0.4, 1]) dr += `<ellipse cx="${r1(e[0])}" cy="${r1(e[1])}" rx="${r1(20 + 46 * a * g)}" ry="${r1(10 + 23 * a * g)}" fill="${g === 0.4 ? WEISS : "none"}" stroke="${INK}" stroke-width="5"/>`; }
    setze(this.spur, `<g fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="5 4">${sp}</g>`); this.druck.innerHTML = geht ? dr.split("/>").reverse().join("/>").replace(/^\/>/, "") + "/>" : "";
  }
};
Object.assign(EFFEKTE, { p25Lauf, p25Gegner, p25Irrgarten, p25Zeitung, p25Briefmarke, p25Briefkopf, p25Lochung, p25Strich, p25Randnotiz, p25Klammer, p25Eselsohr, p25Kohle });
}
