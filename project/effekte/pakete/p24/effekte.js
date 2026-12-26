/* Paket 24: Klang und Bühne. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const strich = (w = 5) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const linie = (d, w = 3.5, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${mehr}/>`;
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
const kasten4 = (x, y, b, h, f = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${f}"${strich(w)}/>`;
const viereck = (p, f = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${f}"${strich(w)}/>`;
/* Schlagstriche rund um einen Punkt, wachsen in 8 Bildern */
const schlag = (n, x, y, r = 60, m = 7, von = Math.PI, bis = PI2) => { if (n < 0 || n >= 8) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - 1), q = r + n * 8; d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + 34) * Math.cos(a), y + (q + 34) * Math.sin(a)]])}`; } return linie(d, 5); };
/* Bühne von vorn: Boden mit Brettern; seite() sind die offenen Vorhänge und der Behang, sie liegen über allem */
const BODEN = 760;
const buehne = () => { let d = `M0,${BODEN}H${W}`; for (let i = -9; i <= 9; i++) d += `M${960 + i * 128},${BODEN}L${960 + i * 236},${H}`; return `<rect y="${BODEN}" width="${W}" height="${H - BODEN}" fill="${WEISS}"/>` + linie(d, 3); };
const seite = id => {
  let g = "";
  for (const s of [-1, 1]) {
    const X = x => 960 + s * (960 - x), F = [0, 52, 104, 156, 206]; let r = "", l = "";
    F.slice(0, 4).forEach((x, i) => { r += `M${X(x + 34)},0L${X((x + 34) * 0.92)},880H${X((x + 52) * 0.92)}L${X(x + 52)},0Z`; l += `M${X(x + 52)},0L${X((x + 52) * 0.92)},880`; });
    g += `<path d="M${X(-20)},-10H${X(208)}L${X(192)},880${[3, 2, 1, 0].map(i => `Q${X(i * 48 + 24)},904 ${X(i * 48)},880`).join("")}H${X(-20)}Z" fill="${WEISS}"${strich(5)}/><path d="${r}" fill="url(#${id})"/>` + linie(l, 3.5);
  }
  let b = "M-10,-10H1930V74", v = ""; for (let x = 1920; x > 0; x -= 160) { b += `Q${x - 80},132 ${x - 160},74`; v += `M${x - 160},74V0`; }
  return g + `<path d="${b}V-10Z" fill="${WEISS}"${strich(5)}/>` + linie(v, 3.5);
};

/* ---- Bewegliche Figuren (kern/mensch.js) ----------------------------------
   POSE[name] = i => Angaben für eine Figur, die nach rechts blickt: [0] ist der nahe Arm oder Fuß. Orte (h: Hände, fuesse) in
   Einheiten ab dem Fußpunkt. i zählt Bilder eines Übergangs oder, beim Gehen, Doppelschritte. */
const EINHEIT = 3.55;                                         // Bildpunkte je Einheit bei Größe 1: rund 365 hoch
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

/* Haltungen, die mehrere Motive brauchen */
const ZEIGT_HIN = Arm(66, 14, "offen"), RUFEND = { h: [[21, -83, "offen"], [22, -86, "offen"]], lehne: 7, augen: "zu", mund: "sprechen" };
pose("", { "steht": { blick: 0 }, "seite": {}, "geht": gang(), "ruft": RUFEND, "horcht": { ...RUFEND, h: undefined, lehne: 0, ...STAUNT }, "zeigt": { blick: 20, h: [HAENGT, ZEIGT_HIN], mund: "lachen" }, "ratlos": { blick: 20, h: [ZUCKT, ZUCKT], brauen: "sorge", mund: "schief" }, "zuckt": { blick: 0, h: [Arm(24, 96, "offen"), Arm(24, 96, "offen")], brauen: "sorge", mund: "schief", kopf: { neig: 4 } } });
const einstellen = f => { JETZT = f; };

/* ---- 193 Sichtbarer Schall: Figur, Tisch und Tasse von der Seite ---------- */
const schall = {
  n: 170,
  baue(svg) {
    svg.innerHTML = grund("p24s-r", NATUR.platte(130, 1790, 880, { tiefe: 110, dicke: 18 }) + `<g></g><g></g>` + [1122, 1458].map(x => kasten4(x, 672, 20, 218)).join("") + kasten4(1070, 648, 460, 26) + `<g></g><g></g>`);
    [this.w, this.a] = svg.querySelectorAll("g"); [this.t, this.u] = [...svg.querySelectorAll("g")].slice(2); this.tasse = `<path transform="scale(-1 1)" d="M38,-76H60Q74,-76 74,-60V-46Q74,-30 58,-30H34" fill="none" stroke="${INK}" stroke-width="5"/>` + viereck([[-46, -92], [46, -92], [35, 0], [-35, 0]], WEISS, 5) + viereck([[-42, -66], [42, -66], [38, -40], [-38, -40]], "url(#p24s-r)", 3.5);
  },
  zeige(f) {
    einstellen(f);
    const M = [470, 520], AB = [16, 30, 44, 58], V = 15.5; let d = "";
    for (const [i, ab] of AB.entries()) {
      const r = 60 + (f - ab) * V; if (f < ab || r > 1750) continue;
      const p = [], auf = 0.4 + 0.05 * i; for (let a = -auf; a <= auf + 0.001; a += auf / 16) { const q = r + (6 + r * 0.01) * Math.sin(a * 26 + f * 0.7 + i * 2); if (M[1] + q * Math.sin(a) < 862) p.push([M[0] + q * Math.cos(a), M[1] + q * Math.sin(a)]); }
      d += kurve(p);
    }
    this.w.innerHTML = linie(d, 7);
    const stoss_ = AB.reduce((s, a) => s + (f >= a - 3 && f < a + 9 ? Math.sin(Math.PI * (f - a + 3) / 12) : 0), 0), q = person(f, f => [f < 6 ? "seite" : f < 100 ? "ruft" : "horcht", 0, 380, 890, 1.28], [6, 100], 9);
    if (stoss_) { q.lehne = (q.lehne || 0) + 5 * stoss_; q.kopf = { neig: -5 * stoss_ }; } this.a.innerHTML = zeichne(q);
    // jede Welle stößt die Tasse an; die vierte wirft sie um, sie rollt über die Kante
    const an = i => AB[i] + (850 - 60) / V, S = [1300, 648]; let w = 0, x = S[0], y = S[1], u = "";
    for (let i = 0; i < 3; i++) { const n = f - an(i); if (n > 0 && n < 30) w += (6 + 5 * i) * Math.exp(-n / 7) * Math.sin(n * 0.6); if (n > 0) x += 34 * sanft(klemme(n / 6)); }
    const n = f - an(3);
    if (n > 0) {
      const k = klemme(n / 11), F = 15, q = klemme((n - 11) / F); w += 78 * Math.pow(k, 1.6); x += 120 * klemme(n / 11) + 62 * q;
      if (q > 0) { y += 232 * q * q; w += 12 * q; const l = n - 11 - F; if (l > 0) { y -= 30 * Math.sin(Math.PI * klemme(l / 9)); x += 26 * sanft(klemme(l / 14)); u = schlag(l, x - 20, 890, 90); const s = klemme(l / 20); for (let i = 0; i < 5; i++) u += s < 1 ? kasten4(x + (i - 2) * 46 * s, 872 - 300 * (0.6 + 0.4 * zufall(i)) * s * (1 - s), 9, 9, INK, 0) : ""; } }
    }
    this.t.innerHTML = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${this.tasse}</g>`; this.u.innerHTML = u;
  }
};

/* ---- 194 Ton aus: Die Tonspur rutscht aus dem Lautsprecher, wird zur Schnur und fällt; der Stecker liegt unter dem Tisch ---- */
pose("", (() => { const st = { blick: 90 }, B = MENSCH.beuge(1, 0.95), redet = { blick: 35, h: [Arm(20, 70, "offen"), Arm(48, 40, "offen")] }, tief = { ...B, blick: 90, h: [[32, -9, "offen"], [-2, -30]], brauen: "hoch", mund: "klein" };
  return { "t-redet": redet, "t-schreck": { blick: 60, ...STAUNT, seh: [0.4, -0.9], h: [Arm(30, 88, "offen"), Arm(30, 88, "offen")] }, "t-ratlos": { blick: 25, h: [ZUCKT, ZUCKT], brauen: "sorge", mund: "schief" }, "t-geht": gang({ seh: [0.3, 0.6] }), "t-beugt": i => ({ ...MENSCH.beuge(klemme(i / 20), 0.95), blick: 90, brauen: "hoch", mund: "klein", h: [{ von: HAENGT, nach: [32, -9, "offen"], t: MENSCH.weich(i / 20) }, HAENGT] }),
    "t-hebt": i => ({ ...MENSCH.beuge(1 - klemme(i / 18), 0.95), blick: 90, brauen: "hoch", mund: "klein", h: [[mische(32, 24, MENSCH.weich(i / 18)), mische(-9, -62, MENSCH.weich(i / 18))], HAENGT] }), "t-haelt": folge({ blick: 90, h: [[24, -62], null], brauen: "hoch", mund: "klein" }, { blick: 45, h: [[27, -68], Arm(6, 40)], brauen: "sorge", mund: "schief" }, 9) }; })());
/* Fall der Schnur, einmal vorweg gerechnet: Punkte mit Masse, verbunden durch gleich lange Stücke */
let FALLWEG;
function fallweg(von, nach, boden) {
  if (FALLWEG) return FALLWEG; const N = 44, L = (nach - von) / N * 1.035, alle = [], p = Array.from({ length: N + 1 }, (_, i) => [mische(von, nach, i / N), 300, mische(von, nach, i / N), 300]);
  for (let f = 0; f <= 110; f++) { alle.push(p.map(q => [q[0], q[1]]));
    for (let s = 0; s < 4; s++) { const dt = 0.25, reib = Math.pow(0.985, dt);
      p.forEach((q, i) => { if (i === 0 && f < 10) return; const vx = (q[0] - q[2]) * reib, vy = (q[1] - q[3]) * reib; q[2] = q[0]; q[3] = q[1]; q[0] += vx; q[1] += vy + 1.5 * (i > N - 2 ? 1.25 : 1) * dt * dt * (i > N - 4 || f > 0 ? 1 : 0); });
      for (let k = 0; k < 14; k++) { for (let i = 0; i < N; i++) { const a = p[i], b = p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, d = (l - L) / l * 0.5, fest = i === 0 && f < 10; if (l < L) continue; if (!fest) { a[0] += dx * d; a[1] += dy * d; } b[0] -= dx * d * (fest ? 2 : 1); b[1] -= dy * d * (fest ? 2 : 1); }
        p.forEach((q, i) => { const g = boden + 10 * Math.sin(i * 0.9); if (q[1] > g) { q[1] = g; q[3] = g + (q[1] - q[3]) * 0.2; q[2] = q[0] - (q[0] - q[2]) * 0.5; } }); } } }
  return FALLWEG = alle;
}
const stumm = {
  n: 226,
  baue(svg) {
    svg.innerHTML = grund("p24a-r", NATUR.platte(130, 1790, 880, { tiefe: 110, dicke: 18 }) + "<g></g>" + [1150, 1626].map(x => kasten4(x, 640, 20, 246)).join("") + kasten4(1090, 614, 620, 28) + "<g></g><g></g><g></g>"); [this.w, this.b, this.a, this.v] = svg.querySelectorAll("g");
  },
  zeige(f) {
    einstellen(f);
    const T = 60, DOSE = 1290, X = 700, NAH = 1010, g = 1.25, laut = f < T ? 0.35 + 0.65 * Math.abs(Math.sin(f * 0.19) * Math.cos(f * 0.071 + 1)) : 0, GREIF = 172;
    // Box auf dem Tisch: Sie bebt, solange der Ton läuft; links steckt die Tonspur
    const beb = 1 + 0.12 * laut * Math.sin(f * 2.4); this.b.innerHTML = kasten4(DOSE + 40, 214, 250, 400, INK) + `<path d="M${DOSE + 56},594V230H${DOSE + 92}" fill="none" stroke="${WEISS}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` + [[330, 52], [494, 84]].map(([y, r]) => [1, 0.55].map((k, i) => `<circle cx="${DOSE + 165}" cy="${y}" r="${r1(r * k * (i ? beb : 1))}" fill="${i ? "url(#p24a-r)" : WEISS}"${strich(i ? 3.5 : 5)}/>`).join("")).join("") + kasten4(DOSE + 24, 276, 18, 48) + linie(`M${DOSE + 33},290v.1M${DOSE + 33},310v.1`, 6);
    // Person: spricht ins Bild, erschrickt, zuckt, bückt sich und findet den Stecker
    const lage = f => f < T ? ["t-redet", 0, X, 890, g] : f < 94 ? ["t-schreck", 0, X, 890, g] : f < 118 ? ["t-ratlos", 0, X, 890, g] : f < 146 ? ["t-geht", schritt(mische(X, NAH, (f - 118) / 28), g), mische(X, NAH, (f - 118) / 28), 890, g] : f < GREIF ? ["t-beugt", f - 148, NAH, 890, g] : f < GREIF + 24 ? ["t-hebt", f - GREIF, NAH, 890, g] : ["t-haelt", f - GREIF - 24, NAH, 890, g];
    const q = person(f, lage, [T, 94, 118, 146], 8); if (f < T) { q.mund = Math.floor(f / 4) % 2 ? "sprechen" : "lachen"; q.arme = [Arm(20 + 9 * Math.sin(f * 0.2), 70, "offen"), Arm(48 + 12 * Math.sin(f * 0.16 + 1), 40, "offen")]; }
    const h = haende(q)[0];
    // Tonspur, nach dem Abriss eine Schnur
    let d = "", v = ""; const fall = f - T - 6, stecker = (x, y, w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${linie("M22,-9H42M22,9H42", 5)}${kasten4(-14, -18, 38, 36)}</g>`;
    if (fall < 0) { for (let x = -10; x <= DOSE - 40; x += 20) { const i = Math.round(x / 20), a = f < T ? 118 * laut * (0.25 + 0.75 * zufall(i + Math.floor(f / 3) * 131)) * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.0047 + f * 0.05))) : 0; d += `M${x},${r1(300 - a)}V${r1(300 + a + 0.1)}`; } d += `M-20,300H${DOSE - 14}`; v = stecker(DOSE - 6, 300, 0); }
    else { const W_ = fallweg(-140, DOSE - 20, 872), p = W_[Math.min(Math.round(fall), W_.length - 1)].map(q => [...q]), n = p.length - 1, E = [...p[n]];
      // die Hand greift den Stecker, das Ende der Schnur kommt mit
      if (f >= GREIF - 4) { const u = MENSCH.weich((f - GREIF + 4) / 5), z = [mische(E[0], h[0] + 8, u), mische(E[1], h[1] - 20, u)]; for (let i = n - 15; i <= n; i++) { const t = (i - n + 15) / 15; p[i] = [mische(p[i][0], z[0], t ** 1.5), mische(p[i][1], z[1], t ** 3.2)]; } }
      const [e, b] = [p[n], p[n - 2]]; d = kurve(p); v = stecker(e[0], e[1], f >= GREIF ? mische(0, -62, MENSCH.weich((f - GREIF) / 18)) : klemme(Math.atan2(e[1] - b[1], e[0] - b[0]) * 180 / Math.PI, -70, 70)); }
    const vorn = f >= GREIF - 4; this.w.innerHTML = vorn ? "" : linie(d, fall < 0 ? 7 : 6) + v; this.a.innerHTML = zeichne(q, vorn ? { ding: linie(d, 6) + v } : undefined);
    this.v.innerHTML = f >= T && f < T + 8 ? schlag(f - T, DOSE, 300, 40, 5, Math.PI * 0.6, Math.PI * 1.4) : "";
  }
};

/* ---- 195 Raum als Tonspur ------------------------------------------------- */
const spurbild = {
  n: 150, vorlage: { bild: "buero" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p24t"); svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = weltIn(svg), alle = [...w.querySelectorAll("[data-id]")], [ox, oy] = versatz(w), unten = g => g.map(d => d.getBBox()).reduce((a, b) => { const y = b.y + b.height, x0 = Math.min(a[0], b.x), x1 = Math.max(a[2], b.x + b.width); return [x0, Math.max(a[1], y), x1]; }, [1e9, -1e9, -1e9]);
    // jedes Ding ist ein Balken; was auf einem anderen steht, geht mit ihm hoch und runter
    this.d = alle.map((d, i) => {
      const id = d.dataset.id; let t = viele(w, id); const b = d.getBBox(), mx = b.x + b.width / 2, my = b.y + b.height;
      if (t.length === 1 && !["a", "b", "c"].includes(id)) { const u = alle.slice(0, i).reverse().find(x => { const q = x.getBBox(); return x.dataset.id !== id && !["a", "b", "c"].includes(x.dataset.id) && b.width < q.width && mx > q.x && mx < q.x + q.width && my > q.y && my < q.y + q.height * 0.6; }); if (u) t = [u]; }
      const u = unten(t); return { d, y: u[1], x: (u[0] + u[2]) / 2, wer: ["a", "b", "c"].includes(id), k: 3 + Math.floor(3 * zufall(Math.round(u[0] + u[1]))) };
    });
    this.ox = ox; svg.insertAdjacentHTML("beforeend", "<g></g>"); this.l = svg.lastElementChild;
  },
  zeige(f) {
    const X = mische(-160, 2080, f / this.n), t = f / this.n;
    // ein Abspielstrich läuft durchs Bild; wo er ist, schlagen die Dinge am höchsten aus
    for (const o of this.d) { const nah = Math.exp(-Math.pow((o.x + this.ox - X) / 330, 2)), s = 1 + (0.13 + 0.5 * nah) * Math.pow(Math.sin(Math.PI * o.k * 2 * t), 2) * (o.wer ? 0.16 : 1); o.d.setAttribute("transform", s < 1.0005 ? "" : `translate(0 ${r1(o.y * (1 - s))}) scale(1 ${s.toFixed(3)})`); }
    this.l.innerHTML = X > -60 && X < 1980 ? linie(`M${r1(X)},40V1040`, 6) + viereck([[X - 24, 18], [X + 24, 18], [X + 24, 46], [X, 74], [X - 24, 46]], WEISS, 6) : "";
  }
};

/* ---- 196 Echo als Kopie --------------------------------------------------- */
const echo = {
  n: 190,
  baue(svg) {
    const fels = (p, l) => viereck(p, WEISS, 5) + linie(l, 3.5);
    svg.innerHTML = grund("p24e-r", fels([[-10, -10], [150, -10], [176, 190], [120, 330], [168, 520], [140, 800], [560, 800], [590, 900], [548, 1090], [-10, 1090]], "M30,60l70,40M60,250l60,-20M20,430l90,30M40,640l70,-20M90,880l120,30M300,860l150,20M380,960l110,-10M60,990l130,10") +
      fels([[1930, -10], [1700, -10], [1664, 150], [1720, 330], [1650, 480], [1706, 640], [1640, 830], [1690, 1090], [1930, 1090]], "M1760,80l90,30M1790,270l80,-10M1730,440l110,40M1780,610l90,-20M1720,790l120,30M1770,960l90,10") + "<g></g><g></g><g></g>");
    [this.a, this.z, this.u] = [...svg.children].slice(-3);
  },
  /* Ausrufezeichen, Mitte bei (x, y), Höhe 430·g; jede Kopie hat eine dünnere Linie */
  ruf(x, y, g, w, i) { const l = Math.max(6 - i * 0.7, 3) / g; return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${g.toFixed(3)})"><polygon points="-62,-215 62,-215 44,85 -44,85" fill="${i ? WEISS : "url(#p24e-r)"}"${strich(r1(l))}/><rect x="-46" y="125" width="92" height="90" fill="${i ? WEISS : "url(#p24e-r)"}"${strich(r1(l))}/></g>`; },
  zeige(f) {
    einstellen(f);
    // Stationen: abwechselnd rechte und linke Wand, jedes Mal ein Stück kleiner
    const S = [[470, 470, 0.1, 0], [1530, 300, 0.92, 9], [330, 235, 0.62, -9], [1540, 640, 0.42, 7], [700, 700, 0.28, -7], [1520, 850, 0.17, 6]], AB = 14, D = [22, 24, 24, 22, 22]; let t = AB, g = "", u = "";
    for (let i = 0; i < 5; i++) {
      const [a, b] = [S[i], S[i + 1]], q = (f - t) / D[i]; t += D[i] + 3;
      if (q <= 0) break;
      const k = klemme(q), x = mische(a[0], b[0], k), y = mische(a[1], b[1], k) - 70 * Math.sin(Math.PI * k) * (i % 2 ? 1 : 0.5), n = (q - 1) * D[i];
      const druck = n > 0 && n < 10 ? 0.16 * Math.sin(Math.PI * n / 10) : 0; g += this.ruf(x, y, mische(i ? a[2] : 0.1, b[2], i ? k : Math.pow(k, 0.7)) * (1 - druck), mische(a[3], b[3], k) + (q < 1 ? 0 : 0), i);
      u += schlag(n, x + (i % 2 ? -1 : 1) * 105 * b[2], y, 40 * b[2] + 30, 5, i % 2 ? Math.PI * 0.65 : -Math.PI * 0.35, i % 2 ? Math.PI * 1.35 : Math.PI * 0.35);
    }
    this.z.innerHTML = g; this.u.innerHTML = u;
    this.a.innerHTML = zeichne(person(f, f => [f < 6 ? "seite" : f < 40 ? "ruft" : f < 150 ? "horcht" : "seite", 0, 380, 806, 1], [6, 40, 150], 9));
  }
};

/* ---- 198 Kulissenwechsel --------------------------------------------------- */
pose("", { "k-spielt": i => ({ blick: 20, h: [HAENGT, Arm(66 + 12 * Math.sin(i * 0.14), 14, "offen")], mund: Math.floor(i / 5) % 2 ? "sprechen" : "lachen" }), "k-staunt": { blick: 325, ...STAUNT }, "k-zieht": i => { const s = schreiten(i); return { fuesse: s.fuesse, huefte: s.huefte, lehne: -9, ...MUEHE }; }, "k-schiebt": i => ({ ...schreiten(i), h: undefined, lehne: 12, ...MUEHE }) });
const kulisse = {
  n: 262,
  baue(svg) {
    const brett = i => viereck([[-320, -470], [320, -470], [320, 0], [-320, 0]], PAPIER, 5) + i + viereck([[-300, 0], [-300, -46], [-256, 0]], "url(#p24k-r)", 4) + viereck([[300, 0], [300, -46], [256, 0]], "url(#p24k-r)", 4);
    // gemalt: Fenster, Regal und Schreibtisch; Baum, Bank und Wege
    let b = kasten4(-270, -420, 190, 170) + linie("M-175,-420V-250M-270,-335H-80", 4) + kasten4(60, -430, 210, 340); for (let r = 0; r < 3; r++) { b += linie(`M60,${-316 + r * 113}H270`, 4); for (let i = 0; i < 6; i++) b += kasten4(72 + i * 32, -404 + r * 113 + (i * 7 + r * 5) % 13, 26, 86 - (i * 7 + r * 5) % 13, (i + r) % 3 ? WEISS : "url(#p24k-r)", 3); } b += kasten4(-280, -150, 270, 22) + linie("M-262,-128V-20M-28,-128V-20", 6) + kasten4(-190, -226, 104, 66) + linie("M-138,-160V-150", 6);
    const krone = (x, y, r) => `<path d="${kurve(Array.from({ length: 11 }, (_, i) => { const a = i * PI2 / 11, q = r * (i % 2 ? 1 : 0.86); return [x + q * Math.cos(a), y + q * Math.sin(a)]; }), true)}" fill="${WEISS}"${strich(5)}/>`;
    let p = linie("M-320,-120Q-120,-190 60,-130T320,-150", 4) + kasten4(-196, -190, 32, 130, "url(#p24k-r)") + krone(-180, -290, 118) + linie("M-226,-318q24,-34 54,-30M-150,-250q30,4 44,-22", 3.5) + kasten4(232, -150, 18, 70) + krone(241, -210, 62) + kasten4(-30, -120, 220, 18) + kasten4(-30, -86, 220, 18) + linie("M-4,-68V-30M164,-68V-30M-4,-120V-68M164,-120V-68", 6) + linie("M-290,-40q12,-16 24,0M30,-24q12,-16 24,0M270,-60q12,-16 24,0", 3.5);
    svg.innerHTML = grund("p24k-r", buehne() + `<g class="k"><g></g><g></g></g><g></g><g></g>` + seite("p24k-r"));
    const k = svg.querySelector(".k"); [this.b, this.p] = k.children; this.b.innerHTML = `<g transform="scale(1.25)">${brett(b)}</g>`; this.p.innerHTML = `<g transform="scale(1.25)">${brett(p)}</g>`; this.h = k.nextElementSibling; this.c = this.h.nextElementSibling;
  },
  zeige(f) {
    einstellen(f);
    const V = 9, g = 0.95, Y = BODEN + 34, weg1 = klemme((f - 66) * V, 0, 1180), weg2 = klemme((f - 78) * V, 0, 1180), wip = w => 3 * Math.abs(Math.sin(w / 67 * Math.PI)); let h = "";
    this.b.setAttribute("transform", `translate(${r1(960 - weg1)} ${r1(Y - (weg1 > 0 && weg1 < 1180 ? 10 + wip(weg1) : 0))})`);
    this.p.setAttribute("transform", `translate(${r1(960 + 1180 - weg2)} ${r1(Y - (weg2 > 0 && weg2 < 1180 ? 10 + wip(weg2) : 0))})`);
    this.p.style.display = f >= 78 ? "" : "none"; this.b.style.display = weg1 < 1180 ? "" : "none";
    // eine Person holt das Büro ab, die zweite schiebt den Park herein und geht wieder; beide fassen an die Kante
    const L1 = 960 - 400 - weg1, R2 = 960 + 1180 - weg2 + 400, m = EINHEIT * g, hebt = MENSCH.weich((f - 50) / 10), holt = klemme((f - 4) * V, 0, 500), x1 = f < 60 ? -60 + holt : L1 - 118;
    if (weg1 < 1100) { const q = f < 60 ? angaben(["geht", schritt(x1, g), x1, Y + 26, g]) : angaben(["k-zieht", schritt(x1, g), x1, Y + 26, g]);
      if (hebt > 0) q.arme = [0, 1].map(i => ({ von: q.arme[i].zu ? HAENGT : q.arme[i], nach: { zu: [L1 + 8, Y - (i ? 200 : 176) - (weg1 > 0 ? 10 : 0)], hand: "faust" }, t: hebt })); h += zeichne(q); }
    const raus = Math.max(0, f - 224) * V, x2 = R2 + 118 + raus; if (f >= 78 && x2 < 2100) { const zu = 1 - MENSCH.weich((f - 212) / 10), dreht = f < 216 ? 270 : mische(270, 450, MENSCH.weich((f - 216) / 9)), q = angaben([raus ? "geht" : "k-schiebt", schritt(raus ? x2 : 9000 - x2, g), x2, Y + 26, g, raus ? 1 : -1]); if (!raus) q.blick = dreht;
      if (zu > 0) q.arme = [1, 0].map(i => ({ von: HAENGT, nach: { zu: [R2 - 8, Y - (i ? 200 : 176) - 10], hand: "offen" }, t: zu })); else if (!raus) q.arme = [HAENGT, HAENGT]; h += zeichne(q); }
    this.h.innerHTML = h;
    // vorn spielt jemand einfach weiter
    this.c.innerHTML = zeichne(person(f, f => [f < 70 ? "k-spielt" : f < 104 ? "k-staunt" : f < 150 ? "steht" : f < 206 ? "ratlos" : "k-spielt", f, 930, 960, 1.15], [70, 104, 150, 206], 9));
  }
};

/* ---- 199 Souffleuse -------------------------------------------------------- */
pose("", { "s-sucht": i => ({ blick: 20, h: [Arm(30, 128), ZUCKT], brauen: "sorge", mund: "schief", seh: [0.8 * Math.sin(i * 0.13), -0.6], kopf: { neig: 4 * Math.sin(i * 0.13) } }), "s-liest": { blick: 70, ...STAUNT, h: [HAENGT, HAENGT] }, "s-froh": i => ({ blick: 30, ...FROH, h: [Arm(146 + 8 * Math.sin(i * 0.4), 16, "offen"), Arm(150 - 8 * Math.sin(i * 0.4), 16, "offen")] }) });
const souffleuse = {
  n: 200,
  baue(svg) {
    const L = [[1180, 850], [1390, 850], [1420, 925], [1110, 925]]; this.L = L;
    svg.innerHTML = grund("p24f-r", `<clipPath id="p24f-c"><path d="M0,0H${W}V925H0Z"/></clipPath>` + buehne() + `<g></g>${viereck(L, WEISS, 5)}<g></g><g clip-path="url(#p24f-c)"><g></g></g><g></g>` + seite("p24f-r"));
    const c = [...svg.children].slice(4); [this.a, , this.k, , this.v] = c.slice(c.findIndex(x => x.tagName === "g" && !x.children.length)); this.arm = svg.querySelector("g[clip-path] g");
    // Hand mit Karte: die Finger liegen dahinter, der Daumen davor
    const hand_ = handZeichnen({ haltung: "greift", ansicht: "flaeche", g: 0.52, dreh: -6, arm: 1500, strich: 6, vor: ["daumen"] }), K_ = `<g transform="translate(6 -120) rotate(-5)">${kasten4(-138, -120, 276, 200, PAPIER, 5)}${zug([[-62, -10], [-16, 38], [70, -64]], 38, INK)}${zug([[-62, -10], [-16, 38], [70, -64]], 27, GRUEN)}</g>`;
    this.b = hand_.ganz + K_ + hand_.vorn;
  },
  zeige(f) {
    einstellen(f);
    const auf = haus(anteil(f, 56, 12)) * (1 - sanft(anteil(f, 164, 9))), hoch = haus(anteil(f, 68, 18)) - sanft(anteil(f, 146, 16)), L = this.L, w = Math.PI * 0.62 * auf;
    // Klappe dreht sich um die hintere Kante
    const y = mische(925, 850, 0) - 850, k = [L[0], L[1], [L[1][0] + 30 * Math.cos(w), 850 + y * Math.cos(w) - 118 * Math.sin(w)], [L[0][0] - 20 * Math.cos(w), 850 + y * Math.cos(w) - 118 * Math.sin(w)]];
    this.k.innerHTML = auf > 0.01 ? viereck(L, "url(#p24f-r)", 5) + viereck(k, WEISS, 5) : linie("M1250,896h24", 6);
    const winkt = f > 92 && f < 142 ? 5 * Math.sin((f - 92) * 0.38) : 0;
    this.arm.innerHTML = hoch > 0.005 ? `<g transform="translate(1264 ${r1(1240 - 600 * hoch)}) rotate(${r1(winkt)} 0 500)">${this.b}</g>` : "";
    this.v.innerHTML = schlag(f - 173, 1264, 880, 170, 6);
    this.a.innerHTML = zeichne(person(f, f => [f < 26 ? "k-spielt" : f < 80 ? "s-sucht" : f < 118 ? "s-liest" : f < 146 ? "s-froh" : "k-spielt", f, 700, 896, 1.25], [26, 80, 118, 146], 9));
  }
};

/* ---- 200 Seilzug ----------------------------------------------------------- */
const seilzug = {
  n: 200,
  baue(svg) {
    const wolke = (g, form) => NATUR.wolke(0, 40, 260 * g, { form });
    let s = ""; for (let i = 0; i < 12; i++) { const a = i * PI2 / 12; s += `M${ecken([[96 * Math.cos(a), 96 * Math.sin(a)]])}L${ecken([[132 * Math.cos(a), 132 * Math.sin(a)]])}`; }
    const sonne = `<circle r="78" fill="${WEISS}"${strich(5)}/>` + linie(s, 5);
    const hausbild = (b, h) => { let g = viereck([[-b / 2 - 22, -h], [0, -h - 120], [b / 2 + 22, -h]], "url(#p24z-r)", 5) + kasten4(-b / 2, -h, b, h, WEISS, 5) + kasten4(-30, -104, 60, 104, PAPIER, 3.5); for (let y = 0; y < Math.floor((h - 130) / 96); y++) for (const x of [-1, 1]) g += kasten4(x * b * 0.27 - 27, -h + 34 + y * 96, 54, 58, PAPIER, 3.5); return g; };
    const baum = kasten4(-14, -120, 28, 120, "url(#p24z-r)") + viereck([[-84, -110], [84, -110], [0, -250]], WEISS, 5) + viereck([[-64, -190], [64, -190], [0, -320]], WEISS, 5);
    // [Bild, x, Ruhehöhe des Ursprungs, Höhe der Seilpunkte, halber Seilabstand, Beginn]
    this.t = [[wolke(1.15, 0), 560, 260, -20, 90, 8], [sonne, 1010, 270, -70, 40, 18], [wolke(0.85, 1), 1420, 230, -10, 70, 28], [hausbild(250, 330), 620, BODEN + 40, -380, 70, 40], [baum, 900, BODEN + 30, -250, 26, 52], [hausbild(290, 240), 1260, BODEN + 50, -300, 78, 62]].map(q => ({ bild: q[0], x: q[1], y: q[2], o: q[3], d: q[4], ab: q[5] }));
    svg.innerHTML = grund("p24z-r", buehne() + this.t.map(() => "<g></g>").join("") + "<g></g>" + seite("p24z-r"));
    const c = [...svg.children].filter(x => x.tagName === "g" && !x.children.length); this.t.forEach((t, i) => t.g = c[i]); this.u = c[6];
  },
  zeige(f) {
    this.t.forEach((t, i) => {
      const u = anteil(f, t.ab, 26), H0 = t.y + 470; let y = t.y - H0 * (1 - haus(u)), w = 0, x = t.x, seil = true; const nach = f - t.ab - 26; if (nach > 0 && i < 5) w = (i < 3 ? 2.6 : 0) * Math.exp(-nach / 18) * Math.sin(nach * 0.3);
      if (i === 5) {
        // das letzte Haus klemmt: ein Seil hält, es wird gerüttelt, dann fällt alles herunter
        const halt = 330, K = 80, R = 150, n = f - K, q = f - R; if (f >= t.ab) { y = mische(t.y - H0, t.y - halt, sanft(klemme((f - t.ab) / (K - t.ab)))); }
        if (n > 0) { w = 15 * haus(klemme(n / 8)) + 2.2 * Math.exp(-n / 14) * Math.sin(n * 0.8); for (const r of [104, 122, 138]) { const m = f - r; if (m > 0 && m < 12) { y -= 30 * Math.sin(Math.PI * m / 12); w += 5 * Math.sin(m * 1.6) * (1 - m / 12); } } }
        if (q > 0) { const v = klemme(q / 11); y = t.y - halt * (1 - v * v); w = mische(15, 5, v); const l = q - 11; if (l > 0) { y -= 20 * Math.sin(Math.PI * klemme(l / 8)); w = 5 + 3 * Math.exp(-l / 6) * Math.sin(l * 0.9); } this.u.innerHTML = schlag(q - 11, t.x, t.y - 20, 190, 9); } else this.u.innerHTML = "";
      }
      const c = Math.cos(w * Math.PI / 180), s = Math.sin(w * Math.PI / 180), P = d => [x + d * c - t.o * s, y + d * s + t.o * c], los = i === 5 && f > 150;
      const a = P(-t.d), b = P(t.d); let r = "";
      for (const [e, X, k] of [[a, t.x - t.d, 0], [b, t.x + t.d, 1]]) { const m = f - 150; if (los) { const len = 330 + 240 * klemme(1 - m / 26); if (m < 40) r += kurve([[X, 0], [X + 20 * Math.sin(m * 0.5 + k), len * 0.5 - m * 6], [X + 46 * Math.sin(m * 0.34 + k), Math.max(len - m * 12, 0)]]); } else r += i === 5 && f > 80 && k === 1 ? kurve([[X, 0], [X + 26 + 6 * Math.sin(f * 0.2), e[1] * 0.55], e]) : `M${X},0L${ecken([e])}`; }
      t.g.innerHTML = f >= t.ab ? linie(r, 4) + `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${t.bild}</g>` : "";
    });
  }
};

/* ---- 201 Blick ins Publikum ------------------------------------------------- */
const publikum = {
  n: 240,
  baue(svg) {
    svg.innerHTML = szene("p24-flur", "p24b") + "<g></g><g></g>"; svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path")); [this.p, this.a] = [...svg.children].slice(-2);
    const w = weltIn(svg), b = ding(w, "drucker").getBBox(), o = versatz(w); this.d = [b.x + b.width * 0.42 + o[0], b.y + b.height * 0.42 + o[1]];
  },
  zeige(f) {
    einstellen(f);
    // solange die Figur in die Kamera schaut, steht alles andere still
    const HALT = 104, LOS = 184, z = f < HALT ? f : f < LOS ? HALT : f - (LOS - HALT), STOP = 74; let g = "";
    for (let i = 0; i < 26; i++) {
      const ab = 34 + i * 4.3, n = z - ab; if (n < 0) continue;
      const q = klemme(n / 26), zx = this.d[0] + 40 + 250 * (zufall(i + 3) - 0.3) + i * 3, zy = this.d[1] + 130 + 150 * zufall(i + 31), px = mische(this.d[0], zx, q), py = mische(this.d[1], zy, q) - 4 * (110 + 90 * zufall(i)) * q * (1 - q);
      g += `<g transform="translate(${r1(px)} ${r1(py)})">${q < 1 ? blatt(i * 1.3 + q * 2, 1.05 + 4 * (1 - q) * Math.cos(i + q * 5) * q, 0.8) : blatt(i * 1.3 + 2, 1.05, 0.8)}</g>`;
    }
    this.p.innerHTML = g;
    // die Person geht entlang r über den Flur, bleibt in der Bildmitte stehen und sieht in die Kamera
    const G = 1.0, m = EINHEIT * G, O = (r, l) => [948 + 76.1 * (r - l), 61 + 38 * (r + l)], R = f => f < STOP ? mische(2.6, 6.5, f / STOP) : f < 196 ? 6.5 : 6.5 + (f - 196) * 0.0527, je = Math.hypot(76.1, 38), n = [76.1 / je, 38 / je];
    const lage = f => { const [x, y] = O(R(f), 6), geht = f < STOP || f >= 196, s = schreiten(R(f) * je / (34 * m)); const b = { x, y, g: m, wer: "", strich: 5, lid: f > 128 && f < 136 ? 1 : MENSCH.lid(f, 5) }; if (geht) return { ...b, blick: 45, mund: "laecheln", huefte: s.huefte, arme: s.h, beine: s.fuesse.map(e => ({ fuss: [x + n[0] * e.fuss[0] * m, y + n[1] * e.fuss[0] * m + e.fuss[1] * m], winkel: e.winkel })) };
      return { ...b, arme: [HAENGT, HAENGT], ...(f < 90 ? { blick: 45, mund: "ruhig" } : f < HALT ? { blick: 62, ...STAUNT } : f < 146 ? { blick: 0, mund: "ruhig" } : f < LOS ? { blick: 0, brauen: "sorge", mund: "schief", kopf: { neig: 4 }, arme: [Arm(26, 96, "offen"), Arm(26, 96, "offen")] } : { blick: 45, mund: "ruhig" }) }; };
    let q = lage(f); for (const a of [STOP, 90, HALT, 146, LOS, 196]) if (f >= a && f < a + 9) q = { ...MENSCH.misch(lage(a - 0.001), q, MENSCH.weich((f - a + 1) / 10)), x: q.x, y: q.y, strich: 5, lid: q.lid };
    this.a.innerHTML = zeichne(q);
  }
};

/* ---- 202 Aus der Rolle ------------------------------------------------------ */
pose("", (() => { const kb = [13, -36]; return { "r-staunt": { blick: 0, h: [kb, null], ...STAUNT }, "r-steht": { blick: 0, h: [kb, null], mund: "schief" }, "r-ruft": i => ({ blick: 20, h: [kb, Arm(140 + 14 * Math.sin(i * 0.35), 14, "offen")], mund: "sprechen" }) }; })());
const rolle = {
  n: 190, vorlage: { bild: "buero", motiv: "regal" },
  baue(svg, v, o) {
    svg.innerHTML = `<defs>${RASTER("p24r-r")}</defs>` + szene(o.bild, "p24r"); svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
    const w = weltIn(svg), d = this.d = viele(svg, o.motiv)[0], b = this.b = d.getBBox(); this.mx = b.x + b.width / 2; this.my = b.y + b.height;
    const [ox, oy] = versatz(w), oben = Math.max(b.y, -oy), h = this.my - oben; this.g = klemme(h * 0.84 / 345, 0.24, 1.3);
    // dahinter: jemand mit Klemmbrett; davor fällt das Ding wie eine Kulisse nach vorn
    this.p = neu(w, "", d); this.r = neu(w, "", d); this.kb = kasten4(-60, -84, 120, 168, WEISS, 11) + kasten4(-26, -98, 52, 26, "url(#p24r-r)", 8) + linie("M-36,-42H36M-36,-12H36M-36,18H10", 7); this.w = w; this.p.innerHTML = this.kb; this.kbb = this.p.getBBox(); this.folgt = d.nextSibling;
    svg.insertAdjacentHTML("beforeend", "<g></g>"); this.k = svg.lastElementChild;
  },
  klappe(auf) {
    const st = (n, y, s) => { let g = kasten4(-330, y, 660, 74, WEISS, 5); for (let i = 0; i < n; i++) { const x = -330 + i * 132 + 20; g += `<polygon points="${ecken([[x + (s ? 44 : 0), y], [x + 62 + (s ? 44 : 0), y], [x + 62 + (s ? 0 : 44), y + 74], [x + (s ? 0 : 44), y + 74]])}" fill="${INK}"/>`; } return g; };
    return kasten4(-330, -120, 660, 380, WEISS, 5) + linie("M-280,-40H280M-280,60H280M-280,160H60M-20,-40V60M120,-40V60", 5) + st(5, -194, 0) + `<g transform="rotate(${r1(-auf)} -330 -194)">${st(5, -268, 1)}</g>` + `<circle cx="-300" cy="-194" r="13" fill="${WEISS}"${strich(5)}/>`;
  },
  /* Fußlinie des Dings: der vorderste Punkt und die beiden Kanten nach hinten, im Winkel des Raums */
  fuss() {
    const b = this.b, um = this.d.getCTM().inverse(); let v = [this.mx, -1e9];
    this.d.querySelectorAll("path,polygon,polyline,rect,line").forEach(e => { const n = e.getTotalLength ? e.getTotalLength() : 0, M = um.multiply(e.getCTM()); for (let i = 0; i <= 40; i++) { const p = e.getPointAtLength(n * i / 40).matrixTransform(M); if (p.y > v[1]) v = [p.x, p.y]; } });
    return [[b.x - 40, v[1] - (v[0] - b.x + 40) / 2], v, [b.x + b.width + 40, v[1] - (b.x + b.width + 40 - v[0]) / 2]];
  },
  zeige(f) {
    einstellen(f);
    // das Ding wackelt und versinkt wie eine Kulisse in der Bodenklappe; nach dem Schlag fährt es wieder hoch
    const b = this.b, T = 26, K = 140, F = this.F ||= this.fuss(), hoehe = b.height * 1.06, zitter = f > 10 && f < T ? 2.4 * Math.sin(f * 1.9) * anteil(f, 10, 10) : 0, tief = sanft(klemme((f - T) / 20)) - sanft(klemme((f - K - 2) / 16));
    this.d.setAttribute("transform", tief ? `translate(${r1(1.2 * Math.sin(f * 2.2) * (tief < 1))} ${r1(hoehe * tief)})` : zitter ? `translate(${r1(zitter)} 0)` : ""); this.d.style.display = tief >= 1 ? "none" : "";
    if (!this.h) { const id = "p24r-c"; this.h = document.createElementNS("http://www.w3.org/2000/svg", "g"); this.h.innerHTML = `<clipPath id="${id}"><polygon points="${ecken([[F[0][0], -3000], F[0], F[1], F[2], [F[2][0], -3000]])}"/></clipPath>`; this.h.setAttribute("clip-path", `url(#${id})`); this.d.before(this.h); this.h.append(this.d); }
    if (!tief) this.h.removeAttribute("clip-path"); else this.h.setAttribute("clip-path", "url(#p24r-c)");
    this.r.innerHTML = "";
    const g = this.g, da = tief > 0.02 && f < K + 18, lg = f => [f < 62 ? "r-staunt" : f < 84 ? "r-steht" : "r-ruft", f, this.mx, this.my - 26 * g, g * 0.95];
    if (da) { const q = person(f, lg, [62, 84], 9), h = haende(q)[0]; this.p.innerHTML = zeichne({ ...q, strich: 3.5 }, { ding: `<g transform="translate(${r1(h[0])} ${r1(h[1])}) rotate(-8) scale(${(0.4 * g).toFixed(3)}) translate(${r1(-this.kbb.x - this.kbb.width / 2)} ${r1(-this.kbb.y - this.kbb.height * 0.8)})">${this.kb}</g>` }); } else this.p.innerHTML = "";
    // Klappe von unten herein, Schlag, Schnitt, wieder hinaus
    const rein = haus(anteil(f, 104, 16)), raus = sanft(anteil(f, 154, 16)), zu = klemme((f - K + 5) / 5), Y = 1400 - 820 * rein + 900 * raus;
    this.k.innerHTML = f >= 104 && f < 170 ? `<g transform="translate(960 ${r1(Y)})">${this.klappe(24 * (1 - zu * zu))}</g>` + schlag(f - K, 960, Y - 230, 370, 11) : "";
  }
};

/* ---- 209 Gegenstand erhalten: alles von vorn ------------------------------- */
pose("", (() => { const st = {}, B = MENSCH.beuge(1, 0.6), hoch = { blick: 360, ...FROH, h: [[-15, -121, "offen"], [15, -121, "offen"]] };
  return { "f-beugt": i => ({ ...MENSCH.beuge(klemme(i / 14), 0.6), brauen: "hoch", h: [[mische(20, 38, MENSCH.weich(i / 12)), mische(-52, -40, MENSCH.weich(i / 12)) + 8 * Math.sin(Math.max(0, i - 12) * 0.9) * (i > 12), "offen"], [mische(18, 36, MENSCH.weich(i / 12)), mische(-54, -42, MENSCH.weich(i / 12)) - 8 * Math.sin(Math.max(0, i - 12) * 0.9) * (i > 12), "offen"]] }), "f-hoch": hoch }; })());
const FUNDE = {
  ordner: () => { let s = kasten4(-62, -80, 124, 160, GRUEN) + linie("M-34,-80V80", 3.5) + kasten4(-8, -52, 48, 40, WEISS, 3.5) + `<circle cx="-48" cy="46" r="7" fill="${WEISS}"${strich(3.5)}/>`; return s; },
  laptop: () => kasten4(-92, -70, 184, 118, GRUEN) + kasten4(-76, -54, 152, 86, WEISS, 3.5) + viereck([[-92, 48], [92, 48], [116, 74], [-116, 74]], GRUEN),
  tasse: () => `<path d="M46,-34H66Q82,-34 82,-16V2Q82,20 62,20H42" fill="none" stroke="${INK}" stroke-width="18"/><path d="M46,-34H66Q82,-34 82,-16V2Q82,20 62,20H42" fill="none" stroke="${GRUEN}" stroke-width="8"/>` + viereck([[-54, -62], [54, -62], [42, 62], [-42, 62]], GRUEN)
};
const fund = {
  n: 150, varianten: { ordner: "Ordner", laptop: "Laptop", tasse: "Tasse" },
  baue(svg, v) {
    const K = [1140, 700, 270, 190];
    svg.innerHTML = grund("p24g-r", NATUR.platte(300, 1620, 880, { tiefe: 110, dicke: 18 }) + "<g></g>" + viereck([[K[0], K[1]], [K[0] + K[2], K[1]], [K[0] + K[2] - 26, K[1] - 34], [K[0] + 26, K[1] - 34]], "url(#p24g-r)", 5) + "<g></g>" + "<g></g>");
    [this.s, this.d, this.a] = svg.querySelectorAll("g"); this.t = FUNDE[v || "ordner"](); this.halb = { laptop: 104 }[v] || 76;
    // Karton von vorn mit offenen Klappen, liegt vor dem Ding und vor den Händen
    this.karton = kasten4(...K) + viereck([[K[0], K[1]], [K[0] - 62, K[1] + 44], [K[0] - 46, K[1] + 62], [K[0], K[1] + 28]]) + viereck([[K[0] + K[2], K[1]], [K[0] + K[2] + 62, K[1] + 44], [K[0] + K[2] + 46, K[1] + 62], [K[0] + K[2], K[1] + 28]]) + kasten4(K[0] + 112, K[1], 46, 58, "url(#p24g-r)", 3.5) + linie(`M${K[0] + 30},${K[1] + 150}h70M${K[0] + 30},${K[1] + 166}h44`, 3.5);
  },
  zeige(f) {
    einstellen(f);
    const F = 28, X = 1010, g = 1.3, lage = f => f < 6 ? ["seite", 0, X, 890, g] : f < F ? ["f-beugt", f - 6, X, 890, g] : ["f-hoch", 0, X, 890, g];
    let q = person(f, lage, [6], 6); const t = MENSCH.weich((f - F) / 15), Z = [X, 890 - 122 * EINHEIT * g];
    const [a, b] = haende(q);
    // beide Hände heben den Fund in einem Bogen über den Kopf
    let M = [1250, 700];
    if (f >= F) { const e = angaben(["f-beugt", F - 6, X, 890, g]); q = { ...MENSCH.misch({ ...e, arme: [HAENGT, HAENGT] }, { ...angaben(["f-hoch", 0, X, 890, g]), arme: [HAENGT, HAENGT] }, t), x: X, y: 890, strich: 5 }; const u = Math.PI / 2 * t; M = [X + 240 * Math.cos(u) * (1 - 0.1 * Math.sin(2 * u)), mische(700, Z[1], Math.sin(u))];
      q.arme = [-1, 1].map(s => ({ zu: [M[0] + s * mische(8, this.halb, t) - mische(30, 0, t), M[1] + mische(-10, 108, t)], hand: "offen", lage: "vorn" })); }
    const n = f - F - 14, da = f >= F; this.a.innerHTML = zeichne(q, { ding: da ? `<g transform="translate(${r1(M[0])} ${r1(M[1])}) scale(${mische(0.8, 1, t).toFixed(3)})">${this.t}</g>` : "" }) + this.karton;
    // die Strahlen drehen sich ruckweise, alles andere steht wie angehalten
    let d = ""; if (n >= 0) { const l = haus(klemme(n / 10)), w = Math.floor(n / 7) * PI2 / 64; for (let i = 0; i < 16; i++) { const a = i * PI2 / 16 + w, r0 = 150, R = r0 + (i % 2 ? 56 : 108) * l, p = [[Z[0] + r0 * Math.cos(a), Z[1] + r0 * Math.sin(a)], [Z[0] + R * Math.cos(a), Z[1] + R * Math.sin(a)]]; if (p[0][1] < Z[1] + 96 && p[1][1] > 12) d += `M${ecken([p[0]])}L${ecken([p[1]])}`; } }
    this.s.innerHTML = linie(d, 6);
  }
};

Object.assign(EFFEKTE, { p24schall: schall, p24stumm: stumm, p24spur: spurbild, p24echo: echo, p24kulisse: kulisse, p24souffleuse: souffleuse, p24seilzug: seilzug, p24publikum: publikum, p24rolle: rolle, p24fund: fund });
}
