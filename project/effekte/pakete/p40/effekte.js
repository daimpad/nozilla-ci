/* Paket 40: Küche und Tisch. Bauweise siehe EFFEKTE.md. */
"use strict";
{
const KENNUNG = "p40";
/* ---- Hilfen (gleich in Paket 11, 12 und 13) ----------------------------- */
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
/* Bild in eine Gruppe setzen, nur wenn es ein anderes ist */
function setze(g, svg) { if (g.alt !== svg) { g.alt = svg; g.innerHTML = svg; } }
/* Figur: Name und Nummer des Bildes, Fußpunkt (x, y), Größe m (1 = rund 430 Punkte hoch), sp spiegelt, w Strichmaß */
function fig(g, name, i, x, y, m = 1, { w = 1.7, sp = false, dreh = 0, wer } = {}) {
  const l = SPUR[wer || KENNUNG][name], j = Math.min(Math.max(Math.floor(i), 0), l.length - 1), s = (wer || "") + name + "/" + j + "/" + m + "/" + w;
  if (!fertig.has(s)) fertig.set(s, l[j].b.replace(/~(\d)/g, (_, n) => KURZ[n]).replace(/ p="([^"]+)"/g, (_, p) => ` d="${pfad(p)}"`).replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * w / m)}"`));
  setze(g, fertig.get(s));
  g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${dreh ? ` rotate(${r1(dreh)})` : ""} scale(${sp ? -m : m} ${m})`);
}
/* Hand der Figur im Bild: seite 0 links am Körper, 1 rechts */
function hand(name, i, x, y, m = 1, seite = 1, sp = false, wer) {
  const l = SPUR[wer || KENNUNG][name], h = l[Math.min(Math.max(Math.floor(i), 0), l.length - 1)].h[seite];
  return [x + (sp ? -1 : 1) * m * h[0], y + m * h[1]];
}
/* Haltung zum Zeitpunkt f aus [[ab, name, Bilder je Bild], …] */
const haltung = (f, l) => { let r = l[0]; for (const q of l) if (f >= q[0]) r = q; return [r[1], (f - r[0]) / (r[2] || 2)]; };
/* Gang: Nummer des Bildes nach zurückgelegtem Weg; SCHRITT45 = Einheiten je Doppelschritt längs einer Bodenachse bei Maß s der Szene und Größe m */
const gangbild = (weit, schritt) => (((weit / schritt) % 1 + 1) % 1) * 12;
const schiebe = (g, x, y, mehr = "") => g.setAttribute("transform", `translate(${r1(x)} ${r1(y)})${mehr}`);
const zeig = (g, an) => { g.style.display = an ? "" : "none"; };
/* Wert über die Zeit: Anfang, dann [ab, dauer, ziel] auf der Hauskurve */
const bahn = (f, a, ...p) => { let v = a; for (const [ab, n, z] of p) { if (f < ab) break; v = mische(v, z, weg(f, ab, n)); } return v; };
/* Wert mit Nachschwingen, 0 bis 1 */
const feder = (f, ab, n = 16, k = 1.5) => { const t = (f - ab) / n; return t <= 0 ? 0 : t >= 2.4 ? 1 : 1 - Math.exp(-3.2 * t) * Math.cos(t * PI2 * k / 1.5); };
/* Aufprall: 0 bis 1 mit zwei kleinen Sprüngen */
const fall = (f, ab, n) => { const t = (f - ab) / n; if (t <= 0) return 0; if (t < 1) return t * t; const u = (t - 1) / 0.6, v = (t - 1.6) / 0.35; return u < 1 ? 1 - 0.55 * u * (1 - u) : v < 1 ? 1 - 0.16 * v * (1 - v) : 1; };
const st = (w = 5, mehr = "") => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="miter"${mehr}`;
const eck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${st(w)}${mehr}/>`;
const linie = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${st(w)}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${st(w)}${mehr}/>`;
const haken = (x, y, g, w = 12) => linie(`M${r1(x - 0.42 * g)},${r1(y)}l${r1(0.3 * g)},${r1(0.3 * g)}l${r1(0.54 * g)},${r1(-0.6 * g)}`, w);
const kreuz = (x, y, g, w = 12) => linie(`M${r1(x - g / 2)},${r1(y - g / 2)}l${r1(g)},${r1(g)}m0,${r1(-g)}l${r1(-g)},${r1(g)}`, w);
const zeichen = (t, x, y, g) => `<text x="${r1(x)}" y="${r1(y)}" font-family="'Zilla Slab',serif" font-weight="700" font-size="${g}" text-anchor="middle">${t}</text>`;
const blatt0 = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const TEIL = (name, id, w = 1) => { const t = TEILE[name].replaceAll("server-raster", id); return w === 1 ? t : t.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${r1(v * w)}"`); };
/* Zeichnen auf den Flächen der Isometrie: x nach rechts, y nach unten, 24 je Bodeneinheit */
const matrix = (a, b, c, d, p) => `matrix(${a} ${b} ${c} ${d} ${r1(p[0])} ${r1(p[1])})`;
const aufRechts = (r, l, z, s) => matrix(s, -s / 2, 0, s, ipw(r, l, z, s));     // Fläche r = fest, von l (links) nach kleinerem l
const aufLinks = (r, l, z, s) => matrix(s, s / 2, 0, s, ipw(r, l, z, s));       // Fläche l = fest
const aufOben = (r, l, z, s) => matrix(s, s / 2, -s, s / 2, ipw(r, l, z, s));   // Boden
/* Gesicht für ein Ding: Mitte (x, y), Größe g, Stimmung, Blick (-1 bis 1) */
function gesicht(x, y, g, wie = "ruhig", bx = 0, by = 0, zu = false, ab = 34) {
  const a = ab * g, w = g < 0.4 ? 5 * g : 6 * Math.sqrt(g), auge = q => {
    const cx = x + q * a, r = (wie === "gross" ? 17 : 12) * g;
    if (zu || wie === "zu") return linie(`M${r1(cx - 14 * g)},${r1(y)}h${r1(28 * g)}`, w);
    if (wie === "froh") return linie(`M${r1(cx - 14 * g)},${r1(y + 6 * g)}Q${r1(cx)},${r1(y - 18 * g)} ${r1(cx + 14 * g)},${r1(y + 6 * g)}`, w);
    if (wie === "gross") return `<circle cx="${r1(cx)}" cy="${r1(y)}" r="${r1(25 * g)}" fill="${WEISS}"${st(w * 0.8)}/><circle cx="${r1(cx + bx * 12 * g)}" cy="${r1(y + by * 12 * g)}" r="${r1(10 * g)}"/>`;
    return `<circle cx="${r1(cx + bx * 9 * g)}" cy="${r1(y + by * 9 * g)}" r="${r1(r)}"/>`;
  };
  const braue = { traurig: [[-52, -26, -20, -42]], wuetend: [[-54, -42, -14, -24]] }[wie], m = y + 44 * g;
  let t = auge(-1) + auge(1);
  if (braue) for (const s of [-1, 1]) t += linie(`M${r1(x + s * (ab - 34 - braue[0][0]) * g)},${r1(y + braue[0][1] * g)}L${r1(x + s * (ab - 34 - braue[0][2]) * g)},${r1(y + braue[0][3] * g)}`, w);
  const X = q => r1(x + q * g), Y = q => r1(m + q * g);
  t += { ruhig: linie(`M${X(-16)},${Y(0)}Q${X(0)},${Y(12)} ${X(16)},${Y(0)}`, w), froh: linie(`M${X(-24)},${Y(-6)}Q${X(0)},${Y(26)} ${X(24)},${Y(-6)}`, w), traurig: linie(`M${X(-20)},${Y(10)}Q${X(0)},${Y(-10)} ${X(20)},${Y(10)}`, w), wuetend: linie(`M${X(-22)},${Y(6)}L${X(-8)},${Y(-4)}L${X(8)},${Y(6)}L${X(22)},${Y(-4)}`, w), gross: `<ellipse cx="${X(0)}" cy="${Y(8)}" rx="${r1(9 * g)}" ry="${r1(12 * g)}"/>`, zu: linie(`M${X(-14)},${Y(2)}h${r1(28 * g)}`, w), gerade: linie(`M${X(-16)},${Y(2)}h${r1(32 * g)}`, w) }[wie] || "";
  return t;
}
/* Arm oder Bein eines Dings, dazu eine Hand oder ein Fuß */
const arm = (p, b = 20, r = 17) => zug(p, b + 10, INK) + zug(p, b, WEISS) + `<circle cx="${r1(p.at(-1)[0])}" cy="${r1(p.at(-1)[1])}" r="${r}" fill="${WEISS}"${st(5)}/>`;
const bein = (x, y, x2, y2, richtung = 1, b = 9) => linie(`M${r1(x)},${r1(y)}L${r1((x + x2) / 2 + richtung * 8)},${r1((y + y2) / 2)}L${r1(x2)},${r1(y2)}h${r1(richtung * 24)}`, b, ' stroke-linecap="round"');
/* Note mit eckigem Kopf, Kopfmitte bei (0, 0); hoch: Hals nach oben */
const note = (g = 1, fahne = true, hoch = true, w = 6) => { const s = hoch ? 1 : -1; return `<polygon points="${ecken([[-22 * g, 6 * g], [-10 * g, -15 * g], [22 * g, -6 * g], [10 * g, 15 * g]])}"${st(w * 0.6)}/>` + linie(`M${r1(s * 17 * g)},${r1(-3 * s * g)}V${r1(-s * 96 * g)}${fahne ? `l${r1(30 * g)},${r1(s * 26 * g)}v${r1(s * 22 * g)}` : ""}`, w * g < 3 ? 3 : w); };
/* Kurze Striche rund um einen Punkt, für Aufprall und Staunen */
const funken = (x, y, r0, r2, von = 0, bis = 1, n = 7, w = 7) => { let d = ""; for (let i = 0; i < n; i++) { const a = PI2 * mische(von, bis, n > 1 ? i / (n - (bis - von >= 1 ? 0 : 1)) : 0); d += `M${r1(x + r0 * Math.cos(a))},${r1(y + r0 * Math.sin(a))}L${r1(x + r2 * Math.cos(a))},${r1(y + r2 * Math.sin(a))}`; } return linie(d, w); };
/* Körper mit festem Querschnitt [r, z] (rechtsherum), längs l gezogen: sichtbare Seiten und die Stirn vorn links */
function prisma(q, l0, l1, s, { stirn = WEISS, seite = WEISS, w = 5, mehr = () => "" } = {}) {
  let t = ""; const n = q.length;
  for (let i = 0; i < n; i++) {
    const a = q[i], b = q[(i + 1) % n], nr = -(b[1] - a[1]), nz = (b[0] - a[0]) * 24;            // Normale nach außen
    if (-nr + nz * 0.9 <= 0.01) continue;
    t += vieleck([ipw(a[0], l1, a[1], s), ipw(b[0], l1, b[1], s), ipw(b[0], l0, b[1], s), ipw(a[0], l0, a[1], s)], typeof seite === "function" ? seite(i) : seite, w) + mehr(i);
  }
  return t + vieleck(q.map(p => ipw(p[0], l1, p[1], s)), stirn, w);
}
/* Punkt (r, z) um (r0, z0) gedreht, w in Grad, positiv nach +r */
const kipp = (r, z, r0, z0, w) => { const a = w * Math.PI / 180, x = (r - r0) * 24, y = z - z0; return [r0 + (x * Math.cos(a) + y * Math.sin(a)) / 24, z0 - x * Math.sin(a) + y * Math.cos(a)]; };
/* ---- Figur ----------------------------------------------------------------
   Gezeichnet wird die bewegliche Hausfigur (kern/mensch.js). Hier steht nur, wie dieses Paket sie aufruft:
   o: wer, bild (Blickrichtung und Miene, etwa "45froh"), x, y, m (1 = rund 400 Punkte hoch), sp (nach links), dreh (Neigung
   nach rechts in Grad), hoch (über dem Fußpunkt), a / b: Hände im Bild (a nah oder links, b fern oder rechts), va / vb: Lage des Arms
   (true vor dem Körper, false dahinter, oder ein Name aus MENSCH), ha / hb: Form der Hand, ka / kb: Ellbogen, haelt: Hände liegen über dem
   Ding, fa / fb: Fußpunkte, geht: Ergebnis von MENSCH.gang(), mehr: weitere Angaben für MENSCH */
const STRICH = 5;
let BILD = 0; // laufendes Bild, für den Lidschlag
const MIENE = {
  ruhig: {}, ernst: { mund: "gerade" }, froh: { augen: "froh", mund: "lachen" }, staunt: { augen: "gross", brauen: "hoch", mund: "staunen" }, sorge: { brauen: "sorge", mund: "welle" },
  muehe: { augen: "kneifen", mund: "gepresst" }, rauf: { seh: [0, -0.7], brauen: "hoch", mund: "o", kopf: { neig: -12 } }, runter: { seh: [0, 0.7], mund: "gerade", kopf: { neig: 10 } }, sagt: { mund: "sprechen" },
  zweifel: { brauen: "skeptisch", mund: "schief" }, zu: { augen: "zu", mund: "laecheln" }, links: { seh: [-0.6, 0], mund: "gerade" }, rechts: { seh: [0.6, 0], mund: "gerade" } };
function mensch(o) {
  const [, th_, mi] = o.bild.match(/^[LG]?(\d+)(.*)$/), th = +th_, s = o.sp ? -1 : 1, m = o.m || 1, dreh = o.dreh || 0, seit = th === 45 || th === 90 || th === 135, tausch = (o.sp ? 1 : 0) ^ (th === 180 ? 1 : 0);
  const arm = (h, v, k, form) => h && !Array.isArray(h) ? { ...h, ...(typeof v === "string" ? { lage: v } : {}) } : h ? { zu: h, hand: form || "locker", ...(k !== undefined ? { ellbogen: k } : {}), ...(typeof v === "string" ? { lage: v } : v === false ? { lage: "hinten" } : v && seit ? { lage: "vorn" } : {}), haelt: !!o.haelt } : form ? { hand: form } : {};
  const A = [arm(o.a, o.va, o.ka, o.ha), arm(o.b, o.vb, o.kb, o.hb)], fuss = q => q ? { fuss: q } : {}, B = [fuss(o.fa), fuss(o.fb)], mm = MIENE[mi || "ruhig"], g = o.geht;
  const p = { x: o.x, y: o.y - (o.hoch || 0), g: 4 * m, blick: o.blick ?? (o.sp ? (360 - th) % 360 : th), wer: o.wer || "", ...mm, lid: BILD < 0 ? 0 : MENSCH.lid(BILD, o.saat ?? (o.wer || "").length), lehne: dreh * 0.7 * (seit ? s : 1), kruemme: seit ? dreh * 0.6 * s : 0, ...(g ? { x: g.x, y: g.y, huefte: g.huefte, beine: g.beine, lehne: g.lehne, arme: g.arme } : {}), ...(o.mehr || {}) };
  p.kopf = { ...(mm.kopf || {}), ...((o.mehr || {}).kopf || {}) };
  if (!g && (o.fa || o.fb)) p.beine = tausch ? [B[1], B[0]] : B;
  const eigen = tausch ? [A[1], A[0]] : A, hat = tausch ? [o.b || o.hb, o.a || o.ha] : [o.a || o.ha, o.b || o.hb];
  p.arme = [0, 1].map(i => hat[i] ? eigen[i] : (p.arme || [])[i] || {});
  p.name = tausch ? ["b", "a"] : ["a", "b"];
  return p;
}
/* Die ganze Figur; davor: ein Ding zwischen Körper und Händen */
const puppe = o => { const r = MENSCH.stelle({ ...mensch(o), ding: o.davor || "" }); if (globalThis.FEHLT && r.fehlt > 0.5) FEHLT.push([BILD, o.bild, r1(r.fehlt)]); return r.svg; };
const nur = (o, w, wie) => { const p = mensch(o); p.arme = p.arme.map((q, i) => w.includes(p.name[i]) ? { ...q, ...wie } : { ...q, lage: "hinten", haelt: false }); return MENSCH.stelle({ ...p, hinten: "", vorn: "", ding: "@@" }).svg.split("@@")[1]; };
/* Hinter einem Tisch: erst puppe(o), dann der Tisch, dann ueber(o, Hinterkante des Tischs, "b"): die Arme, soweit sie vor ihm liegen */
const ueber = (o, y, w = "ab") => { const k = `${KENNUNG}-ab${Math.round(y)}`; return `<clipPath id="${k}"><rect x="-400" y="${r1(y)}" width="2800" height="1000"/></clipPath><g clip-path="url(#${k})">${nur(o, w, { lage: "vorn", haelt: false })}</g>`; };
/* nur die Hände, über einem Ding, das sie halten */
const finger = (o, w = "ab") => nur(o, w, { lage: "hinten", haelt: true });
/* Hand von der Ruhe (Arm hängt) zu einem Punkt und zurück */
const ab_ = (ziel, u, mehr = {}) => u <= 0 ? undefined : { von: {}, nach: Array.isArray(ziel) ? { zu: ziel } : ziel, t: Math.min(u, 1), ...mehr };
/* Kopfwendung und Drehung: Blick von a nach b (Grad) in n Bildern */
const wende = (f, ab, n, a, b) => a + (b - a) * (0.5 - 0.5 * Math.cos(Math.PI * anteil(f, ab, n)));
/* Übergang ohne Sprung: Die Hände laufen ab Bild ab in n Bildern von ihrem letzten Ort (zum Fußpunkt der Figur) zur neuen Haltung */
const gleite = (o, f, ab, n, orte) => {
  if (f < ab || f >= ab + n) return o;
  const p = mensch(o), h = MENSCH.stelle({ ...p, ding: "@@" }).haende, u = sanft(f, ab - 1, n + 1);
  return { ...o, a: undefined, b: undefined, ha: undefined, hb: undefined, mehr: { ...(o.mehr || {}), arme: p.arme.map((q, i) => orte[i] ? { zu: punkt([p.x + orte[i][0], p.y + orte[i][1]], h[i], u), hand: q.hand || (q.nach || {}).hand, lage: q.lage } : q) } };
};
const SCHULTERN = { 0: [[-56, -243], [56, -243]], 45: [[-46, -238], [46, -246]], 90: [[0, -238], [0, -250]], 135: [[46, -238], [-46, -246]], 180: [[-56, -243], [56, -243]] };
/* Ort am Körper in Bildpunkten, für Dinge, die mitgehen */
const am = (o, px, py) => { const w = (o.dreh || 0) * Math.PI / 180, X = (o.sp ? -1 : 1) * (o.m || 1) * px, Y = (o.m || 1) * py; return [o.x + Math.cos(w) * X - Math.sin(w) * Y, o.y - (o.hoch || 0) + Math.sin(w) * X + Math.cos(w) * Y]; };
const punkt = (p, q, u) => [mische(p[0], q[0], u), mische(p[1], q[1], u)];
/* Sprung: Höhe und Stauchung zum Zeitpunkt f, Dauer n */
const sprung = (f, ab, n, h) => { const t = (f - ab) / n; return t <= 0 || t >= 1 ? 0 : 4 * h * t * (1 - t); };
/* weicher geschlossener Zug durch Punkte */
const weich = (p, zu = true) => { const n = p.length; let d = ""; for (let i = 0; i < (zu ? n : n - 1); i++) { const a = p[(i - 1 + n) % n], b = p[i], c = p[(i + 1) % n], e = p[(i + 2) % n], A = zu || i > 0 ? a : b, E = zu || i < n - 2 ? e : c; d += (i ? "" : `M${r1(b[0])},${r1(b[1])}`) + `C${r1(b[0] + (c[0] - A[0]) / 6)},${r1(b[1] + (c[1] - A[1]) / 6)} ${r1(c[0] - (E[0] - b[0]) / 6)},${r1(c[1] - (E[1] - b[1]) / 6)} ${r1(c[0])},${r1(c[1])}`; } return d + (zu ? "Z" : ""); };
const flaeche = (d, fill = WEISS, w = 5, mehr = "") => `<path d="${d}" fill="${fill}"${st(w, ' stroke-linejoin="round"')}${mehr}/>`.replace(' stroke-linejoin="miter"', "");
const kreis = (x, y, r, fill = WEISS, w = 5) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(Math.max(r, 0))}" fill="${fill}"${st(w)}/>`;
/* Seil zwischen zwei Punkten mit Durchhang */
const seil = (p, q, durch, w = 6) => linie(`M${r1(p[0])},${r1(p[1])}Q${r1((p[0] + q[0]) / 2)},${r1((p[1] + q[1]) / 2 + 2 * durch)} ${r1(q[0])},${r1(q[1])}`, w);
/* Gerüst eines Effekts: fester Grund, darüber je Bild eine Zeichnung */
const effekt = (n, grund, bild) => ({ n, baue(svg) { svg.innerHTML = grund + "<g></g>"; this.g = svg.lastElementChild; }, zeige(f) { BILD = f > n - 16 ? -1 : f; setze(this.g, bild(f)); } });

/* ---- Bühne: Stoffbahn, Rahmen, Boden ------------------------------------ */
/* Stoffbahn von x0 bis x1, y0 bis y1 in n Falten; wehe verschiebt den Saum */
function bahnstoff(x0, x1, y0, y1, n, r, { wehe = 0, w = 5, tief = 14 } = {}) {
  const b = (x1 - x0) / n, X = (i, u) => x0 + b * i + wehe * u * u * (0.5 + 0.5 * Math.sin(i * 1.7)); let saum = "", fl = "", li = "";
  for (let i = n; i > 0; i--) saum += `Q${r1((X(i, 1) + X(i - 1, 1)) / 2)},${r1(y1 + (i % 2 ? tief : -tief * 0.4) * 1.6)} ${r1(X(i - 1, 1))},${r1(y1)}`;
  for (let i = 0; i < n; i++) {
    if (i % 2) fl += `M${r1(X(i, 0))},${r1(y0)}Q${r1(X(i, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(i, 1))},${r1(y1)}L${r1(X(i, 1) + b * 0.42)},${r1(y1 - tief * 0.2)}Q${r1(X(i, 0.5) + b * 0.36)},${r1((y0 + y1) / 2)} ${r1(X(i, 0) + b * 0.3)},${r1(y0)}Z`;
    if (i) li += `M${r1(X(i, 0))},${r1(y0)}Q${r1(X(i, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(i, 1))},${r1(y1)}`;
  }
  const um = `M${r1(x0)},${r1(y0)}L${r1(x1)},${r1(y0)}Q${r1(X(n, 0.5))},${r1((y0 + y1) / 2)} ${r1(X(n, 1))},${r1(y1)}${saum}Q${r1(X(0, 0.5))},${r1((y0 + y1) / 2)} ${r1(x0)},${r1(y0)}Z`;
  return `<path d="${um}" fill="${WEISS}"${st(w)}/><path d="${fl}" fill="${r}"/>` + linie(li, w * 0.6);
}
const BODEN = 770, KANTE = 950;
/* Boden aus Dielen mit Fluchtpunkt, Vorderkante mit Rampenlichtern */
function buehnenboden(r) {
  let d = ""; for (let i = 1; i < 14; i++) d += `M${r1(mische(200, 1720, i / 14))},${BODEN}L${r1(mische(-60, 1980, i / 14))},${KANTE}`;
  let l = ""; for (let i = 0; i < 8; i++) l += vieleck([[150 + i * 232, KANTE + 6], [176 + i * 232, KANTE - 24], [220 + i * 232, KANTE - 24], [246 + i * 232, KANTE + 6]], WEISS, 5);
  return vieleck([[200, BODEN], [1720, BODEN], [1980, KANTE], [-60, KANTE]], WEISS, 5) + linie(d, 2.5) + eck(-20, KANTE, 1960, 150, WEISS, 6) + `<rect x="0" y="${KANTE + 22}" width="1920" height="26" fill="${r}"/>` + l;
}
/* Seitenteile und Schabracke, vor allem anderen */
const portal = r => bahnstoff(-20, 236, -20, 812, 7, r) + bahnstoff(1684, 1940, -20, 812, 7, r) + bahnstoff(-20, 1940, -20, 92, 26, r, { tief: 20, w: 6 }) + linie("M0,8H1920", 7);
const rueckwand = r => `<rect x="200" y="0" width="1520" height="${BODEN}" fill="${PAPIER}"/>` + linie(`M200,${BODEN}H1720M200,${BODEN - 26}H1720`, 4);

/* ---- Küche: Wand, Tisch, Geschirr, Dampf ---- */
const platte = (y0, y1, r, x0 = -40, x1 = 1960) => vieleck([[x0 + (y1 - y0) * 0.5, y0], [x1 - (y1 - y0) * 0.5, y0], [x1, y1], [x0, y1]], WEISS, 6) + eck(x0, y1, x1 - x0, 26, WEISS, 6) + eck(x0 + 40, y1 + 26, x1 - x0 - 80, 300, WEISS, 5) + `<rect x="${x0 + 43}" y="${y1 + 29}" width="${x1 - x0 - 86}" height="16" fill="${r}"/>`;
const kacheln = (x0, x1, y0, y1, g) => { let d = ""; for (let x = x0; x <= x1; x += g) d += `M${x},${y0}V${y1}`; for (let y = y0; y <= y1; y += g) d += `M${x0},${y}H${x1}`; return `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${WEISS}"/>` + linie(d, 2.5); };
const bord = (x0, x1, y, r) => eck(x0, y, x1 - x0, 16, WEISS, 5) + [x0 + 40, x1 - 40].map(x => vieleck([[x - 8, y + 16], [x + 8, y + 16], [x + 8, y + 50], [x - 8, y + 34]], WEISS, 4)).join("");
/* Topf aus Gusseisen: schwarz mit weißer Glanzkante, Deckel weiß */
const topfklein = (x, y, b, h) => eck(x - b / 2, y - h, b, h, INK, 5) + `<rect x="${x + b / 2 - 18}" y="${y - h + 14}" width="6" height="${h - 24}" fill="${WEISS}"/>` + eck(x - b / 2 - 8, y - h - 8, b + 16, 12, WEISS, 5) + eck(x - 10, y - h - 22, 20, 14, WEISS, 4) + linie(`M${x - b / 2},${y - h * 0.66}h-18v16h18M${x + b / 2},${y - h * 0.66}h18v16h-18`, 5);
const tassen = (x, y, n) => Array.from({ length: n }, (_, i) => eck(x + i * 62, y - 40, 38, 40, WEISS, 4.5) + linie(`M${x + 38 + i * 62},${y - 31}h12v20h-12`, 4.5)).join("");
const tellerhoch = (x, y, n) => Array.from({ length: n }, (_, i) => `<ellipse cx="${x + i * 30}" cy="${y - 46}" rx="17" ry="46" fill="${WEISS}"${st(4.5)}/>`).join("");
const fenster = (x, y, b, h) => eck(x, y, b, h, PAPIER, 6) + linie(`M${x + b / 2},${y}v${h}M${x},${y + h / 2}h${b}`, 5) + eck(x - 20, y + h, b + 40, 18, WEISS, 5);
/* Teller in Schrägsicht */
const teller = (x, y, r = 100) => `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r}" ry="${r1(r * 0.34)}" fill="${WEISS}"${st(5)}/><ellipse cx="${r1(x)}" cy="${r1(y - r * 0.03)}" rx="${r1(r * 0.66)}" ry="${r1(r * 0.2)}" fill="none"${st(3)}/>`;
/* Dampf: Schwaden steigen, werden länger und reißen ab */
const dampf = (x, y, f, { n = 3, breit = 60, hoch = 130, w = 6, staerke = 1 } = {}) => staerke <= 0 ? "" : Array.from({ length: n }, (_, i) => {
  const t = ((f / 34 + i / n) % 1), X = x + (i - (n - 1) / 2) * breit, k0 = Math.max(0, t * 1.5 - 0.5), k1 = Math.min(1, t * 1.5); let d = "";
  for (let j = 0; j <= 8; j++) { const u = mische(k0, k1, j / 8); d += (j ? "L" : "M") + r1(X + 13 * Math.sin(u * 9 + i)) + "," + r1(y - hoch * staerke * u); }
  return k1 - k0 < 0.05 ? "" : `<path d="${d}" fill="none"${st(w, ' stroke-linecap="round"')}/>`.replace('stroke-linejoin="miter"', 'stroke-linejoin="round"');
}).join("");
/* Blase mit eckigem Rand, Spitze nach (zx, zy) */
const blase = (x, y, b, h, zx, zy, innen) => { const s = Math.min(Math.max(zx, x - b / 2 + 40), x + b / 2 - 40); return `<path d="M${r1(x - b / 2)},${r1(y - h / 2)}H${r1(x + b / 2)}V${r1(y + h / 2)}H${r1(s + 18)}L${r1(zx)},${r1(zy)}L${r1(s - 18)},${r1(y + h / 2)}H${r1(x - b / 2)}Z" fill="${WEISS}"${st(6)}/>${innen}`; };
const sanft = (f, ab, n) => 0.5 - 0.5 * Math.cos(Math.PI * anteil(f, ab, n));
/* Hand so nah am Ziel, wie der Arm reicht; j: 0 naher oder linker Arm, 1 der andere */
const reich = (o, j, z, k = 1.04) => { const s = am(o, ...SCHULTERN[+o.bild.match(/\d+/)[0]][j]), d = Math.hypot(z[0] - s[0], z[1] - s[1]), l = 142 * (o.m || 1) * k; return d <= l ? z : punkt(s, z, l / d); };
/* wie effekt, dazu eine Kamera: kam(f) = [Maßstab, Mitte x, Mitte y] */
const gefilmt = (n, grund, bild, kam) => ({ n, baue(svg) { svg.innerHTML = `<g>${grund}<g></g></g>`; this.k = svg.lastElementChild; this.g = this.k.lastElementChild; }, zeige(f) { BILD = f > n - 16 ? -1 : f; const [s, x, y] = kam(f); this.k.setAttribute("transform", `translate(${r1(960 - s * x)} ${r1(540 - s * y)}) scale(${Math.round(s * 1000) / 1000})`); setze(this.g, bild(f)); } });
/* Teil eines Vielecks unter der Höhe h und seine Fläche */
const unter = (p, h) => { const q = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if (a[1] >= h) q.push(a); if ((a[1] >= h) !== (b[1] >= h)) q.push(punkt(a, b, (h - a[1]) / (b[1] - a[1]))); }); return q; };
const inhalt = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
/* Boden eines Raums: eine Platte mit Rand, y ist die Standlinie */
const zimmer = (y = 868, links = 40, rechts = 1880) => NATUR.platte(links, rechts, y, { tiefe: 150, dicke: 18 });

/* ---- 321 Karte mit einem Gericht ---- */
const p40Karte = (() => {
  const R = "url(#p40a-r)", GER = [
    () => `<path d="M-62,-8Q-58,44 0,46Q58,44 62,-8Z" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-8" rx="62" ry="18" fill="${R}"${st(5)}/>` + kreis(-18, -10, 7, WEISS, 3) + kreis(16, -6, 6, WEISS, 3),
    () => flaeche("M-58,10Q-60,-34 -10,-42Q50,-44 58,8Q0,26 -58,10Z") + linie("M-44,0q18,-30 40,-10t38,-8M-34,-18q24,-16 42,2t34,4M-40,10q40,-14 78,-4", 4) + kreis(4, -46, 14, WEISS, 5),
    () => flaeche("M-54,-26Q-50,-66 0,-68Q50,-66 54,-26Z") + eck(-58, -26, 116, 14, R, 5) + flaeche("M-60,-12q15,14 30,0t30,0t30,0t30,0v8H-60Z") + eck(-54, -4, 108, 18, WEISS, 5),
    g => kreis(-34, -14, 27, WEISS, 5) + kreis(34, -14, 27, WEISS, 5) + kreis(0, -34, 28, WEISS, 5) + `<path d="M0,-66q-34,-26 -44,-2q24,16 44,2q34,-26 44,-2q-24,16 -44,2Z" fill="${g ? GRUEN : WEISS}"${st(4.5)}/>`,
    () => vieleck([[-56, 8], [44, -10], [44, -58], [-56, -34]], WEISS, 5) + vieleck([[-56, -34], [44, -58], [20, -70], [-56, -34]], R, 5) + linie("M-56,-12L44,-34", 4) + kreis(24, -76, 9, WEISS, 4),
    () => `<ellipse cx="0" cy="-6" rx="70" ry="24" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-9" rx="54" ry="17" fill="${R}"${st(3.5)}/>` + linie("M-54,-9H54M-34,-22L34,4M34,-22L-34,4", 3.5),
    () => vieleck([[-46, 12], [46, 12], [34, -46], [-34, -46]], WEISS, 5) + linie("M-40,-14H40", 4) + flaeche("M-34,-46q-10,-26 14,-26q6,-20 24,-8q26,-6 20,14q14,8 6,20Z")];
  const ORT = [[300, 806], [470, 848], [760, 806], [690, 850], [980, 850], [1010, 800], [1230, 838]], REIHE = [6, 5, 4, 2, 0, 1];
  const grund = blatt0("p40a-r", eck(0, 0, 0, 0) + bord(60, 560, 260, R) + tassen(110, 258, 4) + tellerhoch(420, 258, 4) + fenster(1080, 120, 380, 330) + eck(700, 150, 230, 250, WEISS, 6) + linie("M730,190h170M730,230h170M730,270h110M730,340h170", 5));
  return gefilmt(268, grund, f => {
    const lesen = 1 - sanft(f, 20, 14), wahl = [[40, 2], [58, 5], [76, 4]], A = { wer: "", bild: "0" + (f < 24 ? "froh" : f < 58 ? "runter" : f < 94 ? "rechts" : f < 128 ? "sorge" : f < 196 ? "rechts" : f < 212 ? "runter" : (f % 26 < 13 ? "zu" : "froh")), x: 600, y: 968, m: 1.16 };
    // Karte: sieben Zeichen, alle angehakt
    const kx = mische(600, 122, sanft(f, 22, 16)), ky = mische(690, 836, sanft(f, 22, 16)), ks = mische(1, 0.6, sanft(f, 22, 16)), karte = `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(ks * 100) / 100})">${eck(-190, -100, 380, 210, WEISS, 6)}${linie("M0,-100V110", 4)}${[0, 1, 2, 3, 4, 5].map(i => { const x = i < 3 ? -170 : 20, y = -76 + (i % 3) * 62; return kreis(x + 24, y + 18, 19, WEISS, 4) + linie(`M${x + 12},${y + 18}h24M${x + 56},${y + 10}h48M${x + 56},${y + 26}h30`, 4) + eck(x + 116, y + 2, 32, 32, WEISS, 4) + haken(x + 133, y + 18, 30, 7); }).join("")}</g>`;
    // Kellner mit Tablett
    const da = f >= 86, G = f < 160 ? MENSCH.gang(f, { von: 2060, bis: 1370, y: 940, ab: 86, g: 4.8, takt: 5, schritt: 24 }) : MENSCH.gang(f, { von: 1370, bis: 2120, y: 940, ab: 206, g: 4.8, takt: 5, schritt: 24 }), blick = f < 160 ? wende(f, 118, 8, 270, 315) : wende(f, 196, 10, 315, 450), B = { wer: "vollbart", bild: f < 190 ? "45ernst" : "45froh", x: G.x, y: 940, m: 1.2, geht: G, blick }, sum = f > 130 ? 2.4 * Math.sin(f * 0.23) : 0;
    const T = [G.x - 150 * Math.cos(Math.PI * sanft(f, 196, 12)), 620 + G.huefte[1] * 4]; B[f < 201 ? "a" : "b"] = undefined; B.mehr = { arme: [0, 1].map(i => i === (f < 201 ? 1 : 0) ? { zu: [T[0] + (f < 201 ? 14 : -14), T[1] + 12], hand: "offen", lage: "vorn" } : G.arme[i]) }; Object.assign(B, gleite(B, f, 201, 7, [[-81, -134], [-92, -308]]));
    // Teller: wer wann geht
    const liegt = [], fliegt = [], stapel = []; let k = 0;
    ORT.forEach(([x, y], i) => {
      const n = REIHE.indexOf(i), ab = 130 + n * 10; if (n < 0) { const z = sanft(f, 212, 16); return liegt.push([y, `<g transform="translate(${r1(mische(x, 640, z))} ${r1(mische(y, 836, z))})">${teller(0, 0, 104)}${GER[i](f >= 214)}</g>`]); }
      const u = sanft(f, ab, 14), ziel = [T[0] + Math.sin(n * 1.9 + f * 0.05) * 2 * n + sum * n * 0.4, T[1] - 20 - n * 50], s = `<g transform="translate(${r1(mische(x, ziel[0], u))} ${r1(mische(y, ziel[1], u) - (n > 3 ? 330 : 90) * Math.sin(Math.PI * u))})">${teller(0, 0, 92)}${GER[i](false)}</g>`;
      if (u <= 0) liegt.push([y, s]); else if (u < 1) fliegt.push(s); else stapel.push([n, s]);
    });
    liegt.sort((a, b) => a[0] - b[0]); stapel.sort((a, b) => a[0] - b[0]);
    // Gabel
    const mund = [622, 586], stich = wahl.reduce((p, [ab, i]) => punkt(p, [Math.min(ORT[i][0], 800) + 6, ORT[i][1] - 34], sanft(f, ab, 12)), [690, 776]), ruhe = sanft(f, 118, 12), iss = f >= 226 ? 0.5 - 0.5 * Math.cos((f - 226) / 28 * PI2) : 0, satt = f < 254 ? iss : 0;
    // Zinken führen: erst über die Teller, dann vom Teller zum Mund; die Hand folgt der Gabel
    const zinke = punkt(punkt(punkt(stich, [716, 796], ruhe), [668, 800], sanft(f, 212, 12)), mund, satt), gw = mische(mische(20, 34, ruhe), 74, satt), a_ = gw * Math.PI / 180, griff = [zinke[0] + 104 * Math.sin(a_), zinke[1] - 104 * Math.cos(a_)];
    A.a = lesen > 0.02 ? ab_([kx - 178 * ks, ky + 20], Math.min(1, lesen * 1.3)) : undefined; A.b = lesen >= 1 ? [780, 710] : punkt(griff, [780, 710], lesen);
    const gabel = f > 30 ? `<g transform="translate(${r1(A.b[0])} ${r1(A.b[1])}) rotate(${r1(gw)})">${linie("M0,-44V66M-15,104V80Q-15,66 0,66Q15,66 15,80V104M0,66V104", 6)}${satt > 0.02 && f < 240 ? kreis(0, 96, 15, WEISS, 5) : ""}</g>` : "", tisch = platte(752, 884, R);
    return (da && f < 250 ? puppe(B) : "") + puppe(A) + tisch + (lesen <= 0.02 ? karte : "") + liegt.map(q => q[1]).join("") + (da && f < 250 ? `<ellipse cx="${r1(T[0])}" cy="${r1(T[1] - 4)}" rx="118" ry="24" fill="${INK}"${st(6)}/>` + stapel.map(q => q[1]).join("") : "") + (lesen > 0.02 ? karte : ueber(A, 752, "b")) + gabel + finger(A, lesen > 0.02 ? "ab" : "b") + fliegt.join("");
  }, f => { const u = sanft(f, 206, 40); return [mische(1.2, 1.62, u), mische(810, 640, u), mische(600, 688, u)]; });
})();

/* ---- 345 Deckel sucht Topf ---- */
const p40Vorrat = {};  // Deckelformen und Küche von 345, auch für 967 und 968
const p40Deckel = (() => {
  const R = "url(#p40b-r)", PX = 1000, PY = 566, PR = 142;
  // Deckel: Form, Mitte des Randes bei (0, 0)
  const D = [
    () => `<path d="M-92,0Q-80,-44 0,-46Q80,-44 92,0Q0,34 -92,0Z" fill="${WEISS}"${st(6)}/>` + eck(-14, -66, 28, 20, WEISS, 5),
    () => `<path d="M-214,0Q-190,-64 0,-68Q190,-64 214,0Q0,62 -214,0Z" fill="${WEISS}"${st(6)}/>` + eck(-20, -92, 40, 26, WEISS, 5),
    () => vieleck([[-150, 4], [0, -44], [150, 4], [0, 52]], WEISS, 6) + eck(-18, -26, 36, 24, WEISS, 5),
    () => `<path d="M-176,0Q-150,-40 0,-42Q150,-40 176,0Q0,20 -176,0Z" fill="${WEISS}"${st(6)}/>` + linie("M-40,-40v-20h80v20", 8),
    () => vieleck([[-158, 26], [0, -52], [158, 26]], WEISS, 6) + eck(-16, -20, 32, 24, WEISS, 5),
    () => `<path d="M-146,0Q-130,-52 0,-54Q130,-52 146,0L108,16L84,-2L52,24Q0,34 -52,26Q-110,18 -146,0Z" fill="${WEISS}"${st(6)}/>` + kreis(0, -66, 14, WEISS, 5)];
  const grund = blatt0("p40b-r", kacheln(0, 1920, 330, 730, 80) + linie("M0,330H1920", 5) + bord(80, 700, 250, R) + tassen(130, 248, 3) + topfklein(420, 248, 120, 90) + tellerhoch(560, 248, 4) + linie("M1060,120H1860", 9) + [1120, 1240, 1360, 1480].map((x, i) => linie(`M${x},120v${50 + i * 8}`, 5) + (i % 2 ? `<ellipse cx="${x}" cy="${206 + i * 8}" rx="26" ry="36" fill="${WEISS}"${st(5)}/>` : eck(x - 24, 170 + i * 8, 48, 66, WEISS, 5) + linie(`M${x - 8},${186 + i * 8}v36m16,-36v36`, 4))).join(""));
  /* Stapel rechts: [x, y, Drehung, Form] */
  const STAPEL = Array.from({ length: 20 }, (_, i) => { const lage = i < 7 ? 0 : i < 12 ? 1 : i < 16 ? 2 : i < 19 ? 3 : 4, n = [7, 5, 4, 3, 1][lage], j = i - [0, 7, 12, 16, 19][lage]; return [1560 + (j - (n - 1) / 2) * 88 + 16 * zufall(i), 800 - lage * 46 + 10 * zufall(i + 40), (zufall(i + 9) - 0.5) * 34, i % 6]; });
  const TAKT = 21, AB = 16;
  Object.assign(p40Vorrat, { D, grund });
  return effekt(246, grund, f => {
    const n = Math.floor((f - AB) / TAKT), t = (f - AB) - n * TAKT, probe = f >= AB && n < 6, fertig_ = AB + 6 * TAKT, brett = sanft(f, fertig_ + 26, 16), zu = f >= fertig_ + 42;
    const A = { wer: "runde-brille", bild: f < fertig_ ? (f < AB ? "45ruhig" : t < 9 ? "45ernst" : t < 15 ? ["45staunt", "45zweifel", "45muehe"][((n % 3) + 3) % 3] : "45zweifel") : f < fertig_ + 24 ? "45sorge" : zu ? "45froh" : "45ernst", x: 694, y: 960, m: 1.14 };
    const seufz = f >= fertig_ && f < fertig_ + 24 ? 10 * Math.sin(Math.PI * (f - fertig_) / 24) : 0; A.y += seufz;
    let flug = "", tiefer = false, hand_ = am(A, 78, -176), sitz = "";
    const s = { 0: [-10, 18, 24, 0.62], 1: [0, -4, 0, 0.92], 2: [0, -10, 0, 1], 3: [10, -14, -11, 1], 4: [0, -14, 0, 1], 5: [0, -6, 6, 1] };
    if (probe) {
      const [dx, dy, dw] = s[n], g = D[n], ort = [PX + dx, PY + dy], ein = sanft(t, 0, 9), raus = anteil(t, 14, 7), wackel = t > 9 && t < 14 ? 5 * Math.sin((t - 9) * 2.6) : 0;
      if (raus <= 0) { const p = [mische(800, ort[0], ein * ein), mische(980, ort[1], ein) - 60 * Math.sin(Math.PI * ein)], w = mische(-14, dw, ein) + wackel; sitz = `<g transform="translate(${p.map(r1).join(" ")}) rotate(${r1(w)})">${g()}</g>`; hand_ = [p[0] - [70, 176, 118, 150, 124, 120][n], p[1] - 8]; tiefer = p[1] > 700; }
      else { const z = STAPEL[14 + n], u = raus; flug = `<g transform="translate(${r1(mische(ort[0], z[0], u))} ${r1(mische(ort[1], z[1], u) - 4 * 150 * u * (1 - u))}) rotate(${r1(mische(dw, 360 + z[2], u))}) scale(${r1(100 * mische(1, 0.62, u)) / 100})">${g()}</g>`; hand_ = punkt(punkt([ort[0] - [70, 176, 118, 150, 124, 120][n], ort[1] - 8], [890, 540], Math.min(1, u * 3)), [740, 900], sanft(u, 0.35, 0.65)); }
      if (hand_[0] > 880) hand_[0] = 880;
    }
    if (f >= fertig_) { hand_ = am(A, 78, -176); const p = [mische(800, PX, brett * brett), mische(980, PY - 6, brett) - 70 * Math.sin(Math.PI * brett)]; tiefer = p[1] > 700; if (brett > 0) { sitz = `<g transform="translate(${p.map(r1).join(" ")}) rotate(${r1(mische(-28, 0, brett))})">${vieleck([[-186, 20], [-150, -34], [186, -34], [150, 20]], zu ? GRUEN : WEISS, 6)}${vieleck([[-186, 20], [150, 20], [150, 38], [-186, 38]], WEISS, 5)}${`<ellipse cx="128" cy="-20" rx="15" ry="7" fill="${WEISS}"${st(4)}/>`}</g>`; hand_ = punkt([Math.min(p[0] - 170, 860), p[1] + 6], am(A, 78, -176), sanft(f, fertig_ + 48, 12)); } }
    A.b = f < AB || f >= fertig_ + 60 ? undefined : reich(A, 1, hand_, 0.98); const frei = !A.b || tiefer || hand_[1] > 690;
    const da = 14 + Math.max(0, Math.min(6, f < AB ? 0 : n)), st_ = STAPEL.slice(0, da).map(([x, y, w, k]) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(.62)">${D[k]()}</g>`).join("");
    const topfh = `<path d="M${PX - PR},${PY}V760Q${PX - PR},790 ${PX},792Q${PX + PR},790 ${PX + PR},760V${PY}Z" fill="${INK}"${st(6)}/><path d="M${PX + 108},${PY + 52}V738" fill="none" stroke="${WEISS}" stroke-width="7"/>` + linie(`M${PX - PR},640h-34v34h34M${PX + PR},640h34v34h-34`, 9), rand = `<ellipse cx="${PX}" cy="${PY}" rx="${PR}" ry="36" fill="${R}"${st(6)}/>`, vorn = `<path d="M${PX - PR},${PY}A${PR},36 0 0 0 ${PX + PR},${PY}" fill="none"${st(6)}/>`;
    const tief = probe && n === 0 && t > 5 && t < 14, klemm = probe && t > 8 && t < 14 ? funken(PX, PY - 20, 214, 246, 0.56, 0.94, 5, 6) : "";
    const herd = eck(PX - 200, 792, 400, 26, WEISS, 6) + [0, 1, 2].map(i => kreis(PX - 90 + i * 90, 1000, 24, WEISS, 5)).join("");
    return puppe(A) + (tiefer ? sitz : "") + platte(736, 850, R) + st_ + herd + rand + dampf(PX, PY - 14, f, { n: 3, breit: 80, hoch: 200, staerke: zu ? 0 : 1 }) + (tief ? sitz + topfh + vorn : topfh + (tiefer ? "" : sitz)) + (frei ? "" : finger(A, "b")) + klemm + flug + (zu && f < fertig_ + 54 ? funken(PX, PY - 40, 200, 236, 0.56, 0.94, 7, 7) : "");
  });
})();

/* Haltungen nacheinander: [[Bild, Dauer, {…}], …], jede geht weich in die nächste über */
const stufen = (f, p) => { let h = p[0][2]; for (const [ab, n, z] of p.slice(1)) if (f > ab) h = MENSCH.misch(h, { ...h, ...z }, MENSCH.weich((f - ab) / n)); return h; };
/* Arme, die vor Tisch und Dingen liegen: nur diese, der Rest der Figur bleibt weg */
const armVorn = (o, w) => {
  const p = mensch(o); p.arme = p.arme.map((q, i) => ({ ...q, lage: w.includes("ab"[i]) ? "vorn" : "hinten", haelt: false }));
  return MENSCH.stelle({ ...p, hinten: "", vorn: "", ding: "@@" }).svg.split("@@")[1] || "";
};

/* ---- 967 Topf und fast gleiche Deckel --------------------------------------
   Der erste Deckel ist eine Spur zu klein und kippt in den Topf. Fassung „fuenf“: Der Deckel kommt wieder heraus, und um den Topf liegen fünf. */
const p40DreiDeckel = {
  n: 176, varianten: { drei: "Drei Deckel, der erste wird probiert", fuenf: "Fünf Deckel liegen um den Topf" },
  baue(svg, variante) { this.fuenf = variante === "fuenf"; const [s, x, y] = this.fuenf ? [1.16, 964, 610] : [1.5, 1200, 650];  // drei Deckel füllen das Bild, fünf brauchen mehr Breite
    svg.innerHTML = `<g transform="translate(${r1(960 - s * x)} ${r1(540 - s * y)}) scale(${s})">${p40Vorrat.grund}<g></g></g>`; this.g = svg.lastElementChild.lastElementChild; },
  zeige(f) {
    BILD = f > 160 ? -1 : f;
    const R = "url(#p40b-r)", PX = 770, PY = 634, PR = 104, FX = 960, TY = 806, fuenf = this.fuenf;
    // Deckel mit dem Knauf bei (0, 0); b: halbe Breite
    const deckel = (x, y, b, w = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><path d="M${-b},52Q${-b * .86},12 0,10Q${b * .86},12 ${b},52Q0,84 ${-b},52Z" fill="${WEISS}"${st(6)}/><path d="M${-b * .7},47Q0,70 ${b * .7},47" fill="none"${st(3.5)}/>${eck(-14, -10, 28, 21, WEISS, 5)}</g>`;
    // Weg des Knaufs vom Tisch über die Mitte in den Topf; die Fassung mit fünf Deckeln läuft ihn zurück
    const TISCH = [1132, TY - 52], MITTE = [962, 700], UEBER = [PX, PY - 70], IM = [PX + 8, PY - 36];
    const T = fuenf ? { greift: 8, hebt: 18, mitte: 38, gibt: 46, ab: 64, los: 70 } : { greift: 12, hebt: 24, mitte: 44, gibt: 52, ab: 70, los: 76 };
    const u1 = sanft(f, T.hebt, T.mitte - T.hebt), u2 = sanft(f, T.gibt, T.ab - T.gibt), bogen = (p, q, u, h) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u - h * Math.sin(Math.PI * u)];
    let K, w = 0;
    if (!fuenf) {
      const faellt = Math.pow(anteil(f, T.los + 1, 5), 2), klappert = f >= T.los + 6 ? 5 * Math.exp(-(f - T.los - 6) / 7) * Math.cos((f - T.los - 6) * 1.1) : 0;
      K = u2 > 0 ? bogen(MITTE, UEBER, u2, 34) : bogen(TISCH, MITTE, u1, 16); w = -4 * Math.sin(Math.PI * u1) - 5 * Math.sin(Math.PI * u2);
      if (faellt > 0) { K = bogen(UEBER, IM, faellt, 0); w = 21 * faellt + klappert; }
    } else { K = u2 > 0 ? bogen(MITTE, TISCH, u2, 16) : bogen(IM, MITTE, u1, 96); w = 21 * (1 - sanft(f, T.hebt, 9)); }
    // Hände: Eine greift den Knauf, vor dem Körper wechselt der Deckel in die andere Hand
    const erste = fuenf ? 0 : 1, zweite = 1 - erste, fass = { zu: [K[0], K[1] - 4], hand: "faust" }, ruht = [-46, 52].map(q => ({ zu: [FX + q, TY - 6], hand: "faust" })), arme = [...ruht], anfang = fuenf ? IM : TISCH;
    const nimmt = sanft(f, T.greift, T.hebt - T.greift) - sanft(f, T.gibt - 2, 11), uebernimmt = sanft(f, T.mitte - 10, 12) - sanft(f, T.los, 12);
    const halt = f < T.hebt ? { zu: [anfang[0], anfang[1] - 4], hand: "faust" } : f >= T.gibt - 2 ? { zu: [MITTE[0] + (erste ? 40 : -40), MITTE[1]], hand: "offen" } : fass;
    if (nimmt > 0) arme[erste] = nimmt < 1 ? { von: ruht[erste], nach: halt, t: nimmt } : halt;
    const ziel = f >= T.los ? { zu: fuenf ? [TISCH[0], TISCH[1] - 4] : [UEBER[0] + 24, UEBER[1] - 6], hand: f < T.los + 2 ? "faust" : "offen" } : f < T.mitte ? { zu: [MITTE[0], MITTE[1] - 4], hand: "offen" } : fass;
    if (uebernimmt > 0) arme[zweite] = uebernimmt < 1 ? { von: ruht[zweite], nach: ziel, t: uebernimmt } : ziel;
    const E = T.los + 8, mi = MIENE, haltung = stufen(f, fuenf ? [[0, 0, { blick: 325, seh: [-.3, .7], lehne: -3, ...mi.zweifel }], [T.hebt, 14, { blick: 360, seh: [0, .6], lehne: 0 }], [T.gibt, 14, { blick: 392, seh: [.4, .7], ...mi.ernst }],
        [E, 12, { blick: 320, seh: [-.5, .6], brauen: "hoch", mund: "klein" }], [E + 24, 14, { blick: 400, seh: [.5, .6] }], [E + 46, 11, { blick: 360, seh: [0, 0], brauen: "sorge", mund: "schief" }]]
      : [[0, 0, { blick: 35, seh: [.3, .7], ...mi.ruhig, lehne: 2 }], [T.hebt, 14, { blick: 0, seh: [0, .6], lehne: 0 }], [T.gibt, 14, { blick: -35, seh: [-.3, .5], lehne: -4 }], [T.los + 5, 5, { ...mi.staunt }], [E + 14, 10, { ...mi.zweifel, lehne: 0, seh: [-.3, .7] }], [E + 38, 14, { blick: 38, seh: [.5, .7] }], [E + 60, 11, { blick: 5, seh: [0, 0], brauen: "hoch", mund: "schief" }]]);
    // Zum Schluss: Achselzucken mit beiden Händen, kurz über der Tischkante
    const zuckt = sanft(f, E + (fuenf ? 50 : 62), 12); if (zuckt > 0) for (const i of [0, 1]) arme[i] = { von: ruht[i], nach: { winkel: [30, 86], hand: "offen" }, t: zuckt };
    const A = { wer: "knoten", bild: "0ruhig", x: FX, y: 960, m: 1.14, saat: 3, mehr: { ...haltung, arme, huefte: [0, -1.2 * zuckt] } }, imTopf = fuenf ? f < T.hebt + 7 : f > T.los + 1;
    const topf = `<path d="M${PX - PR},${PY}V${TY - 26}Q${PX - PR},${TY} ${PX},${TY + 2}Q${PX + PR},${TY} ${PX + PR},${TY - 26}V${PY}A${PR},27 0 0 1 ${PX - PR},${PY}Z" fill="${INK}"${st(6)}/><path d="M${PX + 78},${PY + 44}V${TY - 34}" fill="none" stroke="${WEISS}" stroke-width="6"/>` + linie(`M${PX - PR},${PY + 50}h-26v28h26M${PX + PR},${PY + 50}h26v28h-26`, 8);
    const rand = `<ellipse cx="${PX}" cy="${PY}" rx="${PR}" ry="27" fill="${R}"${st(6)}/>`, probe = deckel(...K, 98, w);
    const liegt = [[1392, TY - 52, 106], [1652, TY - 48, 101], ...(fuenf ? [[528, TY - 50, 103], [276, TY - 54, 108]] : [])].map(q => deckel(...q)).join("");
    const k = f - T.los - 6, klack = !fuenf && k >= 0 && k < 6 ? funken(PX, PY - 6, 136 + k * 4, 162 + k * 5, .56, .94, 5, 6) : "";
    setze(this.g, puppe(A) + platte(736, 850, R) + liegt + rand + (imTopf ? probe : "") + topf + (imTopf ? "" : probe) + armVorn(A, "ab") + klack);
  }
};

/* ---- 968 Drei Deckel hinter dem Rücken -------------------------------------
   Drei Personen stehen freundlich um den Topf. Jede hält ihren eigenen Deckel hinter dem Rücken und sieht einmal nach, ob er noch da ist. */
const p40Ruecken = {
  n: 236,
  baue(svg) { svg.innerHTML = blatt0("p40r-r", NATUR.platte(130, 1790, 900, { tiefe: 170, dicke: 20 })) + "<g></g>"; this.g = svg.lastElementChild; },
  zeige(f) {
    BILD = f > 220 ? -1 : f;
    const R = "url(#p40r-r)", Y = 922, g = 5.9, X = 960;
    // Nachsehen: hebt den Deckel hinter dem Rücken langsam an und lässt ihn schnell verschwinden, sobald jemand herübersieht
    const hebt = ab => sanft(f, ab, 20) - sanft(f, ab + 36, 7), a = hebt(18), b = hebt(80), c = hebt(142), L = { augen: "punkt", brauen: "keine", mund: "laecheln" }, froh = { ...L, augen: "froh", mund: "froh", seh: [0, 0] };
    // Deckel schräg von außen: Umriss mit Kante, Ring und Knauf; s: nach welcher Seite die Person schaut
    const ECK = { achteck: 8, viereck: 4 }, schmal = .44, umriss = (art, r) => Array.from({ length: ECK[art] }, (_, i) => { const w = (i + .5) / ECK[art] * PI2; return [r * Math.cos(w) * schmal, r * Math.sin(w)]; });
    const flach = (art, r, x, y, s, dreh) => { const p = (k, dx, fuell, st_) => vieleck(umriss(art, r * k).map(q => [q[0] + dx, q[1]]), fuell, st_); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(dreh)})">${p(1, s * 9, WEISS, 5)}${p(1, 0, WEISS, 6)}${p(.72, 0, R, 3.5)}${eck(-s * 9 - 13, -17, 26, 34, INK, 5)}</g>`; };
    const seite = (x, s, u, wer, saat, h) => {
      const G = [x - s * (15 + 4 * u) * g, Y - (38 + 15 * u) * g], art = s > 0 ? "viereck" : "achteck", r = s > 0 ? 112 : 98, nah = s > 0 ? 0 : 1;
      return { x, y: Y, g, blick: s > 0 ? 102 : 258, wer, lid: BILD < 0 ? 0 : MENSCH.lid(f, saat), strich: 5, ...h, lehne: -2 * u, kopf: { neig: -9 * u },
        arme: [0, 1].map(i => i === nah ? { zu: [G[0] + s * 4 * g, G[1] + 13 * g], hand: "faust", lage: "vorn" } : { zu: [G[0] - s * 5 * g, G[1] + 9 * g], hand: "faust", lage: "hinten" }), ding: flach(art, r, G[0], G[1], s, s * (4 - 9 * u)) };
    };
    // Wer gerade nicht nachsieht, blickt erst in den Topf und dann hinüber
    const LH = stufen(f, [[0, 0, { ...L, seh: [.4, .5] }], [16, 10, { seh: [-.7, .2], brauen: "hoch", mund: "klein" }], [52, 6, froh], [70, 9, { ...L, seh: [.4, .5] }], [98, 9, { seh: [.5, 0], brauen: "skeptisch" }], [124, 9, { ...L, seh: [.4, .4] }], [160, 9, { seh: [.4, -.2], brauen: "skeptisch" }], [196, 9, froh]]);
    const RH = stufen(f, [[0, 0, { ...L, seh: [-.4, .5] }], [36, 9, { seh: [-.5, 0], brauen: "skeptisch" }], [62, 9, { ...L, seh: [-.4, .5] }], [78, 10, { seh: [.7, .2], brauen: "hoch", mund: "klein" }], [114, 6, froh], [132, 9, { ...L, seh: [-.4, .5] }], [160, 9, { seh: [-.4, -.2], brauen: "skeptisch" }], [196, 9, froh]]);
    const CH = stufen(f, [[0, 0, { ...L, blick: 0, seh: [0, .7] }], [36, 9, { blick: -30, seh: [-.5, 0], brauen: "skeptisch" }], [62, 10, { ...L, blick: 0, seh: [0, .7] }], [98, 9, { blick: 30, seh: [.5, 0], brauen: "skeptisch" }], [126, 10, { ...L, blick: 0, seh: [0, .6] }], [144, 10, { seh: [.8, .3], brauen: "hoch", mund: "klein" }], [177, 6, froh]]);
    const CY = 838, CX = X + 34 * c, cy = CY - (43 + 5 * c) * g, C = { x: X, y: CY, g, wer: "dutt", strich: 5, lid: BILD < 0 ? 0 : MENSCH.lid(f, 5), ...CH, arme: [-1, 1].map(s => ({ zu: [CX + s * 19 * g, cy + 21 * g], hand: "faust", lage: "hinten" })), hinten: kreis(CX, cy, 178, WEISS, 6) + kreis(CX, cy, 152, WEISS, 3.5) };
    // Topf auf einem Hocker
    const PY = 684, PR = 146, UY = 846, bein = x => eck(x - 10, UY + 20, 20, Y + 12 - UY, WEISS, 6);
    const topf = bein(X - 124) + bein(X + 124) + eck(X - 158, UY, 316, 24, WEISS, 6) + `<ellipse cx="${X}" cy="${PY}" rx="${PR}" ry="32" fill="${R}"${st(6)}/><path d="M${X - PR},${PY}V${UY - 28}Q${X - PR},${UY} ${X},${UY}Q${X + PR},${UY} ${X + PR},${UY - 28}V${PY}A${PR},32 0 0 1 ${X - PR},${PY}Z" fill="${INK}"${st(6)}/><path d="M${X + 112},${PY + 60}V${UY - 34}" fill="none" stroke="${WEISS}" stroke-width="6"/>` + linie(`M${X - PR},${PY + 46}h-32v34h32M${X + PR},${PY + 46}h32v34h-32`, 8);
    setze(this.g, MENSCH.zeichne(C) + MENSCH.zeichne(seite(560, 1, a, "vollbart", 2, LH)) + MENSCH.zeichne(seite(1360, -1, b, "locs", 4, RH)) + topf);
  }
};

/* ---- 375 Torte aus Pappe ---- */
const p40Torte = (() => {
  const R = "url(#p40c-r)", CX = 930, U = 800;
  const guss = (x0, x1, y, n) => { const b = (x1 - x0) / n; let d = `M${x0},${y}H${x1}`; for (let i = n; i > 0; i--) d += `q${-b * 0.08},${i % 2 ? 52 : 34} ${-b / 2},${i % 2 ? 52 : 34}t${-b / 2},${i % 2 ? -52 : -34}`; return `<path d="${d}Z" fill="${WEISS}"${st(5)}/>`; };
  const vorn = [[-270, 270, -170, 0], [-190, 190, -320, -170], [-112, 112, -450, -320]].map(([a, b, y0, y1], i) => eck(a, y0, b - a, y1 - y0, WEISS, 6) + `<rect x="${b - 40}" y="${y0 + 3}" width="37" height="${y1 - y0 - 6}" fill="${R}"/>` + guss(a, b, y0, 10 - i * 2) + Array.from({ length: 5 - i }, (_, j) => kreis(a + (b - a) * (j + 0.5) / (5 - i), y1 - 34, 11, WEISS, 4)).join("")).join("") + [-60, 0, 60].map(x => eck(x - 7, -506, 14, 56, WEISS, 4.5) + `<path d="M${x},-540q-14,20 0,28q14,-8 0,-28Z" fill="${WEISS}"${st(4)}/>`).join("");
  const umriss = "M-270,0V-170H-190V-320H-112V-450H-67V-506H-53V-450H-7V-506H7V-450H53V-506H67V-450H112V-320H190V-170H270V0Z";
  const hinten = `<path d="${umriss}" fill="${PAPIER}"${st(6)}/>` + linie("M-240,-24L180,-300M240,-24L-180,-300", 26) + linie("M-240,-24L180,-300M240,-24L-180,-300", 15).replaceAll(INK, WEISS) + linie(Array.from({ length: 12 }, (_, i) => `M${-242 + i * 44},-8v-14`).join(""), 4) + eck(-70, -400, 140, 34, GRUEN, 5) + linie("M-50,-392l12,18m14,-18l12,18m14,-18l12,18m14,-18l12,18", 3.5);
  const grund = blatt0("p40c-r", wimpelreihe(-20, 60, 960, 60, 70, 11) + wimpelreihe(960, 60, 1940, 60, 70, 11) + fenster(120, 220, 330, 300) + bord(1440, 1860, 300, R) + tassen(1480, 298, 3) + tellerhoch(1710, 298, 4));
  function wimpelreihe(x0, y0, x1, y1, d, n) { const P = u => [mische(x0, x1, u), mische(y0, y1, u) + 4 * d * u * (1 - u)]; return linie(weich(Array.from({ length: 13 }, (_, i) => P(i / 12)), false), 4) + Array.from({ length: n }, (_, i) => { const a = P((i + 0.18) / n), b = P((i + 0.82) / n); return vieleck([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 50]], WEISS, 4); }).join(""); }
  return effekt(250, grund, f => {
    // Das Messer schlägt dreimal auf die unterste Stufe und bleibt stecken, dann dreht die Hand die Torte um
    const T = [62, 86, 104], KX = 236, los = sanft(f, 124, 10), greif = sanft(f, 134, 12), dreht = sanft(f, 150, 34);
    const tock = T.reduce((v, q) => v + (f >= q ? Math.sin((f - q) * 1.5) * Math.exp(-(f - q) / 3.5) : 0), 0), heb = f < 62 ? 150 * (1 - Math.pow(anteil(f, 54, 8), 2)) * (f < 30 ? 1 : 1 + 0.14 * sanft(f, 38, 14)) : f < 86 ? 96 * Math.sin(Math.PI * Math.min(1, anteil(f, 70, 16) ** 0.8)) : 110 * Math.sin(Math.PI * Math.min(1, anteil(f, 90, 14) ** 0.8));
    const c = Math.cos(Math.PI * dreht), sx = Math.sign(c || 1) * Math.max(Math.abs(c), 0.045), wank = tock * 1.4 + (f > 184 ? 3 * Math.sin((f - 184) * 0.5) * Math.exp(-(f - 184) / 10) : 0), tief = f >= 104 ? 16 : 0;
    const M = (x, y) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(-3)">${vieleck([[-196, 14], [-36, 14], [-36, -16], [-176, -16]], WEISS, 5)}${eck(-38, -19, 84, 34, INK, 5)}${kreis(-16, -2, 4, WEISS, 1)}${kreis(24, -2, 4, WEISS, 1)}</g>`;
    const hx = CX + KX + 150, hy = U - 186 - heb + tief, stich = f >= 104, messer = stich ? `<g transform="translate(${CX} ${U}) rotate(${r1(wank)}) scale(${r1(sx * 1000) / 1000} 1)">${M(KX + 150, -170)}</g>` : M(hx, hy);
    const torte = Math.abs(sx) < 0.06 ? eck(CX - 13, U - 500, 26, 500, WEISS, 6) + linie(Array.from({ length: 16 }, (_, i) => `M${CX - 13},${U - 480 + i * 30}l26,14`).join(""), 3.5) : `<g transform="translate(${CX} ${U}) rotate(${r1(wank)}) scale(${r1(sx * 1000) / 1000} 1)">${sx > 0 ? vorn : hinten}</g>`;
    const A = { bild: "45" + (f < 54 ? "froh" : f < 62 ? "ernst" : f < 86 ? "staunt" : f < 124 ? "muehe" : f < 164 ? "ernst" : f < 196 ? "staunt" : "zweifel"), x: 1500, y: 950, m: 1.3, sp: true, dreh: f < 124 ? -4 * sanft(f, 50, 10) : 0 };
    const kante = [CX + Math.max(270 * Math.abs(c), 150 * (1 - sanft(f, 176, 10))) + 8, U - 96], ruh = am(A, 74, -140); 
    A.b = f < 124 ? [hx + 6, hy + (stich ? tock * 3 : 0)] : punkt(punkt([hx + 6, U - 170], kante, greif), ruh, sanft(f, 170, 14)); A.x -= 90 * (greif - sanft(f, 170, 16)); A.b = reich(A, 1, A.b, 0.98); if (f >= 186) A.b = undefined;
    const B = { wer: "vollbart", bild: f < 62 ? "0froh" : f < 88 ? "0rechts" : f < 160 ? "0sorge" : f < 200 ? "0staunt" : "0sorge", x: 400, y: 950, m: 1.3 }, stolz = 1 - sanft(f, 62, 14), kratz = sanft(f, 204, 14);
    B.b = ab_({ winkel: [118, 40], hand: "offen" }, stolz); B.a = kratz > 0 ? ab_({ zu: am(B, -66, -372) }, kratz) : ab_({ winkel: [118, 40], hand: "offen" }, stolz);
    const funk = T.map(q => f >= q && f < q + 6 ? funken(CX + KX, U - 196, 52 + (f - q) * 4, 86 + (f - q) * 7, 0.56, 0.94, 5, 7) : "").join("");
    const fuss = `<ellipse cx="${CX}" cy="${U + 4}" rx="316" ry="40" fill="${WEISS}"${st(6)}/><path d="M${CX - 70},${U + 40}L${CX - 110},${U + 66}H${CX + 110}L${CX + 70},${U + 40}Z" fill="${WEISS}"${st(5)}/>`;
    return puppe(B) + puppe(A) + platte(752, 878, R) + fuss + (sx > 0 ? torte + messer : messer + torte) + (f < 180 ? finger(A, "b") : "") + funk;
  });
})();

/* ---- 451 Glas halb voll ---- */
const p40Glas = (() => {
  const R = "url(#p40d-r)", GX = 890, GY = 832, S = 0.86, FORM = [[-74, -14], [74, -14], [96, -236], [-96, -236]], GANZ = inhalt(FORM);
  /* Glas mit waagerechtem Spiegel, auch wenn es kippt */
  const glas = ([x, y], w, voll, s = S) => {
    const a = w * Math.PI / 180, F = FORM.map(([px, py]) => [x + s * (px * Math.cos(a) - py * Math.sin(a)), y + s * (px * Math.sin(a) + py * Math.cos(a))]); let o = Math.min(...F.map(p => p[1])), u = Math.max(...F.map(p => p[1]));
    for (let i = 0; i < 18; i++) { const h = (o + u) / 2; inhalt(unter(F, h)) > voll * GANZ * s * s ? o = h : u = h; }
    const nass = voll > 0.012 ? vieleck(unter(F, o), GRUEN, 5) : "";
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})"><path d="M-96,-236L-74,0H74L96,-236" fill="${WEISS}"${st(6)}/></g>${nass}<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})"><path d="M-96,-236L-74,0H74L96,-236M-74,-14H74M68,-214L58,-124" fill="none"${st(6)}/><ellipse cx="0" cy="-236" rx="96" ry="14" fill="none"${st(6)}/></g>`;
  };
  const klein = unten => `${linie("M-34,-46L-26,44H26L34,-46", 6)}<path d="${unten ? "M-30,0L-26,42H26L30,0Z" : "M-34,-44L-30,0H30L34,-44Z"}" fill="${R}"${st(4)}/>${unten ? linie("M64,34V-30m-18,20l18,-20l18,20", 7) : linie("M64,-40V24m-18,-20l18,20l18,-20", 7)}`;
  const grund = blatt0("p40d-r", fenster(790, 60, 340, 320) + bord(250, 640, 330, R) + tassen(290, 328, 3) + tellerhoch(520, 328, 3) + bord(1290, 1680, 330, R) + topfklein(1400, 328, 120, 84) + tassen(1510, 328, 2));
  return gefilmt(300, grund, f => {
    const T = 26, streit = f >= 8 && f < 112, dran = streit ? Math.floor((f - 8) / T) % 2 : -1, puls = streit ? Math.sin(((f - 8) % T) / T * Math.PI) : 0, G_ = f < 200 ? MENSCH.gang(f, { von: 2070, bis: 1120, y: 940, ab: 52, g: 4.56, takt: 7, schritt: 25 }) : MENSCH.gang(f, { von: 1120, bis: -200, y: 940, ab: 218, g: 4.56, takt: 6, schritt: 26 }), lauf = G_.unterwegs;
    const miene = j => "45" + (dran === j ? "sagt" : f < 142 ? "ernst" : f < 236 ? "staunt" : "runter");
    const l = { bild: miene(0), x: 530, y: 956, m: 1.14, dreh: dran === 0 ? 4 * puls : 0 }, r = { wer: "dutt", bild: miene(1), x: 1400, y: 956, m: 1.14, sp: true, dreh: dran === 1 ? -4 * puls : 0 };
    [l, r].forEach((P, j) => { const u = dran === j ? Math.sin(Math.PI * Math.min(1, ((f - 8) % T) / (T - 2))) ** 0.6 : 0; P.b = ab_({ zu: am(P, 134, -222 - 16 * puls * (dran === j)), hand: "offen" }, u > 0.02 ? u : 0); });
    // Die dritte Person kommt hinter dem Tisch vorbei, trinkt aus und geht weiter
    const mx = G_.x, m = { wer: "vollbart", bild: lauf ? "90ruhig" : f < 146 ? "90ernst" : f < 192 ? "90zu" : "90froh", x: mx, y: 940, m: 1.14, sp: true, geht: G_ };
    const nimm = sanft(f, 124, 10), heb = sanft(f, 136, 16) - sanft(f, 192, 14), los = sanft(f, 204, 9), voll = 0.5 * (1 - anteil(f, 152, 34)), w = heb < 1 ? 48 * heb + (f > 180 ? 52 * heb : 0) : mische(48, 100, sanft(f, 150, 36)), a = w * Math.PI / 180, kopf_ = MENSCH.stelle(mensch(m)).kopf, mund = [kopf_[0] - 69, kopf_[1] + 24];
    const an = [mund[0] - S * (96 * Math.cos(a) + 236 * Math.sin(a)), mund[1] - S * (96 * Math.sin(a) - 236 * Math.cos(a))], g = punkt([GX, GY], an, heb), L = (px, py) => [g[0] + S * (Math.cos(a) * px - Math.sin(a) * py), g[1] + S * (Math.sin(a) * px + Math.cos(a) * py)];
    const G = glas(g, w, voll), H = L(84, -122); // Die Hand kommt hinter der Tischkante hoch, greift über den Tisch und geht denselben Weg zurück
    const bereit = lauf ? 0 : sanft(f, 113, 11) - sanft(f, 212, 7), haelt = !lauf && f > 124 ? nimm - los : 0, KANTE_ = [mx - 74, 716]; if (haelt > 0) m.a = punkt(KANTE_, H, haelt); else if (bereit > 0) m.a = ab_(KANTE_, bereit);
    const bl = streit ? (dran === 0 ? blase(550, 290, 220, 160, 560, 432, `<g transform="translate(526 292)">${klein(true)}</g>`) : blase(1370, 290, 220, 160, 1360, 432, `<g transform="translate(1346 292)">${klein(false)}</g>`)) : "";
    const da = f >= 50;
    return (da ? puppe(m) : "") + puppe(l) + puppe(r) + platte(752, 878, R) + G + (haelt > 0 ? nur(m, "a", { lage: "vorn", haelt: false }) : "") + bl;
  }, () => [1.2, 960, 600]);
})();

/* ---- 346 Socken an der Leine ---- */
const p40Socken = (() => {
  const R = "url(#p40e-r)", FORM = "M-46,0H46V146Q48,168 76,186L112,210Q138,232 120,258Q104,276 74,268L-18,226Q-46,210 -46,176Z";
  const band = (y, h, f = INK) => `<rect x="-46" y="${y}" width="92" height="${h}" fill="${f}"${st(4)}/>`, ferse = `<path d="M-46,150Q-10,160 -4,232L-18,226Q-46,210 -46,176Z" fill="${R}"${st(4)}/>`, spitze = `<path d="M92,196L112,210Q138,232 120,258Q104,276 74,268Q70,226 92,196Z" fill="${R}"${st(4)}/>`;
  // je Paar zwei Fassungen, die fast gleich sind
  const MUSTER = { A: band(44, 16) + band(82, 16), a: band(44, 16) + band(82, 16) + band(120, 12, WEISS), B: ferse + spitze, b: ferse + spitze + band(14, 14, R), C: [[-16, 60], [18, 92], [-16, 124]].map(([x, y]) => kreis(x, y, 11, WEISS, 5)).join("") + ferse, c: [[16, 60], [-18, 92], [16, 124]].map(([x, y]) => kreis(x, y, 11, WEISS, 5)).join("") + ferse, D: linie("M-46,62l23,24l23,-24l23,24l23,-24M-46,96l23,24l23,-24l23,24l23,-24", 7) };
  const FOLGE = ["ACbDaBc", "AaCbDBc", "AaBbCDc", "AaBbCcD"], SPRINGT = ["a", "B", "c"], AB = [44, 84, 124];
  const paar = (p, q) => p !== q && p.toLowerCase() === q.toLowerCase(), orte = s => { let x = 0; const o = {}; [...s].forEach((k, i) => { if (i) x += paar(s[i - 1], k) ? 146 : 208; o[k] = x; }); for (const k in o) o[k] += 1126 - x / 2; return o; }, ORTE = FOLGE.map(orte);
  const leine = x => 176 + 46 * (1 - ((x - 960) / 860) ** 2);
  const grund = blatt0("p40e-r", NATUR.platte(30, 1890, 836, { tiefe: 210, dicke: 20 }) + [[120, 780], [700, 760], [1180, 806], [1500, 760], [1800, 830], [420, 840], [930, 850]].map(([x, y]) => linie(`M${x},${y}l-8,-22M${x + 9},${y}v-28M${x + 18},${y}l8,-20`, 4)).join("") + [84, 1846].map(x => eck(x - 11, 150, 22, 660, WEISS, 5) + eck(x - 56, 150, 112, 18, WEISS, 5)).join(""));
  const korb = vieleck([[326, 742], [530, 742], [506, 868], [350, 868]], WEISS, 6) + linie("M332,776H524M340,808H516M346,840H510M378,742l6,126M428,742v126M478,742l-6,126", 3.5) + eck(316, 728, 224, 22, WEISS, 5);
  return effekt(252, grund, f => {
    const wind = 2.6 * Math.sin(f * 0.085), allein = f >= 160, socke = k => {
      let x = ORTE[0][k], hoch = 0, kipp = 0, stauch = 1;
      AB.forEach((ab, i) => { const spr = SPRINGT[i] === k, u = spr ? anteil(f, ab, 20) : sanft(f, ab + 2, 18); x += (ORTE[i + 1][k] - ORTE[i][k]) * (spr ? sanft(f, ab, 20) : u); if (spr) { hoch += sprung(f, ab, 20, 120); kipp += 10 * Math.sin(Math.PI * 2 * u); } if (f >= ab + 20 && k.toLowerCase() === SPRINGT[i].toLowerCase()) { const t = f - ab - 20; kipp += (k === FOLGE[3][i * 2] ? -9 : 9) * Math.sin(t * 0.75) * Math.exp(-t / 9); } });
      if (k === "D" && allein) { const t = f - 160; kipp += t < 60 ? 13 * Math.sin(t * 0.21) * Math.min(1, t / 8) : 13 * Math.sin(60 * 0.21) * Math.exp(-(t - 60) / 10); }
      const vor = SPRINGT.includes(k) && AB.some((ab, i) => SPRINGT[i] === k && f >= ab && f < ab + 20), y = leine(x) - hoch, w = wind * (1 + 0.3 * Math.sin(ORTE[0][k])) + kipp;
      return [vor ? 1 : 0, `<g transform="translate(${r1(x)} ${r1(y + 8)}) rotate(${r1(w)}) scale(1.2)">${flaeche(FORM, k === "D" && allein ? GRUEN : WEISS, 6)}${MUSTER[k]}${eck(-46, 0, 92, 20, WEISS, 5)}</g>${[-34, 34].map(d => eck(x + d - 7, y - 20, 14, 48, WEISS, 4)).join("")}`];
    };
    const alle = Object.keys(MUSTER).map(socke).sort((p, q) => p[0] - q[0]).map(q => q[1]).join("");
    let d = `M84,176`; for (let x = 160; x <= 1830; x += 60) d += `L${x},${r1(leine(x))}`; d += "L1846,176";
    const klatsch = AB.map((ab, i) => { const t = f - ab - 20, k = FOLGE[3][i * 2], x = (ORTE[i + 1][k] + ORTE[i + 1][FOLGE[3][i * 2 + 1]]) / 2; return t >= 0 && t < 7 ? funken(x, leine(x) + 40, 86 + t * 4, 116 + t * 7, 0.62, 0.88, 4, 7) : ""; }).join("");
    const freu = AB.some(ab => f >= ab + 18 && f < ab + 36), P = { wer: "runde-brille", bild: "45" + (f < 44 ? "ruhig" : allein ? (f < 176 ? "staunt" : "zweifel") : freu ? "froh" : "staunt"), x: 232, y: 872, m: 1.28 }, such = sanft(f, 176, 14), hoch = Math.max(...AB.map(ab => Math.sin(Math.PI * anteil(f, ab + 16, 22))));
    P.b = such > 0 ? ab_({ zu: am(P, 78, -300), hand: "daumen" }, such) : ab_({ winkel: [112, 26], hand: "offen" }, Math.max(0, hoch)); P.a = ab_({ winkel: [-32, 40] }, such);
    return linie(d, 6) + alle + klatsch + puppe(P) + korb;
  });
})();

/* ---- 347 Kühlschrank der Daten ---- */
/* Beschriftungen im Bild */
const TEXTE = { packung: "PROFIL", datum: "12.03.", name: "WEBER" };
/* Zweite Fassung mit anderer Aufschrift: Was auf Packung und Schild steht, gilt je Bild, die erste Fassung bleibt, wie sie ist */
const beschriftet = (e, varianten, worte) => { const { baue, zeige } = e, erst = { ...TEXTE }; return { ...e, varianten, baue(svg, v) { this.worte = { ...erst, ...worte[v] }; baue.call(this, svg, v); }, zeige(f) { Object.assign(TEXTE, this.worte); zeige.call(this, f); } }; };
const [p40Kuehl, p40Profil, p40Datum] = (() => {
  const R = "url(#p40f-r)", X0 = 820, X1 = 1370, Y0 = 118, Y1 = 830, B = X1 - X0;
  const ordner = (x, y, b, h, n = 2) => eck(x, y - h, b, h, WEISS, 5) + eck(x + 8, y - h + 18, b - 16, 30, WEISS, 4) + kreis(x + b / 2, y - 28, 8, WEISS, 4) + linie(Array.from({ length: n }, (_, i) => `M${x + 14},${y - h + 28 + i * 9}H${x + b - 14}`).join(""), 3);
  const fass = (x, y, b, h) => `<path d="M${x - b / 2},${y - h}V${y - 8}Q${x},${y + 14} ${x + b / 2},${y - 8}V${y - h}" fill="${WEISS}"${st(5)}/><ellipse cx="${x}" cy="${y - h}" rx="${b / 2}" ry="13" fill="${WEISS}"${st(5)}/>` + linie([1, 2].map(i => `M${x - b / 2},${y - h + h * i / 3}Q${x},${y - h + h * i / 3 + 20} ${x + b / 2},${y - h + h * i / 3}`).join(""), 4);
  const dose = (x, y, b, h) => eck(x - b / 2, y - h, b, h, WEISS, 5) + eck(x - b / 2 - 6, y - h - 14, b + 12, 16, WEISS, 5) + linie([0.3, 0.55, 0.42].map((v, i) => `M${x - b * 0.26 + i * b * 0.26},${y - 14}v${-h * v}`).join(""), 13);
  const FACH = [292, 470, 648, 816];
  const innen = eck(X0, Y0, B, Y1 - Y0, WEISS, 7) + `<rect x="${X0 + 40}" y="${Y0 + 36}" width="${B - 80}" height="${Y1 - Y0 - 60}" fill="${INK}"/>` + linie(`M${X0},${Y0}l40,36M${X1},${Y0}l-40,36M${X0 + 40},${Y0 + 36}H${X1 - 40}V${Y1 - 24}H${X0 + 40}Z`, 4) + kreis(X1 - 90, Y0 + 62, 15, WEISS, 5) + FACH.slice(0, 3).map(y => eck(X0 + 14, y, B - 28, 14, WEISS, 5)).join("") + ordner(X0 + 52, 292, 56, 108) + ordner(X0 + 112, 292, 56, 108) + ordner(X0 + 172, 292, 50, 94) + dose(X0 + 312, 292, 96, 74) + dose(X0 + 436, 292, 80, 54) + fass(X0 + 112, 466, 116, 96) + ordner(X0 + 340, 470, 58, 116) + ordner(X0 + 402, 470, 58, 116) + ordner(X0 + 464, 470, 46, 100) + eck(X0 + 14, 678, B - 28, 146, WEISS, 5) + linie(`M${X0 + B / 2 - 60},730h120`, 9);
  const gestell = eck(X0 - 14, Y0 - 16, B + 28, Y1 - Y0 + 36, WEISS, 7) + eck(X0 + 20, Y1 + 20, 50, 22, WEISS, 5) + eck(X1 - 70, Y1 + 20, 50, 22, WEISS, 5);
  const grund = blatt0("p40f-r", zimmer(880) + bord(70, 440, 300, R) + tassen(110, 298, 3) + topfklein(370, 298, 90, 66) + eck(80, 420, 350, 14, WEISS, 5) + [120, 200, 280, 360].map((x, i) => linie(`M${x},434v${34 + i * 6}`, 5) + (i % 2 ? `<ellipse cx="${x}" cy="${494 + i * 6}" rx="22" ry="30" fill="${WEISS}"${st(5)}/>` : eck(x - 20, 468 + i * 6, 40, 56, WEISS, 5))).join("") + gestell + innen);
  // Tür bei Winkel win (Scharnier rechts): V(u, v) ist ein Punkt auf ihr, u von rechts nach links, v von oben nach unten
  const tuerBei = win => {
    const a = win * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), V = (u, v) => { const k = 1 + 0.2 * s * u, x = X1 - B * u * c * (1 + 0.1 * s * u), m = 470; return [x, m + (mische(Y0, Y1, v) - m) * k]; };
    const aussen = c > 0, tuer = vieleck([V(0, 0), V(1, 0), V(1, 1), V(0, 1)], WEISS, 7) + (aussen ? linie(`M${V(0, 0.3).map(r1)}L${V(1, 0.3).map(r1)}`, 5) + vieleck([V(0.93, 0.36), V(0.86, 0.36), V(0.86, 0.58), V(0.93, 0.58)], INK, 6) + vieleck([V(0.93, 0.12), V(0.86, 0.12), V(0.86, 0.25), V(0.93, 0.25)], INK, 6) + vieleck([V(0.6, 0.38), V(0.3, 0.38), V(0.3, 0.6), V(0.6, 0.6)], WEISS, 4) + linie([0.43, 0.48, 0.53].map(v => `M${V(0.55, v).map(r1)}L${V(0.35, v).map(r1)}`).join(""), 4) : [0.2, 0.48, 0.76].map(v => vieleck([V(0.1, v), V(0.92, v), V(0.92, v + 0.08), V(0.1, v + 0.08)], WEISS, 5)).join(""));
    return { V, tuer, c };
  };
  // Pelz: gezackter Rand, der atmet
  const pelz = (x, y, a, b, f, fill = GRUEN) => { let d = ""; for (let i = 0; i < 44; i++) { const w = PI2 * i / 44, k = 1 + (i % 2 ? 0.13 : -0.03) + 0.035 * Math.sin(f * 0.4 + i * 1.9); d += (i ? "L" : "M") + r1(x + a * k * Math.cos(w)) + "," + r1(y + b * k * Math.sin(w)); } return `<path d="${d}Z" fill="${fill}"${st(6)}/>`; };
  const augen = (x, y, g, auf, dx) => [-1, 1].map(s => auf < 0.12 ? linie(`M${r1(x + s * g * 1.25 - g * 0.8)},${r1(y)}h${r1(g * 1.6)}`, 6) : `<ellipse cx="${r1(x + s * g * 1.25)}" cy="${r1(y)}" rx="${g}" ry="${r1(g * auf)}" fill="${WEISS}"${st(5)}/>` + `<circle cx="${r1(x + s * g * 1.25 + dx * g * 0.45)}" cy="${r1(y)}" r="${r1(g * 0.42 * Math.min(1, auf * 1.4))}" fill="${INK}"/>`).join("");
  const bestand = gefilmt(306, grund, f => {
    // Die Figur: hin und zurück in einem Zug, mit einer Wendung ohne Halt. Auf dem Rückweg führt ihre Hand (HX) die Tür
    const G = MENSCH.weg(f, { punkte: [[600, 884], [1750, 884], [1080, 884]], ab: 146, g: 5.28, lauf: true, takt: 6.8, schritt: 36 }), HX = G.x - 150, AB_ = 189, offen_ = 104, folgt = Math.acos(Math.min(1, Math.max(-0.2419, (X1 - HX) / 440))) * 180 / Math.PI;
    const auf = sanft(f, 22, 24), stoss = [246, 262, 282].map((q, i) => f >= q ? Math.sin((f - q) * 1.1) * Math.exp(-(f - q) / 3) * [1, 1, 0.7][i] : 0).reduce((a, b) => a + b, 0), win = (f < AB_ ? offen_ * auf : folgt) + (f >= 221 ? Math.max(0, stoss) * 5 : 0);
    const { V, tuer, c } = tuerBei(win);
    // Hinten im dritten Fach: erst Augen, dann der ganze Bestand
    const da = sanft(f, 74, 8), kommt = sanft(f, 118, 26), blinzel = [92, 100, 146].some(q => f >= q && f < q + 4) ? 0.05 : 1, zitt = f >= 104 && f < 122 ? 3 * Math.sin(f * 2.3) : 0, mx = X0 + 236 + 6 * Math.sin(f * 0.2) * kommt, my = 604 - 26 * kommt, ding = pelz(mx, my, mische(64, 148, kommt), mische(46, 94, kommt), f, kommt > 0 ? GRUEN : INK) + augen(mx, my - 6, mische(15, 30, kommt), da * blinzel, f < 104 ? -0.4 : -0.9);
    const fall_ = anteil(f, 124, 15), glas = f < 124 ? dose(X0 + 124 + zitt, 648, 88, 82) : f < 139 ? `<g transform="translate(${r1(mische(X0 + 124, X0 + 40, fall_))} ${r1(mische(648, 868, fall_ * fall_) - 60 * Math.sin(Math.PI * fall_))}) rotate(${r1(-100 * fall_)})">${dose(0, 0, 88, 82)}</g>` : `<g transform="translate(${X0 + 40} 878) rotate(-90)">${dose(0, 40, 88, 82)}</g>`, akten = `<g transform="translate(${r1(zitt * -1 + 70 * kommt)} 0) rotate(${r1(9 * kommt)} ${X0 + 330} 648)">${ordner(X0 + 288, 648, 56, 112)}${ordner(X0 + 348, 648, 56, 112)}</g>`;
    const nass = f >= 139 && f < 146 ? funken(X0 + 40, 872, 60, 96, 0.55, 0.95, 5, 7) : "";
    // Figur: öffnet, sieht hinein, erschrickt, wirft die Tür zu und stemmt sich dagegen
    const schreck = sanft(f, 126, 7) - sanft(f, 140, 7);
    const P = { wer: "vollbart", bild: "45" + (f < 46 ? "ruhig" : f < 84 ? "ernst" : f < 122 ? "zweifel" : f < 188 ? "staunt" : f < 226 ? "muehe" : f < 282 ? "sorge" : "links"), x: G.x, y: 884, m: 1.32, dreh: f < 146 ? -9 * schreck : 0, blick: f < 150 ? wende(f, 143, 6, 45, 90) : f < 222 ? G.blick : wende(f, 222, 10, 270, 360) };
    if (f >= 146) P.geht = G;
    const griff = V(0.9, 0.47), tx = HX, tu = Math.min(0.95, Math.max(0.05, (X1 - tx) / Math.max(B * Math.abs(c), 1))), druck_ = f >= 194 && f < 230 ? sanft(f, 194, 6) - sanft(f, 221, 8) : 0;
    if (f < 34) P.b = ab_(griff, sanft(f, 8, 12)); else if (f < 146) P.b = schreck > 0 ? ab_({ winkel: [118, 46], hand: "offen" }, schreck) : ab_(V(0.9, 0.47), 1 - sanft(f, 34, 12));
    if (f >= 126 && f < 147) P.a = ab_({ winkel: [96, 60], hand: "offen" }, schreck);
    const armeG = P.geht ? P.geht.arme : [];
    if (druck_ > 0) P.mehr = { lehne: 12 * druck_, arme: [[V(tu, 0.62), 1], [V(tu, 0.72), 0]].map(([z, i]) => ({ von: armeG[1 - i] || {}, nach: { zu: [Math.min(z[0], tx + 14), z[1]], hand: "offen" }, t: druck_, lage: i ? "hinten" : "vorn" })) };
    if (f >= 221) { const u = sanft(f, 226, 12), k = Math.max(0, stoss); P.mehr = { ...(P.mehr || {}), huefte: [2 * k, 3.5 * u + 2.5 * k], kopf: { neig: 3 * k }, arme: [[-52, 18], [-52, 18]].map(w => ({ winkel: [w[0] * -1 * u + 10, -8 + 22 * u], hand: "offen" })), beine: MENSCH.stand(P.x, 884, 270, 5.28).map(({ fuss: q }, i) => { const v = sanft(f, 222 + 4 * i, 8); return { fuss: [mische(q[0], P.x + (i ? 48 : -48), v), mische(q[1], 884, v) - 9 * Math.sin(Math.PI * v)] }; }) }; Object.assign(P, gleite(P, f, 221, 8, [[-136, -300], [-136, -240]])); }
    const buesch = f >= 220 ? `<g transform="translate(${r1(X0 - 10)} 560)">${pelz(-14 + 4 * Math.sin(f * 0.5), 0, 40 + 8 * Math.max(0, stoss), 34, f)}</g>` : "", knall = f >= 220 && f < 227 ? funken(X0 - 10, 230, 40, 84, 0.36, 0.64, 5, 8) : [246, 262, 282].some(q => f >= q && f < q + 5) ? funken(1080, 250, 60, 92, 0.6, 0.9, 4, 7) : "";
    const drin = win > 1 ? (da > 0 ? ding : "") + akten + (f < 124 ? glas : "") + eck(X0 + 14, 648, B - 28, 14, WEISS, 5) : "";
    return drin + buesch + tuer + (f >= 124 ? glas : "") + nass + puppe(P) + knall;
  }, f => { const u = sanft(f, 58, 18) - sanft(f, 116, 22); return [mische(1, 1.5, u), 960, mische(540, 560, u)]; });
  // Packung „Profil“: Mitte unten (x, y); breit unter 1 dreht sie um die Hochachse, kopf stellt sie auf den Kopf, seite: vorn oder hinten
  const mono = (t, x, y, g) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Space Mono, monospace" font-weight="700" font-size="${g}">${t}</text>`;
  const zettel = (t, y, w) => `<g transform="translate(0 ${y}) rotate(${w})">${eck(-62, -17, 124, 34, WEISS, 4)}${mono(t, 0, 10, 29)}</g>`;
  const packung = (x, y, { breit = 1, kopf = 0, seite = 0, datum = false, name = false } = {}) => `<g transform="translate(${r1(x)} ${r1(y)}) translate(0 -78) rotate(${r1(kopf)}) scale(${Math.max(breit, .06).toFixed(3)} 1) translate(0 78)">${eck(-66, -122, 132, 122, WEISS, 5)}${vieleck([[-66, -122], [66, -122], [44, -146], [-44, -146]], GRUEN, 5)}${eck(-44, -160, 88, 14, WEISS, 5)}${seite ? linie("M-46,-98H46M-46,-80H30M-46,-62H46M-46,-44H12", 4) + eck(18, -32, 32, 20, INK, 0) : mono(TEXTE.packung, 0, -88, 32) + (datum ? zettel(TEXTE.datum, -56, -3) : "") + (name ? zettel(TEXTE.name, -20, 2) : "") + (datum || name ? "" : linie("M-46,-56H46M-46,-36H20", 4))}</g>`;
  const brett = eck(X0 + 14, 648, B - 28, 14, WEISS, 5), nachbarn = dose(X0 + 300, 648, 88, 76) + ordner(X0 + 384, 648, 56, 112) + ordner(X0 + 446, 648, 56, 112);
  // Küche mit Fenster: Dahinter steht nur eine Mauer
  const mauer = [...Array(8)].map((_, i) => `M96,${190 + i * 42}H424` + [...Array(5)].map((_, k) => `M${130 + k * 72 + (i % 2 ? 36 : 0)},${190 + i * 42 - 42}v42`).join("")).join("");
  const kueche = blatt0("p40f-r", zimmer(880) + eck(82, 134, 356, 392, WEISS, 6) + `<clipPath id="p40f-m"><rect x="96" y="148" width="328" height="364"/></clipPath><g clip-path="url(#p40f-m)">${linie(mauer, 3.5)}</g>` + eck(96, 148, 328, 364, "none", 5) + linie("M260,148V512", 9) + eck(62, 526, 396, 20, WEISS, 5) + gestell + innen);
  const PX = X0 + 180, steht = { x: 742, y: 884, m: 1.32, wer: "dutt" };
  const profil = gefilmt(276, kueche, f => {
    const { V, tuer } = tuerBei(104 * sanft(f, 22, 24)), nimmt = sanft(f, 50, 13), holt = sanft(f, 66, 18), hat = f >= 64;
    // drehen: Rückseite, auf den Kopf, wieder nach vorn. Gesucht wird das Datum
    const um = Math.PI * (sanft(f, 98, 14) + sanft(f, 166, 14)), kopf = 180 * (sanft(f, 128, 14) - sanft(f, 150, 12)), heb = 34 * (sanft(f, 98, 10) - sanft(f, 180, 12));
    const cx = mische(PX, steht.x + 84, holt), cy = mische(648, 706, holt) - 40 * Math.sin(Math.PI * holt) - heb, B2 = 62, bild = f < 50 ? "45ruhig" : f < 98 ? "45runter" : f < 166 ? "45zweifel" : f < 200 ? "45sorge" : "45links";
    const P = { ...steht, bild, blick: 45, haelt: hat };
    if (f < 48) P.b = ab_(V(0.9, 0.47), f < 34 ? sanft(f, 8, 12) : 1 - sanft(f, 34, 13));
    else if (!hat) P.b = ab_([PX - 56, 590], nimmt);
    else { P.b = [mische(PX - 56, cx + B2, holt), cy - mische(58, 16, holt)]; P.a = ab_([cx - B2, cy - 16], sanft(f, 70, 12), { haelt: true }); P.vb = P.va = "vorn"; P.davor = packung(cx, cy, { breit: Math.abs(Math.cos(um)), seite: Math.cos(um) < 0, kopf }); }
    // Am Fenster: ein Blick über die Schulter, dann gilt alle Aufmerksamkeit der Mauer
    const schielt = sanft(f, 116, 9) - sanft(f, 136, 7), zehen = sanft(f, 214, 10), Q = { x: 262 - 16 * sanft(f, 150, 14), y: 872, m: 1.2, wer: "wellen", bild: "180" + (schielt > .4 ? "rechts" : "ruhig"), blick: 180 - 62 * schielt, mehr: { huefte: [0, -3.2 * zehen], kopf: { neig: 5 * sanft(f, 150, 14) } } };
    return nachbarn + (hat ? "" : packung(PX, 648)) + brett + tuer + puppe(Q) + puppe(P);
  }, () => [1, 960, 540]);
  const datum = gefilmt(228, kueche, f => {
    const { tuer } = tuerBei(104), weg_ = (ab, y) => { const hin = sanft(f, ab, 16), da = f >= ab + 20, zur = sanft(f, ab + 22, 13); return { hin, da, zur, ort: [mische(steht.x + 90, PX - 60, hin), mische(640, y, hin)] }; };
    const A = weg_(14, 592), C = weg_(66, 628), an = f < 52 ? A : C, traegt = !an.da && f >= (f < 52 ? 6 : 56), P = { ...steht, bild: f < 104 ? "45runter" : "45froh", blick: 45 };
    if (f < 104) { const t = f < 52 ? 1 - A.zur : sanft(f, 54, 8) * (1 - C.zur); P.b = ab_(an.ort, t, { haelt: true }); P.vb = "vorn"; if (traegt) P.davor = `<g transform="translate(${r1(an.ort[0] + 60)} ${r1(an.ort[1])})">${zettel(f < 52 ? TEXTE.datum : TEXTE.name, 0, f < 52 ? -3 : 2)}</g>`; }
    return nachbarn + packung(PX, 648, { datum: A.da, name: C.da }) + brett + tuer + puppe(P);
  }, f => { const u = sanft(f, 112, 26); return [mische(1, 1.7, u), mische(960, 960, u), mische(540, 560, u)]; });
  return [bestand, beschriftet(profil, { profil: "Packung „Profil“", zettel: "Packung „Zettel“" }, { zettel: { packung: "ZETTEL" } }),
    beschriftet(datum, { profil: "Packung „Profil“, Name „Weber“", zettel: "Packung „Zettel“, Name „Ich“" }, { zettel: { packung: "ZETTEL", name: "ICH" } })];
})();

/* ---- 446 Öffner in der Kiste ---- */
const p40Oeffner = (() => {
  const R = "url(#p40g-r)", X0 = 800, X1 = 1470, Y0 = 392, Y1 = 846;
  // Brecheisen: Mitte bei (0, 0), Klaue rechts oben
  const eisen = f => `<path d="M-176,-13H128Q160,-13 160,-42V-62H190V-34Q188,15 134,15H-176L-204,8V-6Z" fill="${f}"${st(6)}/>` + linie("M175,-62v18", 5);
  const nagel = (x, y) => kreis(x, y, 7, WEISS, 4), LATTEN = [[432, 500], [556, 602], [732, 778]];
  const zeichen = (x, y) => eck(x - 104, y - 46, 208, 92, WEISS, 5) + `<g transform="translate(${x - 38} ${y + 6}) scale(.26)"><path d="M-176,-13H128Q160,-13 160,-42V-62H190V-34Q188,15 134,15H-176L-204,8V-6Z" fill="${INK}"/></g>` + linie(`M${x + 24},${y}h22m-10,-10l10,10l-10,10`, 5) + linie(`M${x + 58},${y + 26}v-34h34v34ZM${x + 54},${y - 14}l38,-14`, 5);
  const grund = blatt0("p40g-r", zimmer(858) + bord(90, 470, 270, R) + topfklein(200, 268, 120, 86) + tassen(310, 268, 2) + fenster(1550, 130, 280, 330) + eck(X0, Y0 + 20, X1 - X0, Y1 - Y0 - 20, WEISS, 6) + `<rect x="${X0 + 6}" y="${Y0 + 24}" width="${X1 - X0 - 12}" height="${Y1 - Y0 - 30}" fill="${R}"/>`);
  return effekt(246, grund, f => {
    const T = [40, 58, 74], zug = T.map(q => Math.sin(Math.PI * anteil(f, q, 13))).reduce((a, b) => a + b, 0), RUCK = [170, 188, 206, 230], ruck = RUCK.map((q, i) => f >= q ? Math.sin((f - q) * 1.3) * Math.exp(-(f - q) / 3.2) * (i === 3 ? 0.6 : 1) : 0).reduce((a, b) => a + b, 0);
    const wackel = zug > 0 ? 1.2 * zug * Math.sin(f * 1.9) : ruck * 0.9, liest = f >= 94 && f < 122, sieht = f >= 122, reicht = sanft(f, 134, 14), zieht = sanft(f, 154, 14);
    const zurueck_ = RUCK.map((q, i) => i < 3 ? sanft(f, q + 5, 6) - sanft(f, q + 11, 6) : 0).reduce((a, b) => a + b, 0) - (f > 212 ? 0 : 0), ex = mische(1098, 1060, zieht) + 46 * zurueck_ - 5 * ruck, ey = 680, ew = -14 * (1 - zieht);
    const P = { bild: "L45" + (f < 30 ? "ruhig" : f < 90 ? (zug > 0.2 ? "muehe" : "ernst") : liest ? "zweifel" : f < 140 ? "staunt" : f < 166 ? "froh" : f < 214 ? (zurueck_ > 0.3 ? "ernst" : "muehe") : "sorge"), x: 648 - 14 * zug + 24 * reicht - 12 * sanft(f, 164, 8), y: 868, m: 1.32, dreh: -9 * zug + 20 * reicht - 14 * sanft(f, 164, 8) - 7 * Math.max(0, ruck) };
    const vor_ = [sanft(f, 140, 10), sanft(f, 131, 10)]; P.fa = [612 + 40 * vor_[0], 868 - 14 * Math.sin(Math.PI * vor_[0])]; P.fb = [692 + 36 * vor_[1], 858 - 14 * Math.sin(Math.PI * vor_[1])];
    const oben = sanft(f, 26, 12) - sanft(f, 88, 10), lid = [X0 + 14, Y0 + 26 - 5 * zug], tipp = sanft(f, 98, 8) - sanft(f, 120, 8), hand = [ex - 190, ey + 1];
    P.b = oben > 0 ? ab_([lid[0] + 6, lid[1] + 12], oben) : tipp > 0 ? ab_({ zu: am(P, 128, -262), hand: "zeigen" }, tipp) : reicht > 0 ? ab_([hand[0] + 6, hand[1]], reicht) : undefined; P.a = oben > 0 ? ab_([X0 - 2, Y0 + 118], oben) : undefined;
    const kiste = `<g transform="rotate(${r1(wackel)} ${(X0 + X1) / 2} ${Y1})">` + LATTEN.map(([a, b]) => eck(X0, a, X1 - X0, b - a, WEISS, 6) + linie(`M${X0 + 90},${a + 20}q120,10 240,-2t220,6`, 3) + [X0 + 24, X1 - 24].map(x => nagel(x, a + 18) + nagel(x, b - 18)).join("")).join("") + eck(X0, 806, X1 - X0, Y1 - 806, WEISS, 6) + eck(X0 + 0, Y0 + 30, 50, Y1 - Y0 - 30, WEISS, 6) + eck(X1 - 50, Y0 + 30, 50, Y1 - Y0 - 30, WEISS, 6) + [X0 + 25, X1 - 25].map(x => [466, 580, 756, 826].map(y => nagel(x, y)).join("")).join("") + eck(X0 - 22, Y0 - 5 * zug, X1 - X0 + 44, 40, WEISS, 6) + [0.08, 0.3, 0.5, 0.7, 0.92].map(u => nagel(mische(X0, X1, u), Y0 + 20 - 5 * zug)).join("") + `</g>`;
    const schild = `<g transform="rotate(${r1(wackel)} ${(X0 + X1) / 2} ${Y1})">${zeichen(X0 + 250, 466)}</g>`, drin = `<g transform="translate(${r1(ex)} ${ey}) rotate(${r1(ew)})">${eisen(sieht ? GRUEN : INK)}</g>`;
    const klemm = RUCK.slice(0, 3).some(q => f >= q && f < q + 5) ? funken(X0 + 14, Y0 + 4, 22, 58, 0.62, 0.9, 4, 7) : "", hau = T.some(q => f >= q + 4 && f < q + 10) ? funken(X0 - 10, Y0 + 10, 40, 74, 0.55, 0.8, 4, 6) : "", hell = tipp > 0.6 ? linie(`M${X0 + 126},${540}H${X0 + 374}`, 9) : "";
    const imKasten = reicht > 0.25;
    return (imKasten ? puppe(P) + drin + finger(P, "b") + kiste + `<clipPath id="p40g-kopf"><rect x="0" y="0" width="1920" height="518"/></clipPath><g clip-path="url(#p40g-kopf)">${puppe(P)}</g>` : drin + kiste + puppe(P)) + schild + hell + klemm + hau;
  });
})();

/* ---- 348 Abwasch nach dem Fest ---- */
const p40Abwasch = (() => {
  const R = "url(#p40h-r)";
  const teil = (k, i) => k === 0 ? `<path d="M-92,-26Q-60,6 0,6Q60,6 92,-26Z" fill="${WEISS}"${st(5)}/><ellipse cx="0" cy="-26" rx="92" ry="13" fill="${WEISS}"${st(5)}/>${i % 3 ? `<path d="M-34,-27q12,-10 26,-2t30,0q10,8 -8,10t-34,0q-18,0 -14,-8Z" fill="${R}"${st(3)}/>` : ""}` : k === 1 ? eck(-34, -62, 68, 62, WEISS, 5) + linie("M34,-48h18v28h-18", 6) + linie("M-34,-44H34", 3) : k === 2 ? `<path d="M-84,-56H84Q78,4 30,4H-30Q-78,4 -84,-56Z" fill="${WEISS}"${st(5)}/><path d="M46,-54H81Q74,-8 40,2Q50,-20 46,-54Z" fill="${R}"/>` + eck(-92, -64, 184, 14, WEISS, 5) : vieleck([[-26, 0], [26, 0], [34, -84], [-34, -84]], WEISS, 5) + linie("M-30,-40H30", 4);
  // Berg: Lagen von unten nach oben, dazu die geworfenen Teile
  const LAGE = [[1330, 822, 0], [1530, 826, 2], [1720, 822, 0], [1420, 800, 0], [1640, 798, 1], [1330, 788, 1], [1530, 764, 0], [1720, 790, 2], [1440, 766, 2], [1630, 734, 0], [1540, 732, 3], [1360, 724, 0], [1720, 724, 0], [1450, 700, 0], [1610, 700, 2]];
  const WURF = [[74, 1400, 690, 1], [86, 1530, 672, 0], [96, 1690, 692, 1], [106, 1470, 640, 2], [116, 1600, 632, 0], [126, 1530, 570, 0], [136, 1620, 598, 3], [146, 1480, 572, 1], [156, 1560, 538, 2], [166, 1550, 472, 0], [176, 1520, 440, 1], [186, 1530, 376, 2], [196, 1540, 306, 0], [224, 1552, 268, 1]], FLUG = 20;
  const grund = blatt0("p40h-r", (() => { let d = "", w = ""; const P = u => [mische(-20, 1240, u), 70 + 280 * u * (1 - u)]; for (let i = 0; i < 12; i++) { const a = P((i + 0.18) / 12), b = P((i + 0.82) / 12); w += vieleck([a, b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 54]], WEISS, 4); } for (let i = 0; i <= 20; i++) d += (i ? "L" : "M") + P(i / 20).map(r1); return linie(d, 4) + w; })() + kacheln(1260, 1900, 250, 730, 80) + linie("M1260,730V250H1920", 5) + bord(1400, 1850, 130, R) + tellerhoch(1660, 128, 5) + linie("M1780,700V560q0,-50 -50,-50h-10v36", 16) + linie("M1780,700V560q0,-50 -50,-50h-10v32", 7).replace(INK, WEISS));
  const proto = f => { return `<g transform="translate(560 816) rotate(${r1(1.1 * Math.sin(f * 0.8) * (1 - sanft(f, 60, 14)))})">${eck(-86, -150, 172, 150, INK, 6)}${kreis(-20, -92, 34, WEISS, 5)}${linie(`M-20,-92L${r1(-20 + 26 * Math.cos(f * 0.2))},${r1(-92 + 26 * Math.sin(f * 0.2))}`, 6)}${linie("M0,-150v-50", 6)}${eck(-60, -38, 74, 8, WEISS, 1)}${kreis(0, -208, 13, WEISS, 5)}${eck(-100, -4, 200, 16, WEISS, 5)}</g>`; };
  return effekt(258, grund, f => {
    const F = [{ wer: "dutt", x: 330, ab: 74, los: 94 }, { wer: "vollbart", x: 790, ab: 86, los: 106 }].map((q, j) => {
      const G = MENSCH.gang(f, { von: q.x, bis: -240, y: 950, ab: q.los, g: 4.8, takt: 7, schritt: 23 }), lauf = f >= q.los, P = { wer: q.wer, bild: f < 66 ? "0froh" : "45froh", x: G.x, y: 950, m: 1.2, saat: j + 3 }, frei = sanft(f, 60, 10);
      P.blick = f < q.los - 12 ? wende(f, 60, 9, 0, 45) : wende(f, q.los - 12, 12, 45, -90); if (lauf) P.geht = G;
      else { const fr = MENSCH.freude(f + 9 * j, { blick: 0 }), holt = sanft(f, q.ab - 14, 9), wirft = sanft(f, q.ab - 4, 6), zu = sanft(f, q.ab + 5, 9); if (f < 60) P.mehr = fr; else P.b = zu > 0 ? ab_(am(P, 118, -300), 1 - zu) : punkt(punkt([P.x + 168, 640], am(P, 96, -170), holt), am(P, 118, -300), wirft); if (f >= 60 && f < 70) P.mehr = { ...fr, arme: fr.arme.map(a => ({ von: a, nach: {}, t: frei })) }, P.b = undefined; }
      return [gleite(gleite(P, f, 66, 8, [j ? [-223, -241] : [-228, -266], null]), f, 70, 8, [null, j ? [101, -141] : null]), f >= q.ab - 12 && f < q.ab, G.x < -180];
    });
    const C = { wer: "runde-brille", bild: "45", x: 1130, y: 950, m: 1.2, saat: 6, blick: wende(f, 60, 10, 0, 45) }, nass = sanft(f, 196, 14); C.bild = f < 62 ? "0froh" : "45" + (f < 100 ? "ruhig" : f < 150 ? "staunt" : f < 194 ? "sorge" : f < 236 ? "ernst" : "sorge");
    const reib = f >= 212 ? 14 * Math.sin((f - 212) * 0.5) * (f < 240 ? 1 : Math.exp(-(f - 240) / 4)) : 0; if (f < 70) { const fr = MENSCH.freude(f + 5, { blick: 0 }), u = sanft(f, 60, 10); C.mehr = u > 0 ? { arme: fr.arme.map(a => ({ von: a, nach: {}, t: u })) } : fr; } else C.b = ab_([1250 + reib, 746 - reib * 0.5], nass); Object.assign(C, gleite(C, f, 67, 8, [[-194, -189], null]));
    const wackel = WURF.map(([ab]) => f >= ab + FLUG ? Math.sin((f - ab - FLUG) * 1.2) * Math.exp(-(f - ab - FLUG) / 4) : 0).reduce((a, b) => a + b, 0);
    const berg = LAGE.map(([x, y, k], i) => `<g transform="translate(${x} ${y}) rotate(${r1((zufall(i + 3) - 0.5) * 10)})">${teil(k, i)}</g>`).join("");
    let oben = "", flug = ""; WURF.forEach(([ab, x, y, k], i) => { const u = anteil(f, ab, FLUG), w = (zufall(i + 60) - 0.5) * 14; if (f < ab) return; const von = i === 0 ? [470, 605] : i === 1 ? [932, 605] : [-120, 420 + 60 * zufall(i)]; if (u < 1) flug += `<g transform="translate(${r1(mische(von[0], x, u))} ${r1(mische(von[1], y, u) - 4 * (i < 2 ? 260 : 300) * u * (1 - u) * (y < 560 ? 0.75 : 1))}) rotate(${r1(mische(-380, w, u))})">${teil(k, i)}</g>`; else oben += `<g transform="translate(${r1(x + wackel * (820 - y) * 0.012)} ${y}) rotate(${r1(w + wackel * 1.5)})">${teil(k, i)}</g>`; });
    const konf = f < 80 ? Array.from({ length: 26 }, (_, i) => { const y = ((zufall(i) * 700 + f * (5 + 3 * zufall(i + 9))) % 760) - 20, x = 60 + zufall(i + 31) * 1160 + 14 * Math.sin(f * 0.15 + i); return y > 700 || f > 40 + y * 0.055 ? "" : `<rect x="${r1(x)}" y="${r1(y)}" width="16" height="10" fill="${i % 3 ? WEISS : INK}"${st(3.5)} transform="rotate(${r1(f * 9 + i * 50)} ${r1(x + 8)} ${r1(y + 5)})"/>`; }).join("") : "";
    const H_ = MENSCH.stelle(mensch(C)).haende[1], schwamm = nass > 0 ? `<g transform="translate(${r1(H_[0] + 24)} ${r1(H_[1] + 10)}) rotate(-12)">${eck(-30, -24, 66, 46, GRUEN, 5)}${kreis(-8, -6, 5, WEISS, 3)}${kreis(16, 6, 5, WEISS, 3)}</g>` : "";
    const sicht = F.filter(q => !q[2]), traegt = sicht.map(([P, hat], j) => { if (!hat) return ""; const h = MENSCH.stelle(mensch(P)).haende[1], k = P.wer === "dutt" ? 1 : 0; return `<g transform="translate(${r1(h[0] + 12)} ${r1(h[1] + 4)}) rotate(-12)">${teil(k, 1)}</g>` + finger(P, "b"); }).join("");
    return konf + sicht.map(q => puppe(q[0])).join("") + puppe(C) + platte(752, 878, R) + proto(f) + berg + oben + traegt + (nass > 0 ? ueber(C, 752, "b") + schwamm + finger(C, "b") : "") + flug;
  });
})();

/* ---- 371 Heiße Kartoffel ---- */
const p40Kartoffel = (() => {
  const R = "url(#p40i-r)", mappe = (offen = 0) => vieleck([[-92, 58], [92, 58], [92, -46], [10, -46], [-6, -66], [-92, -66]], WEISS, 6) + eck(-76, -52 - 22 * offen, 152, 70, WEISS, 4) + linie(`M-58,${-34 - 22 * offen}h96M-58,${-18 - 22 * offen}h70`, 4) + vieleck([[-92, 58], [92, 58], [104, -26], [-80, -26]], WEISS, 6) + linie("M-46,8h70M-48,28h48", 5);
  const grund = blatt0("p40i-r", kacheln(0, 1920, 340, 740, 80) + linie("M0,340H1920", 5) + bord(110, 600, 230, R) + topfklein(230, 228, 130, 90) + tassen(340, 228, 3) + eck(780, 60, 360, 190, WEISS, 6) + vieleck([[780, 250], [1140, 250], [1220, 330], [700, 330]], INK, 6) + linie("M820,100h280M820,130h280", 4) + bord(1330, 1820, 230, R) + tellerhoch(1390, 228, 5) + topfklein(1680, 228, 140, 80));
  // Hände je Person: Mitte der Mappe beim Halten
  const X = [430, 960, 1490], HY = 694, WEGE = [[34, 0, 1], [58, 1, 2], [82, 2, 1], [106, 1, 0], [130, 0, 1], [154, 1, 2]], FL = 15, hoehe = 280;
  return effekt(248, grund, f => {
    let ort = [X[0], HY], dreh = 0, bei = 0, flug = false, an = 12; const wo = f < 14 ? punkt([X[0], 800], [X[0], HY], sanft(f, 8, 10)) : [X[0], HY];
    ort = f < 34 ? punkt([X[0], 794], [X[0], HY], sanft(f, 10, 9)) : wo;
    WEGE.forEach(([ab, p, q]) => { if (f < ab) return; const u = anteil(f, ab, FL); if (u < 1) { flug = true; bei = -1; ort = [mische(X[p], X[q], u), HY - 4 * hoehe * u * (1 - u)]; dreh = 360 * u * Math.sign(q - p); } else { flug = false; bei = q; an = ab + FL; ort = [X[q], HY + 26 * Math.sin(Math.PI * anteil(f, ab + FL, 9))]; dreh = 0; } });
    const legt = sanft(f, 184, 16); if (bei === 2 && f >= 169) ort = [X[2] + (f < 184 ? 0 : 0), mische(ort[1], 774, legt)];
    const zitter = bei >= 0 && !(bei === 2 && f >= 169) && f >= 16 ? 6 * Math.sin(f * 2.4) : 0; ort = [ort[0] + zitter, ort[1]];
    const lappen = f >= 122, holt = sanft(f, 104, 12), hat = sanft(f, 116, 12);
    const P = X.map((x, j) => {
      const heiss = bei === j && f >= 14 && !(j === 2 && f >= 169), weg_ = Math.max(...WEGE.filter(q => q[1] === j).map(q => f >= q[0] && f < q[0] + 22 ? 1 - (f - q[0]) / 22 : 0), 0), wartet = WEGE.find(q => q[2] === j && f >= q[0] - 4 && f < q[0] + FL);
      const p = { wer: ["", "dutt", "vollbart"][j], bild: "0" + (heiss ? "muehe" : wartet ? (j === 2 && lappen ? "ruhig" : "staunt") : weg_ > 0 ? "sorge" : j === 2 && f >= 169 ? (f < 200 ? "runter" : "froh") : j === 2 && f >= 92 && f < 130 ? "runter" : f >= 169 ? (j ? "rechts" : f < 230 ? "rechts" : "froh") : bei > j || (flug && ort[0] > x) ? "rechts" : bei >= 0 && bei < j || flug ? "links" : "ruhig"), x, y: 960, m: 1.2 };
      const halt = [[-102, 10], [102, 10]], wedel = weg_ > 0 ? 22 * Math.sin(f * 2.1) * weg_ : 0, L = undefined, Q = undefined;
      if (heiss) { p.a = [ort[0] - 98, ort[1] + 20]; p.b = [ort[0] + 98, ort[1] + 20]; } else if (wartet) { const u = sanft(f, wartet[0] - 4, 12); p.a = ab_([x - 98, HY + 20], u); p.b = ab_([x + 98, HY + 20], u); } else if (weg_ > 0) { const u = Math.min(1, weg_ * 2); p.a = ab_({ zu: [x - 122 + wedel, HY - 60], hand: "offen" }, u); p.b = ab_({ zu: [x + 122 + wedel, HY - 60], hand: "offen" }, u); } else { p.a = L; p.b = Q; }
      if (j === 2) { const lx = 1690, zu = holt - hat; if (f >= 104 && f < 154) { const auf = sanft(f, 120, 14), u = sanft(f, 104, 12); p.b = ab_(punkt([x + 152, 786], [x + 98, HY + 20], auf), u); p.a = ab_(punkt([x + 60, 790], [x - 98, HY + 20], auf), u); } if (f >= 169) { const los = sanft(f, 204, 12); p.a = punkt([ort[0] - 98, ort[1] + 20], [x - 146, 800], los); p.b = punkt([ort[0] + 98, ort[1] + 20], [x + 146, 800], los); } }
      return p;
    });
    const lap = ([x, y], w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${w})">${eck(-38, -38, 76, 76, GRUEN, 5)}${linie("M-38,-12H38M-38,14H38M-12,-38V38M14,-38V38", 3)}${linie("M38,-38q16,-14 20,2t-20,-2", 4)}</g>`;
    const untersetzer = `<ellipse cx="${X[2]}" cy="838" rx="132" ry="22" fill="${WEISS}"${st(5)}/><ellipse cx="${X[2]}" cy="838" rx="84" ry="12" fill="none"${st(4)}/>`, kalt = 1 - sanft(f, 200, 30);
    const M = `<g transform="translate(${r1(ort[0])} ${r1(ort[1])}) rotate(${r1(dreh)})">${mappe(sanft(f, 214, 10))}</g>`, D = dampf(ort[0], ort[1] - 78, f, { n: 2, breit: 216, hoch: 150, w: 6, staerke: kalt < 0.1 ? 0 : kalt }), greift = P.map((p, j) => bei === j && !flug && (j < 2 || f < 206) ? finger(p) : "").join(""), auf_ = f >= 104 && f < 154 || f >= 184 ? ueber(P[2], 752) : "", H2 = MENSCH.stelle(mensch(P[2])).haende;
    const lapp = lappen ? lap(H2[0], 8) + lap(H2[1], -8) : lap([X[2] + 100, 800], 4) + lap([X[2] + 184, 804], -6), au = bei >= 0 && f - an >= 0 && f - an < 7 && bei !== 2 | (bei === 2 && f < 90 && f - an < 7) ? funken(ort[0], ort[1] + 30, 128, 160, 0.06, 0.44, 5, 7) : "";
    return D + P.map(puppe).join("") + platte(752, 878, R) + untersetzer + (lappen ? "" : lapp) + (f < 34 ? ueber(P[0], 752) : "") + M + auf_ + (lappen ? lapp + finger(P[2]) : f >= 104 ? finger(P[2]) : "") + greift;
  });
})();

/* ---- 840, 851 Heiße Liste: ohne Landung und mit Topflappen ----
   Dieselbe Küche wie 371; statt der Akte dampft eine Liste auf einem Klemmbrett */
const heisseListe = id => ({
  R: `url(#${id})`,
  grund: blatt0(id, kacheln(0, 1920, 340, 740, 80) + linie("M0,340H1920", 5) + bord(110, 600, 230, `url(#${id})`) + topfklein(230, 228, 130, 90) + tassen(340, 228, 3) + eck(780, 60, 360, 190, WEISS, 6) + vieleck([[780, 250], [1140, 250], [1220, 330], [700, 330]], INK, 6) + linie("M820,100h280M820,130h280", 4) + bord(1330, 1820, 230, `url(#${id})`) + tellerhoch(1390, 228, 5) + topfklein(1680, 228, 140, 80)),
  brett: ([x, y], w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${eck(-98, -72, 196, 144, WEISS, 6)}${eck(-34, -88, 68, 28, INK, 5)}${[-34, 0, 34].map((q, i) => eck(-74, q - 9, 18, 18, WEISS, 3.5) + linie(`M-42,${q}h${[104, 76, 92][i]}`, 5)).join("")}</g>`
});
const p40Ohne = (() => {
  const L = heisseListe("p40l-r"), X = [430, 960, 1490], HY = 690, T = 96, FL = 15, WER = ["grau", "locs", "halboffen"], RUNDE = [[4, 0, 1], [28, 1, 2], [52, 2, 1], [76, 1, 0]], WEGE = [-T, 0, T].flatMap(z => RUNDE.map(([a, p, q]) => [a + z, p, q]));
  return effekt(T, L.grund, f => {
    let ort = [X[0], HY], dreh = 0, bei = 0, flug = false, an = -99;
    for (const [ab, p, q] of WEGE) { if (f < ab) break; const u = anteil(f, ab, FL); if (u < 1) { flug = true; bei = -1; ort = [mische(X[p], X[q], u), HY - 1120 * u * (1 - u)]; dreh = 360 * u * Math.sign(q - p); } else { flug = false; bei = q; an = ab + FL; ort = [X[q] + 6 * Math.sin(f * 2.4), HY + 26 * Math.sin(Math.PI * anteil(f, an, 9))]; dreh = 0; } }
    const P = X.map((x, j) => {
      const heiss = bei === j, los = WEGE.filter(q => q[1] === j && f >= q[0] && f < q[0] + 22).map(q => 1 - (f - q[0]) / 22)[0] || 0, wartet = WEGE.find(q => q[2] === j && f >= q[0] - 4 && f < q[0] + FL), p = { wer: WER[j], bild: "0" + (heiss ? "muehe" : wartet ? "staunt" : los > .4 ? "sorge" : ort[0] > x ? "rechts" : "links"), x, y: 960, m: 1.2 }, wedel = 22 * Math.sin(f * 2.1) * los;
      if (heiss) { p.a = [ort[0] - 104, ort[1] + 24]; p.b = [ort[0] + 104, ort[1] + 24]; }
      else if (wartet) { const u = sanft(f, wartet[0] - 4, 12); p.a = ab_([x - 104, HY + 24], u); p.b = ab_([x + 104, HY + 24], u); }
      else if (los > 0) { const u = Math.min(1, los * 2); p.a = ab_({ zu: [x - 122 + wedel, HY - 60], hand: "offen" }, u); p.b = ab_({ zu: [x + 122 + wedel, HY - 60], hand: "offen" }, u); }
      return p;
    });
    return dampf(ort[0], ort[1] - 96, f, { n: 2, breit: 190, hoch: 150, w: 6 }) + P.map(puppe).join("") + platte(752, 878, L.R) + L.brett(ort, dreh) + (bei >= 0 ? finger(P[bei]) + (f - an < 7 ? funken(ort[0], ort[1] + 30, 134, 166, 0.06, 0.44, 5, 7) : "") : "");
  });
})();
const p40Lappen = (() => {
  const L = heisseListe("p40m-r"), X = 960, HY = 668, FANG = 58, STEHT = 112, LOS = 124;
  const lappen = ([x, y], w) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${eck(-42, -42, 84, 84, GRUEN, 5)}${linie("M-42,-14H42M-42,14H42M-14,-42V42M14,-42V42", 3.5)}${linie("M42,-42q17,-15 21,2t-21,-2", 5)}</g>`;
  return effekt(190, L.grund, f => {
    // Die Liste kommt im Bogen von links oben, sinkt in die Hände, dann auf den Untersetzer
    const u = anteil(f, 22, FANG - 22), da = f >= FANG, fed = da ? 34 * Math.sin(Math.PI * anteil(f, FANG, 12)) * (1 - anteil(f, FANG, 12) * .4) : 0, senkt = sanft(f, STEHT - 26, 22), ort = da ? [X, mische(HY + fed, 762, senkt)] : [mische(-240, X, u), HY - 1500 * u * (1 - u) + 120 * (1 - u)], dreh = da ? 0 : 540 * (u - 1);
    const heb = sanft(f, 26, 20), los = sanft(f, LOS, 14), fasst = [[ort[0] - 112, ort[1] + 22], [ort[0] + 112, ort[1] + 22]], ruht = [[X - 168, 806], [X + 168, 806]], bereit = [[X - 128, HY + 14], [X + 128, HY + 14]];
    const haende = [0, 1].map(i => f < FANG ? punkt(ruht[i], punkt(bereit[i], [X + (i ? 112 : -112), HY + 22], sanft(f, FANG - 6, 6)), heb) : punkt(fasst[i], ruht[i], los));
    const P = { wer: "halboffen", bild: "0" + (f < 24 ? "ruhig" : f < FANG ? "links" : f < STEHT ? "runter" : f < LOS + 8 ? "runter" : "froh"), x: X, y: 960, m: 1.2, a: haende[0], b: haende[1] }, H2 = MENSCH.stelle(mensch(P)).haende;
    const untersetzer = `<ellipse cx="${X}" cy="840" rx="142" ry="22" fill="${WEISS}"${st(5)}/><ellipse cx="${X}" cy="840" rx="92" ry="12" fill="none"${st(4)}/>`, kalt = 1 - sanft(f, LOS + 4, 36) * .8;
    return dampf(ort[0], ort[1] - 96, f, { n: 2, breit: 190, hoch: 150, w: 6, staerke: kalt }) + puppe(P) + platte(752, 878, L.R) + untersetzer + (f >= 20 ? L.brett(ort, dreh) : "") + ueber(P, 752) + lappen(H2[0], 8) + lappen(H2[1], -8) + finger(P) + (f >= FANG && f < FANG + 7 ? funken(X, ort[1], 170, 206, 0.56, 0.94, 6, 7) : "");
  });
})();

/* ---- 408 Rezept ohne Mengen ---- */
const p40Rezept = (() => {
  const R = "url(#p40j-r)", BODEN_ = 858, TX = [1560, 1790], TY = 226;
  const sack = (x, y, w = 0, s = 1) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)}) scale(${s})">${flaeche("M-52,0Q-66,-70 -40,-124L-50,-150H50L40,-124Q66,-70 52,0Z", WEISS, 6)}${linie("M-40,-124H40", 5)}${linie("M0,-34V-88M0,-52l-14,-12M0,-52l14,-12M0,-70l-14,-12M0,-70l14,-12", 5)}</g>`, ei = (x, y, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${18 * s}" ry="${23 * s}" fill="${WEISS}"${st(5)}/>`;
  const schuessel = (x, y, voll) => (voll ? `<ellipse cx="${x}" cy="${y - 92}" rx="98" ry="26" fill="${WEISS}"${st(5)}/>` : "") + `<path d="M${x - 112},${y - 96}H${x + 112}Q${x + 102},${y} ${x + 48},${y}H${x - 48}Q${x - 102},${y} ${x - 112},${y - 96}Z" fill="${WEISS}"${st(6)}/><path d="M${x + 62},${y - 93}H${x + 108}Q${x + 98},${y - 6} ${x + 50},${y - 4}Q${x + 78},${y - 40} ${x + 62},${y - 93}Z" fill="${R}"/>`;
  const tisch = (a, b) => [a + 26, b - 46].map(x => eck(x, 690, 20, BODEN_ - 690, WEISS, 5)).join("") + eck(a, 664, b - a, 30, WEISS, 6);
  const zettel = g => eck(640, 92, 300, 330, WEISS, 6) + kreis(790, 112, 9, INK, 2) + sack(700, 214, 0, 0.42) + ei(700, 274, 1) + linie("M700,372q-22,-34 0,-48q22,14 0,48M700,372v18", 5) + [184, 274, 356].map(y => eck(770, y - 26, 118, 52, g ? GRUEN : WEISS, 5)).join("");
  const grund = blatt0("p40j-r", zimmer(880, 30, 1890) + bord(80, 480, 300, R) + tassen(120, 298, 3) + topfklein(390, 298, 120, 86) + eck(TX[0] - 34, TY - 34, TX[1] - TX[0] + 68, BODEN_ - TY + 34, WEISS, 6) + eck(TX[0], TY, TX[1] - TX[0], BODEN_ - TY, INK, 6) + eck(1010, 130, 330, 14, WEISS, 5) + [1050, 1130, 1210, 1290].map((x, i) => linie(`M${x},144v${36 + i * 6}`, 5) + (i % 2 ? `<ellipse cx="${x}" cy="${208 + i * 6}" rx="22" ry="30" fill="${WEISS}"${st(5)}/>` : eck(x - 20, 180 + i * 6, 40, 56, WEISS, 5))).join(""));
  return effekt(262, grund, f => {
    // links: eine Prise, rechts: der ganze Sack
    const prise = sanft(f, 34, 10) - sanft(f, 62, 10), gies = sanft(f, 32, 12) - sanft(f, 82, 10), ruehr = f >= 76 && f < 111 ? 1 : 0, ruehrB = sanft(f, 94, 8), klein_ = sanft(f, 110, 14);
    const A = { wer: "dutt", bild: (f < 26 ? "0rechts" : f < 110 ? "0runter" : f < 150 ? "0froh" : f < 206 ? "45staunt" : "45zweifel"), x: 280, y: 886, m: 1.24 }, seite = A.bild[0] === "4";
    const RUE = [418 + 24 * Math.cos(f * 0.6), 548 + 7 * Math.sin(f * 0.6)], OBEN = am(A, 104, -262);
    A.blick = wende(f, 144, 12, 0, 45); A.b = klein_ > 0 ? punkt(RUE, OBEN, klein_) : f >= 68 ? punkt([424, 552], RUE, sanft(f, 68, 8)) : ab_([424, 552], sanft(f, 30, 14)); if (f >= 60 && f < 68) A.b = [424, 552];
    const L = klein_ > 0 ? A.b : ruehr ? A.b : null, loeffel = L && Array.isArray(L) ? (klein_ > 0 ? `<g transform="translate(${r1(L[0])} ${r1(L[1])}) rotate(${r1(mische(-20, 24, klein_))})">${linie("M0,40V-64", 9)}<ellipse cx="0" cy="-88" rx="32" ry="20" fill="${WEISS}"${st(5)}/>${klein_ > 0.9 ? kreis(0, -106, 17, WEISS, 5) : ""}</g>` : linie(`M${r1(L[0])},${r1(L[1] - 40)}L${r1(L[0] + 6)},${r1(L[1] + 40)}`, 9)) : "", krumen = f >= 44 && f < 62 ? [0, 1, 2].map(i => { const u = ((f / 14 + i / 3) % 1); return kreis(426 + i * 7 - 7, mische(572, 606, u), 3.5, INK, 1); }).join("") : "";
    // Kloß rechts: wächst in der Schüssel, fällt vom Tisch, rollt zur Tür und bleibt stecken
    const w1 = sanft(f, 112, 24), w2 = sanft(f, 136, 26), DR = [176, 196, 216, 240], druck = DR.map((q, i) => i < 3 ? Math.sin(Math.PI * anteil(f, q, 14)) : 0).reduce((a, b) => a + b, 0), kr = mische(mische(60, 168, w1), 262, w2), kx = mische(1150, TX[0] - 118, w2) + 16 * druck, ky = w2 <= 0 ? 600 - kr * 0.72 : mische(600 - 168 * 0.72, BODEN_ - kr, w2 < 1 ? 1 - Math.pow(1 - w2, 1.4) : 1) - 40 * Math.sin(Math.PI * w2), sq = 1 - 0.07 * druck, dell = `M${r1(-kr * 0.5)},${r1(-kr * 0.55)}q${r1(kr * 0.16)},-${r1(kr * 0.18)} ${r1(kr * 0.36)},-${r1(kr * 0.2)}`;
    const kloss = f < 112 ? "" : `<g transform="translate(${r1(kx)} ${r1(ky)}) scale(${r1(sq * 1000) / 1000} ${r1(1000 / sq) / 1000}) rotate(${r1(200 * w2)})"><circle r="${r1(kr)}" fill="${WEISS}"${st(7)}/><path d="M${r1(kr * 0.35)},${r1(-kr * 0.9)}A${r1(kr * 0.965)},${r1(kr * 0.965)} 0 0 1 ${r1(kr * 0.1)},${r1(kr * 0.955)}Q${r1(kr * 0.86)},${r1(kr * 0.4)} ${r1(kr * 0.35)},${r1(-kr * 0.9)}Z" fill="${R}" transform="rotate(${r1(-200 * w2)})"/>${linie(dell + `M${r1(-kr * 0.1)},${r1(kr * 0.3)}h${r1(kr * 0.2)}M${r1(kr * 0.2)},${r1(-kr * 0.3)}l${r1(kr * 0.14)},${r1(kr * 0.1)}`, 5)}</g>`;
    const vor = f >= 150, GB = MENSCH.gang(f, { von: 1000, bis: 1072, y: 886, ab: 152, g: 4.96, takt: 11, schritt: 16 }), stemmt = sanft(f, 166, 10) - sanft(f, 232, 10), B = { wer: "vollbart", bild: vor ? (f < 166 ? "45staunt" : f < 236 ? "45muehe" : "45zweifel") : f < 26 ? "0links" : f < 112 ? "0froh" : "0staunt", x: GB.x, y: 886, m: 1.24, blick: f < 200 ? wende(f, 142, 12, 0, 90) : wende(f, 232, 12, 90, 45) }; if (vor && GB.unterwegs) B.geht = GB;
    const wirft = sanft(f, 84, 5) - sanft(f, 90, 5), griffB = punkt(punkt([1160, 500], [1186, 456], gies), [1196, 440], wirft), HB = punkt(griffB, [1150 + 34 * Math.cos(f * 0.7), 556 + 10 * Math.sin(f * 0.7)], ruehrB);
 if (!vor) { B.b = w1 < 1 ? { von: { zu: HB }, nach: { winkel: [122, 26], hand: "offen" }, t: w1 } : { winkel: [122, 26], hand: "offen" }; B.a = ab_({ winkel: [122, 26], hand: "offen" }, w1); if (f >= 142) { B.a = ab_({ winkel: [122, 26], hand: "offen" }, 1 - sanft(f, 140, 10)); B.b = ab_({ winkel: [122, 26], hand: "offen" }, 1 - sanft(f, 140, 10)); } }
    else if (stemmt > 0 || f >= 232) { const hx = kx - kr * sq; B.dreh = (15 + 6 * druck) * stemmt; if (f < 236) { B.a = ab_([hx + 4, ky - 22], stemmt); B.b = ab_([hx + 12, ky - 66], stemmt); } else B.b = [hx + 12, ky - 66]; const zr = [sanft(f, 166, 8), sanft(f, 172, 8)]; B.fa = [1072 - 40 * zr[0], 888]; B.fb = [1072 + 16 * zr[1], 878]; if (f >= 232) { const u = sanft(f, 232, 10); B.fa = [1032 + 6 * u, 888]; B.fb = [1088 + 12 * u, 878]; } }
    Object.assign(B, gleite(gleite(B, f, 147, 7, [[-202, -194], null]), f, 236, 7, [[135, -275], null]));
    const leer = anteil(f, 89, 16), sackB = leer <= 0 ? sack(griffB[0] + mische(48, 76, gies), griffB[1] + mische(66, 30, gies), -118 * gies, 0.9) : sack(mische(1262, 1470, leer), mische(530, 850, leer * leer) - 130 * Math.sin(Math.PI * leer), mische(0, 90, leer), 0.9), strahl = gies > 0.85 ? linie(Array.from({ length: 5 }, (_, i) => `M${1124 + i * 13},${r1(500 + ((f * 9 + i * 23) % 40))}v26`).join(""), 5) : "";
    const presse = DR.slice(0, 3).some(q => f >= q + 3 && f < q + 10) ? funken(TX[0] - 6, 330, 60, 96, 0.5, 0.86, 4, 7) + funken(TX[0] + 60, 800, 50, 84, 0.86, 1.12, 3, 7) : "";
    const pfosten = eck(TX[0] - 34, TY - 34, 34, BODEN_ - TY + 34, WEISS, 6);
    return zettel(f >= 176) + puppe(A) + puppe(B) + tisch(110, 640) + tisch(870, 1380) + sack(168, 664, 0, 0.8) + ei(552, 640) + ei(596, 640) + (leer >= 1 ? sackB : "") + (ruehr && klein_ <= 0 ? loeffel : "") + krumen + schuessel(400, 664, f > 60) + strahl + (w2 <= 0 ? kloss : "") + schuessel(mische(1150, 936, sanft(f, 134, 16)), 664, f > 60 && f < 112) + (leer < 1 ? sackB : "") + (klein_ > 0 ? loeffel : "") + (f > 40 ? finger(A, "b") : "") + (f < 112 ? finger(B, "b") : "") + (w2 > 0 ? kloss : "") + (stemmt > 0.6 ? finger(B) : f >= 232 ? finger(B, "b") : "") + presse;
  });
})();

Object.assign(EFFEKTE, { p40Karte, p40Deckel, p40Torte, p40Glas, p40Socken, p40Kuehl, p40Profil, p40Datum, p40Oeffner, p40Abwasch, p40Kartoffel, p40Rezept, p40DreiDeckel, p40Ruecken, p40Ohne, p40Lappen });
}
