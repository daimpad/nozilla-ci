/* ============================================================================
   Spezialeffekte: gemeinsame Werkzeuge (Prototyp, nicht Teil des CI).
   Ein Effekt ist { n: Bilder der Schleife, baue(el, variante), zeige(f) }.
   30 Bilder je Sekunde, alles aus f gerechnet: dasselbe Bild kommt immer wieder.
   Diese Datei ändert nur, wer den Musterbogen führt. Pakete ergänzen, nichts umbauen.
============================================================================ */
"use strict";
const W = 1920, H = 1080, INK = "#000", GRUEN = "#00FF9C", PAPIER = "#FFFEE5";
const PI2 = Math.PI * 2;
/* Hauskurve cubic-bezier(.2, 0, 0, 1) */
function haus(t) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  let lo = 0, hi = 1, u = 0;
  for (let i = 0; i < 22; i++) {
    u = (lo + hi) / 2;
    if (3 * (1 - u) * (1 - u) * u * 0.2 + u * u * u < t) lo = u; else hi = u;
  }
  return 3 * (1 - u) * u * u + u * u * u;
}
const weg = (f, ab, n) => haus((f - ab) / n);
const anteil = (f, ab, n) => Math.min(Math.max((f - ab) / n, 0), 1);
const mische = (a, b, u) => a + (b - a) * u;
const zufall = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const r1 = x => Math.round(x * 10) / 10;

/* Eine Szene mit eigenen Kennungen, damit sie mehrfach auf der Seite stehen kann */
const szene = (name, pre) => SZENEN[name].replaceAll('id="' + name + '-', 'id="' + pre + '-').replaceAll('url(#' + name + '-', 'url(#' + pre + '-');
const welt = g => g.querySelector("g[clip-path] > g");
const ding = (g, id) => g.querySelector('[data-id="' + id + '"]');
const NS = "http://www.w3.org/2000/svg";
function neu(eltern, svg, vor) {
  const t = document.createElementNS(NS, "g");
  t.innerHTML = svg;
  eltern.insertBefore(t, vor || null);
  return t;
}
const mitteVon = el => { const b = el.getBBox(); return [b.x + b.width / 2, b.y + b.height / 2, b.width, b.height]; };

/* Hier melden die Pakete an: Effekte, Szenen (kern/szenen.js), Maße und gerechnete Figurenbilder */
const EFFEKTE = {}, MASS = {}, SPUR = {};

/* Mauszeiger, Spitze bei (0, 0) */
const ZEIGER = "0,0 0,150 35,118 58,172 88,159 65,107 112,107";

/* Ein SVG als Bild für die Leinwand. Es kennt die Schriften der Seite nicht: Wer die Seite führt, legt sie als
   @font-face mit data-Adressen in SCHRIFTEN ab, dann reisen sie mit. */
let SCHRIFTEN = "";
function svgBild(svg) {
  const i = new Image();
  i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="${NS}" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SCHRIFTEN && svg.includes("font-family") ? `<style>${SCHRIFTEN}</style>` : ""}${svg}</svg>`);
  return i;
}
/* Szene als Bild für Effekte auf Leinwand */
const bilder = {};
function alsBild(name) {
  if (!bilder[name]) {
    bilder[name] = svgBild(SZENEN[name]);
  }
  return bilder[name];
}
/* einmal rastern: ein SVG würde bei jedem drawImage neu gezeichnet */
function gerastert(bild) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  c.getContext("2d").drawImage(bild, 0, 0, W, H);
  return c;
}

const WEISS = "#fff";
/* Boden-Isometrie der Szenen: Einheit (24, 12), z in Bildpunkten des Szenenmaßes, s Vergrößerung */
const ipw = (r, l, z, s) => [s * 24 * (r - l), s * (12 * (r + l) - z)];
const ecken = ps => ps.map(p => r1(p[0]) + "," + r1(p[1])).join(" ");
const versatz = w => { const m = w.transform.baseVal.getItem(0).matrix; return [m.e, m.f]; };
const weltIn = g => g.querySelector('[data-id]').parentNode;
const viele = (g, id) => [...g.querySelectorAll('[data-id="' + id + '"]')];
const RASTER = id => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.3"/></pattern>`;
/* Quader in der Isometrie, drei sichtbare Flächen */
function kasten(r, l, z, a, b, h, s, links, oben = WEISS, rechts = WEISS, strich = 3.8) {
  const P = (...q) => ecken(q.map(x => ipw(...x, s))), k = ` stroke="${INK}" stroke-width="${strich}" stroke-linejoin="round"`;
  return `<polygon points="${P([r, l + b, z], [r + a, l + b, z], [r + a, l + b, z + h], [r, l + b, z + h])}" fill="${links}"${k}/>` +
    `<polygon points="${P([r + a, l, z], [r + a, l + b, z], [r + a, l + b, z + h], [r + a, l, z + h])}" fill="${rechts}"${k}/>` +
    `<polygon points="${P([r, l, z + h], [r + a, l, z + h], [r + a, l + b, z + h], [r, l + b, z + h])}" fill="${oben}"${k}/>`;
}
/* Glied der großen Hand: ein dicker Zug mit Tintenrand */
const zug = (p, w, farbe) => `<polyline points="${ecken(p)}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const glied = (p, w) => zug(p, w + 12, INK) + zug(p, w, WEISS);
/* Finger der großen Hand: weicher Bogen durch drei Punkte */
const finger3 = (p, w) => {
  const c = [0, 1].map(i => p[1][i] * 1.75 - (p[0][i] + p[2][i]) * 0.375), d = `M${ecken([p[0]])}Q${ecken([c])} ${ecken([p[2]])}`;
  return [[w + 12, INK], [w, WEISS]].map(q => `<path d="${d}" fill="none" stroke="${q[1]}" stroke-width="${q[0]}" stroke-linecap="round"/>`).join("");
};
/* Zeigehand von oben: Spitze des Zeigefingers bei (0, 0), zeigt nach rechts, der Arm läuft nach links aus dem Bild */
function zeigehand(x, y, winkel, g = 1) {
  const ball = [[-225, 6], [-215, 142], [-385, 128], [-385, 22]], arm = [[-385, 74], [-1700, 74]];
  const flaeche = (rand, farbe) => `<polygon points="${ecken(ball)}" fill="${farbe}" stroke="${farbe}" stroke-width="${46 + rand}" stroke-linejoin="round"/>` + `<polyline points="${ecken(arm)}" stroke="${farbe}" stroke-width="${126 + rand}" fill="none"/>`;
  return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${winkel}) scale(${g})">` + flaeche(12, INK) + glied([[-330, 0], [-28, 0]], 56) +
    [52, 100, 144].map((q, i) => glied([[-300, q], [[-168, -160, -172][i], q]], 46)).join("") + finger3([[-350, 4], [-268, -62], [-150, -56]], 46) + flaeche(0, WEISS) + "</g>";
}
/* Szene in vertauschten Tönen: Tinte wird Papier, Papier und Weiß werden Tinte; Grün bleibt */
const umgekehrt = (svg, papier = "#000000") => svg.replaceAll("#000000", "@T").replaceAll("#FFFFFF", "#000000").replaceAll("#FFFEE5", papier).replaceAll("@T", "#FFFEE5");
/* Dichtes Raster für vertauschte Töne: umgekehrt(svg, `url(#${id})`) legt es an die Stelle des Papiers, damit keine große schwarze Fläche entsteht */
const DICHT = id => `<pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6"/><circle cx="3" cy="3" r="1.75" fill="${PAPIER}"/></pattern>`;
/* Ein Motiv kürzen: ohne nennt ruhige Strecken [von, bis], dort entfällt jedes zweite Bild; Bewegungen bleiben, wie sie sind */
const gestrafft = (e, ohne) => { const plan = []; for (let f = 0; f < e.n; f++) if (!ohne.some(([a, b]) => f >= a && f <= b && (f - a) % 2 === 0)) plan.push(f); return { ...e, n: plan.length, zeige(f, ...r) { return e.zeige.call(this, plan[Math.min(Math.floor(f), plan.length - 1)], ...r); } }; };
/* Tempo ändern, ohne das Motiv neu zu schreiben: l nennt Strecken [ab, bis, Tempo] in alten Bildern, 0.7 läuft langsamer, 1.5 schneller;
   die Übergänge sind weich. n folgt daraus, `ende` in karten.json ist mitzuziehen. */
const imTempo = (e, l) => {
  const plan = [0], rand = 5, an = t => { const u = Math.min(Math.max(t, 0), 1); return u * u * (3 - 2 * u); };
  for (let x = 0; x < e.n - 1;) { x += l.reduce((v, [a, b, k]) => v + (k - 1) * an((x - a) / rand + 1) * an((b - x) / rand + 1), 1); plan.push(Math.min(Math.round(x * 1000) / 1000, e.n - 1)); }
  return { ...e, n: plan.length, plan, zeige(f, ...r) { return e.zeige.call(this, plan[Math.min(Math.floor(f), plan.length - 1)], ...r); } };
};
/* Ruhige Fahrt: Solange die Kamera schnell ist, werden die Innenlinien dünn, sonst flimmert ein Muster aus Fächern, Fenstern oder Fugen.
   l nennt die schnellen Strecken [ab, bis]; Ergebnis 1 in Ruhe, sonst klein. Umrisse bleiben, wie sie sind. */
const feinInFahrt = (f, l, klein = 0.3, rand = 13) => l.reduce((v, [a, b]) => { const t = Math.min(Math.max(Math.min((f - a) / rand + 1, (b - f) / rand + 1), 0), 1); return Math.min(v, 1 - (1 - klein) * t * t * (3 - 2 * t)); }, 1);
/* dasselbe für fertig gezeichnetes SVG: Linien bis zur Stärke `bis` werden um k dünner */
const duenner = (s, k, bis = 4.5) => k > 0.99 ? s : s.replace(/stroke-width="([\d.]+)"/g, (a, w) => +w > bis ? a : `stroke-width="${Math.round(w * k * 100) / 100}"`);
/* Raster einer gezoomten Gruppe `translate(x y) scale(z)` ans Bild heften: Die Punkte bleiben gleich fein und stehen still, nur die Formen fahren */
const rasterFest = (muster, x, y, z) => muster.forEach(m => m.setAttribute("patternTransform", `scale(${(1 / z).toFixed(5)}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`));
/* Ein loses Blatt, frei im Raum gedreht (a, b in rad), Mitte (0, 0) */
function blatt(a, b, g = 1) {
  const p = (x, y) => [g * (x * Math.cos(a) - y * Math.sin(a) * Math.cos(b)), g * (x * Math.sin(a) + y * Math.cos(a) * Math.cos(b)) * 0.8];
  const z = (y, x) => "M" + ecken([p(-20, y)]) + "L" + ecken([p(x, y)]);
  return `<polygon points="${ecken([p(-30, -42), p(30, -42), p(30, 42), p(-30, 42)])}" fill="${WEISS}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="${z(-24, 20)}${z(-10, 20)}${z(4, 8)}" stroke="${INK}" stroke-width="3"/>`;
}
