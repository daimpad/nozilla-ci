/* Paket 20: Linie und Zeichnung. Bauweise siehe pipeline/LIESMICH.md. */
"use strict";
{
const strich = (w = 3.8) => ` stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"`;
const linie = (d, w = 4, mehr = "") => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${mehr}/>`;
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
/* Sichtbare Striche eines Dings als kurze Stücke [x1, y1, x2, y2]; was spätere Flächen verdecken, fällt weg */
const formen = el => [...el.querySelectorAll("polygon,path,rect,circle,ellipse,polyline")];
function frei(alle, i, x, y, svg) {
  const pt = svg.createSVGPoint();
  for (let k = i + 1; k < alle.length; k++) {
    if (alle[k].getAttribute("fill") === "none") continue;
    let drin = true;
    for (const [a, b] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) { pt.x = x + a; pt.y = y + b; if (!alle[k].isPointInFill(pt)) { drin = false; break; } }
    if (drin) return false;
  }
  return true;
}
const gezogen = e => (e.getAttribute("stroke") && e.getAttribute("stroke") !== "none") || e.getAttribute("fill") === "#000000";
function sichtbar(el, schritt) {
  const alle = formen(el), svg = el.ownerSVGElement, aus = [], da = new Set();
  alle.forEach((e, i) => {
    if (!gezogen(e)) return;
    const L = e.getTotalLength(), n = Math.max(Math.round(L / schritt), 1);
    let a = e.getPointAtLength(0);
    for (let j = 1; j <= n; j++) {
      const b = e.getPointAtLength(L * j / n), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, k = Math.round(x / schritt * 2) + "," + Math.round(y / schritt * 2);
      if (Math.hypot(b.x - a.x, b.y - a.y) < L / n * 1.05 && !da.has(k) && frei(alle, i, x, y, svg)) { da.add(k); aus.push([a.x, a.y, b.x, b.y]); }
      a = b;
    }
  });
  return aus;
}
/* Sichtbare gerade Kanten in ganzer Länge */
function kanten(el) {
  const alle = formen(el), svg = el.ownerSVGElement, aus = [], da = new Set();
  alle.forEach((e, i) => {
    if (!gezogen(e)) return;
    const zuege = e.tagName === "path" ? e.getAttribute("d").split("M").slice(1).map(t => t.match(/-?[\d.]+/g).map(Number)) : [e.getAttribute("points").match(/-?[\d.]+/g).map(Number)];
    for (const z of zuege) {
      const p = []; for (let k = 0; k + 1 < z.length; k += 2) p.push([z[k], z[k + 1]]);
      if (e.tagName === "polygon") p.push(p[0]);
      p.slice(1).forEach((b, k) => {
        const a = p[k], n = 24; let von = -1, bis = -1;
        for (let t = 0; t <= n; t++) if (frei(alle, i, mische(a[0], b[0], (t + 0.5) / (n + 1)), mische(a[1], b[1], (t + 0.5) / (n + 1)), svg)) { if (von < 0) von = t; bis = t; }
        if (von < 0 || bis - von < 3) return;
        const u = von / n, v = bis / n, q = [mische(a[0], b[0], u), mische(a[1], b[1], u), mische(a[0], b[0], v), mische(a[1], b[1], v)];
        const s = [[q[0], q[1]], [q[2], q[3]]].map(x => x.map(y => Math.round(y / 5)).join(",")).sort().join(";");
        if (!da.has(s)) { da.add(s); aus.push(q); }
      });
    }
  });
  return aus;
}
/* Ding in die Mitte (x, y) gerückt; gibt Gruppe und Versatz zurück */
function gerueckt(eltern, name, id, x, y) {
  const g = neu(eltern, `<g>${teil(name, id)}</g>`), [mx, my] = mitteVon(g.firstChild);
  g.firstChild.setAttribute("transform", `translate(${r1(x - mx)} ${r1(y - my)})`);
  return { g, dx: x - mx, dy: y - my };
}
const verschoben = (l, dx, dy) => l.map(q => [q[0] + dx, q[1] + dy, q[2] + dx, q[3] + dy]);

/* ---- 168 Linien laufen weg --------------------------------------------- */
const linienlauf = {
  n: 210,
  baue(svg) {
    svg.innerHTML = grund("p20l-r", "<g></g>");
    const hol = (n, x, y) => { const o = gerueckt(svg, n, "p20l-r", x, y); return [o.g, verschoben(sichtbar(o.g.firstChild, 15), o.dx, o.dy)]; };
    const [ga, a] = hol("p20-haus-gross", 960, 480), [gb, b] = hol("p20-bus", 960, 470);
    [this.ga, this.gb] = [ga, gb];
    const N = Math.max(a.length, b.length), sort = l => l.map((q, i) => [q, Math.atan2(q[1] - 480, q[0] - 960) + 0.35 * zufall(i)]).sort((x, y) => x[1] - y[1]).map(x => x[0]);
    const A = sort(a), B = sort(b);
    // gleich viele Striche auf beiden Seiten: fehlende laufen zu zweit auf eine Stelle
    this.p = Array.from({ length: N }, (_, i) => {
      const u = A[Math.floor(i * A.length / N)], v = B[Math.floor(i * B.length / N)], m = q => [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, Math.atan2(q[3] - q[1], q[2] - q[0]), Math.hypot(q[2] - q[0], q[3] - q[1])];
      const [ax, ay, aw, al] = m(u), [bx, by, bw, bl] = m(v), z = zufall(i + 9);
      // Umweg über das freie Blatt
      return { ax, ay, aw, al, bx, by, bw, bl, z, wx: 960 + 780 * Math.cos(i / N * PI2 + 1.2) * (0.75 + 0.3 * z), wy: 500 + 390 * Math.sin(i / N * PI2 + 1.2) * (0.75 + 0.3 * zufall(i + 700)), ab: 26 + 34 * zufall(Math.floor(i / 7)) };
    });
    this.l = neu(svg, linie("", 4)).firstChild;
  },
  zeige(f) {
    this.ga.style.display = f < 22 ? "" : "none"; this.gb.style.display = f >= 176 ? "" : "none"; this.l.style.display = f >= 22 && f < 176 ? "" : "none";
    let d = "";
    this.p.forEach((o, i) => {
      const t = klemme((f - o.ab) / 108), q = 1 - t, x = q * q * o.ax + 2 * q * t * (o.wx * 1.45 - 0.225 * (o.ax + o.bx)) + t * t * o.bx, y = q * q * o.ay + 2 * q * t * (o.wy * 1.3 - 0.15 * (o.ay + o.by)) + t * t * o.by;
      const vx = 2 * q * ((o.wx * 1.45 - 0.225 * (o.ax + o.bx)) - o.ax) + 2 * t * (o.bx - (o.wx * 1.45 - 0.225 * (o.ax + o.bx))), vy = 2 * q * ((o.wy * 1.3 - 0.15 * (o.ay + o.by)) - o.ay) + 2 * t * (o.by - (o.wy * 1.3 - 0.15 * (o.ay + o.by)));
      // unterwegs krabbelt der Strich: Er krümmt und streckt sich und hat zwei Beinchen
      const los = Math.min(t / 0.1, 1), an = Math.min((1 - t) / 0.12, 1), lauf = Math.min(los, an), lw = Math.atan2(vy, vx), dreh = (a, b, u) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;
      const kipp = (a, u) => Math.abs(Math.atan2(Math.sin(a - lw), Math.cos(a - lw))) > Math.PI / 2 ? a + Math.PI : a;
      const w = t < 0.5 ? dreh(kipp(o.aw), lw, sanft(los)) : dreh(kipp(o.bw), lw, sanft(an));
      const L = mische(mische(o.al, o.bl, t), 19, lauf), s = Math.sin(f * 0.75 + i * 1.7) * lauf, h = L / 2 * (1 - 0.16 * (s + 1) * lauf), c = Math.cos(w), n = Math.sin(w), P = (u, v) => ecken([[x + u * c - v * n, y + u * n + v * c]]);
      d += `M${P(-h, 0)}Q${P(0, -7 * (s + 1) * lauf)} ${P(h, 0)}`;
      if (lauf > 0.6 && i % 3 === 0) d += `M${P(-4, 0)}L${P(-4 + 5 * s, 8)}M${P(5, 0)}L${P(5 - 5 * s, 8)}`;
    });
    this.l.setAttribute("d", d);
  }
};

/* ---- 175 Origami ------------------------------------------------------- */
const origami = {
  n: 220,
  baue(svg) {
    svg.innerHTML = grund("p20o-r", '<g transform="translate(960 470)"></g>');
    this.g = svg.lastElementChild;
    const B = 300, HO = 400;
    const inhalt = []; for (let i = 0; i < 9; i++) { const y = -300 + i * 72, k = i === 6 || i === 8; inhalt.push([[k ? -164 : -220, y], [i % 3 === 2 ? 40 : 220, y]]); }
    for (const y of [120, 264]) inhalt.push([[-220, y], [-188, y]], [[-188, y], [-188, y + 32]], [[-188, y + 32], [-220, y + 32]], [[-220, y + 32], [-220, y]]);
    this.inhalt = inhalt;
    const lagen = [[{ p: [[-B, -HO], [B, -HO], [B, HO], [-B, HO]], m: [1, 0, 0, 1, 0, 0], v: true }]];
    // Knicke: Punkt auf der Linie und Richtung zur Seite, die sich bewegt
    const q = Math.SQRT1_2;
    this.k = [[[0, -HO], [-q, -q]], [[0, -HO], [q, -q]], [[0, 205], [0, 1]], [[-238, 0], [-1, 0]], [[238, 0], [1, 0]]];
    this.stand = lagen;
    for (const k of this.k) lagen.push(this.knick(lagen[lagen.length - 1], k, 1).flat());
  },
  mal: (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]],
  /* Lagen an der Linie teilen; u = 0 offen, 1 gefaltet. Rückgabe: [ruhende, bewegte] */
  knick(lagen, [o, n], u) {
    const c = Math.cos(Math.PI * u), k = c - 1, F = [1 + k * n[0] * n[0], k * n[0] * n[1], k * n[0] * n[1], 1 + k * n[1] * n[1]], s = o[0] * n[0] + o[1] * n[1];
    F.push(-k * s * n[0], -k * s * n[1]);
    const ruht = [], geht = [];
    for (const l of lagen) {
      const d = l.p.map(p => { const q = this.mal(l.m, p); return (q[0] - o[0]) * n[0] + (q[1] - o[1]) * n[1]; });
      const seite = z => { const r = []; l.p.forEach((p, i) => { const j = (i + 1) % l.p.length; if (d[i] * z >= 0) r.push(p); if (d[i] * d[j] < -1e-9) { const t = d[i] / (d[i] - d[j]); r.push([mische(p[0], l.p[j][0], t), mische(p[1], l.p[j][1], t)]); } }); return r; };
      const flaeche = r => Math.abs(r.reduce((a, p, i) => { const b = r[(i + 1) % r.length]; return a + p[0] * b[1] - b[0] * p[1]; }, 0)) > 20;
      const a = seite(-1), b = seite(1), M = l.m;
      if (a.length > 2 && flaeche(a)) ruht.push({ ...l, p: a });
      if (b.length > 2 && flaeche(b)) geht.push({ p: b, v: u > 0.5 ? !l.v : l.v, m: [F[0] * M[0] + F[2] * M[1], F[1] * M[0] + F[3] * M[1], F[0] * M[2] + F[2] * M[3], F[1] * M[2] + F[3] * M[3], F[0] * M[4] + F[2] * M[5] + F[4], F[1] * M[4] + F[3] * M[5] + F[5]] });
    }
    return [ruht, u > 0.5 ? geht.reverse() : geht];
  },
  male(l) {
    const P = p => this.mal(l.m, p);
    let g = `<polygon points="${ecken(l.p.map(P))}" fill="${l.v ? WEISS : "url(#p20o-r)"}"${strich(5)}/>`, d = "";
    if (l.v) for (const [a, b] of this.inhalt) {
      let t0 = 0, t1 = 1; const n = l.p.length, um = l.p.reduce((s, p, i) => { const q = l.p[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
      for (let i = 0; i < n; i++) { const p = l.p[i], q = l.p[(i + 1) % n], nx = -(q[1] - p[1]) * um, ny = (q[0] - p[0]) * um, da = (a[0] - p[0]) * nx + (a[1] - p[1]) * ny, db = (b[0] - p[0]) * nx + (b[1] - p[1]) * ny; if (da < 0 && db < 0) { t1 = -1; break; } if (da < 0) t0 = Math.max(t0, da / (da - db)); else if (db < 0) t1 = Math.min(t1, da / (da - db)); }
      if (t1 > t0) { const z = t => [mische(a[0], b[0], t), mische(a[1], b[1], t)]; d += "M" + ecken([P(z(t0))]) + "L" + ecken([P(z(t1))]); }
    }
    return g + (d ? linie(d, 4) : "");
  },
  zeige(f0) {
    const f = f0 < 188 ? f0 : 176 * (1 - (f0 - 188) / 32), AB = [16, 30, 52, 74, 88], D = [18, 18, 18, 16, 16];
    let i = 0; while (i < this.k.length && f >= AB[i] + D[i]) i++;
    const u = i < this.k.length ? weg(f, AB[i], D[i]) : 0, [ruht, geht] = u > 0 ? this.knick(this.stand[i], this.k[i], Math.min(u, 0.9999)) : [this.stand[i], []];
    // wenden: Die ganze Faltung dreht sich um die Hochachse, vorn steht dann das Haus
    const w = sanft(anteil(f, 114, 20)), c = Math.cos(Math.PI * w), hinten = c < 0;
    let g = "";
    if (!hinten) g = [...ruht, ...geht].map(l => this.male(l)).join("");
    else { g = [...ruht].reverse().map(l => this.male({ ...l, v: !l.v })).join("");
      const z = sanft(anteil(f, 138, 22));
      if (z > 0) g += `<g transform="scale(-1 1)"><rect x="-58" y="${r1(205 - 190 * z)}" width="116" height="${r1(190 * z)}" fill="${GRUEN}"${strich(5)}/>` + [-190, 112].map(x => `<rect x="${x}" y="-35" width="${r1(78 * z)}" height="96" fill="${PAPIER}"${strich(5)}/>`).join("") + `<rect x="-34" y="-246" width="${r1(68 * z)}" height="68" fill="${PAPIER}"${strich(5)}/>` + "</g>"; }
    // das Blatt bleibt beim Falten in der Mitte
    const mitte = [0, 0, 0, 65, 65, 65][i] || 0, y = mische(mitte, [0, 0, 65, 65, 65, 65][i] || 0, u), x = Math.abs(c) < 0.02 ? 0.02 : Math.abs(c);
    this.g.setAttribute("transform", `translate(960 ${r1(460 + y)}) scale(${(hinten ? -x : x).toFixed(3)} 1)`);
    this.g.innerHTML = g;
  }
};

/* ---- 179 Schwarm ------------------------------------------------------- */
const schwarm = {
  n: 240, leinwand: true,
  baue(c) {
    this.c = c.getContext("2d");
    const N = this.N = 460, formen = ["M560,470L960,130L1360,470H1270V850H1060V600H860V850H650V470Z", "M440,390H1010V210L1480,500L1010,790V610H440Z", "M500,500L620,380L850,610L1330,130L1450,250L850,850Z"];
    this.f = formen.map(d => {
      const p = new Path2D(d); let q = [];
      for (let g = 44; g > 14; g -= 0.25) { const alt = q; q = []; for (let y = 60; y < 900; y += g) for (let x = 360; x < 1560; x += g) if (this.c.isPointInPath(p, x, y)) q.push([x, y]); if (q.length > N) { q = alt; break; } }
      // Nachbarn bleiben ungefähr Nachbarn
      return Array.from({ length: N }, (_, i) => i < q.length ? q[i] : q[Math.floor(zufall(i) * q.length)]).map((v, i) => [v, Math.atan2(v[1] - 490, v[0] - 960) + 0.5 * zufall(i)]).sort((a, b) => a[1] - b[1]).map(v => v[0]);
    });
  },
  zeige(f) {
    const c = this.c, T = 80, k = Math.floor(f / T), t0 = f - k * T;
    c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    const A = this.f[k], B = this.f[(k + 1) % 3];
    for (let i = 0; i < this.N; i++) {
      const z = zufall(i), t = klemme((t0 - 28 - 10 * z) / 42), u = sanft(t), s = Math.sin(Math.PI * u), a = A[i], b = B[i];
      // Flug: ein gemeinsamer Bogen, darin kleine eigene Schleifen
      const w = 5.2 * u + i / this.N * PI2, x = mische(a[0], b[0], u) + s * (330 * Math.cos(w) + 90 * Math.sin(w * 3 + z * 9)), y = mische(a[1], b[1], u) + s * (190 * Math.sin(w * 2) + 70 * Math.cos(w * 3 + z * 7));
      const g = 19 - 5 * s, dreh = s * 3 * (z - 0.5) * 6;
      c.save(); c.translate(x, y); c.rotate(dreh);
      const haken = (k === 2 && t < 0.35) || (k === 1 && t > 0.8);
      c.fillStyle = haken ? GRUEN : INK; c.fillRect(-g / 2, -g / 2, g, g);
      if (haken) { c.lineWidth = 2.5; c.strokeStyle = INK; c.strokeRect(-g / 2, -g / 2, g, g); }
      c.restore();
    }
  }
};

/* ---- 184 Fließende Verwandlung ------------------------------------------ */
const verwandlung = {
  n: 240, varianten: { dinge: "Ordner, Laptop, Haus", formular: "Formular, Datei, Karteikarte, Datensatz" },
  /* Vier flache Stationen: Umriss (Vieleck) und Innenlinien, Mitte (960, 480) */
  blaetter() {
    const X = 960, Y = 480, q = (x, y, b, h) => [[x, y, x + b, y], [x + b, y, x + b, y + h], [x + b, y + h, x, y + h], [x, y + h, x, y]].map(l => l.map((v, i) => v + (i % 2 ? Y : X))), z = (x, y, b) => [x + X, y + Y, x + X + b, y + Y];
    // Formular: Kopfzeile, Felder mit Bezeichnung, zwei Kästchen, Unterschrift
    const formular = [[[-250, -350], [250, -350], [250, 350], [-250, 350]], [z(-200, -290, 230), z(-200, -262, 150), ...[-200, -110, -20].flatMap(y => [z(-200, y - 14, 90), ...q(-200, y, 400, 48)]), ...q(-200, 80, 40, 40), z(-140, 100, 150), ...q(-200, 146, 40, 40), z(-140, 166, 190), z(20, 290, 180), z(-200, 290, 130)]];
    // Datei: ein Blatt im Bildschirmformat mit umgeknickter Ecke und Marke
    const datei = [[[-230, -300], [110, -300], [230, -180], [230, 300], [-230, 300]], [[X + 110, Y - 300, X + 110, Y - 180], [X + 110, Y - 180, X + 230, Y - 180], z(-160, -90, 320), z(-160, -40, 320), z(-160, 10, 220), ...q(-160, 110, 200, 110), z(-130, 145, 140), z(-130, 180, 90)]];
    // Karteikarte: quer, mit Reiter, Kopflinie und Zeilen
    const karte = [[[-380, -200], [-340, -262], [-120, -262], [-80, -200], [380, -200], [380, 240], [-380, 240]], [z(-310, -226, 160), z(-380, -110, 760), z(-330, -154, 260), z(-330, -40, 660), z(-330, 30, 660), z(-330, 100, 660), z(-330, 170, 420)]];
    // Datensatz: eine Zeile einer Tabelle, vier Felder, das erste mit einer Nummer
    const satz = [[[-620, -80], [620, -80], [620, 80], [-620, 80]], [[X - 450, Y - 80, X - 450, Y + 80], [X - 90, Y - 80, X - 90, Y + 80], [X + 300, Y - 80, X + 300, Y + 80], z(-560, -24, 50), z(-560, 0, 50), z(-560, 24, 50), z(-400, -16, 250), z(-400, 18, 160), z(-40, -16, 280), z(-40, 18, 200), z(350, -16, 200), z(350, 18, 120)]];
    return [formular, datei, karte, satz].map(([e, l]) => {
      // 360 Punkte gleichmäßig auf dem Umriss, vom Punkt oben über der Mitte an
      const P = [...e, e[0]], L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), ganz = L.reduce((a, b) => a + b), an = d => { let i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; const u = d / L[i]; return [X + mische(P[i][0], P[i + 1][0], u), Y + mische(P[i][1], P[i + 1][1], u)]; };
      let r = [...Array(360)].map((_, i) => an(ganz * i / 360)); const st = r.reduce((b, p, i) => { const w = Math.abs(Math.atan2(p[1] - Y, p[0] - X) + Math.PI / 2); return w < b[1] ? [i, w] : b; }, [0, 9])[0];
      return { u: r.map((_, i) => r[(st + i) % 360]), l, d: "M" + ecken(e.map(p => [p[0] + X, p[1] + Y])) + "Z" };
    });
  },
  baue(svg, variante) {
    svg.innerHTML = grund("p20v-r", "");
    if (variante === "formular") {
      this.b = this.blaetter(); this.f = neu(svg, `<path fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`).firstChild; this.i = neu(svg, linie("", 5)).firstChild; return;
    }
    const namen = ["ordner", "laptop", "wohnhaus"];
    this.o = namen.map(n => {
      const o = gerueckt(svg, "p20-" + n, "p20v-r", 960, 480), u = MASS["p20-umriss"][n].map(p => [p[0] + o.dx, p[1] + o.dy]);
      const cx = 960, cy = 480, st = u.reduce((b, p, i) => { const w = Math.abs(Math.atan2(p[1] - cy, p[0] - cx) + Math.PI / 2); return w < b[1] ? [i, w] : b; }, [0, 9])[0];
      const flaeche = u.reduce((a, p, i) => { const q = u[(i + 1) % u.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
      let r = u.map((_, i) => u[(st + i) % u.length]); if (flaeche < 0) r = [r[0], ...r.slice(1).reverse()];
      const l = verschoben(sichtbar(o.g.firstChild, 9), o.dx, o.dy).sort((a, b) => Math.hypot(a[0] - cx, a[1] - cy) - Math.hypot(b[0] - cx, b[1] - cy));
      return { g: o.g, u: r, l };
    });
    this.f = neu(svg, `<path fill="${WEISS}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`).firstChild;
    this.i = neu(svg, linie("", 4)).firstChild;
  },
  zeige(f) {
    if (this.b) {
      // je Station 60 Bilder: stehen, Innenlinien ziehen sich ein, Umriss fließt, Innenlinien wachsen; zuletzt steht der Datensatz
      const k = Math.min(Math.floor(f / 60), 3), t = f - k * 60, A = this.b[k], B = this.b[Math.min(k + 1, 3)], fluss = k < 3 && t >= 22 && t < 50, u = sanft(anteil(t, 22, 28)), s = Math.sin(Math.PI * u);
      this.f.setAttribute("d", k === 3 || t < 22 ? A.d : !fluss ? B.d : "M" + ecken(A.u.map((a, i) => { const b = B.u[i], w = i / 360 * PI2; return [mische(a[0], b[0], u) + s * 22 * Math.sin(w * 5 + t * 0.22), mische(a[1], b[1], u) + s * 22 * Math.cos(w * 4 - t * 0.2)]; })) + "Z");
      const l = k === 3 ? A.l : t < 22 ? A.l.slice(0, Math.ceil(A.l.length * (1 - anteil(t, 14, 8)))) : t < 48 ? [] : B.l.slice(0, Math.ceil(B.l.length * anteil(t, 47, 12)));
      this.i.setAttribute("d", l.map(q => `M${r1(q[0])},${r1(q[1])}L${r1(q[2])},${r1(q[3])}`).join("")); return;
    }
    // je Station 80 Bilder: stehen, Innenlinien ziehen sich ein, Umriss fließt, Innenlinien wachsen
    const T = 80, k = Math.floor(f / T), t = f - k * T, A = this.o[k], B = this.o[(k + 1) % 3], steht = t < 26 || t >= 76, u = sanft(anteil(t, 34, 30)), s = Math.sin(Math.PI * u);
    this.o.forEach((o, i) => { o.g.style.display = steht && i === (t < 26 ? k : (k + 1) % 3) ? "" : "none"; });
    this.f.style.display = this.i.style.display = steht ? "none" : "";
    if (steht) return;
    const p = A.u.map((a, i) => { const b = B.u[i], w = i / A.u.length * PI2; return [mische(a[0], b[0], u) + s * 26 * Math.sin(w * 5 + t * 0.22), mische(a[1], b[1], u) + s * 26 * Math.cos(w * 4 - t * 0.2)]; });
    this.f.setAttribute("d", "M" + ecken(p) + "Z");
    const l = t < 50 ? A.l.slice(0, Math.floor(A.l.length * (1 - anteil(t, 26, 9)))) : B.l.slice(0, Math.floor(B.l.length * anteil(t, 63, 13)));
    this.i.setAttribute("d", l.map(q => `M${r1(q[0])},${r1(q[1])}L${r1(q[2])},${r1(q[3])}`).join(""));
  }
};

/* ---- 185 Skizze wird fertig --------------------------------------------- */
const skizze = {
  n: 220,
  baue(svg) {
    svg.innerHTML = grund("p20s-r", "");
    const o = gerueckt(svg, "p20-kaffeemaschine", "p20s-r", 960, 480); this.g = o.g;
    this.k = verschoben(kanten(o.g.firstChild), o.dx, o.dy).map((q, i) => ({ q, l: Math.hypot(q[2] - q[0], q[3] - q[1]), i })).sort((a, b) => b.l - a.l);
    const E = this.k.length;
    // Die Schattenseiten der fertigen Maschine sind schwarz, die Kanten zwischen ihnen weiß
    o.g.querySelectorAll('polygon[fill^="url("]').forEach(p => { p.setAttribute("fill", INK); p.setAttribute("stroke", WEISS); });
    this.hilf = neu(svg, linie("", 1.8)).firstChild; this.grob = neu(svg, linie("", 3.2)).firstChild; this.rein = neu(svg, linie("", 5)).firstChild;
    // grob: je Kante drei wacklige Züge, die über die Ecke hinausschießen
    this.z = [];
    this.k.forEach(({ q, l }, i) => { if (l < 26) return; for (let j = 0; j < 3; j++) { const zf = n => zufall(i * 17 + j * 5 + n) - 0.5, ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l, a = -16 + 26 * zf(1), b = l + 16 + 30 * zf(2), P = (t, v) => [q[0] + ux * t - uy * v, q[1] + uy * t + ux * v];
      this.z.push({ p: [P(a, 26 * zf(3)), P(mische(a, b, 0.33), 22 * zf(4)), P(mische(a, b, 0.66), 22 * zf(5)), P(b, 26 * zf(6))], ab: 8 + 58 * (j * E + i) / (3 * E) }); } });
    // Hilfslinien durch die langen Kanten
    this.h = this.k.filter(k => k.l > 110).map(({ q, l }) => { const ux = (q[2] - q[0]) / l, uy = (q[3] - q[1]) / l; return [q[0] - ux * 230, q[1] - uy * 230, q[2] + ux * 230, q[3] + uy * 230]; });
  },
  zeige(f) {
    const fertig = f >= 178, strecke = (q, t) => `M${r1(q[0])},${r1(q[1])}L${r1(mische(q[0], q[2], t))},${r1(mische(q[1], q[3], t))}`;
    this.g.style.display = fertig ? "" : "none";
    const nz = this.z.length, weg0 = anteil(f, 116, 46) * nz;
    let d = "";
    this.z.forEach((z, i) => { const t = klemme((f - z.ab) / 5); if (t <= 0 || i % this.k.length < 0 || (i * 7 % nz) < weg0) return; const n = Math.max(Math.ceil(t * 3), 1); d += kurve(z.p.slice(0, n + 1)); });
    this.grob.setAttribute("d", d);
    const auf = haus(anteil(f, 76, 34)), zu = sanft(anteil(f, 166, 22));
    this.hilf.setAttribute("d", auf > 0 && zu < 1 ? this.h.map((q, i) => { const t = klemme(auf * 1.5 - i / this.h.length * 0.5), m = [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2], s = t * (1 - zu); return s > 0 ? `M${r1(mische(m[0], q[0], s))},${r1(mische(m[1], q[1], s))}L${r1(mische(m[0], q[2], s))},${r1(mische(m[1], q[3], s))}` : ""; }).join("") : "");
    this.rein.setAttribute("d", fertig ? "" : this.k.map((k, i) => { const t = klemme((f - 112 - 46 * i / this.k.length) / 12); return t > 0 ? strecke(k.q, haus(t)) : ""; }).join(""));
  }
};

/* ---- 186 Bauplan ------------------------------------------------------- */
const bauplan = {
  n: 200, vorlage: { bild: "buero", motive: ["regal", "bildschirm", "pflanze", "a"] },
  baue(svg, v, o) {
    const plan = szene(o.bild, "p20b2").replace(/fill="url\(#[^"]*\)"/g, 'fill="#FFFFFF"').replaceAll(PAPIER, "#FFFFFF").replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(Math.max(w * 0.45, 0.9))}"`);
    let netz = ""; for (let x = 0; x <= W; x += 48) netz += `M${x},0V${H}`; for (let y = 0; y <= H; y += 48) netz += `M0,${y}H${W}`;
    svg.innerHTML = `<g class="echt">${szene(o.bild, "p20b")}</g><defs><clipPath id="p20b-w"><rect height="${H}"/></clipPath></defs><g clip-path="url(#p20b-w)"><g>${plan}</g><path d="${netz}" stroke="${INK}" stroke-width=".5"/><g class="mass"></g></g><g class="kante"><path d="M0,0V${H}" stroke="${INK}" stroke-width="8"/><path d="M-26,60H26V-60H-26Z" transform="translate(0 960)" fill="${INK}"${strich(6)}/></g>`;
    this.r = svg.querySelector("#p20b-w rect"); this.m = svg.querySelector(".mass"); this.k = svg.querySelector(".kante");
    const echt = svg.querySelector(".echt"), w = weltIn(echt), [ox, oy] = versatz(w);
    // Maßlinien: Strecke, Richtung des Abstands, Teilung; zuerst die beiden vorderen Kanten der Platte
    this.l = [];
    const platte = [...w.querySelectorAll("polygon")].map(p => p.getAttribute("points").trim().split(/\s+/).map(t => t.split(",").map(Number))).filter(p => p.length === 4).map(p => { const x = p.map(q => q[0]); return [Math.max(...x) - Math.min(...x), p]; }).sort((a, b) => b[0] - a[0])[0];
    if (platte && platte[0] > 700) {
      const p = platte[1].map(q => [q[0] + ox, q[1] + oy]), L = p.reduce((a, b) => b[0] < a[0] ? b : a), R = p.reduce((a, b) => b[0] > a[0] ? b : a), U = p.reduce((a, b) => b[1] > a[1] ? b : a), t = q => [q[0], q[1] + 40];
      this.l.push([t(L), t(U), [-30, 46], 8], [t(U), t(R), [30, 46], 7]);
    }
    o.motive.forEach((id, i) => {
      const g = viele(echt, id).map(d => d.getBBox()); if (!g.length) return;
      const x0 = Math.min(...g.map(b => b.x)) + ox, x1 = Math.max(...g.map(b => b.x + b.width)) + ox, y0 = Math.min(...g.map(b => b.y)) + oy, y1 = Math.max(...g.map(b => b.y + b.height)) + oy;
      if (i === o.motive.length - 1) { this.l.push([[x0, y0], [x0, y1], [-40, 0], 4]); this.achse = [[(x0 + x1) / 2, y0 - 40], [(x0 + x1) / 2, y1 + 40]]; }
      else this.l.push([[x0, Math.max(y0, 70)], [x1, Math.max(y0, 70)], [0, -32], 2]);
    });
  },
  zeige(f) {
    const hin = sanft(anteil(f, 22, 40)), zurueck = sanft(anteil(f, 146, 34)), x = zurueck > 0 ? W * (1 - zurueck) : W * hin;
    this.r.setAttribute("width", r1(x)); this.k.setAttribute("transform", `translate(${r1(x)} 0)`); this.k.style.display = x > 0 && x < W ? "" : "none";
    let d = "", pf = "";
    this.l.forEach(([a, b, v, n], i) => {
      const t = weg(f, 58 + i * 9, 20); if (t <= 0) return;
      const A = [a[0] + v[0], a[1] + v[1]], B0 = [b[0] + v[0], b[1] + v[1]], B = [mische(A[0], B0[0], t), mische(A[1], B0[1], t)], L = Math.hypot(B0[0] - A[0], B0[1] - A[1]), u = [(B0[0] - A[0]) / L, (B0[1] - A[1]) / L], q = [-u[1], u[0]];
      d += "M" + ecken([A]) + "L" + ecken([B]) + `M${ecken([[a[0] + v[0] * 0.15, a[1] + v[1] * 0.15]])}L${ecken([[a[0] + v[0] * 1.3, a[1] + v[1] * 1.3]])}` + (t > 0.95 ? `M${ecken([[b[0] + v[0] * 0.15, b[1] + v[1] * 0.15]])}L${ecken([[b[0] + v[0] * 1.3, b[1] + v[1] * 1.3]])}` : "");
      for (let k = 1; k < n; k++) if (k / n < t) { const m = [mische(A[0], B0[0], k / n), mische(A[1], B0[1], k / n)]; d += `M${ecken([[m[0] - q[0] * 7, m[1] - q[1] * 7]])}L${ecken([[m[0] + q[0] * 7, m[1] + q[1] * 7]])}`; }
      for (const [p, z] of [[A, 1], [B, -1]]) pf += `<polygon points="${ecken([p, [p[0] + z * u[0] * 18 + q[0] * 6, p[1] + z * u[1] * 18 + q[1] * 6], [p[0] + z * u[0] * 18 - q[0] * 6, p[1] + z * u[1] * 18 - q[1] * 6]])}"/>`;
    });
    this.m.innerHTML = linie(d, 2.4) + pf + (f > 110 && this.achse ? linie("M" + ecken([this.achse[0]]) + "L" + ecken([this.achse[1]]), 2.4, 'stroke-dasharray="22 8 4 8"') : "");
  }
};

/* ---- 215 Collage ------------------------------------------------------- */
const collage = {
  n: 200, vorlage: { bild: "tal" },
  baue(svg, v, o) {
    svg.innerHTML = szene(o.bild, "p20c");
    // Ballon als Stich: Linien folgen der Wölbung und werden im Schatten breiter
    const R = 190, halb = y => y < 60 ? Math.sqrt(Math.max(R * R - y * y, 0)) : mische(Math.sqrt(R * R - 3600), 44, Math.pow((y - 60) / 200, 0.86));
    let st = "", naht = "";
    for (let y = -184; y < 258; y += 7.5) {
      const b = halb(y), n = 36, o = [], u = [], wo = 14 * (y + 40) / 230;
      for (let i = 0; i <= n; i++) {
        const x = -1 + 2 * i / n, licht = -0.62 * x - 0.42 * (y / 230) + 0.66 * Math.sqrt(Math.max(1 - x * x, 0)), ton = klemme(0.86 - licht), bahn = Math.floor((Math.asin(klemme(x, -1, 1)) / Math.PI + 0.5) * 8) % 2;
        const w = klemme(ton * (bahn ? 6.4 : 3.6) + (bahn ? 0.8 : -0.5) + 0.7 * (zufall(i + Math.round(y) * 3) - 0.5), 0, 6.1), yy = y + wo * Math.sqrt(1 - x * x * 0.98);
        o.push([x * b, yy - w / 2]); u.unshift([x * b, yy + w / 2]);
      }
      st += "M" + ecken([...o, ...u]) + "Z";
    }
    const rand = []; for (let y = -190; y <= 262; y += 8) rand.push([halb(y), y + (y > 250 ? 12 : 0)]);
    const umriss = [...rand, ...rand.slice().reverse().map(p => [-p[0], p[1]])];
    for (let k = 1; k < 8; k++) { const a = Math.sin((k / 8 - 0.5) * Math.PI), p = []; for (let y = -186; y <= 258; y += 12) p.push([a * halb(y), y + 14 * (y + 40) / 230 * Math.sqrt(1 - a * a)]); naht += "M" + ecken(p).replace(/ /g, "L"); }
    // Korb aus Flechtwerk
    let korb = ""; for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) { const x = -40 + i * 9 + (j % 2) * 4.5, y = 354 + j * 9; if (x < 36) korb += `M${x},${y}q4.5,${i % 2 ? 4 : -4} 9,0`; if (i > 5 && x < 34) korb += `M${x + 1},${y + 4}h8M${x + 1},${y + 6}h8`; }
    const seile = [-42, -20, 20, 42].map(x => `M${x},272L${x * 0.92},346`).join("");
    const schnitt = [[-70, -232], [20, -236], [118, -206], [196, -140], [232, -40], [226, 60], [190, 150], [120, 232], [86, 300], [84, 430], [20, 444], [-68, 438], [-84, 380], [-80, 290], [-130, 222], [-196, 146], [-234, 40], [-226, -66], [-180, -162]];
    this.b = neu(svg, `<g><polygon points="${ecken(schnitt)}" fill="${WEISS}"${strich(2.5)}/><path d="${"M" + ecken(umriss).replace(/ /g, "L")}Z" fill="${WEISS}"${strich(4)}/><path d="${st}"/>${linie(naht, 2)}${linie(seile, 3)}<path d="M-46,346H46V424Q0,434 -46,424Z" fill="${WEISS}"${strich(4)}/>${linie(korb, 2)}<path d="M-50,340H50V352H-50Z" fill="${WEISS}"${strich(4)}/></g>`).firstChild;
  },
  zeige(f) {
    // Legetrick: nur alle vier Bilder eine neue Lage, dazu ein leichtes Verrutschen
    const g = Math.floor(f / 4), q = g * 4, u = anteil(q, 8, 180), x = mische(-300, 2220, u), y = 470 - 190 * Math.sin(Math.PI * u) - 26 * Math.sin(u * 11);
    this.b.setAttribute("transform", `translate(${r1(x + 5 * (zufall(g) - 0.5))} ${r1(y - 40 + 5 * (zufall(g + 90) - 0.5))}) rotate(${r1(7 * Math.sin(u * 13) + 2.4 * (zufall(g + 50) - 0.5))}) scale(.98)`);
    this.b.style.display = u > 0 && u < 1 ? "" : "none";
  }
};

/* ---- 216 Siebdruck ----------------------------------------------------- */
const siebdruck = {
  n: 240, vorlage: { bild: "keller", motiv: "truhe" },
  baue(svg, v, o) {
    let s = szene(o.bild, "p20d");
    // Trägt die Szene kein Grün, färbt der letzte Zug eine Fläche des Motivs
    if (!s.includes(GRUEN)) {
      const q = neu(svg, s), d = ding(q, o.motiv), fl = [...d.querySelectorAll("polygon")].filter(p => /^#FFF/i.test(p.getAttribute("fill"))).map(p => { const b = p.getBBox(); return [b.width * b.height, p]; }).filter(p => p[0] < 30000).sort((a, b) => b[0] - a[0])[0];
      if (fl) fl[1].setAttribute("fill", GRUEN);
      s = q.innerHTML; q.remove();
    }
    const ohneGruen = s.replaceAll(GRUEN, "#FFFFFF");
    const ton = ohneGruen.replace(/stroke="#000000"/g, 'stroke="none"').replace(/fill="#000000"/g, 'fill="none"');
    const raster = t => t.replace(/(<circle cx="3" cy="3" r="1\.3" )fill="none"/, '$1fill="#000"');
    const schicht = (t, k) => `<g clip-path="url(#p20d-${k})"><g>${t.replaceAll('id="p20d-', `id="p20d${k}-`).replaceAll("url(#p20d-", `url(#p20d${k}-`)}</g></g>`;
    this.x = 250; this.y = 60; this.g = 0.74;
    svg.innerHTML = `<rect width="${W}" height="${H}" fill="${PAPIER}"/><defs>${RASTER("p20d-h")}${[1, 2, 3].map(k => `<clipPath id="p20d-${k}"><rect width="${W}" height="0"/></clipPath>`).join("")}</defs>
      <g class="b"><path d="M-95,-54H2015V1203H-95Z" fill="${WEISS}"${strich(8)}/><rect x="-4" y="-4" width="1928" height="1088" fill="${PAPIER}"${strich(7)}/><g>${schicht(raster(ton), 1)}${schicht(ohneGruen, 2)}${schicht(s, 3)}</g></g>
      <g class="r"><rect x="196" y="-34" width="1528" height="68" fill="url(#p20d-h)"${strich(6)}/><rect x="196" y="22" width="1528" height="20" fill="${INK}"/><rect x="820" y="-96" width="280" height="62" fill="${INK}"${strich(6)}/></g>`;
    this.c = [1, 2, 3].map(k => svg.querySelector(`#p20d-${k} rect`)); this.r = svg.querySelector(".r"); this.b = svg.querySelector(".b");
    // Farbe vor der Rakel
    this.farbe = neu(svg, `<path/>`, this.r).firstChild;
    svg.querySelectorAll("g[clip-path] g[clip-path]").forEach(g => { if (/frei/.test(g.getAttribute("clip-path"))) g.removeAttribute("clip-path"); });
  },
  zeige(f) {
    const AB = [14, 72, 130], D = 34; let y = -140, da = false, k0 = -1, u0 = 0;
    this.c.forEach((c, k) => {
      const u = sanft(anteil(f, AB[k], D)); c.setAttribute("height", r1(H * u * 1.03));
      const rein = weg(f, AB[k] - 12, 12), raus = weg(f, AB[k] + D, 16);
      if (f >= AB[k] - 12 && f < AB[k] + D + 16) { da = true; y = mische(-140, 40, rein) + (800 + 22) * u + 420 * raus; k0 = k; u0 = u; }
    });
    this.r.style.display = da ? "" : "none"; this.r.setAttribute("transform", `translate(0 ${r1(y)})`);
    this.farbe.style.display = da && u0 > 0 && u0 < 1 ? "" : "none";
    let d = "M236,0"; for (let x = 236; x < 1690; x += 36) d += `q18,${r1(16 + 26 * zufall(x + Math.floor(f / 3) * 7))} 36,0`;
    // Zum Schluss rückt der fertige Druck ganz ins Bild, dann ist er die Szene
    const nah = sanft(anteil(f, 194, 26)); this.b.setAttribute("transform", `translate(${r1(this.x * (1 - nah))} ${r1(this.y * (1 - nah))}) scale(${mische(this.g, 1, nah).toFixed(4)})`);
    this.farbe.setAttribute("d", d + "V-10H236Z"); this.farbe.setAttribute("transform", `translate(0 ${r1(y + 40)})`); this.farbe.setAttribute("fill", k0 === 2 ? GRUEN : INK); this.farbe.setAttribute("stroke", INK); this.farbe.setAttribute("stroke-width", 3);
  }
};

/* ---- 265 Kubismus ------------------------------------------------------ */
const kubismus = {
  n: 210,
  baue(svg) {
    svg.innerHTML = grund("p20k-r", '<g transform="translate(960 480)"></g>');
    // Haus 3 × 4,2, Wand 2,1, First 3,4; jede Fläche in eigenen Einheiten (100 je Einheit), y nach unten
    const s = 4.6, U = 29.4, g = svg.lastElementChild, a = 3, b = 4.2, h = 2.1, fi = 3.4, R = "url(#p20k-r)", k = 100;
    const P = (r, l, z) => { const q = ipw(r - a / 2, l - b / 2, (z - 1.5) * U, s); return q; };
    const M = (o, x, y) => { const [O, X, Y] = [P(...o), P(...x), P(...y)]; return [(X[0] - O[0]) / k, (X[1] - O[1]) / k, (Y[0] - O[0]) / k, (Y[1] - O[1]) / k, O[0], O[1]]; };
    const v = (p, f = WEISS) => `<polygon points="${p}" fill="${f}"${strich(4)}/>`, fenster = (x, y, w = 70, H = 90) => v(`${x},${y} ${x + w},${y} ${x + w},${y + H} ${x},${y + H}`, PAPIER) + linie(`M${x + w / 2},${y}v${H}M${x},${y + H / 2}h${w}`, 3);
    const giebel = f => v(`0,${(fi - h) * 100} ${a * 50},0 ${a * 100},${(fi - h) * 100} ${a * 100},${fi * 100} 0,${fi * 100}`, f);
    // Ursprung oben links, x nach rechts, y nach unten
    const nr = Math.hypot(a / 2, fi - h), dachR = (seite) => M([a / 2, seite ? b : 0, fi], [a / 2, seite ? b - 1 : 1, fi], [a / 2 + (a / 2) / nr, seite ? b : 0, fi - (fi - h) / nr]);
    const T = (x, y, w, gx, gy, sch = 0) => { const c = Math.cos(w * Math.PI / 180), n = Math.sin(w * Math.PI / 180); return [gx * c, gx * n, gy * (-n + sch * c), gy * (c + sch * n), (x + 180) * 0.68 - 180, (y + 160) * 0.7 - 150]; };
    this.f = [
      // hintere Seite, Grundriss und linke Wand sind zuerst verdeckt
      { ab: 34, m: M([a, 0, fi], [a - 1, 0, fi], [a, 0, fi - 1]), z: T(-20, -420, -9, 1.02, 1.0), s: giebel(R) + fenster(60, 180) + fenster(170, 180) + v("120,40 180,40 180,100 120,100", PAPIER) },
      { ab: 46, m: M([0, 0, 0], [1, 0, 0], [0, 1, 0]), z: T(250, -70, 17, 1.05, 0.92, 0.12), s: v(`0,0 ${a * 100},0 ${a * 100},${b * 100} 0,${b * 100}`) + linie(`M0,180H130M190,180H300M150,180V300M150,360V420M40,0V-0M210,420v-60a60,60 0 0 1 60,60`, 5) + `<rect x="190" y="30" width="80" height="50" fill="${R}"${strich(3)}/>` },
      { ab: 40, m: M([0, 0, h], [0, 1, h], [0, 0, h - 1]), z: T(-600, -230, 8, 0.86, 1.1, -0.18), s: v(`0,0 ${b * 100},0 ${b * 100},${h * 100} 0,${h * 100}`) + fenster(50, 60) + fenster(180, 60) + fenster(310, 60) },
      { ab: 26, m: M([a / 2, 0, fi], [a / 2, 1, fi], [a / 2 - (a / 2) / nr, 0, fi - (fi - h) / nr]), z: T(-370, -330, -28, 0.9, 1.0), s: v(`0,0 ${b * 100},0 ${b * 100},${nr * 100} 0,${nr * 100}`, R) + linie("M0,70H420M0,140H420", 3) },
      // sichtbare Flächen: Dach, Längswand, Giebel mit Tür
      { ab: 20, m: M([a, b, h], [a, b - 1, h], [a, b, h - 1]), z: T(20, 60, -13, 1.06, 1.0, 0.1), s: v(`0,0 ${b * 100},0 ${b * 100},${h * 100} 0,${h * 100}`) + fenster(40, 60) + fenster(170, 60) + fenster(300, 60) },
      { ab: 14, m: dachR(1), z: T(-90, -230, 21, 0.94, 1.12, -0.2), s: v(`0,0 ${b * 100},0 ${b * 100},${nr * 100} 0,${nr * 100}`) + linie("M0,70H420M0,140H420", 3) },
      { ab: 8, m: M([0, b, fi], [1, b, fi], [0, b, fi - 1]), z: T(-390, 10, 12, 1.0, 1.02, 0.06), s: giebel(R) + v("105,340 105,190 195,190 195,340", GRUEN) + `<circle cx="178" cy="268" r="6"/>` + v("125,60 175,60 175,115 125,115", PAPIER) }
    ];
    this.f.forEach(o => { o.g = neu(g, o.s); });
  },
  zeige(f) {
    const zu = weg(f, 168, 30);
    this.f.forEach((o, i) => {
      const u = weg(f, o.ab + 8, 34) * (1 - zu), s = Math.sin(Math.PI * u), atmet = u >= 1 ? 1 : 0;
      const m = o.m.map((x, j) => mische(x, o.z[j], u));
      m[4] += 60 * s * Math.cos(i * 2.1); m[5] += 60 * s * Math.sin(i * 2.1);
      // im Stand verschieben sich die Ansichten leise gegeneinander
      const t = Math.sin((f - 88) / 80 * PI2) * klemme((f - 88) / 10) * klemme((168 - f) / 10); if (atmet) { m[4] += 12 * t * Math.cos(i * 1.7); m[5] += 9 * t * Math.sin(i * 1.7); }
      o.g.setAttribute("transform", `matrix(${m.map((x, j) => j < 4 ? x.toFixed(4) : r1(x)).join(" ")})`);
    });
  }
};

/* ---- 270 Punkte werden Bild --------------------------------------------- */
const punkte = {
  n: 210, leinwand: true,
  baue(c) {
    this.c = c.getContext("2d");
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", 10); svg.setAttribute("height", 10); svg.style.cssText = "position:absolute;left:-99px;width:10px;height:10px"; document.body.append(svg);
    this.p = [];
    const baum = gerueckt(svg, "p20-baum-gross", "p20p-r", 1330, 560), hs = gerueckt(svg, "p20-haus-gross", "p20p-r", 740, 500);
    const kronen = formen(baum.g.firstChild).filter(e => e.getAttribute("fill") !== "none"), pt = svg.createSVGPoint();
    const verdeckt = (x, y) => { pt.x = x - baum.dx; pt.y = y - baum.dy; return kronen.some(e => e.isPointInFill(pt)); };
    for (const [o, hinten] of [[hs, true], [baum, false]]) {
      for (const q of verschoben(sichtbar(o.g.firstChild, 13), o.dx, o.dy)) { const x = (q[0] + q[2]) / 2, y = (q[1] + q[3]) / 2; if (!hinten || !verdeckt(x, y)) this.p.push([x, y, 5.4]); }
      // Rasterflächen als feinere Tupfer
      const alle = formen(o.g.firstChild), b = o.g.getBBox();
      for (let y = b.y + 8; y < b.y + b.height; y += 21) for (let x = b.x + 8 + (Math.round((y - b.y) / 21) % 2) * 10; x < b.x + b.width; x += 21) {
        pt.x = x - o.dx; pt.y = y - o.dy; const oben = alle.filter(e => e.getAttribute("fill") !== "none" && e.isPointInFill(pt)).pop();
        const fuell = oben && /raster|-r\)/.test(oben.getAttribute("fill")); if (fuell) { const X = pt.x, Y = pt.y; if (!hinten || !verdeckt(x, y)) this.p.push([x, y, 4.2]); }
      }
    }
    svg.remove();
    this.p = this.p.map((p, i) => [p, zufall(i * 3 + 2)]).sort((a, b) => a[1] - b[1]).map(q => q[0]);
    this.rot = [1385, 330];
  },
  zeige(f) {
    // nah dran ist nichts zu erkennen, erst der Abstand macht das Bild
    const c = this.c, N = this.p.length, u = sanft(anteil(f, 66, 92)), z = 7 * Math.pow(1 / 7, u), mx = mische(500, 960, u), my = mische(545, 540, u);
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPIER; c.fillRect(0, 0, W, H);
    c.setTransform(z, 0, 0, z, 960 - mx * z, 540 - my * z);
    c.fillStyle = INK;
    this.p.forEach(([x, y, r], i) => { const ab = 3 + 130 * Math.pow(i / N, 1.15), t = klemme((f - ab) / 5); if (t <= 0) return; c.beginPath(); c.arc(x, y, r * (1 + 0.6 * Math.sin(Math.PI * t)) * Math.min(t * 2, 1), 0, PI2); c.fill(); });
    const t = klemme((f - 166) / 10);
    if (t > 0) { c.beginPath(); c.arc(...this.rot, 19 * Math.min(t * 1.6, 1) * (1 + 0.5 * Math.sin(Math.PI * t)), 0, PI2); c.fillStyle = GRUEN; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
};

Object.assign(EFFEKTE, { p20lauf: linienlauf, p20origami: origami, p20schwarm: schwarm, p20wandel: verwandlung, p20skizze: skizze, p20plan: bauplan, p20collage: collage, p20druck: siebdruck, p20kubus: kubismus, p20punkte: punkte });
}
