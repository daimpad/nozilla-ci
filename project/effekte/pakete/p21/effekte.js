/* Paket 21: Zeit und Schnitt. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const strich = (w = 3.8) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const linie = (d, w = 4, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${mehr}/>`;
const grund = (id, innen) => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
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
/* Boden einer Szene: das breiteste flache Vieleck der Welt, als Punkte in Weltmaßen; sonst eine Raute in der Bildmitte */
function platteVon(w) {
  const p = [...w.querySelectorAll("polygon")].filter(q => !q.closest("[data-id]") && q.getAttribute("fill") !== "none").map(q => q.getAttribute("points").trim().split(/\s+/).map(t => t.split(",").map(Number))).map(q => { const x = q.map(t => t[0]), y = q.map(t => t[1]); return { q, b: Math.max(...x) - Math.min(...x), h: Math.max(...y) - Math.min(...y) }; })
    .filter(o => o.q.length === 4 && o.b > 500 && o.h > 0.3 * o.b && o.h < 0.62 * o.b).sort((a, b) => b.b - a.b)[0];
  if (p) return p.q;
  const [ox, oy] = versatz(w); return [[960 - ox, 260 - oy], [1700 - ox, 560 - oy], [960 - ox, 860 - oy], [220 - ox, 560 - oy]];
}
const drin = (p, x, y) => { let r = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r; return r; };
/* Fußpunkt eines Dings: Mitte unten */
const fuss = d => { const b = d.getBBox(); return [b.x + b.width / 2, b.y + b.height - Math.min(b.width * 0.25, 30)]; };
const kasten4 = (x, y, b, h, f = WEISS, w = 5) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${f}"${strich(w)}/>`;
const viereck = (p, f = WEISS, w = 5) => `<polygon points="${ecken(p)}" fill="${f}"${strich(w)}/>`;
/* Schlagstriche rund um einen Punkt, wachsen in 8 Bildern */
const schlag = (n, x, y, r = 60, m = 7, von = Math.PI, bis = PI2) => { if (n < 0 || n >= 8) return ""; let d = ""; for (let i = 0; i < m; i++) { const a = von + (bis - von) * i / (m - 1), q = r + n * 8; d += `M${ecken([[x + q * Math.cos(a), y + q * Math.sin(a)]])}L${ecken([[x + (q + 34) * Math.cos(a), y + (q + 34) * Math.sin(a)]])}`; } return linie(d, 6); };
/* Stichwort im Bild (EFFEKTE.md): Space Mono Bold in Versalien, Mitte bei (x, y) */
const wort = (t, x, y, g = 32, fill = INK, mehr = "") => `<text x="${r1(x)}" y="${r1(y + g * 0.35)}" font-family="'Space Mono',monospace" font-weight="700" font-size="${g}" text-anchor="middle" fill="${fill}"${mehr}>${t}</text>`;
/* Regieklappe von vorn, Mitte bei (0, 0), auf = Öffnung in Grad */
function klappe(auf) {
    const st = (n, y, s) => { let g = kasten4(-330, y, 660, 74, WEISS, 7); for (let i = 0; i < n; i++) { const x = -330 + i * 132 + 20; g += `<polygon points="${ecken([[x + (s ? 44 : 0), y], [x + 62 + (s ? 44 : 0), y], [x + 62 + (s ? 0 : 44), y + 74], [x + (s ? 0 : 44), y + 74]])}" fill="${INK}"/>`; } return g; };
    return kasten4(-330, -120, 660, 380, WEISS, 7) + linie("M-280,-40H280M-280,60H280M-280,160H60M-20,-40V60M120,-40V60", 5) + st(5, -194, 0) + `<g transform="rotate(${r1(-auf)} -330 -194)">${st(5, -268, 1)}</g>` + `<circle cx="-300" cy="-194" r="13" fill="${WEISS}"${strich(6)}/>`;
  }

/* Dinge einer Szene, die sich gemeinsam bewegen: Was auf einem anderen steht oder sitzt, gehört dazu. y ist der Fußpunkt. */
function verbaende(w) {
  const alle = [...w.querySelectorAll("[data-id]")], wer = d => ["a", "b", "c"].includes(d.dataset.id), k = new Map(), v = [], box = new Map(alle.map(d => [d, d.getBBox()]));
  alle.forEach((d, i) => {
    const b = box.get(d), mx = b.x + b.width / 2, my = b.y + b.height;
    let t = k.get(d.dataset.id);
    if (!t && !wer(d)) { const u = alle.slice(0, i).reverse().find(x => { const q = box.get(x); return !wer(x) && b.width < q.width && mx > q.x && mx < q.x + q.width && my > q.y && my < q.y + q.height * 0.6; }); if (u) t = k.get(u.dataset.id); }
    if (!t) { t = { d: [], id: d.dataset.id, x0: 1e9, x1: -1e9, y: -1e9, y0: 1e9, wer: wer(d) }; v.push(t); }
    k.set(d.dataset.id, t); t.d.push(d); t.x0 = Math.min(t.x0, b.x); t.x1 = Math.max(t.x1, b.x + b.width); t.y = Math.max(t.y, my); t.y0 = Math.min(t.y0, b.y);
  });
  v.forEach(t => t.x = (t.x0 + t.x1) / 2); return { v, von: id => k.get(id) };
}
const lege = (t, tr) => t.d.forEach(d => d.setAttribute("transform", tr));
const offen = svg => svg.querySelectorAll("g[clip-path]").forEach(g => g.removeAttribute("clip-path"));
const ordnerstapel = (x, y, m, w = 0) => { let g = ""; for (let i = 0; i < m; i++) { const s = Math.sin(w * Math.PI / 180) * i * 30; g += `<g transform="translate(${r1(x + s)} ${r1(y - i * 30)}) rotate(${r1(w)})">${mappe(i)}</g>`; } return g; };
let MUSTER = "";
const mappe = i => kasten4(-66 + (i * 5) % 9 - 4, -30, 132, 30, i % 2 ? `url(#${MUSTER})` : WEISS, 5) + linie(`M${-46 + (i * 5) % 9},-15h30`, 4);

/* >>> Nachbesserung: Hilfen */
const RUND = Math.PI / 180;
/* Tisch von der Seite: Füße auf y, Platte h darüber; er steht zwischen vorderer und hinterer Kante der Standfläche */
const tischFlach = (x0, x1, y, h, w = 5) => [x0 + 16, x1 - 34].map(x => kasten4(x, y - h + 20, 18, h - 20, WEISS, w)).join("") + kasten4(x0 + 34, y - h + 20, x1 - x0 - 68, 22, WEISS, w - 1.5) + kasten4(x0, y - h, x1 - x0, 22, WEISS, w);
/* Figur mit Augenmerk: Lidschlag dazu, wenn nichts anderes gesagt ist */
const M = (f, p) => MENSCH.stelle({ lid: MENSCH.lid(f, 2), ...p });
/* Wechsel zwischen zwei Haltungen über eine Drehung hinweg: Die Hände gehen auf gerader Bahn, die Füße setzen nacheinander um ("@@": nur Maß, wird nicht gezeichnet) */
function wechsel(a, b, g, t) {
  if (t <= 0) return a; if (t >= 1) return b;
  const A = MENSCH.stelle({ ...a, g, ding: "@@" }), B = MENSCH.stelle({ ...b, g, ding: "@@" }), nun = MENSCH.misch(a, b, t), arme = b.arme || [];
  return { ...nun, arme: [0, 1].map(i => ({ zu: [mische(A.haende[i][0], B.haende[i][0], t), mische(A.haende[i][1], B.haende[i][1], t)], hand: (arme[i] || {}).hand || "locker" })),
    beine: [0, 1].map(i => { const u = sanft(klemme(t * 2 - i)); return { fuss: [mische(A.fuesse[i][0], B.fuesse[i][0], u), mische(A.fuesse[i][1], B.fuesse[i][1], u) - 5 * g * Math.sin(Math.PI * u)], winkel: 0 }; }) };
}
/* <<< */

/* ---- 154 Nachbilder ------------------------------------------------------ */
const nachbild = {
  n: 170, vorlage: { bild: "p21-platz", motiv: "a" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p21n"); offen(svg);
    const w = weltIn(svg), d = this.d = viele(svg, o.motiv), b = d.map(x => x.getBBox()), p = platteVon(w), x0 = Math.min(...b.map(q => q.x)), x1 = Math.max(...b.map(q => q.x + q.width)), y1 = Math.max(...b.map(q => q.y + q.height)), y0 = Math.min(...b.map(q => q.y)), [ox, oy] = versatz(w);
    const mx = (x0 + x1) / 2, re = 1860 - ox - (x1 - x0) / 2, li = 60 - ox + (x1 - x0) / 2; this.h = Math.min(300, Math.max(70, y0 + oy - 30));
    // Sprung zur freieren Seite, waagerecht im Bild
    const pr = Math.max(...p.map(q => q[0])), pl = Math.min(...p.map(q => q[0])); this.x = pr - mx > mx - pl ? Math.min(0.72 * (pr - mx), re - mx, 760) : -Math.min(0.72 * (mx - pl), mx - li, 760);
    // Umrisse: dieselbe Zeichnung ohne Flächen, je älter desto dünner
    this.k = Array.from({ length: 7 }, (_, i) => { const g = neu(w, d.map(q => q.outerHTML).join(""), d[0]); g.querySelectorAll("[fill]").forEach(e => { if (e.getAttribute("fill") !== "none") e.setAttribute("fill", "none"); }); g.querySelectorAll("[data-id]").forEach(e => e.removeAttribute("data-id")); return g; });
  },
  ort(f) { const t = klemme(f / 44), u = mische(t, sanft(t), 0.35); return [this.x * u, -4 * this.h * u * (1 - u)]; },
  zeige(f) {
    // hin, warten bis die Bilder nacheinander aufgeholt haben, zurück
    const hin = f < 88, s = hin ? f - 14 : f - 94, um = q => { const [x, y] = this.ort(q); return hin ? [x, y] : [this.x - x, y]; }, [x, y] = um(s), nach = s - 44, st = nach > 0 && nach < 9 ? 1 - 0.09 * Math.sin(Math.PI * nach / 9) : 1;
    const b = this.b ??= (() => { const q = this.d[this.d.length - 1].getBBox(); return q.y + q.height; })(), t = (x, y, s = 1) => Math.abs(x) + Math.abs(y) < 0.05 && s === 1 ? "" : `translate(${r1(x)} ${r1(y + b * (1 - s))}) scale(1 ${s.toFixed(3)})`;
    this.d.forEach(d => d.setAttribute("transform", t(x, y, st)));
    this.k.forEach((g, i) => { const ab = i * 6.3, da = s > ab + 3 && s < 48 + i * 3.4; g.style.display = da ? "" : "none"; const [kx, ky] = um(ab); g.setAttribute("transform", t(kx, ky)); });
  }
};

/* ---- 155 Zeitschleife ----------------------------------------------------- */
const schleife = {
  n: 288,
  baue(svg) {
    const Y = 880;
    svg.innerHTML = grund("p21-r-schleife", NATUR.platte(70, 1850, Y, { tiefe: 70 }) + "<g></g>" + tischFlach(1430, 1760, Y - 8, 190) + `<path d="M1560,682C1530,640 1540,600 1572,590V566H1618V590C1650,600 1660,640 1630,682Z" fill="${WEISS}"${strich(5)}/>` + linie("M1595,566C1590,520 1560,500 1540,470M1595,566C1598,520 1620,490 1650,470M1595,540C1594,500 1596,470 1598,440", 3.5) + [[1534, 460], [1656, 460], [1598, 428]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="21" fill="${WEISS}"${strich(4)}/><circle cx="${x}" cy="${y}" r="6"/>`).join("") + "<g></g><g></g>");
    [this.a, this.z] = [...svg.children].slice(-2); this.b = svg.children[4];
  },
  bild: w => `<g transform="rotate(${r1(w)} 1060 296)">${linie("M1060,296L930,364M1060,296L1190,364", 4)}<circle cx="1060" cy="296" r="8"/>${kasten4(900, 364, 320, 262, WEISS, 7)}${kasten4(930, 394, 260, 202, PAPIER, 3.5)}<path d="M932,594C960,534 990,474 1012,470S1050,534 1066,546S1110,486 1128,492S1172,554 1188,594Z" fill="url(#p21-r-schleife)"${strich(3.5)}/><circle cx="1140" cy="436" r="17" fill="${WEISS}"${strich(3.5)}/></g>`,
  zeige(f) {
    // dreimal derselbe Gang mit dem langen Brett: Zweimal stößt es an das Bild, beim dritten Mal bleibt die Figur vorher stehen und senkt es
    const L = 66, r = Math.min(Math.floor(f / L), 2), t = f - r * L, g = 3.5, Y = 880, TAKT = 9, letzte = r === 2, S = 20 * g;
    let q = MENSCH.gang(t + 3 * TAKT, { von: 90, bis: letzte ? 90 + 6 * S : 90 + 24 * S, y: Y, g, takt: TAKT, schritt: 20 }), kipp = -12, mehr = {}, w = 0;
    if (letzte) {
      const steht = klemme((t - 36) / 10), senk = sanft(klemme((t - 62) / 16));
      if (t >= 78) q = MENSCH.gang(t - 78, { von: 90 + 6 * S, bis: 90 + 13 * S, y: Y, g, takt: TAKT, schritt: 20 });
      kipp = -12 + 18 * senk - (t < 78 ? 1.6 * Math.exp(-klemme((t - 36) / 8, 0, 9)) * Math.sin(klemme(t - 36, 0, 99) * 0.7) : 0);
      const wach = sanft(steht), weiter = sanft(klemme((t - 82) / 10));
      mehr = { kopf: { neig: -11 * wach * (1 - weiter) }, augen: t > 40 && t < 62 ? "gross" : t > 122 ? "froh" : "punkt", brauen: t > 40 && t < 80 ? "hoch" : "keine", seh: [0, -0.7 * wach * (1 - weiter)], mund: t > 40 && t < 62 ? "o" : "laecheln", lid: t > 36 && t < 80 ? 0 : MENSCH.lid(f, 2) };
    } else {
      const k = t - 41; w = k > 0 ? -7 * (1 - Math.exp(-k / 9)) - 13 * Math.exp(-k / 9) * Math.sin(k * 0.52) : 0; if (k > 0) kipp += 3 * Math.exp(-k / 5) * Math.cos(k * 0.8);
      mehr = k > 2 ? { brauen: "hoch", augen: "gross", mund: "o", lid: 0 } : {};
    }
    // Das Brett liegt auf der nahen Schulter, die nahe Hand hält es davor fest
    const s0 = MENSCH.stelle({ ...q, g }).schulter[0], ort = [s0[0] + 4, s0[1] - 15], c = Math.cos(kipp * RUND), s = Math.sin(kipp * RUND), auf = (a, b) => [ort[0] + a * c - b * s, ort[1] + a * s + b * c];
    const brett = viereck([auf(-330, -13), auf(330, -13), auf(330, 13), auf(-330, 13)], WEISS, 5) + linie(`M${ecken([auf(-300, -2)])}L${ecken([auf(-120, 1)])}M${ecken([auf(120, 2)])}L${ecken([auf(290, -3)])}`, 3);
    const p = M(f, { ...q, g, ...mehr, arme: [{ zu: auf(66, 6), hand: "faust" }, q.arme[1]], ding: brett });
    this.b.innerHTML = this.bild(w); const [ex, ey] = auf(330, -13);
    this.a.innerHTML = p.svg + (letzte ? "" : schlag(t - 41, 905, 606, 46, 5, Math.PI * 0.75, Math.PI * 1.6));
    // drei Marken oben zählen mit
    let z = ""; for (let i = 0; i < 3; i++) z += kasten4(80 + i * 66, 70, 44, 44, i <= r ? INK : WEISS, 5); this.z.innerHTML = z;
  }
};

/* ---- 156 Zwei Geschwindigkeiten ------------------------------------------- */
const tempo = {
  n: 256,
  baue(svg) {
    const raum = NATUR.platte(40, 920, 870, { tiefe: 60 }) + "<g></g>" + tischFlach(30, 176, 862, 140) + tischFlach(700, 926, 862, 180) + "<g></g>";
    svg.innerHTML = grund("p21-r-tempo", `<clipPath id="p21-l"><rect width="960" height="${H}"/></clipPath><g clip-path="url(#p21-l)">${raum}</g><g transform="translate(960 0)"><g clip-path="url(#p21-l)">${raum}</g></g>` + linie(`M960,-10V${H + 10}`, 8));
    this.s = [svg.querySelectorAll("g[clip-path]")[0], svg.querySelectorAll("g[clip-path]")[1]].map(g => [...g.children].filter(e => e.tagName === "g"));
  },
  uhr(t) {
    const st = (a, l, w) => linie(`M480,236L${ecken([[480 + l * Math.sin(a), 236 - l * Math.cos(a)]])}`, w);
    return kasten4(360, 116, 240, 240, WEISS, 6) + Array.from({ length: 12 }, (_, i) => { const a = i * PI2 / 12, l = i % 3 ? 90 : 80; return linie(`M${ecken([[480 + 102 * Math.sin(a), 236 - 102 * Math.cos(a)]])}L${ecken([[480 + l * Math.sin(a), 236 - l * Math.cos(a)]])}`, i % 3 ? 3 : 6); }).join("") + st(t * PI2 / 12 + PI2 * 0.75, 52, 10) + st(t * PI2, 82, 7) + `<circle cx="480" cy="236" r="8"/>`;
  },
  haelfte(g, f, o) {
    // Eine Runde: mit der Mappe zum Tisch, ablegen, leer zurück, die nächste nehmen
    const { takt, schritt, lauf, runden, vorrat, stunden } = o, G = 3.5, Y = 870, A = 262, B = 640, wegN = MENSCH.gang(0, { von: A, bis: B, y: Y, g: G, takt, schritt, lauf }).dauer, LEG = o.leg, R = 2 * (wegN + LEG), r = Math.min(Math.floor(Math.max(f, 0) / R), runden), t = Math.max(f, 0) - r * R, fertig = r >= runden;
    const oben = n => 682 - 28 * n - 15, quelle = n => 722 - 28 * n - 15, trag = (q, s) => [q.x + s * 36 * G, q.y + (q.huefte[1] - 45) * G];
    // Vor dem Tisch hebt sie die Mappe über den Stapel, dann legt sie von oben ab
    const hoch = ([x, y]) => [x, mische(y, Math.min(y, oben(r) - 16), sanft(klemme((x - 500) / 190)))];
    let q, w = 1, dr = null, rueck = null, mitte = null, abgelegt = r, noch = vorrat - r - 1, arme, mehr = {};
    if (!fertig && t < wegN) { q = MENSCH.gang(t, { von: A, bis: B, y: Y, g: G, takt, schritt, lauf }); mitte = hoch(trag(q, 1)); }
    else if (!fertig && t < wegN + LEG) { // ablegen, loslassen, umdrehen
      q = MENSCH.gang(999, { von: A, bis: B, y: Y, g: G, takt, schritt, lauf }); const u = (t - wegN) / LEG, v = klemme(u / 0.5), a = hoch(trag(q, 1)), z = [786 + (r * 7) % 11 - 5, oben(r)], d = sanft(klemme((u - 0.55) / 0.45));
      if (u < 0.55) mitte = [mische(a[0], z[0], sanft(v)), mische(a[1], z[1], sanft(v))]; else { abgelegt++; rueck = [z[0], z[1]]; w = 1 - klemme((u - 0.5) / 0.4); }
      q = { ...q, lehne: 14 * Math.sin(Math.PI * klemme(u / 0.8)) + 4 * (1 - d), blick: 90 - 180 * d }; }
    else if (!fertig && t < 2 * wegN + LEG) { q = MENSCH.gang(t - wegN - LEG, { von: B, bis: A, y: Y, g: G, takt, schritt, lauf }); abgelegt++; }
    else if (!fertig) { // greifen, heben, umdrehen
      q = MENSCH.gang(999, { von: B, bis: A, y: Y, g: G, takt, schritt, lauf }); abgelegt++; const u = (t - 2 * wegN - LEG) / LEG;
      if (noch > 0) { const d = sanft(klemme((u - 0.6) / 0.4)), v = klemme((u - 0.35) / 0.35), a = [mische(trag(q, -1)[0], trag(q, 1)[0], d), trag(q, 1)[1]], z = [102, quelle(noch - 1)]; noch--; w = klemme((u + 0.06) / 0.4); mitte = [mische(z[0], a[0], sanft(v)), mische(z[1], a[1], sanft(v)) - 30 * Math.sin(Math.PI * v)]; dr = d; q = { ...q, blick: 270 + 180 * d }; } }
    else { const e = MENSCH.gang(999, { von: B, bis: A, y: Y, g: G, takt, schritt, lauf }); q = wechsel(e, { x: e.x, y: Y, blick: 0, huefte: [0, 0], beine: [], arme: [] }, G, sanft(klemme((f - runden * R + 1) / 10))); noch = 0; mehr = { augen: "froh", mund: "froh" }; }
    // Beide Hände fassen die Mappe von unten; sie liegt vor dem Körper und unter der nahen Hand
    const s = dr !== null ? 2 * dr - 1 : q.blick === 270 ? -1 : 1, nr = r % 2, fasst = mitte || rueck, arm = i => ({ von: (q.arme || [])[i] || {}, nach: { zu: [fasst[0] + -s * (i ? 30 : 56), fasst[1] + (i ? 12 : 6)] }, t: sanft(w) }), haltend = rueck ? { arme: [arm(0), arm(1)] } : mitte ? { arme: [arm(0), arm(1)], ding: `<g transform="translate(${r1(mitte[0])} ${r1(mitte[1] + 15)}) scale(.94)">${mappe(t >= wegN + LEG ? r + 1 : r)}</g>` } : {};
    g[0].innerHTML = this.uhr(stunden * f / 240);
    g[1].innerHTML = Array.from({ length: Math.max(noch, 0) }, (_, i) => `<g transform="translate(102 ${722 - i * 28}) scale(.94)">${mappe(vorrat - 1 - i)}</g>`).join("") + Array.from({ length: abgelegt }, (_, i) => `<g transform="translate(${786 + (i * 7) % 11 - 5} ${682 - i * 28}) scale(.94)">${mappe(i)}</g>`).join("") + MENSCH.zeichne({ ...q, g: G, lid: MENSCH.lid(f, lauf ? 1 : 5), ...mehr, ...haltend });
  },
  zeige(f) {
    MUSTER = "p21-r-tempo";
    this.haelfte(this.s[0], f - 6, { takt: 5, schritt: 30, lauf: true, leg: 14, runden: 3, vorrat: 3, stunden: 8 });
    this.haelfte(this.s[1], f - 6, { takt: 17, schritt: 17, lauf: false, leg: 22, runden: 3, vorrat: 3, stunden: 0.55 });
  }
};

/* ---- 208 Neues Leben -------------------------------------------------------- */
const leben = {
  n: 285,
  baue(svg) {
    svg.innerHTML = grund("p21-r-leben", `<g></g><g></g><path d="M-10,720H820V1090H-10Z" fill="${WEISS}"${strich(6)}/><path d="M1130,720H1930V1090H1130Z" fill="${WEISS}"${strich(6)}/>${linie("M-10,760H820M1130,760H1930", 3.5)}${Array.from({ length: 16 }, (_, i) => linie(i < 7 ? `M${i * 118 + 40},720v40` : `M${1130 + (i - 7) * 118 + 60},720v40`, 3.5)).join("")}<g></g><g></g>`);
    this.a = svg.children[2]; this.h = svg.children[3]; [this.v, this.w] = [...svg.children].slice(-2);
  },
  kopf: (x, y, da) => `<circle cx="${x}" cy="${y}" r="27" fill="${WEISS}"${strich(5)}/>` + (da ? linie(`M${x - 9},${y - 5}h.1M${x + 9},${y - 5}h.1`, 8) + linie(`M${x - 11},${y + 8}q11,10 22,0`, 4) : linie(`M${x - 13},${y - 13}l26,26M${x + 13},${y - 13}l-26,26`, 5)),
  zeige(f) {
    const g = 3.4, R = 92, zwei = f >= R + 8, Y = 722, o = { y: Y, g, takt: 7, schritt: 24 }, S = 24 * g; let a = "", v = "", dahinter = false;
    if (!zwei) {
      // erster Versuch: loslaufen, über der Lücke rudern, fallen
      const t = f - 8, L = 7 * S, q = MENSCH.gang(t, { von: 215, bis: 215 + L, ...o }), k = t - q.dauer, x = q.x;
      if (k < 0) a = M(f, { ...q, g }).svg;
      else {
        const F = 11, fall = Math.max(k - F, 0), y = Y + 0.95 * fall * fall, ru = k * 0.5, kipp = 6 + 10 * sanft(klemme(k / F)) + fall * 1.6;
        const rudert = { x: x + 4 * fall, y, blick: 90, lehne: kipp, huefte: [k < F ? 5 * sanft(k / F) : 0, 0], augen: "gross", brauen: "weit", mund: "staunen", lid: 0, arme: [{ winkel: [95 + 60 * Math.sin(ru), 14], hand: "offen" }, { winkel: [-70 + 45 * Math.sin(ru + 1), 14], hand: "offen" }], beine: fall ? [{ winkel: [38 + 14 * Math.sin(k), 40], fusswinkel: 20 }, { winkel: [-12 - 14 * Math.sin(k), 46], fusswinkel: 30 }] : [] }; a = M(f, { ...(fall ? rudert : wechsel({ ...q, blick: 90 }, rudert, g, sanft(klemme((k + 1) / 8)))), g }).svg; dahinter = fall > 0;
      }
    } else {
      // zweiter Versuch: erst das Brett über die Lücke legen, dann hinübergehen
      const t = f - R - 8, K = 30, W0 = 62, k = klemme((t - K) / 15), l = t - K - 15, w0 = 6, wk = w0 + (90 - w0) * k * k - (l > 0 ? 5 * Math.exp(-l / 4) * Math.abs(Math.sin(l * 0.6)) : 0), dr = [772, Y], X = 700;
      const auf = r => [dr[0] + r * Math.sin(wk * RUND), dr[1] - r * Math.cos(wk * RUND)];
      v = `<g transform="translate(${dr}) rotate(${r1(wk)})">${kasten4(-24, -396, 24, 396, "url(#p21-r-leben)", 5)}</g>` + schlag(l, 1160, Y - 10, 40, 6);
      if (t < W0) {
        // schon am Brett: beide Hände schieben, bis es kippt, dann schaut die Figur ihm nach
        const greift = klemme((t - 6) / 10), zur = klemme((t - W0 + 11) / 10), los = klemme((t - K - 4) / 9), hand = r => { const p = auf(r); return [p[0] - 26 * Math.cos(wk * RUND), p[1] - 26 * Math.sin(wk * RUND)]; }, ruht = { x: X - 28, y: Y, blick: 90 }, schiebt = { x: X - 28, y: Y, blick: 90, lehne: 4 + 11 * k, arme: [{ zu: hand(178), hand: "offen" }, { zu: hand(206), hand: "offen" }] };
        a = M(f, { ...(zur > 0 ? MENSCH.misch({ ...ruht, lehne: 6, arme: [{ winkel: [70, 14], hand: "offen" }, { winkel: [84, 10], hand: "offen" }] }, { ...ruht, lehne: 0, arme: [{ winkel: [-4, 18] }, { winkel: [-4, 18] }] }, sanft(zur)) : los > 0 ? MENSCH.misch(schiebt, { ...ruht, lehne: 6, arme: [{ winkel: [70, 14], hand: "offen" }, { winkel: [84, 10], hand: "offen" }] }, sanft(los)) : MENSCH.misch(ruht, schiebt, sanft(greift))), g, seh: [0.3, 0], mund: l > 2 ? "froh" : "laecheln" }).svg;
      } else {
        const q = MENSCH.gang(t - W0, { von: X - 28, bis: 1530, ...o }), n = t - W0 - q.dauer, hoch = x => -26 * sanft(klemme((x - 762) / 40)) * (1 - sanft(klemme((x - 1150) / 40)));
        // auf dem Brett liegen die Füße um seine Dicke höher
        q.y += hoch(q.x); q.beine = q.beine.map(b => ({ ...b, fuss: [b.fuss[0], b.fuss[1] + hoch(b.fuss[0])] }));
        a = M(f, n < 0 ? { ...q, g } : { ...wechsel({ ...q, blick: 90 }, { x: q.x, y: Y, blick: 0, ...MENSCH.freude(Math.min(n, 60)) }, g, sanft(klemme(n / 12))), g, augen: "froh", mund: "froh" }).svg;
      }
    }
    const gr = zwei && f >= R + 8 + 62 + MENSCH.gang(0, { von: 672, bis: 1530, ...o }).dauer - 6;
    this.a.innerHTML = `<rect x="820" y="720" width="310" height="370" fill="${INK}"/>` + linie("M1720,720V400", 9) + `<path d="M1720,404C1770,392 1806,430 1862,414V506C1806,522 1770,484 1720,498Z" fill="${gr ? GRUEN : WEISS}"${strich(6)}/>` + (dahinter ? a : ""); this.h.innerHTML = ""; this.v.innerHTML = v + (dahinter ? "" : a);
    let k = ""; for (let i = 0; i < 3; i++) k += this.kopf(90 + i * 74, 90, !(i === 2 && f >= 88));
    // der Raum setzt sich zurück: Streifen klappen zu und wieder auf
    let s = ""; for (let i = 0; i < 12; i++) { const u = klemme((f - R - 1 - i * 0.35) / 6), z = klemme((f - R - 9 - i * 0.35) / 6), b = 160 * (sanft(u) - sanft(z)); if (b > 1) s += kasten4(i * 160 + 80 - b / 2, -10, b, H + 20, i % 2 ? "url(#p21-r-leben)" : WEISS, 4); }
    this.w.innerHTML = k + s;
  }
};

/* ---- 211 Regieklappe -------------------------------------------------------- */
const klappenwechsel = {
  n: 300,
  baue(svg) { svg.innerHTML = grund("p21-r-klappenwechsel", NATUR.platte(90, 1830, 890, { tiefe: 70 }) + tischFlach(1240, 1580, 882, 200) + "<g></g><g></g>"); [this.a, this.k] = [...svg.children].slice(-2); },
  /* Stapel, der auf dem Kopf liegt: p die Figur, neig je Mappe, versatz wächst mit der Höhe */
  stapel(p, n, w, schub) { const a = p.kopfwinkel, G = 3.9 * 15.5 + 1; let s = "", o = [p.kopf[0] + Math.sin(a * RUND) * G, p.kopf[1] - Math.cos(a * RUND) * G], aus = []; for (let i = 0; i < n; i++) { const wi = a + w * (0.35 + 0.65 * i / n); aus.push([o[0] + schub * i * i, o[1], wi]); s += `<g transform="translate(${r1(o[0] + schub * i * i)} ${r1(o[1])}) rotate(${r1(wi)})">${mappe(i)}</g>`; o = [o[0] + Math.sin(wi * RUND) * 30, o[1] - Math.cos(wi * RUND) * 30]; } return { svg: s, orte: aus }; },
  zeige(f) {
    MUSTER = "p21-r-klappenwechsel";
    const K = 110, S = K + 14, g = 3.9, Y = 890, TAKT = 7, zwei = f >= S, balance = (q, t) => ({ ...q, arme: [{ winkel: [-58 + 9 * Math.sin(t * 0.45), 16] , hand: "offen" }, { winkel: [66 + 9 * Math.sin(t * 0.45 + 1), 14], hand: "offen" }] }), o = { y: Y, g, takt: TAKT, schritt: 21 };
    let a = "";
    if (!zwei) {
      // erster Verlauf: zu viele Mappen, der Turm schwankt, neigt sich und fällt
      const F = 56, q = MENSCH.gang(f - 6, { von: 250, bis: 250 + 6 * 21 * g, ...o }), t = f - F, kipp = klemme((f - 42) / (F - 42)), turm = { w: (4 + 3 * klemme(f / 40)) * Math.sin(f * 0.22) * klemme(f / 14) * (1 - kipp) + 15 * kipp * kipp, schub: 1.15 * kipp * kipp };
      if (t < 0) { const p = M(f, { ...balance(q, f), g, kopf: { neig: -1.5 * Math.sin(f * 0.22) }, augen: f > 40 ? "gross" : "punkt", mund: f > 40 ? "welle" : "laecheln", seh: [0, f > 40 ? -0.8 : -0.3] }); a = p.svg + this.stapel(p, 9, turm.w, turm.schub).svg; }
      else {
        const vor = MENSCH.stelle({ ...MENSCH.gang(F - 6, { von: 250, bis: 250 + 6 * 21 * g, ...o }), g, ding: "@@" }), st = this.stapel(vor, 9, 15, 1.15).orte, wendet = sanft(klemme((t - 20) / 12)), zuckt = { x: q.x, y: Y, blick: 0, arme: [{ winkel: [38, 88], hand: "offen" }, { winkel: [38, 88], hand: "offen" }], kopf: { neig: 7 } }, greift = { ...q, beine: [], arme: [{ winkel: [104, 20], hand: "offen" }, { winkel: [118, 16], hand: "offen" }], lehne: 7 };
        a = M(f, { ...wechsel({ ...MENSCH.misch(balance(q, F), greift, sanft(klemme(t / 8))), blick: 90, beine: [] }, { ...zuckt, beine: [] }, g, wendet), x: q.x, y: Y, g, augen: t < 26 ? "gross" : "punkt", brauen: t < 26 ? "weit" : "sorge", mund: t < 26 ? "staunen" : "schief", lid: t < 26 ? 0 : MENSCH.lid(f, 2) }).svg;
        for (let i = 0; i < 9; i++) {
          // Wurf je Mappe: oben schneller als unten, fällt, federt einmal, liegt flach
          const n = Math.max(t - (8 - i) * 0.6, 0), [x0, y0, w0] = st[i], vx = 5 + i * 2.1, vy = -1.5 - i * 0.25, ziel = Y - 6 + (i * 7) % 22 - (i % 3 === 2 ? 30 : 0), G = 1.35, T = (-vy + Math.sqrt(vy * vy + 2 * G * Math.max(ziel - y0, 1))) / G, l = n - T, y = l < 0 ? y0 + vy * n + G * n * n / 2 : ziel - (l < 9 ? 20 * Math.sin(Math.PI * l / 9) : 0), x = x0 + vx * Math.min(n, T) + (l > 0 ? vx * 1.3 * (1 - Math.exp(-l / 6)) : 0), ruhe = ((i * 5) % 7 - 3) * 1.6, w = l < 0 ? mische(w0, [360, 180, 540, 180, 360][i % 5] + ruhe - 14, n / T) : ruhe - 14 * Math.exp(-l / 5);
          a += `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${mappe(i)}</g>`;
        }
      }
    } else {
      // zweiter Verlauf: drei Mappen, sie kommen an und wandern mit beiden Händen auf den Tisch
      const t = f - S - 8, X = 250 + 11 * 21 * g, q = MENSCH.gang(t, { von: 250, bis: X, ...o }), n = t - q.dauer, p0 = M(f, { ...balance(q, t), g, kopf: { neig: n < 0 ? -1.2 * Math.sin(t * 0.22) : 0 } });
      if (n < 0) a = p0.svg + this.stapel(p0, 3, 2.2 * Math.sin(t * 0.22) * klemme(t / 14), 0).svg;
      else {
        const kopf = [p0.kopf[0], p0.kopf[1] - 3.9 * 15.5 - 1], ziel = [1338, 682], heb = klemme(n / 9), v = klemme((n - 9) / 20), u = sanft(v), m = [mische(kopf[0], ziel[0], u), mische(kopf[1], ziel[1], u) - 60 * Math.sin(Math.PI * Math.min(u * 1.2, 1)) * (v < 1 ? 1 : 0)], frei = sanft(klemme((n - 31) / 14));
        const fasst = { x: q.x, y: Y, blick: 90, lehne: 13 * u, arme: [{ zu: [m[0] - mische(34, 62, u), m[1] - 12] }, { zu: [m[0] + mische(30, -40, u), m[1] - mische(12, 34, u)] }] }, stapel = `<g transform="translate(${r1(m[0])} ${r1(m[1])})">${[0, 1, 2].map(i => `<g transform="translate(0 ${-30 * i})">${mappe(i)}</g>`).join("")}</g>`;
        const froh = { x: q.x, y: Y, blick: 0, ...MENSCH.freude(Math.min(n, 60)) }, halt = MENSCH.misch({ ...balance(q, t), x: q.x, y: Y, beine: [] }, fasst, sanft(heb));
        a = frei > 0 ? stapel + M(f, { ...wechsel(fasst, froh, g, frei), g, augen: "froh", mund: "froh" }).svg : M(f, { ...halt, beine: [], g, ding: stapel }).svg;
      }
    }
    this.a.innerHTML = a;
    const rein = haus(anteil(f, K - 18, 16)), raus = sanft(anteil(f, S + 6, 12)), zu = klemme((f - S + 5) / 5);
    this.k.innerHTML = f >= K - 18 && f < S + 18 ? `<g transform="translate(700 ${r1(1400 - 830 * rein + 900 * raus)}) scale(1.22)">${klappe(24 * (1 - zu * zu))}</g>` + schlag(f - S, 700, 300, 460, 11) : "";
  }
};

/* ---- 212 Daumenkino ---------------------------------------------------------- */
const daumenkino = {
  n: 210,
  baue(svg) {
    svg.innerHTML = grund("p21-r-daumenkino", `<clipPath id="p21-d"><rect x="432" y="152" width="916" height="676"/></clipPath><g></g><g></g><g clip-path="url(#p21-d)"><g></g></g><g></g><g></g>`);
    const k = [...svg.children].slice(-5); [this.h, this.s] = k; [this.f, this.d] = k.slice(3); this.b = k[2].firstChild;
  },
  /* Zeichnung auf Blatt s: anlaufen, abspringen, über die Kiste, landen, jubeln */
  figur(s) {
    const g = 3.1, y = 752, an = { von: 545, bis: 776, y, g, lauf: true };
    if (s < 14) return MENSCH.zeichne({ ...MENSCH.gang(s * MENSCH.gang(0, an).dauer / 13, an), g, strich: 4.5, mund: "laecheln" });
    if (s < 32) return MENSCH.zeichne({ ...MENSCH.sprung((s - 13) / 18, 44, { x: 776, y, g, blick: 90, weit: 344 }), g, strich: 4.5, augen: s > 20 && s < 28 ? "froh" : "punkt", mund: "froh" });
    const t = klemme((s - 31) / 5), da = { x: 1120, y, blick: 90 }, froh = { x: 1120, y, ...MENSCH.freude((s - 31) * 4) };
    return MENSCH.zeichne({ ...MENSCH.misch(da, froh, t), g, strich: 4.5, augen: "froh", mund: "froh" });
  },
  zeige(f) {
    // Blätter laufen an, werden schnell, bleiben wieder liegen. Jedes Blatt hat sein eigenes Korn
    const N = 46, AB = 14, u = klemme((f - AB) / 158), s = Math.min(Math.floor(N * mische(u, sanft(u), 0.6) + 1e-6), N), lauf = u > 0 && u < 1, rest = Math.ceil((N - s) / 9), links = Math.floor(s / 9), korn = (id, n) => NATUR.moire(id, n * 37, { tempo: 1, tinte: 0.6 });
    let p = `<defs></defs>${korn("p21-d0", s)}${korn("p21-d1", s + 1)}`; for (let i = rest; i > 0; i--) p += kasten4(430 + i * 11, 150 + i * 11, 920, 680, WEISS, 4); for (let i = links; i > 0; i--) p += `<path d="M430,150L${430 - i * 15},${150 - i * 7}V${830 - i * 7}L430,830Z" fill="${WEISS}"${strich(3.5)}/>`;
    this.s.innerHTML = p + kasten4(430, 150, 920, 680, "url(#p21-d0)", 5);
    this.b.innerHTML = `<path d="M470,752C600,746 700,757 810,751S1180,748 1310,754" fill="none"${strich(4.5)} stroke-linecap="round"/>` + kasten4(890, 652, 100, 100, WEISS, 4.5) + linie("M890,686H990M930,652V686", 3) + this.figur(s);
    // Fächer an der rechten Kante: Blätter wölben sich über den Daumen und schnellen nach links
    const kante = 1350, blattweg = (b, h) => `M${kante},150C${r1(kante + b * 0.5)},${r1(150 - h * 0.5)} ${r1(kante + b * 0.9)},${r1(150 - h)} ${r1(kante + b)},${r1(150 - h)}V${r1(830 - h)}C${r1(kante + b * 0.9)},${r1(830 - h)} ${r1(kante + b * 0.5)},${r1(830 - h * 0.5)} ${kante},830Z`;
    let e = ""; const druck = haus(anteil(f, 4, 10)) * (1 - haus(anteil(f, 172, 14)));
    if (lauf) for (let i = 2; i >= 0; i--) { const t = (N * mische(u, sanft(u), 0.6) + i) / 3 % 1; e += `<path d="${blattweg(70 - 62 * t, 44 * Math.sin(Math.PI * (0.25 + 0.75 * t)))}" fill="url(#p21-d1)"${strich(3.5)}/>`; }
    else if (druck > 0 && f < 100) e = `<path d="${blattweg(60 * druck, 26 * druck)}" fill="url(#p21-d1)"${strich(3.5)}/>`;
    this.f.innerHTML = e;
    // Die Hand hält den Block: Finger dahinter, der Daumen vorn auf der Kante, er gibt Blatt für Blatt frei
    const zuck = lauf ? 5 * Math.sin(f * 0.9) : 0, halt = { f: [[16, 14, 8, 3], [14, 14, 8, 0], [14, 14, 8, -3], [16, 16, 8, -7]], d: [[34, 34], [2 - 5 * druck, 40], [-6 - 8 * druck - zuck, 8 + zuck]], h: [0, -4] };
    const q = handZeichnen({ x: 1484, y: 575, g: 0.98, haltung: halt, ansicht: "flaeche", dreh: -84, an: "mitte", vor: ["daumen"] });
    this.h.innerHTML = q.ganz; this.d.innerHTML = q.vorn;
  }
};

/* ---- 247 Zeitlupen-Wiederholung ------------------------------------------------ */
const zeitlupe = {
  n: 280,
  baue(svg) { svg.innerHTML = grund("p21-r-zeitlupe", "<g></g><g></g>"); [this.a, this.r] = [...svg.children].slice(-2); },
  /* Papierkorb von vorn, etwas von oben gesehen; hinten = Innenseite, sonst Vorderwand */
  korb: (hinten, k, X, Y) => { const p = (x, y) => [X(x), Y(y)], l = (...q) => "M" + ecken([p(q[0], q[1])]) + "L" + ecken([p(q[2], q[3])]); return hinten ? viereck([p(1356, 700), p(1384, 672), p(1528, 672), p(1556, 700)], INK, 5) : viereck([p(1356, 700), p(1556, 700), p(1532, 886), p(1380, 886)], WEISS, 5) + linie(l(1359, 720, 1553, 720) + [0.2, 0.4, 0.6, 0.8].map(t => l(1359 + 194 * t, 720, 1380 + 152 * t, 886)).join(""), 3.5); },
  /* zerknülltes Blatt, Halbmesser r */
  ball: (x, y, r, w) => { const p = Array.from({ length: 9 }, (_, i) => { const a = i * PI2 / 9, q = r * (0.82 + 0.3 * zufall(i + 2)); return [q * Math.cos(a), q * Math.sin(a)]; }); return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})">${viereck(p, WEISS, 5)}${linie(`M${ecken([p[0]])}L${r1(-r * 0.2)},${r1(r * 0.1)}L${ecken([p[4]])}M${r1(-r * 0.2)},${r1(r * 0.1)}L${ecken([p[6]])}M${ecken([p[2]])}L${r1(r * 0.2)},${r1(r * 0.3)}`, 3.5)}</g>`; },
  /* Der Wurf von der Seite nach Bild z: ausholen, loslassen bei 22, fliegen, fallen bei 48. k Vergrößerung um den Punkt c */
  vorn(z, k = 1, c = [960, 540], jubel = -1, f = 0) {
    const X = x => (x - c[0]) * k + 960, Y = y => (y - c[1]) * k + 540, g = 4 * k, haelt = { x: X(470), y: Y(880), blick: 90, arme: [{ winkel: [26, 62] }, { winkel: [8, 24] }] }, hol = { ...haelt, lehne: 10, huefte: [-2, 2], arme: [{ winkel: [-62, 22] }, { winkel: [40, 24] }] }, wirf = { ...haelt, lehne: 7, arme: [{ winkel: [92, 12], hand: "offen" }, { winkel: [-22, 18] }] }, nach = { ...haelt, lehne: 5, arme: [{ winkel: [126, 14], hand: "offen" }, { winkel: [-26, 18] }] };
    const h = z < 14 ? MENSCH.misch(haelt, hol, sanft(klemme((z - 3) / 11))) : z < 22 ? MENSCH.misch(hol, wirf, Math.pow(klemme((z - 14) / 8), 1.6)) : MENSCH.misch(wirf, nach, sanft(klemme((z - 22) / 9)));
    const da = jubel < 0 ? h : wechsel({ ...nach, beine: [] }, { x: X(470), y: Y(880), blick: 0, beine: [], ...MENSCH.freude(Math.min(jubel, 60)) }, g, sanft(klemme(jubel / 12))), los = MENSCH.stelle({ ...wirf, g, ding: "@@" }).haende[0], p = MENSCH.stelle({ ...da, g, lid: jubel < 0 && z > 12 ? 0 : MENSCH.lid(f, 2), mund: jubel >= 0 ? "froh" : z > 14 && z < 47 ? "o" : "laecheln", augen: jubel >= 0 ? "froh" : "punkt", brauen: jubel < 0 && z > 5 && z < 30 ? "tief" : "keine" });
    const u = klemme((z - 22) / 26), r = 31 * k, start = [los[0] + 6 * k, los[1] - 26 * k], ende = [X(1456), Y(700)], frei = z >= 22, tief = Math.max(z - 48, 0), ort = frei ? [mische(start[0], ende[0], u), mische(start[1], ende[1], u) - 4 * 250 * k * u * (1 - u) + (tief ? Math.min(tief * 17, 120) * k : 0)] : null;
    const b = frei ? this.ball(ort[0], ort[1], r, (z - 22) * 17) : "", drin = z > 47;
    const hand = !frei ? MENSCH.stelle({ ...da, g, ding: "@@" }).haende[0] : null, svg = frei ? p.svg : MENSCH.zeichne({ ...da, beine: [], g, lid: 0, brauen: z > 5 ? "tief" : "keine", mund: z > 14 ? "o" : "laecheln", ding: this.ball(hand[0] + 5 * k, hand[1] + 8 * k, r, 0) });
    return (k === 1 ? NATUR.platte(170, 1760, 880, { tiefe: 72 }) : "") + svg + this.korb(true, k, X, Y) + (drin ? b : "") + this.korb(false, k, X, Y) + (drin ? "" : b);
  },
  zeige(f) {
    const A = 66, B = 128, C = 188, E = 246; let g = "", z = "";
    if (f < A) g = this.vorn(f - 2, 1, [960, 540], f - 53, f);
    else if (f < B) g = this.vorn(18.5 + 8.5 * (f - A) / (B - A), 2.5, [690, 600], -1, f); // nah an der Hand: das Blatt löst sich
    else if (f < C) { // von oben in den Korb
      const u = (f - B) / (C - B), fall = klemme((u - 0.1) / 0.75), Q = (s, y = 0) => [[-s, -s], [s, -s], [s, s], [-s, s]].map(p => [960 + p[0], 540 + p[1] + y]);
      g = viereck([[180, 60], [1740, 60], [1740, 1020], [180, 1020]], PAPIER, 5) + linie([1, 2, 3, 4, 5].map(i => `M${180 + i * 260},60V1020`).join("") + "M440,380H700M960,260H1220M700,700H960M1220,760H1480M180,640H440M1480,420H1740", 3) + viereck(Q(340), WEISS, 7) + viereck(Q(300), "url(#p21-r-zeitlupe)", 5) + viereck(Q(205), INK, 4) + linie([0, 1, 2, 3].map(i => `M${ecken([Q(300)[i]])}L${ecken([Q(205)[i]])}`).join(""), 4) + this.ball(mische(330, 965, 1 - (1 - fall) * (1 - fall)) - (u > 0.85 ? 10 * Math.sin((u - 0.85) * 40) * (1 - u) / 0.15 : 0), mische(170, 545, 1 - (1 - fall) * (1 - fall)), mische(270, 92, fall * fall), fall * 140); }
    else if (f < E) { // tief hinter dem Korb: die Figur ganz klein, das Blatt kommt näher
      const u = (f - C) / (E - C); g = NATUR.platte(420, 1240, 560, { tiefe: 90, strich: 4 }) + MENSCH.zeichne({ x: 830, y: 560, g: 2.1, strich: 4, arme: [{ winkel: [12, -8] }, { winkel: [150 - 20 * u, 14], hand: "offen" }], augen: "gross", mund: "o", lid: 0 }) + (u < 0.93 ? "" : viereck([[500, 760], [560, 724], [1360, 724], [1420, 760]], INK, 7)) + this.ball(mische(872, 970, u), mische(380, 770, u * u) - 4 * 170 * u * (1 - u), mische(15, 170, u * u), u * 160) + viereck([[500, 760], [1420, 760], [1360, 1100], [560, 1100]], WEISS, 7) + linie("M506,806H1414M684,806L716,1090M868,806L880,1090M1052,806L1044,1090M1236,806L1208,1090", 5); }
    else g = this.vorn(60, 1, [960, 540], f - 53, f) + schlag(f - E, 1456, 640, 120, 9);
    // Zeichen für die Wiederholung: zwei Pfeile zurück, dazu Rahmenecken
    if (f >= A && f < E) z = viereck([[150, 70], [150, 130], [98, 100]], INK, 3) + viereck([[212, 70], [212, 130], [160, 100]], INK, 3) + linie("M50,110V40H120M1870,110V40H1800M50,970V1040H120M1870,970V1040H1800", 8);
    this.a.innerHTML = g; this.r.innerHTML = z;
  }
};

/* ---- 299 Schnitt auf den Schlag -------------------------------------------------- */
const takt = {
  n: 144,
  baue(svg) {
    svg.innerHTML = grund("p21-r-takt", `<defs><pattern id="p21-r-nacht" width="7" height="7" patternUnits="userSpaceOnUse"><rect width="7" height="7" fill="${INK}"/><circle cx="3.5" cy="3.5" r="2.35" fill="${PAPIER}"/></pattern></defs><g></g><g></g>`); [this.o, this.a] = [...svg.children].slice(-2);
  },
  /* alles, was sich entlang des Wegs wiederholt: fn(Nummer, x im Bild); t ist der Anteil, mit dem die Ebene mitwandert */
  reihe(c, abstand, t, fn, rand = 420) { let s = ""; for (let i = Math.floor((c * t - rand) / abstand); i * abstand - c * t < W + rand; i++) s += fn(i + 40, i * abstand - c * t); return s; },
  boden(c, y, h, w, fuell) { let d = `M-20,${y}`; for (let x = -20; x <= W + 60; x += 40) d += `L${x},${r1(y + h * Math.sin((x + c) / w) + h * 0.5 * Math.sin((x + c) / (w * 0.43) + 1))}`; return `<path d="${d}V${H + 20}H-20Z" fill="${fuell}"${strich(5)}/>`; },
  wald(c) {
    const krone = (x, y, b, i, fu, w) => NATUR.wolke(x, y, b, { form: i % 3, strich: w, fuell: fu });
    return this.boden(c * 0.4, 560, 26, 260, "url(#p21-r-takt)") +
      this.reihe(c, 210, 0.45, (i, x) => { const h = 330 + 120 * zufall(i), y = 640; return `<path d="M${x - 11},${y}C${x - 6},${y - 120} ${x - 8},${y - 200} ${x - 6},${y - h}H${x + 6}C${x + 8},${y - 200} ${x + 6},${y - 120} ${x + 13},${y}Z" fill="${WEISS}"${strich(3)}/>` + krone(x, y - h + 60, 190 + 50 * zufall(i + 3), i, WEISS, 3); }) +
      this.boden(c * 0.7, 690, 18, 210, PAPIER) +
      this.reihe(c, 620, 1, (i, x0) => {
        // großer Stamm mit Wurzeln, Rinde und Astloch; die Krone läuft oben aus dem Bild
        const x = x0 + 120 * zufall(i + 9), k = 14 * (zufall(i) - 0.5);
        return `<path d="M${x - 150},842C${x - 92},830 ${x - 74},792 ${x - 66},700C${x - 56},560 ${x - 60 + k},330 ${x - 52 + k},-20H${x + 58 + k}C${x + 52 + k},300 ${x + 58},540 ${x + 70},700C${x + 80},800 ${x + 104},832 ${x + 168},846C${x + 110},856 ${x + 66},846 ${x + 34},826C${x + 18},850 ${x - 14},856 ${x - 34},828C${x - 64},852 ${x - 108},856 ${x - 150},842Z" fill="${WEISS}"${strich(5)}/>` +
          linie(`M${x - 30},780C${x - 20},640 ${x - 34},520 ${x - 22},380M${x + 26},800C${x + 34},700 ${x + 14},600 ${x + 26},470M${x - 4},720C${x + 2},660 ${x - 6},600 ${x},560M${x + 6},330C${x + 12},250 ${x + 2},150 ${x + 10},60`, 3) + (i % 2 ? `<ellipse cx="${x}" cy="450" rx="25" ry="36" fill="url(#p21-r-takt)"${strich(4)}/>` : `<path d="M${x + 58},300C${x + 130},270 ${x + 160},230 ${x + 176},170C${x + 184},172 ${x + 192},176 ${x + 196},180C${x + 184},260 ${x + 130},330 ${x + 58},360Z" fill="${WEISS}"${strich(5)}/>` + krone(x + 190, 200, 210, i, WEISS, 5));
      }) + this.reihe(c, 560, 1, (i, x) => `<g transform="translate(${r1(x)} -90) scale(1 -1)">${krone(0, 0, 760, i, i % 2 ? "url(#p21-r-takt)" : WEISS, 5)}</g>`) +
      this.boden(c, 838, 9, 190, WEISS) +
      this.reihe(c, 150, 1, (i, x) => { const y = 900 + 130 * zufall(i), a = zufall(i + 5);
        if (a < 0.4) return linie(`M${x},${y}q-8,-34 -26,-44M${x},${y}q0,-40 4,-56M${x},${y}q10,-30 28,-40`, 3.5);
        if (a < 0.7) return `<path d="M${x - 9},${y}C${x - 5},${y - 20} ${x - 7},${y - 34} ${x - 7},${y - 44}H${x + 7}C${x + 7},${y - 30} ${x + 5},${y - 16} ${x + 10},${y}Z" fill="${WEISS}"${strich(4)}/><path d="M${x - 37},${y - 40}C${x - 34},${y - 86} ${x + 34},${y - 86} ${x + 37},${y - 40}C${x + 16},${y - 32} ${x - 16},${y - 32} ${x - 37},${y - 40}Z" fill="${WEISS}"${strich(4)}/><circle cx="${x - 13}" cy="${y - 56}" r="6"/><circle cx="${x + 12}" cy="${y - 60}" r="5"/><circle cx="${x + 1}" cy="${y - 46}" r="3.5"/>`;
        return `<path d="M${x - 40},${y}C${x - 44},${y - 30} ${x - 10},${y - 40} ${x + 8},${y - 30}C${x + 34},${y - 32} ${x + 44},${y - 12} ${x + 40},${y}Z" fill="url(#p21-r-takt)"${strich(4)}/>`; });
  },
  hafen(c, f) {
    const boot = (x, y, w, i) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(w)})"><path d="M-6,-24V-330" fill="none"${strich(8)}/><path d="M8,-318C96,-250 128,-150 126,-60C80,-46 40,-46 8,-54Z" fill="${WEISS}"${strich(5)}/><path d="M-18,-296C-60,-220 -104,-140 -122,-62C-84,-50 -48,-50 -18,-56Z" fill="${i % 2 ? "url(#p21-r-takt)" : WEISS}"${strich(5)}/>${linie("M22,-240C60,-228 90,-220 108,-222M14,-150C60,-138 96,-136 122,-140", 3)}<path d="M-170,-34C-120,-20 100,-20 176,-44C160,10 130,42 96,48H-110C-146,40 -162,4 -170,-34Z" fill="${INK}"${strich(5)}/><path d="M-158,-6C-100,6 90,6 164,-14" fill="none" stroke="${WEISS}" stroke-width="7"/></g>`;
    const o = { oben: 545, unten: 850, welle: 9, laenge: 260, tempo: 1.6 };
    return this.reihe(c, 640, 0.15, (i, x) => NATUR.wolke(x, 200 + 90 * zufall(i), 260 + 90 * zufall(i + 2), { form: i % 3, strich: 4 })) +
      this.reihe(c, 520, 0.3, (i, x) => `<path d="M${x - 330},570C${x - 210},${400 + 60 * zufall(i)} ${x - 90},${380 + 60 * zufall(i + 1)} ${x},470C${x + 90},${420 + 40 * zufall(i + 2)} ${x + 200},480 ${x + 320},570Z" fill="${WEISS}"${strich(3.5)}/>`) +
      NATUR.wasser("p21-hafen", f, o) +
      this.reihe(c, 700, 0.7, (i, x) => boot(x + 120, NATUR.wellenhoehe(f, x + 120, o) + 90, 3.5 * Math.sin(f * 0.06 + i * 2), i)) +
      `<rect x="-20" y="806" width="${W + 40}" height="${H - 780}" fill="${WEISS}"${strich(5)}/>` +
      this.reihe(c, 128, 1, (i, x) => linie(`M${x},806C${x + 3},880 ${x - 4},980 ${x + 2},1090`, 4) + linie(`M${x + 34},${850 + 60 * zufall(i)}q5,60 -2,120M${x + 82},${840 + 90 * zufall(i + 7)}q-6,50 3,110`, 2.5) + `<circle cx="${x + 20}" cy="826" r="4"/><circle cx="${x + 106}" cy="826" r="4"/>`) +
      // Poller, dazwischen hängen Taue durch
      this.reihe(c, 512, 1, (i, x) => `<path d="M${x},738C${x + 130},842 ${x + 380},842 ${x + 512},738" fill="none" stroke="${INK}" stroke-width="19"/><path d="M${x},738C${x + 130},842 ${x + 380},842 ${x + 512},738" fill="none" stroke="${WEISS}" stroke-width="10" stroke-dasharray="15 5"/>`) +
      this.reihe(c, 512, 1, (i, x) => `<path d="M${x - 30},842C${x - 22},800 ${x - 24},740 ${x - 26},704C${x - 50},700 ${x - 50},664 ${x - 24},660H${x + 24}C${x + 50},664 ${x + 50},700 ${x + 26},704C${x + 24},740 ${x + 22},800 ${x + 30},842Z" fill="${INK}"${strich(5)}/><path d="M${x - 24},676H${x + 16}" stroke="${WEISS}" stroke-width="6" stroke-linecap="round"/>`);
  },
  gasse(c, f) {
    const haus1 = (i, x) => {
      const b = 380, h = 560 + 110 * zufall(i), y = 822, o = y - h, s = 10 * (zufall(i + 1) - 0.5), art = i % 3, fu = art === 1 ? "url(#p21-r-takt)" : WEISS;
      const fenster = (fx, fy, k) => `<path d="M${fx - 34},${fy + 104}V${fy + 22}C${fx - 30},${fy - 12} ${fx + 30},${fy - 12} ${fx + 34},${fy + 22}V${fy + 104}Z" fill="${PAPIER}"${strich(4)}/>` + linie(`M${fx},${fy - 2}V${fy + 104}M${fx - 34},${fy + 48}H${fx + 34}`, 3) + (k ? `<path d="M${fx - 38},${fy + 20}C${fx - 58},${fy + 16} ${fx - 66},${fy + 14} ${fx - 72},${fy + 12}V${fy + 112}C${fx - 60},${fy + 108} ${fx - 50},${fy + 106} ${fx - 38},${fy + 104}Z" fill="${INK}"/><path d="M${fx + 38},${fy + 20}C${fx + 58},${fy + 16} ${fx + 66},${fy + 14} ${fx + 72},${fy + 12}V${fy + 112}C${fx + 60},${fy + 108} ${fx + 50},${fy + 106} ${fx + 38},${fy + 104}Z" fill="${INK}"/>` : `<path d="M${fx - 46},${fy + 104}H${fx + 46}L${fx + 38},${fy + 130}H${fx - 38}Z" fill="${WEISS}"${strich(3.5)}/>` + [-26, 0, 26].map(q => `<circle cx="${fx + q}" cy="${fy + 96}" r="12" fill="${WEISS}"${strich(3)}/><circle cx="${fx + q}" cy="${fy + 96}" r="3"/>`).join(""));
      const giebel = [`M${x - 8},${o + 8}C${x + 60},${o - 30} ${x + 80},${o - 90} ${x + b / 2},${o - 170}C${x + b - 80},${o - 90} ${x + b - 60},${o - 30} ${x + b + 8},${o + 8}Z`, `M${x - 12},${o + 8}C${x + 6},${o - 60} ${x + 40},${o - 120} ${x + 90},${o - 128}H${x + b - 90}C${x + b - 40},${o - 120} ${x + b - 6},${o - 60} ${x + b + 12},${o + 8}Z`, `M${x - 6},${o + 8}C${x + 10},${o - 40} ${x + 60},${o - 20} ${x + 74},${o - 70}C${x + 90},${o - 120} ${x + 130},${o - 100} ${x + b / 2},${o - 160}C${x + b - 130},${o - 100} ${x + b - 90},${o - 120} ${x + b - 74},${o - 70}C${x + b - 60},${o - 20} ${x + b - 10},${o - 40} ${x + b + 6},${o + 8}Z`][art];
      let m = ""; if (art !== 1) { const n = 6, w = (b - 40) / n; m = `<path d="M${x + 24},580H${x + b - 24}L${x + b - 4},646H${x + 4}Z" fill="${WEISS}"${strich(5)}/>` + Array.from({ length: n + 1 }, (_, q) => { const x0 = x + 4 + q * (b - 8) / (n + 1), x1 = x0 + (b - 8) / (n + 1), t0 = x + 24 + q * (b - 48) / (n + 1), t1 = t0 + (b - 48) / (n + 1); return `<path d="M${r1(t0)},580H${r1(t1)}L${r1(x1)},646A${r1((x1 - x0) / 2)},20 0 0 1 ${r1(x0)},646Z" fill="${q % 2 ? INK : WEISS}"${strich(4)}/>`; }).join(""); }
      return `<path d="${giebel}" fill="${art === 1 ? WEISS : "url(#p21-r-takt)"}"${strich(5)}/><path d="M${x},822L${x + s},${o}H${x + b - s}L${x + b},822Z" fill="${fu}"${strich(5)}/>` + fenster(x + 105, o + 50, art === 0) + fenster(x + b - 105, o + 50, art === 0) + (h > 600 || art === 1 ? "" : "") + `<path d="M${x + b - 150},822V700C${x + b - 146},650 ${x + b - 54},650 ${x + b - 50},700V822Z" fill="${art === 2 ? INK : WEISS}"${strich(5)}/><circle cx="${x + b - 68}" cy="752" r="6" fill="${art === 2 ? WEISS : INK}"/>` + `<path d="M${x + 40},790V694H${x + 190}V790Z" fill="${PAPIER}"${strich(4)}/>` + [0, 1, 2].map(q => `<circle cx="${x + 70 + q * 45}" cy="764" r="21" fill="${q === i % 3 ? "url(#p21-r-takt)" : WEISS}"${strich(3.5)}/>`).join("") + m;
    };
    const wind = x => 7 * Math.sin(f * 0.13 + x * 0.01);
    return this.reihe(c, 640, 0.2, (i, x) => NATUR.wolke(x + 200, 130 + 60 * zufall(i), 240, { form: i % 3, strich: 4 })) + this.reihe(c, 404, 1, haus1) +
      this.boden(c, 826, 2, 240, WEISS) + [0, 1, 2, 3, 4].map(z => this.reihe(c, 92 + z * 14, 1, (i, x) => `<path d="M${r1(x + (z % 2) * 46)},${872 + z * 46}c4,-26 ${70 + z * 10},-28 ${76 + z * 12},0" fill="none"${strich(3)} stroke-linecap="round"/>`)).join("") +
      // Wäscheleine quer über die Gasse
      this.reihe(c, 808, 1, (i, x) => linie(`M${x},300C${x + 240},382 ${x + 560},382 ${x + 808},300`, 4) + [150, 300, 450, 600].map((q, k) => { const y = 300 + 62 * 4 * (q / 808) * (1 - q / 808), w = wind(x + q); return `<g transform="translate(${r1(x + q)} ${r1(y)}) rotate(${r1(w)})">${[`<path d="M-34,0H34L60,34L40,52L30,42V120H-30V42L-40,52L-60,34Z" fill="${WEISS}"${strich(4)}/>`, `<path d="M-30,0H30V130H6L0,50L-6,130H-30Z" fill="url(#p21-r-takt)"${strich(4)}/>`, `<path d="M-16,0H16V78C16,92 52,92 50,112C48,124 -16,126 -16,104Z" fill="${WEISS}"${strich(4)}/>`, `<path d="M-52,0H52C48,40 56,80 50,112C20,106 -20,118 -50,110C-56,80 -46,40 -52,0Z" fill="${WEISS}"${strich(4)}/><path d="M-50,28C-20,34 20,24 50,30M-52,84C-20,78 20,90 52,84" fill="none"${strich(3)}/>`][k]}</g>`; }).join(""));
  },
  nacht(c, f) {
    const rauch = (x, y, i) => [0, 1, 2, 3].map(q => { const t = ((f / 72 + q / 4 + zufall(i)) % 1); return t < 0.04 ? "" : NATUR.wolke(x + 90 * t * t + 14 * Math.sin(t * 7 + i), y - 190 * t, 34 + 110 * t, { form: q % 3, strich: 4 }); }).join("");
    let schuppen = `<path d="M-20,842H${W + 20}V${H + 20}H-20Z" fill="${WEISS}"/>`;
    for (let z = 4; z >= 0; z--) schuppen += this.reihe(c, 96, 1, (i, x) => `<path d="M${r1(x + (z % 2) * 48 - 48)},${842 + z * 52}h96v30c0,${46} -96,${46} -96,0Z" fill="${(i * 7 + z * 3) % 11 === 0 ? "url(#p21-r-takt)" : WEISS}"${strich(3.5)}/>`, 120);
    return `<rect x="-5" y="-5" width="${W + 10}" height="${H + 10}" fill="url(#p21-r-nacht)"/>` +
      this.reihe(c, 210, 0.1, (i, x) => { const y = 60 + 380 * zufall(i), r = 7 + 9 * zufall(i + 4); return `<path d="M${r1(x)},${r1(y - r)}Q${r1(x)},${r1(y)} ${r1(x + r)},${r1(y)}Q${r1(x)},${r1(y)} ${r1(x)},${r1(y + r)}Q${r1(x)},${r1(y)} ${r1(x - r)},${r1(y)}Q${r1(x)},${r1(y)} ${r1(x)},${r1(y - r)}Z" fill="${WEISS}" stroke="${WEISS}" stroke-width="4" stroke-linejoin="round"/>`; }) +
      `<circle cx="1500" cy="230" r="118" fill="${WEISS}"${strich(5)}/><circle cx="1462" cy="196" r="22" fill="url(#p21-r-takt)"${strich(3)}/><circle cx="1540" cy="262" r="32" fill="url(#p21-r-takt)"${strich(3)}/><circle cx="1470" cy="286" r="13" fill="url(#p21-r-takt)"${strich(3)}/>` +
      this.reihe(c, 430, 0.5, (i, x) => { const o = 520 + 90 * zufall(i), b = 300; return `<path d="M${x - 30},${o + 90}C${x + 40},${o + 60} ${x + 90},${o - 20} ${x + b / 2},${o - 70}C${x + b - 90},${o - 20} ${x + b - 40},${o + 60} ${x + b + 30},${o + 90}Z" fill="${WEISS}"${strich(4)}/><path d="M${x},${o + 88}H${x + b}V880H${x}Z" fill="url(#p21-r-takt)"${strich(4)}/>` + [70, 180].map((q, k) => `<path d="M${x + q},${o + 200}V${o + 140}C${x + q + 4},${o + 116} ${x + q + 48},${o + 116} ${x + q + 52},${o + 140}V${o + 200}Z" fill="${(i + k) % 3 ? PAPIER : INK}"${strich(3.5)}/>` + ((i + k) % 3 ? linie(`M${x + q + 26},${o + 122}V${o + 200}M${x + q},${o + 160}h52`, 3) : "")).join(""); }) +
      this.reihe(c, 700, 1, (i, x) => rauch(x + 60, 590, i) + `<path d="M${x},860V640H${x + 120}V860Z" fill="${WEISS}"${strich(5)}/>` + linie(`M${x},690H${x + 120}M${x},740H${x + 120}M${x},790H${x + 120}M${x + 60},640V690M${x + 34},690V740M${x + 86},690V740M${x + 60},740V790M${x + 34},790V840M${x + 86},790V840`, 3) + `<path d="M${x - 14},606H${x + 134}V642H${x - 14}Z" fill="${WEISS}"${strich(5)}/>`) + schuppen;
  },
  zeige(f) {
    // Die Figur geht ohne Unterbrechung weiter wie ein Aufkleber vor dem Bild; nur die Welt dahinter wechselt alle 18 Bilder
    const TAKT = 12, g = 5.4, S = 20 * g, v = S / TAKT, i = Math.floor(f / 18), c = v * (f % 144), welten = ["wald", "hafen", "gasse", "nacht"];
    this.o.innerHTML = this[welten[i % 4]](c, f);
    const q = MENSCH.gang(f + 10 * TAKT, { von: 0, bis: 60 * S, y: 958, g, takt: TAKT, schritt: 20 }), weit = (10 * TAKT + f) * v - 0.5 * S - 960, p = { ...q, x: q.x - weit, g, beine: q.beine.map(b => ({ ...b, fuss: [b.fuss[0] - weit, b.fuss[1]] })), lid: MENSCH.lid(f, 2) };
    const rand = (w, farbe) => MENSCH.zeichne({ ...p, strich: w }).replaceAll(INK, farbe).replaceAll(WEISS, farbe).replaceAll('fill="none"', `fill="${farbe}"`);
    this.a.innerHTML = rand(56, INK) + rand(44, WEISS) + MENSCH.zeichne({ ...p, strich: 7 });
  }
};

/* ---- 300 Gleiche Form, neue Welt --------------------------------------------------- */
const form = {
  n: 240,
  baue(svg) {
    const C = [960, 520], R = this.R = 235, kreis = (r, w = 7, fu = WEISS) => `<circle cx="960" cy="520" r="${r}" fill="${fu}"${strich(w)}/>`;
    // drei Umgebungen, alle um denselben Kreis gebaut
    const wand = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + kasten4(190, 250, 330, 420, WEISS, 6) + linie("M355,250V670M190,460H520", 5) + kasten4(1360, 560, 430, 24, WEISS, 5) + [0, 1, 2, 3, 4, 5].map(i => kasten4(1390 + i * 56, 420 + (i * 23) % 40, 46, 140 - (i * 23) % 40, i % 2 ? "url(#p21-r-form)" : WEISS, 4)).join("");
    const wagen = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + NATUR.platte(-60, 1900, 520 + R + 4, { tiefe: 80, dicke: 20, strich: 6 }) + `<path d="M-20,120H1580V560H1250A290,290 0 0 0 670,560H-20Z" fill="${WEISS}"${strich(8)}/><path d="M1580,300H1760L1850,430V560H1580Z" fill="${WEISS}"${strich(8)}/>` + [40, 340, 1300].map(x => kasten4(x, 180, 230, 150, PAPIER, 6)).join("") + linie("M-20,390H702M1218,390H1580", 5) + linie("M1640,350H1730L1790,430H1640Z", 5) + `<circle cx="1812" cy="500" r="18" fill="${WEISS}"${strich(5)}/>`;
    let karo = ""; for (let i = 0; i < 13; i++) karo += `M${i * 160},0V${H}`; for (let i = 0; i < 8; i++) karo += `M0,${i * 160}H${W}`;
    const tisch = `<rect width="${W}" height="${H}" fill="${PAPIER}"/>` + linie(karo, 2.5) + kasten4(180, 170, 1560, 700, WEISS, 6) + `<path d="M500,300V430Q500,470 530,474V760H562V474Q592,470 592,430V300M530,300V420M562,300V420" fill="none"${strich(8)}/><path d="M1370,300Q1440,360 1430,520H1398V760H1370Z" fill="${WEISS}"${strich(8)}/>`;
    svg.innerHTML = `<defs>${RASTER("p21-r-form")}${[0, 1, 2].map(i => `<clipPath id="p21-f${i}"><circle cx="960" cy="520" r="1"/></clipPath>`).join("")}</defs>` + [wand, wagen, tisch].map((g, i) => `<g clip-path="url(#p21-f${i})">${g}</g>`).join("") + "<g></g>";
    this.w = [...svg.children].slice(1, 4); this.c = [...svg.querySelectorAll("clipPath circle")]; this.k = svg.lastElementChild; this.kreis = kreis;
  },
  zeige(f0) {
    // der Wechsel liegt am Ende jedes Abschnitts, damit Bild 0 ruhig steht und die Schleife schließt
    const f = (f0 + 24) % 240, D = 80, p = Math.floor(f / D) % 3, t = f % D, R = this.R, vor = (p + 2) % 3, erst = haus(klemme(t / 24));
    // die neue Welt wächst vom Kreis aus nach außen, der Kreis bleibt stehen
    this.w.forEach((g, i) => { g.style.display = i === p || i === vor ? "" : "none"; }); for (const i of [(p + 1) % 3, vor, p]) this.k.parentNode.insertBefore(this.w[i], this.k);
    this.c[vor].setAttribute("r", 1300); this.c[(p + 1) % 3].setAttribute("r", 1); this.c[p].setAttribute("r", r1(mische(R - 10, 1240, erst)));
    const an = i => (i === p ? haus(klemme((t - 2) / 20)) : i === vor && t < 14 ? 1 - sanft(t / 14) : 0) , s = [0, 1, 2].map(an), pt = (r, a) => [960 + r * Math.sin(a), 520 - r * Math.cos(a)], li = (a, r0, r9, w) => linie(`M${ecken([pt(r0, a)])}L${ecken([pt(r9, a)])}`, w); let g = this.kreis(R, 9);
    // Zifferblatt mit Zeigern
    if (s[0] > 0.01) { for (let i = 0; i < 12; i++) g += li(i * PI2 / 12, R - 22 - (i % 3 ? 14 : 34) * s[0], R - 20, 8); g += li(f / 80 * PI2 / 12 + 5.2, 0, 110 * s[0] + 2, 15) + li(f / 80 * PI2 + 0.9, 0, 168 * s[0] + 2, 10); }
    // Rad mit Reifen und Speichen, es rollt
    if (s[1] > 0.01) { const w = (f - D) * 0.055; g += this.kreis(R - 44 * s[1], 6) + this.kreis(34 * s[1], 6, "url(#p21-r-form)"); for (let i = 0; i < 8; i++) g += li(i * PI2 / 8 + w, 34, 34 + (R - 78) * s[1], 8); }
    // Teller mit Rand und drei Häppchen
    if (s[2] > 0.01) { g += this.kreis(R - 62 * s[2], 5); for (const [x, y, w] of [[-58, -20, 12], [52, -44, -20], [8, 62, 30]]) g += `<g transform="translate(${960 + x} ${520 + y}) rotate(${w}) scale(${s[2].toFixed(3)})">${kasten4(-40, -30, 80, 60, WEISS, 5)}${kasten4(-40, -8, 80, 14, "url(#p21-r-form)", 4)}</g>`; }
    this.k.innerHTML = g;
  }
};

/* ---- 302 Aussetzer ------------------------------------------------------------------- */
const aussetzer = {
  n: 200, vorlage: { bild: "buero", motiv: "pflanze" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p21a"); offen(svg); const w = weltIn(svg), b = verbaende(w); this.v = b.v; this.m = b.von(o.motiv); this.s = neu(w, "").appendChild(document.createElementNS(NS, "g"));
    // gestrichelte Standflächen: Sie zeigen beim Anhalten, wie weit alles über dem Boden hängt
    this.p = neu(w, linie(b.v.map(t => { const r = (t.x1 - t.x0) * 0.42, y = t.y - r * 0.3; return `M${ecken([[t.x - r, y]])}L${ecken([[t.x, y - r / 2]])}L${ecken([[t.x + r, y]])}L${ecken([[t.x, y + r / 2]])}Z`; }).join(""), 3.5, 'stroke-dasharray="11 9"'), w.querySelector("[data-id]"));
  },
  zeige(f) {
    // alles hüpft im Takt; auf dem höchsten Punkt bleibt die Zeit stehen, nur ein Ding fällt weiter
    const P = 30, HALT = 75, LOS = 142, takt = q => Math.abs(Math.sin(Math.PI * q / P)), q = f < HALT ? f : f < LOS ? HALT : Math.min(f - (LOS - HALT), 120), wuchs = klemme(f / 30);
    this.v.forEach((t, i) => { const h = klemme((t.y - t.y0) * 0.8, 84, 190) * (t.wer ? 0.7 : 1); let y = -h * takt(q) * wuchs, w = 5 * (i % 2 ? 1 : -1) * takt(q) * wuchs;
      if (t === this.m && f >= HALT + 14) { const n = f - HALT - 14, u = klemme(n / 9); if (f < LOS + 45) { y = -h * (1 - u * u) - (n > 9 ? 20 * Math.sin(Math.PI * klemme((n - 9) / 8)) + 8 * Math.sin(Math.PI * klemme((n - 17) / 6)) : 0); w = mische(w, 0, u) + (n > 9 ? 9 * Math.exp(-(n - 9) / 9) * Math.sin((n - 9) * 0.55) : 0); } }
      lege(t, Math.abs(y) + Math.abs(w) < 0.05 ? "" : `translate(0 ${r1(y)}) rotate(${r1(w)} ${r1(t.x)} ${r1(t.y)})`); });
    this.p.style.display = f >= HALT && f < LOS ? "" : "none"; const m = this.m, n = f - HALT - 23; this.s.innerHTML = schlag(n, m.x, m.y - 6, (m.x1 - m.x0) * 0.6 + 10, 7);
  }
};

/* ---- 303 Choreografie ------------------------------------------------------------------ */
const choreo = {
  n: 120, vorlage: { bild: "buero" },
  baue(svg, v, o) { svg.innerHTML = szene(o.bild, "p21c"); offen(svg); const w = weltIn(svg); this.v = verbaende(w).v; const x = this.v.map(t => t.x); this.a = Math.min(...x); this.b = Math.max(...x) - this.a || 1; },
  zeige(f, an = 1) {
    // eine kleine Verbeugung nach links und rechts, sie läuft als Welle durch den Raum
    for (const t of this.v) { const u = (f - 6 - 58 * (t.x - this.a) / this.b) / 52, h = klemme((t.y - t.y0) * 0.24, 10, 64) * (t.wer ? 0.7 : 1); if (u <= 0 || u >= 1) { lege(t, ""); continue; } const s = Math.sin(Math.PI * u), w = 11 * Math.sin(PI2 * u) * an * (t.wer ? 0.6 : 1); lege(t, `translate(0 ${r1(-h * Math.pow(Math.sin(PI2 * u), 2) * an)}) rotate(${r1(w)} ${r1(t.x)} ${r1(t.y)})`); }
  }
};

/* ---- 726 Dieselben zwei Sekunden, weitere Fassungen zu 155 ---------------- */
const sekunden = {
  n: 212, varianten: { tabelle: "Eine leere Tabelle bekommt ihre Überschrift", uhr: "Eine stellt die Uhr vor, die andere zurück", unterschrift: "Eine Hand unterschreibt, das Kalenderblatt springt zurück" },
  TEXTE: { tabelle: "ZUGÄNGE", blatt: ["30", "31"] },
  baue(svg, v) {
    this.v = v || "tabelle"; const Y = this.Y = 880, fest = { tabelle: NATUR.platte(70, 1850, Y, { tiefe: 70 }), uhr: NATUR.platte(200, 1720, Y, { tiefe: 70 }), unterschrift: "" }[this.v];
    svg.innerHTML = grund("p21-r-sek", fest + "<g></g><g></g>"); [this.a, this.z] = [...svg.children].slice(-2);
  },
  zeige(f) {
    const L = 62, r = Math.min(Math.floor(f / L), 2), t = f - r * L, letzte = r === 2; this.a.innerHTML = this[this.v](f, t, letzte);
    let z = ""; for (let i = 0; i < 3; i++) z += kasten4(80 + i * 66, 70, 44, 44, i <= r ? INK : WEISS, 5); this.z.innerHTML = z;
  },
  /* Die Seite einer großen Tafel klappt herunter, darüber entsteht Buchstabe für Buchstabe die Überschrift */
  tabelle(f, t, letzte) {
    const Y = this.Y, X = 1130, B = 980, auf = sanft(klemme(t / 13)), fed = t > 13 ? 1 + 0.03 * Math.exp(-(t - 13) / 5) * Math.sin((t - 13) * 0.9) : 1, H0 = 330, oben = 350, hh = Math.max(H0 * auf * fed, 6), G = 5.4, W0 = this.TEXTE.tabelle, breit = 64, x0 = X - (W0.length - 1) * breit / 2, ty = 232;
    const m = letzte ? 0 : klemme((t - 22) / 4, 0, W0.length), k = Math.floor(m), u = m - k, da = k < W0.length;
    // Tafel mit Rahmen und Füßen, darauf die Tabelle: fünf leere Zeilen, vier Spalten
    let s = linie(`M${X - 330},${Y - 10}L${X - 290},700M${X + 330},${Y - 10}L${X + 290},700`, 12) + kasten4(X - B / 2 - 24, 130, B + 48, 600, WEISS, 7) + kasten4(X - B / 2, 154, B, 552, PAPIER, 3.5) + `<g transform="translate(0 ${oben}) scale(1 ${(hh / H0).toFixed(3)})">` + kasten4(X - B / 2 + 24, 0, B - 48, H0 - 20, WEISS, 5) + kasten4(X - B / 2 + 24, 0, B - 48, 60, "url(#p21-r-sek)", 5) + linie([1, 2, 3, 4].map(i => `M${X - B / 2 + 24},${60 + i * 50}h${B - 48}`).join("") + [1, 2, 3].map(i => `M${X - B / 2 + 24 + i * (B - 48) / 4},0v${H0 - 20}`).join(""), 3.5) + "</g>" + kasten4(X - B / 2 + 12, oben - 14, B - 24, 24, WEISS, 5);
    s += [...W0].slice(0, k).map((c, i) => wort(c, x0 + i * breit, ty, 84)).join("");
    // Beim dritten Mal geht der Stift bis vor den ersten Buchstaben und bleibt dort stehen
    const bei_ = letzte ? [x0 - 30, ty + 22] : da ? [x0 + Math.min(k, 6) * breit + 14 * Math.sin(u * 9) , ty + 26 * Math.cos(u * 13)] : [x0 + 6 * breit + 30, ty + 30], hebt = letzte ? sanft(klemme((t - 14) / 12)) : sanft(klemme((t - 13) / 9)) * (1 - sanft(klemme((t - 52) / 8)));
    // Sie geht mit, solange sie schreibt: der Körper gleitet nicht, nur Arm und Neigung folgen
    const BA = Y, zitt = letzte && t > 27 ? 5 * Math.exp(-(t - 27) / 9) * Math.sin(t * 1.3) : 0, nachdenkt = letzte ? sanft(klemme((t - 42) / 12)) : 0, X1 = x0 - 236;
    const geh = letzte ? { x: X1, y: BA } : MENSCH.gang(t, { von: X1, bis: X1 + 6 * breit, y: BA, ab: 18, g: G, takt: 8, schritt: 18 }), ruht = [geh.x + 92, BA - 250];
    // Die Faust führt den Stift: Er hängt an der Hand, wo immer sie ist
    const zu = [mische(ruht[0], bei_[0] - 78, hebt), mische(ruht[1], bei_[1] + zitt + 116, hebt)], p = { ...geh, g: G, wer: "bob", blick: geh.unterwegs ? geh.blick : 104 - 40 * nachdenkt, lid: letzte && t > 24 ? 0 : MENSCH.lid(f, 2), lehne: 4 * hebt, arme: [{ zu, hand: "faust" }, { winkel: [-6, 16] }], seh: letzte ? [0.4 * (1 - nachdenkt), -0.5 * (1 - nachdenkt)] : [0.5, -0.5], ...(nachdenkt > 0.4 ? { augen: "gross", brauen: "hoch", mund: "klein" } : { mund: "ruhig" }) };
    const h = MENSCH.stelle({ ...p, ding: "@@" }).haende[0], q = (a, b) => [h[0] + a * 0.56 + b * 0.83, h[1] - a * 0.83 + b * 0.56];
    return s + MENSCH.zeichne({ ...p, ding: viereck([q(140, 0), q(108, 13), q(-54, 13), q(-54, -13), q(108, -13)], GRUEN, 4) + viereck([q(140, 0), q(128, 5), q(128, -5)], INK, 0) });
  },
  /* Links stellt jemand den Zeiger vor, rechts stellt ihn jemand zurück */
  uhr(f, t, letzte) {
    const Y = this.Y, G = 5.2, CX = 960, CY = 300, R = 196, vor = sanft(klemme((t - 13) / 14)), rueck = sanft(klemme((t - 38) / 14)), w = letzte ? 0 : 90 * (vor - rueck), a = (70 + w * 0.45) * RUND, spitze = q => [CX + Math.cos(a) * q, CY + Math.sin(a) * q], sp = spitze(150);
    let s = kasten4(CX - R, CY - R, 2 * R, 2 * R, WEISS, 9) + linie([...Array(12)].map((_, i) => { const b = i * Math.PI / 6, c = Math.max(Math.abs(Math.cos(b)), Math.abs(Math.sin(b))), q = (R - 16) / c, p = (R - (i % 3 ? 30 : 46)) / c; return `M${ecken([[CX + q * Math.cos(b), CY + q * Math.sin(b)]])}L${ecken([[CX + p * Math.cos(b), CY + p * Math.sin(b)]])}`; }).join(""), 6) + linie(`M${CX},${CY}L${ecken([[CX + 100 * Math.cos((w / 12 - 150) * RUND), CY + 100 * Math.sin((w / 12 - 150) * RUND)]])}`, 14) + linie(`M${CX},${CY}L${ecken([sp])}`, 9) + `<circle cx="${r1(sp[0])}" cy="${r1(sp[1])}" r="13" fill="${GRUEN}"${strich(4)}/><circle cx="${CX}" cy="${CY}" r="13"/>`;
    // Hände: zum Zeiger, mit ihm, wieder herunter
    const greift = (an, ab) => sanft(klemme((t - an) / 11)) * (1 - sanft(klemme((t - ab) / 9))), hl = letzte ? 0.8 * sanft(klemme((t - 2) / 11)) - 0.8 * sanft(klemme((t - 52) / 16)) : greift(2, 28), hr = letzte ? 0.45 * sanft(klemme((t - 12) / 10)) - 0.45 * sanft(klemme((t - 52) / 16)) : greift(27, 53);
    const stehtStill = letzte && t > 13, blickt = letzte ? sanft(klemme((t - 22) / 12)) : 0, wer = (x, blick, kopf, hand, arm, mehr) => { const ruht = { winkel: [4, 14] }, an = { zu: [sp[0] + (x < 960 ? -14 : 14), sp[1] + 12], hand: "offen" }; return MENSCH.zeichne({ x, y: Y, g: G, wer: kopf, blick, lehne: 9 * hand, lid: MENSCH.lid(f, x > 960 ? 5 : 2), arme: blick < 180 ? [{ von: ruht, nach: an, t: hand }, ruht] : [ruht, { von: ruht, nach: an, t: hand }], ...mehr }); };
    s += wer(742, 100 - 14 * blickt, "locs", hl, 0, letzte ? { seh: [0.9, blickt > 0.5 ? 0 : -0.5], brauen: blickt > 0.4 ? "hoch" : "keine", mund: t > 90 ? "laecheln" : blickt > 0.4 ? "klein" : "ruhig" } : { seh: [0.6, -0.5], mund: "ruhig", brauen: rueck > 0.2 ? "skeptisch" : "keine" });
    s += wer(1178, 260 + 14 * blickt, "dutt", hr, 1, letzte ? { seh: [-0.9, blickt > 0.5 ? 0 : -0.5], brauen: blickt > 0.4 ? "hoch" : "keine", mund: t > 90 ? "laecheln" : blickt > 0.4 ? "klein" : "ruhig" } : { seh: [-0.6, -0.5], mund: "ruhig", brauen: vor > 0.2 && rueck < 0.5 ? "skeptisch" : "keine" });
    return s;
  },
  /* Nahaufnahme: Die Hand unterschreibt, das Blatt im Kalender fällt; mit jedem Durchlauf ist es wieder da */
  unterschrift(f, t, letzte) {
    const KX = 470, KY = 200, zahl = this.TEXTE.blatt, faellt = letzte ? 0 : klemme((t - 40) / 20), blatt = z => kasten4(-140, 0, 280, 300, WEISS, 6) + wort(z, 0, 150, 150) + linie("M-90,256H90", 5);
    let s = kasten4(KX - 160, KY - 46, 320, 60, INK, 6) + `<g transform="translate(${KX} ${KY + 14})">` + kasten4(-140, 0, 280, 312, "url(#p21-r-sek)", 6) + blatt(zahl[1]) + "</g>" + (faellt < 1 ? `<g transform="translate(${r1(KX - 120 * faellt * faellt)} ${r1(KY + 14 + 900 * faellt * faellt)}) rotate(${r1(-34 * faellt)})">` + blatt(zahl[0]) + "</g>" : "") + [-90, 0, 90].map(q => `<circle cx="${KX + q}" cy="${KY - 16}" r="10" fill="${WEISS}"/>`).join("");
    // das Blatt mit der Linie für die Unterschrift
    const BX = 860, BY = 180, ZX = 960, ZY = 676; s += kasten4(BX, BY, 760, 640, WEISS, 7) + linie(`M${BX + 70},${BY + 90}h340M${BX + 70},${BY + 170}h600M${BX + 70},${BY + 226}h560M${BX + 70},${BY + 282}h610M${BX + 70},${BY + 338}h420`, 9) + linie(`M${ZX},${ZY + 34}h480`, 5) + linie(`M${ZX - 44},${ZY - 4}l24,24m0,-24l-24,24`, 6);
    // Namenszug als Kurve, gezeichnet bis zum Ort des Stifts
    const zug = [...Array(61)].map((_, i) => { const u = i / 60; return [ZX + 30 + 380 * u, ZY + (i < 16 ? -70 * Math.sin(u * 12) : -26 * Math.sin(u * 38) * (1 - u * 0.5)) + 6 * u]; }), n = letzte ? 0 : Math.round(60 * klemme((t - 12) / 28));
    if (n > 0) s += linie("M" + zug.slice(0, n + 1).map(q => ecken([q])).join("L"), 9);
    const kommt = letzte ? 1 : 1, start = [zug[0][0] + 90, zug[0][1] - 110], an = letzte ? 0.55 * sanft(klemme(t / 12)) : sanft(klemme(t / 12)), ab = letzte ? 0 : sanft(klemme((t - 42) / 14)), ort = n ? zug[n] : zug[0];
    let sp = [mische(mische(start[0], ort[0], an), start[0], ab), mische(mische(start[1], ort[1], an), start[1], ab)], legt = letzte ? sanft(klemme((t - 34) / 18)) : 0, los = letzte ? sanft(klemme((t - 58) / 16)) : 0; const ruht = [1130, 560]; sp = [mische(sp[0], ruht[0], legt), mische(sp[1], ruht[1], legt)];
    const HH = handZeichnen({ haltung: "stift", ansicht: "seite", g: 0.74, dreh: -34, strich: 6 }), ww = HH.stift.winkel, wa = Math.abs(ww) > 7 ? ww * RUND : ww, S0 = [HH.stift.x - 150 * Math.cos(wa), HH.stift.y - 150 * Math.sin(wa)];
    const stiftBei = (x, y, w) => { const c = Math.cos(w), si = Math.sin(w), q = (l, b) => [x + l * c - b * si, y + l * si + b * c]; return viereck([q(4, 0), q(44, -15), q(430, -15), q(430, 15), q(44, 15)], GRUEN, 5) + linie(`M${ecken([q(44, -15)])}L${ecken([q(44, 15)])}M${ecken([q(400, -15)])}L${ecken([q(400, 15)])}`, 3.5) + viereck([q(4, 0), q(18, -6), q(18, 6)], INK, 0); };
    // Liegt der Stift, öffnet sich die Hand und zieht sich nach rechts unten zurück
    const w = mische(wa, wa, legt); if (los <= 0) { const h = handZeichnen({ haltung: "stift", ansicht: "seite", g: 0.74, dreh: -34, strich: 6, vor: ["daumen"] }); return s + `<g transform="translate(${r1(sp[0] - S0[0])} ${r1(sp[1] - S0[1])})">` + h.ganz + stiftBei(S0[0], S0[1], wa) + h.vorn + "</g>"; }
    const h = handZeichnen({ haltung: handMischen("stift", "offen", klemme(los * 2.4)), ansicht: "seite", g: 0.74, dreh: -34, strich: 6 }); return s + stiftBei(sp[0], sp[1], w) + `<g transform="translate(${r1(sp[0] - S0[0] + 1000 * los)} ${r1(sp[1] - S0[1] + 620 * los)})">` + h.ganz + "</g>";
  }
};
/* ---- Fassungen für einzelne Folgen, mit den Hilfen aus Paket 48 in einem eigenen Block ---- */
const fassungen = (() => {
const linie = (w = 4) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const rechteck = (x, y, b, h, fill = WEISS, w = 5, mehr = "") => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(b)}" height="${r1(h)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const vieleck = (p, fill = WEISS, w = 5, mehr = "") => `<polygon points="${ecken(p)}" fill="${fill}"${w ? linie(w) : ""}${mehr}/>`;
const strich = (d, w = 5, mehr = "") => `<path d="${d}" fill="none"${linie(w)}${mehr}/>`;
const am = (x, y, innen, mehr = "") => `<g transform="translate(${r1(x)} ${r1(y)})${mehr}">${innen}</g>`;
function setze(g, svg) { if (g.bild !== svg) { g.bild = svg; g.innerHTML = svg; } }
const grund = (id, innen = "") => `<defs>${RASTER(id)}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>${innen}`;
const weich = (f, ab, n) => { const u = anteil(f, ab, n); return u * u * (3 - 2 * u); };
const weichU = u => MENSCH.weich(u);
const strahlen = (x, y, r, l, n, von = 0, bis = 360, w = 6) => { let d = ""; for (let i = 0; i < n; i++) { const a = (von + (bis - von) * i / (bis - von < 360 ? n - 1 : n)) * Math.PI / 180; d += `M${ecken([[x + r * Math.cos(a), y + r * Math.sin(a)]])}L${ecken([[x + (r + l) * Math.cos(a), y + (r + l) * Math.sin(a)]])}`; } return strich(d, w); };
const steh = MENSCH.stand;

/* ---- 938 Ein Nicken, dreimal (Fortsetzung von 247) ------------------------------
   Eine Person nickt kurz. Wie ein Tor wird es aus drei Blickwinkeln wiederholt: von vorn ganz nah, von schräg hinten, von der Seite. */
const p21nicken = {
  n: 262, NICK: 26, SCHNITT: [54, 112, 170, 228],
  baue(svg) { svg.innerHTML = grund("p21n", "<g></g><g></g>"); [this.bild, this.rand] = [...svg.children].slice(-2); },
  /* Tiefe des Nickens zum Zeitpunkt t zwischen 0 und 1: holt ein wenig nach oben aus, geht hinunter und zurück */
  tiefe: t => t <= 0 || t >= 1 ? 0 : t < .22 ? -.22 * Math.sin(Math.PI * t / .22) : Math.sin(Math.PI * weichU((t - .22) / .78)),
  figur(x, y, g, blick, q, f, w = 5) {
    const s = Math.sin(blick * Math.PI / 180), v = Math.cos(blick * Math.PI / 180);
    // von der Seite neigt sich der Kopf, von vorn sinkt er und die Augen gehen nach unten
    return MENSCH.zeichne({ wer: "wellen", x, y, g, blick, strich: w, beine: steh(x, y, blick, g), lid: q > .45 ? 1 : MENSCH.lid(f, 5), mund: "laecheln", seh: [0, .8 * Math.max(q, 0)], kopf: { neig: 17 * q * s, dy: 5.4 * q * Math.max(Math.abs(v), .35) * (v < 0 ? .7 : 1) }, kruemme: 5 * Math.max(q, 0) * Math.abs(s), arme: [{ winkel: [4, 12] }, { winkel: [4, 12] }] });
  },
  zeige(f) {
    const { NICK, SCHNITT: [A, B, C, D], tiefe } = this; let g = "", z = "";
    const tisch = (x0, x1, y, h) => rechteck(x0 + 26, y, 18, h, WEISS, 5) + rechteck(x1 - 44, y, 18, h, WEISS, 5) + rechteck(x0, y - 18, x1 - x0, 22, WEISS, 5), becher = (x, y, k = 1) => am(x, y, strich("M20,-34q24,0 24,14t-24,14", 5) + `<path d="M-24,-44H24L20,0H-20Z" fill="${WEISS}"${linie(5)}/>`, ` scale(${k})`);
    const totale = (q) => NATUR.platte(330, 1600, 850, { tiefe: 74, dicke: 22 }) + this.figur(800, 850, 4.3, 45, q, f) + tisch(1010, 1400, 610, 240) + becher(1120, 592) + am(1270, 592, rechteck(-60, -14, 120, 14, WEISS, 5) + rechteck(-52, -28, 104, 14, INK, 5));
    if (f < A) g = totale(tiefe((f - NICK) / 16));
    else if (f < B) { const u = (f - A) / (B - A); g = this.figur(960, 1460 + 10 * u, 10.5 + .5 * u, 0, tiefe((u - .12) / .76), f, 7); }
    else if (f < C) { const u = (f - B) / (C - B), q = tiefe((u - .12) / .76); g = `<rect width="${W}" height="${H}" fill="url(#p21n)"/>` + rechteck(240, 90, 1440, 800, PAPIER, 6) + strich("M240,290H1680M240,690H1680M720,90V890M1200,90V890", 3.5) + this.figur(960 - 14 * u, 1400, 9, 225, q, f, 7); }
    else if (f < D) { const u = (f - C) / (D - C), q = tiefe((u - .12) / .76), x = 830 + 14 * u; g = this.figur(x, 1370, 9.4, 90, q, f, 7);
      // Messbogen neben dem Kopf: wie tief es war
      const m = weich(u, .5, .2), c = [x + 40, 760]; if (m > 0) g += strich(`M${r1(c[0] + 330)},${c[1] - 250}h96M${r1(c[0] + 330)},${c[1] - 250 + 62 * m}h96M${r1(c[0] + 378)},${c[1] - 250}v${r1(62 * m)}`, 8); }
    else { const u = weich(f, D, 14); g = totale(0) + ""; if (u > 0) g += strahlen(800, 444, 118, 34 * (1 - anteil(f, D + 8, 16)), 9, -170, -10, 8); }
    if (f >= A && f < D) z = vieleck([[150, 70], [150, 130], [98, 100]], INK, 3) + vieleck([[212, 70], [212, 130], [160, 100]], INK, 3) + strich("M50,110V40H120M1870,110V40H1800M50,790V860H120M1870,790V860H1800", 8);
    setze(this.bild, g); setze(this.rand, z);
  }
};

return { p21nicken };
})();

Object.assign(EFFEKTE, fassungen);
Object.assign(EFFEKTE, { p21sekunden: sekunden, p21nachbild: nachbild, p21schleife: schleife, p21tempo: tempo, p21leben: leben, p21klappe: klappenwechsel, p21daumen: daumenkino, p21zeitlupe: zeitlupe, p21takt: takt, p21form: form, p21aussetzer: aussetzer, p21choreo: choreo });
}
