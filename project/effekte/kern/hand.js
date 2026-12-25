/* ============================================================================
   Die große Hand (HAND.md): ein Skelett aus Gelenken, räumlich gerechnet und flach gezeichnet.
     const h = handZeichnen({ x, y, g, haltung, ansicht, dreh, … });   h.ganz, h.vorn, h.p, h.w, h.stift
   Jedes Glied ist ein Körper aus zwei Kugeln und dem Kegel dazwischen. Gezeichnet wird die Kante jedes Glieds,
   soweit kein anderes davor liegt oder mit ihm verwachsen ist: Deshalb stimmen die Ebenen in jeder Ansicht.
   Handraum: x zur Daumenseite, y zu den Fingerspitzen, z aus der Handfläche heraus; Maß 1 = 1 Bildpunkt bei g = 1.
============================================================================ */
"use strict";
const HAND = (() => {
  const G = Math.PI / 180, plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), mal = (a, k) => a.map(v => v * k), punkt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], eins = a => mal(a, 1 / (Math.hypot(...a) || 1));

  /* Zeige-, Mittel-, Ring- und kleiner Finger: Grundgelenk, Längen der drei Glieder, Radien an den vier Punkten */
  const FINGER = [
    { o: [106, 0, 0], l: [124, 82, 58], r: [37, 33, 30, 25] },
    { o: [35, 14, 0], l: [142, 95, 62], r: [37, 34, 30, 25] },
    { o: [-36, 4, 0], l: [132, 89, 60], r: [36, 32, 29, 24] },
    { o: [-98, -26, -4], l: [100, 63, 52], r: [33, 29, 26, 22] }];
  const DAUMEN = { o: [62, -236, 18], l: [128, 96, 66], r: [56, 41, 38, 29] };
  const WURZEL = -292;

  /* Haltungen. f: je Finger Beugung der drei Gelenke und Spreizung zur Daumenseite; d: je Glied des Daumens Winkel zur
     Seite und Winkel aus der Handfläche; h: Beugung und Neigung des Handgelenks */
  const HALTUNGEN = {
    offen: { f: [[3, 5, 3, 13], [2, 4, 3, 3], [3, 5, 3, -8], [4, 7, 4, -21]], d: [[50, 14], [46, 8], [36, 4]], h: [0, 0] },
    flach: { f: [[3, 5, 3, 1], [2, 4, 3, 0], [3, 5, 3, -1], [4, 6, 4, -4]], d: [[36, 14], [22, 10], [12, 8]], h: [0, 0] },
    zeigt: { f: [[2, 4, 3, 2], [80, 102, 72, 0], [83, 102, 72, 0], [85, 100, 70, 2]], d: [[25, 36], [-34, 46], [-66, 18]], h: [0, 0] },
    greift: { f: [[52, 48, 22, 0], [38, 40, 24, -2], [38, 40, 24, -8], [38, 40, 22, -15]], d: [[24, 35], [9, 49], [-6, 28]], h: [0, 0] },
    stift: { f: [[50, 48, 14, -2], [62, 78, 46, 0], [66, 80, 48, 0], [68, 78, 46, 0]], d: [[22, 38], [10, 42], [-2, 34]], h: [-18, 0] },
    griff: { f: [[62, 78, 48, 0], [64, 80, 48, 0], [66, 80, 48, 0], [68, 78, 46, 0]], d: [[25, 40], [-20, 52], [-54, 32]], h: [0, 0] },
    faust: { f: [[82, 104, 74, 0], [83, 104, 74, 0], [85, 104, 74, 0], [87, 102, 72, 2]], d: [[25, 35], [-32, 45], [-65, 20]], h: [0, 0] },
    daumen: { f: [[82, 104, 74, 0], [83, 104, 74, 0], [85, 104, 74, 0], [87, 102, 72, 2]], d: [[52, 22], [58, 8], [66, -8]], h: [0, 0] },
    tippt: { f: [[22, 26, 14, 2], [62, 78, 46, 0], [65, 80, 46, 0], [68, 78, 46, 0]], d: [[34, 36], [20, 36], [6, 28]], h: [-8, 0] }
  };
  /* Blick auf die Hand: Drehung um die Achsen x, y, z in Grad */
  const ANSICHTEN = { flaeche: [0, 0, 0], ruecken: [0, 180, 0], seite: [0, -90, 0], oben: [-42, 180, 0], vorn: [48, 180, 0] };

  /* Achse eines Fingers: an jedem Gelenk ein Bogen statt eines Knicks, der Radius läuft gleichmäßig mit. Gibt [Punkt, Radius, Glied] */
  function achse(P, r) {
    const l = [[P[0], r[0], 0]];
    for (let i = 1; i < P.length - 1; i++) {
      const u = plus(P[i - 1], P[i], -1), v = plus(P[i + 1], P[i], -1), lu = Math.hypot(...u), lv = Math.hypot(...v), t = Math.min(lu, lv) * .46, a = plus(P[i], u, t / lu), b = plus(P[i], v, t / lv);
      const n = Math.min(Math.max(Math.ceil(Math.acos(Math.min(Math.max(-punkt(u, v) / (lu * lv), -1), 1)) / G / 11), 1), 9), ra = r[i] + (r[i - 1] - r[i]) * t / lu, rb = r[i] + (r[i + 1] - r[i]) * t / lv;
      for (let j = 0; j <= n; j++) { const s = j / n, k = 1 - s; l.push([plus(plus(mal(a, k * k), P[i], 2 * k * s), b, s * s), ra + (rb - ra) * s, s <= .5 ? i - 1 : i]); }
    }
    return [...l, [P[P.length - 1], r[P.length - 1], P.length - 2]];
  }

  function skelett(H, arm) {
    const glieder = [], p = { rund: [] };
    const neu = (a, b, ra, rb, teil, extra) => { glieder.push({ a, b, ra, rb, teil, ...extra }); };
    FINGER.forEach((F, i) => {
      const [a1, a2, a3, s] = H.f[i], u = [Math.sin(s * G), Math.cos(s * G), 0];
      const P = [F.o];
      let o = F.o, a = 0;
      neu([F.o[0] * .42, WURZEL, 0], o, 56, F.r[0] + 1, "teller", { kette: "k" + i });
      [a1, a2, a3].forEach((w, k) => {
        a += w * G;
        const d = plus(mal(u, Math.cos(a)), [0, 0, Math.sin(a)]), t = plus(o, d, F.l[k]);
        P.push(o = t);
      });
      if (i === 1) p.griff = mal(plus(P[1], P[2]), .5);
      const A = achse(P, F.r);
      for (let k = 1; k < A.length; k++) neu(A[k - 1][0], A[k][0], A[k - 1][1], A[k][1], i, { kette: "k" + i, zug: i });
      /* Eingerollt schließt sich der Finger: Ein kleiner Rest in der Mitte wird gefüllt */
      const g3 = glieder.filter(b => b.zug === i), mitte = mal(plus(plus(plus(P[0], P[1]), P[2]), o), .25), loch = Math.min(...g3.map(b => { const v = plus(b.b, b.a, -1), t = Math.min(Math.max(punkt(plus(mitte, b.a, -1), v) / punkt(v, v), 0), 1); return Math.hypot(...plus(mitte, plus(b.a, v, t), -1)) - b.ra; }));
      if (a > 3.1) { const f = Math.max(loch, 0) + 32; neu(mitte, plus(F.o, [0, -14, 34]), f, f, i, { stumm: true }); if (a > 3.6) p.rund[i] = mal(plus(P[1], P[2]), .5); }
      p[["zeigefinger", "mittelfinger", "ringfinger", "kleiner"][i]] = o;
    });
    let o = DAUMEN.o;
    const D = [o];
    H.d.forEach(([w, h], k) => {
      const d = [Math.sin(w * G) * Math.cos(h * G), Math.cos(w * G) * Math.cos(h * G), Math.sin(h * G)], t = plus(o, d, DAUMEN.l[k]);
      D.push(t);
      if (!k) neu(plus(DAUMEN.o, d, 70), [92, -78, 0], 36, 34, "teller");
      o = t;
    });
    p.daumen = o;
    const A = achse(D, DAUMEN.r);
    for (let k = 1; k < A.length; k++) neu(A[k - 1][0], A[k][0], A[k - 1][1], A[k][1], A[k][2] ? "daumen" : "ballen", { kette: "kd", zug: 4 });
    neu([-46, -236, 10], [-94, -74, 6], 58, 42, "teller");
    /* Unterarm: zwei Züge nebeneinander, damit er breiter als dick ist */
    const [hb, hs] = H.h, d = [-Math.sin(hs * G), -Math.cos(hb * G) * Math.cos(hs * G), Math.sin(hb * G)], q = eins(kreuz(d, [0, 0, 1]));
    for (const s of [-1, 1]) if (arm > 0) neu(plus([0, WURZEL, 0], q, s * 34), plus(plus([0, WURZEL, 0], d, arm), q, s * (34 + Math.min(arm, 900) * .02)), 58, 58 + Math.min(arm, 900) * .02, "arm");
    p.griff = plus(p.griff, [0, -34, -34]);
    p.kehlen = [0, 1, 2].map(i => plus(mal(plus(FINGER[i].o, FINGER[i + 1].o), .5), [0, 38, 0]));
    p.gelenk = [0, WURZEL, 0]; p.mitte = [0, -130, 0];
    return { glieder, p };
  }

  /* vorderste Stelle eines Glieds über dem Bildpunkt (x, y), −∞ daneben; e verkleinert es für die Probe */
  function vorn(b, x, y, e) {
    if (b.feld && (x < b.feld[0] || x > b.feld[1] || y < b.feld[2] || y > b.feld[3])) return -Infinity;
    const dx = b.B[0] - b.A[0], dy = b.B[1] - b.A[1], dz = b.B[2] - b.A[2], r0 = b.ra - e, dr = b.rb - b.ra, px = x - b.A[0], py = y - b.A[1];
    const f = s => { const q = (r0 + s * dr) ** 2 - (px - s * dx) ** 2 - (py - s * dy) ** 2; return q < 0 ? -Infinity : b.A[2] + s * dz + Math.sqrt(q); };
    const a = dx * dx + dy * dy - dr * dr;
    if (a < 1) return Math.max(f(0), f(1));
    const m = (px * dx + py * dy + r0 * dr) / a, R = r0 * r0 - px * px - py * py + m * m * a;
    if (R < 0) return -Infinity;
    return f(Math.min(Math.max(m + Math.sqrt(R / a) * dz / Math.sqrt(a + dz * dz), 0), 1));
  }
  /* Umriss eines Glieds im Bild: Seite, Bogen, Seite, Bogen */
  function umriss(b) {
    const dx = b.B[0] - b.A[0], dy = b.B[1] - b.A[1], L = Math.hypot(dx, dy), dr = b.ra - b.rb;
    const kreis = (c, r, w0, w1) => ({ n: t => { const w = w0 + (w1 - w0) * t; return [Math.cos(w), Math.sin(w)]; }, r, l: r * (w1 - w0), p: t => { const w = w0 + (w1 - w0) * t; return [c[0] + r * Math.cos(w), c[1] + r * Math.sin(w), c[2]]; } });
    if (L <= Math.abs(dr) + .01) { const g = dr > 0; return [kreis(g ? b.A : b.B, g ? b.ra : b.rb, 0, PI2)]; }
    const w = Math.atan2(dy, dx), k = Math.acos(dr / L), P = (c, r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]];
    const linie = (p, q, a) => ({ n: () => [Math.cos(a), Math.sin(a)], r: 0, l: Math.hypot(q[0] - p[0], q[1] - p[1]), p: t => p.map((v, i) => v + (q[i] - v) * t) });
    return [linie(P(b.A, b.ra, w - k), P(b.B, b.rb, w - k), w - k), b.teil === "arm" ? linie(P(b.B, b.rb, w - k), P(b.B, b.rb, w + k), w) : kreis(b.B, b.rb, w - k, w + k), linie(P(b.B, b.rb, w + k), P(b.A, b.ra, w + k), w + k), { ...kreis(b.A, b.ra, w + k, w - k + PI2), fuss: true }];
  }
  /* Umriss eines ganzen Fingers aus den Gliedern seiner Achse: eine Seite, die Kuppe, die andere Seite, der Ansatz.
     An der Außenseite einer Biegung füllt ein Bogen, innen schneiden sich die Seiten */
  function umrissZug(B) {
    const U = B.map(b => ({ b, u: umriss(b) })).filter(q => q.u.length === 4), n = U.length;
    if (!n) return umriss(B[0]).map(k => ({ ...k, ich: B[0].nr }));
    const l = [], stueck = (q, k) => l.push({ ...k, ich: q.b.nr });
    const biegung = (q, c, r, von, bis) => { const a = Math.atan2(von[1], von[0]); let d = Math.atan2(bis[1], bis[0]) - a; while (d <= -Math.PI) d += PI2; while (d > Math.PI) d -= PI2; if (d < -1) d += PI2; if (d > .001) l.push({ ich: q.b.nr, r, l: r * d, n: t => [Math.cos(a + d * t), Math.sin(a + d * t)], p: t => [c[0] + r * Math.cos(a + d * t), c[1] + r * Math.sin(a + d * t), c[2]] }); };
    U.forEach((q, i) => { stueck(q, q.u[0]); if (i < n - 1) biegung(q, q.b.B, q.b.rb, q.u[0].n(0), U[i + 1].u[0].n(0)); });
    stueck(U[n - 1], U[n - 1].u[1]);
    for (let i = n - 1; i >= 0; i--) { stueck(U[i], U[i].u[2]); if (i) biegung(U[i], U[i].b.A, U[i].b.ra, U[i].u[2].n(0), U[i - 1].u[2].n(0)); }
    stueck(U[0], U[0].u[3]);
    return l;
  }
  return { umrissZug, FINGER, DAUMEN, HALTUNGEN, ANSICHTEN, skelett, vorn, umriss, plus, mal, punkt, kreuz, eins };
})();

/* zwei Haltungen mischen, u von 0 bis 1; a und b sind Namen oder schon gemischte Haltungen */
function handMischen(a, b, u) {
  const m = (p, q) => typeof p === "number" ? p + (q - p) * u : p.map((v, i) => m(v, q[i])), k = x => typeof x === "string" ? HAND.HALTUNGEN[x] : x;
  const A = k(a), B = k(b);
  return Object.fromEntries(["f", "d", "h"].map(x => [x, m(A[x], B[x])]));
}

/* Angaben: x, y Bildpunkt des Ankers · g Größe · haltung Name oder handMischen(…) · ansicht Name oder [x, y, z] in Grad · dreh im Bild, im
   Uhrzeigersinn · links linke Hand · arm Länge · an Anker (Name aus p oder Punkt im Handraum) · strich Liniendicke · vor Teile vor dem Ding */
function handZeichnen({ x = 0, y = 0, g = 1, haltung = "offen", ansicht = "flaeche", dreh = 0, links = false, arm = 1700, an = "mitte", strich, vor = [], farbe = WEISS } = {}) {
  const { skelett, vorn, umriss, umrissZug, plus } = HAND, G = Math.PI / 180;
  const H = typeof haltung === "string" ? HAND.HALTUNGEN[haltung] : haltung, blick = typeof ansicht === "string" ? HAND.ANSICHTEN[ansicht] : ansicht;
  const S = skelett(H, arm), w = strich || Math.min(Math.max(8 * Math.sqrt(g), 3), 10);
  const dreher = (i, j, a) => p => { const q = [...p], c = Math.cos(a * G), s = Math.sin(a * G); q[i] = p[i] * c - p[j] * s; q[j] = p[i] * s + p[j] * c; return q; };
  const rx = dreher(1, 2, blick[0]), ry = dreher(2, 0, blick[1]), rz = dreher(0, 1, blick[2]), um = p => rz(rx(ry(p)));
  /* Handraum → Bild (y nach unten, z zum Betrachter), dann in die Bildfläche gedreht */
  const flach = p => { const q = um(p); return [(links ? -q[0] : q[0]) * g, -q[1] * g, q[2] * g]; }, inDreh = dreher(0, 1, dreh);
  const lage = p => inDreh(flach(p));
  const anker = lage(typeof an === "string" ? S.p[an] : an), bild = p => { const q = lage(p); return [q[0] - anker[0] + x, q[1] - anker[1] + y, q[2]]; };
  /* Wie weit die Handfläche zum Betrachter zeigt: 1 ganz, −1 der Handrücken, 0 von der Seite. Die Füllung eines eingerollten Fingers ist nur
     von der Seite zu sehen und sonst nie breiter als er */
  const zugewandt = um([0, 0, 1])[2], fuellung = b => b.stumm && Math.abs(zugewandt) > .35 ? { ...b, ra: Math.min(b.ra, 34), rb: Math.min(b.rb, 34) } : b;
  const gl = S.glieder.map(fuellung).map((b, nr) => ({ ...b, nr, A: bild(b.a), B: bild(b.b), ra: b.ra * g + w / 2, rb: b.rb * g + w / 2 }));
  for (const b of gl) { const [p, q, s, t] = [0, 1].flatMap(i => [Math.min(b.A[i] - b.ra, b.B[i] - b.rb), Math.max(b.A[i] + b.ra, b.B[i] + b.rb)]); b.feld = [p - 8 * g, q + 8 * g, s - 8 * g, t + 8 * g]; }
  /* Nur Glieder, deren Feld in dieselbe Kachel ragt, kommen an einem Bildpunkt in Frage */
  const kachel = 24 * g, kacheln = new Map(), dort = (x, y) => {
    const i = Math.floor(x / kachel), j = Math.floor(y / kachel), k = i * 1e5 + j;
    let l = kacheln.get(k);
    if (!l) kacheln.set(k, l = gl.filter(b => b.feld[0] <= (i + 1) * kachel && b.feld[1] >= i * kachel && b.feld[2] <= (j + 1) * kachel && b.feld[3] >= j * kachel));
    return l;
  };
  const E = .25 * g, finger = t => t === "daumen" || typeof t === "number", weit = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* Eine Kante ist zu sehen, wo kein anderes Glied davor liegt. Glieder einer Kette sind verwachsen, ein schwacher Knick gibt
     keine Linie; Handteller und Arm geben im Inneren nie eine.
     Zwei Finger, die sich berühren, behalten die Linie dazwischen. */
  const frei = (p, ich) => !dort(p[0], p[1]).some(b => {
    const a = gl[ich];
    if (b === a) return false;
    if (finger(a.teil) && finger(b.teil) && a.teil !== b.teil) {
      /* Zwei Finger nebeneinander: Die Linie gehört dem vorderen; liegen sie gleich weit vorn, erst dem Daumen, dann dem, der dem Zeigefinger näher ist */
      if (vorn(b, p[0], p[1], E) === -Infinity) return false;
      const dx = b.B[0] - b.A[0], dy = b.B[1] - b.A[1], s = Math.min(Math.max(((p[0] - b.A[0]) * dx + (p[1] - b.A[1]) * dy) / (dx * dx + dy * dy || 1), 0), 1);
      return p[2] - b.A[2] - s * (b.B[2] - b.A[2]) + (a.teil === "daumen" ? 34 : b.teil === "daumen" ? -34 : a.teil < b.teil ? 8 : -8) * g < 0;
    }
    const fest = a.teil === "teller" && b.teil === "teller" || (a.teil === "arm" || b.teil === "arm") && !finger(a.teil) && !finger(b.teil), tiefe = (fest ? -70 * g : a.kette && a.kette === b.kette ? -16 * g : E), e = E;
    return vorn(b, p[0], p[1], e) > p[2] + tiefe;
  });
  /* Schaut dahinter nur ein schmaler Saum hervor, trägt er die Linie: keine doppelten Umrisse */
  const saum = (p, n, ich) => { const am = d => dort(p[0] + n[0] * d, p[1] + n[1] * d), da = d => am(d).some(b => b.nr !== ich && vorn(b, p[0] + n[0] * d, p[1] + n[1] * d, 0) > -Infinity), eigen = d => am(d).some(b => b.nr !== ich && b.teil === gl[ich].teil && vorn(b, p[0] + n[0] * d, p[1] + n[1] * d, 0) > -Infinity), fremd = gl[ich].teil === "daumen" && !eigen(2 * g) && am(2 * g).some(b => finger(b.teil) && vorn(b, p[0] + n[0] * 2 * g, p[1] + n[1] * 2 * g, 0) > -Infinity); if (fremd) return !da(7 * g); return da(2 * g) && (!da(12 * g) || !da(26 * g) && !am(3 * g).some(b => (b.teil === "daumen" || b.teil === "ballen") && b.teil !== gl[ich].teil && vorn(b, p[0] + n[0] * 3 * g, p[1] + n[1] * 3 * g, 0) > -Infinity)); };
  const zahl = p => r1(p[0]) + "," + r1(p[1]);
  /* Gerechnet werden die Züge für zwei Zwecke: außen (Umriss) und innen (Linien auf der Hand). */
  const aussen = (p, n, ich, d = 1.5 * g) => !dort(p[0] + n[0] * d, p[1] + n[1] * d).some(b => b.nr !== ich && vorn(b, p[0] + n[0] * d, p[1] + n[1] * d, 0) > -Infinity);
  const suche = (U, teil, gut) => {      // Züge eines Umrisses, auf denen gut(Stück, Stelle) gilt: { teil, s: [[Stück, von, bis], …] }
    const l = [];
    let z = null;
    for (const k of U) {
      const n = Math.max(Math.ceil(k.l / Math.max(5 * g, 2)), 2);
      const grenze = (a, c) => { const ga = gut(k, a); for (let j = 0; j < 9; j++) { const m = (a + c) / 2; if (gut(k, m) === ga) a = m; else c = m; } return (a + c) / 2; };
      let war = gut(k, 0), ab = 0;
      if (!war) z = null;
      for (let j = 1; j <= n; j++) {
        const ist = gut(k, j / n);
        if (ist && !war) ab = grenze((j - 1) / n, j / n);
        if (war && !ist || ist && j === n) { if (!z) l.push(z = { teil, s: [] }); z.s.push([k, ab, ist ? 1 : grenze((j - 1) / n, j / n)]); }
        if (!ist) z = null;
        war = ist;
      }
    }
    /* Der Umriss ist geschlossen: letzter und erster Zug hängen zusammen */
    if (l.length > 1 && z === l[l.length - 1] && l[0].s[0][0] === U[0] && l[0].s[0][1] === 0) l[0].s.unshift(...l.pop().s);
    return l;
  };
  /* Ein Zug als Punkte in gleichem Abstand: [x, y, Halt, Sorte]. Halt 1 bleibt beim Glätten liegen (der Unterarm);
     Sorte: 0 bis 3 Finger, 4 Daumen, 9 Hand */
  const wurzel = bild(S.p.gelenk), schritt = 5 * g, sorte = t => t === "daumen" ? 4 : typeof t === "number" ? t : 9;
  const lang = P => { let l = 0; for (let i = 1; i < P.length; i++) l += weit(P[i - 1], P[i]); return l; }, ende = P => P[P.length - 1];
  const gleichmaessig = P => {
    const n = Math.max(Math.round(lang(P) / schritt), 2), d = lang(P) / n, l = [P[0]];
    for (let i = 1, weg = 0; i < P.length; i++) { const s = weit(P[i - 1], P[i]); while (l.length < n && weg + s >= l.length * d) { const u = (l.length * d - weg) / s; l.push(P[i].map((v, j) => j === 3 ? v : P[i - 1][j] + (v - P[i - 1][j]) * u)); } weg += s; }
    return [...l, ende(P)];
  };
  const alsPunkte = z => gleichmaessig(z.s.flatMap(([k, a, b], i) => { const n = Math.max(Math.round(k.l * (b - a) / schritt), 1), t = gl[k.ich].teil; return Array.from({ length: n + (i ? 0 : 1) }, (_, j) => { const q = k.p(a + (b - a) * (j + (i ? 1 : 0)) / n); return [q[0], q[1], t === "arm" ? Math.min(Math.max(weit(q, wurzel) / g / 60 - 2, 0), 1) : 0, sorte(t)]; }); }));
  /* Glätten verbindet Handteller, Ballen und Fingeransätze; der zweite Durchgang gibt den Knöcheln ihre Rundung zurück. Finger sind schon glatt.
     Die Enden eines Zugs bleiben liegen */
  const kern = breit => { const m = Math.ceil(breit * 2.5), k = Array.from({ length: 2 * m + 1 }, (_, i) => Math.exp(-((i - m) ** 2) / (2 * breit * breit))), s = k.reduce((a, b) => a + b); return k.map(v => v / s); }, GROB = kern(4), FEIN = kern(2), WEIT = kern(8);
  const glatt = (P, zu) => {
    const n = P.length, holen = (A, i) => { if (zu) return A[((i % n) + n) % n]; if (i >= 0 && i < n) return A[i]; const e = A[i < 0 ? 0 : n - 1], q = A[Math.min(Math.max(i < 0 ? -i : 2 * n - 2 - i, 0), n - 1)]; return [2 * e[0] - q[0], 2 * e[1] - q[1]]; };
    const mittel = (A, k) => { const m = (k.length - 1) / 2; return A.map((_, i) => { let x = 0, y = 0; for (let j = 0; j < k.length; j++) { const q = holen(A, i + j - m); x += q[0] * k[j]; y += q[1] * k[j]; } return [x, y]; }); };
    const nah = (i, w, f) => { let m = 0; for (let j = -w; j <= w; j++) { const q = zu ? (i + j + n) % n : i + j; if (q >= 0 && q < n) m = Math.max(m, f(q)); } return m; };
    const A = mittel(P, GROB), B = mittel(P.map((q, i) => [q[0] - A[i][0], q[1] - A[i][1]]), GROB), C = mittel(A.map((q, i) => [q[0] + B[i][0], q[1] + B[i][1]]), FEIN), D = mittel(P, WEIT);
    /* Wo weit und breit keine Kuppe oder Kehle liegt, glättet ein breiterer Zug */
    const dreht = P.map((_, i) => { const [a, b, c] = [-5, 0, 5].map(j => holen(A, i + j)), u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) / G; });
    const eng = mittel(P.map((_, i) => [Math.min(Math.max((nah(i, 8, q => dreht[q]) - 13) / 12, 0), 1), 0]), GROB), hand = mittel(P.map((_, i) => [nah(i, 9, q => P[q][3] === 9 ? 1 : 0), 0]), GROB);
    const F = mittel(C.map((c, i) => c.map((v, j) => D[i][j] + (v - D[i][j]) * eng[i][0])), FEIN);
    return P.map((q, i) => { const m = Math.min(Math.max(hand[i][0], 0), 1) * (1 - (q[2] || 0)); return !zu && (!i || i === n - 1) ? q : [q[0] + (F[i][0] - q[0]) * m, q[1] + (F[i][1] - q[1]) * m, q[2], q[3]]; });
  };
  const kurve = (P, zu, weiter) => {      // jeder zweite Punkt trägt, die Bögen treffen sich in den Mitten; auf Geraden genügen die Enden
    const gerade = i => { const a = P[i - 4], b = P[i], c = P[i + 4]; return a && c && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < .02 * weit(a, c); };
    const Q = P.filter((q, i) => !(i % 2) && !gerade(i) || !zu && i === P.length - 1), mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = Q.length;
    if (zu) return "M" + zahl(mitte(Q[n - 1], Q[0])) + Q.map((q, i) => `Q${zahl(q)} ${zahl(mitte(q, Q[(i + 1) % n]))}`).join("") + "Z";
    return (weiter ? "L" : "M") + zahl(Q[0]) + Q.slice(1, -1).map((q, i) => `Q${zahl(q)} ${zahl(i === n - 3 ? Q[n - 1] : mitte(q, Q[i + 2]))}`).join("") + (n < 3 ? "L" + zahl(Q[n - 1]) : "");
  };
  /* Züge aneinanderhängen: Ende an den nächsten Anfang; alle Umrisse laufen gleich herum. Gibt Listen von Zügen */
  const richtung = (P, hinten) => { const n = P.length, k = Math.min(3, n - 1), [a, b] = hinten ? [P[n - 1 - k], P[n - 1]] : [P[0], P[k]]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const knick = (a, b) => { const d = Math.abs(richtung(b) - richtung(a, true)) % PI2; return Math.min(d, PI2 - d) / G; };
  const ketten = (Z, bis) => {
    const nach = Z.map(() => -1), vorher = Z.map(() => -1);
    for (const [i, j] of Z.flatMap((a, i) => Z.map((b, j) => [i, j, weit(ende(a), b[0])])).filter(q => q[2] < bis && knick(Z[q[0]], Z[q[1]]) < 50).sort((a, b) => a[2] - b[2])) if (nach[i] < 0 && vorher[j] < 0 && i !== j) { nach[i] = j; vorher[j] = i; }
    const da = new Set(), l = [];
    for (const i of [...Z.keys()].sort((a, b) => (vorher[a] < 0 ? 0 : 1) - (vorher[b] < 0 ? 0 : 1))) {
      const K = [];
      for (let j = i; j >= 0 && !da.has(j); j = nach[j]) { da.add(j); K.push(Z[j]); }
      if (K.length) l.push(K);
    }
    return l;
  };
  /* Unter dieser Länge zählt die Linie zwischen zwei Fingern nicht; an kleinen Händen ist der Strich im Verhältnis dicker und die Linie länger */
  const rand = [], innen = [], kurz = 60 + 9 * Math.max(w / 2 / g - 4, 0);
  const zuege = [...[0, 1, 2, 3, 4].map(z => umrissZug(gl.filter(b => b.zug === z))), ...gl.filter(b => b.zug === undefined && !b.stumm).map(b => umriss(b).map(k => ({ ...k, ich: b.nr })))];
  /* Auf dem Handrücken trennt eine Linie je Kehle die Finger (unten, trenner); aus der Kante eines Fingers kommt dort nur die Linie vor dem Daumen.
     Auf der Handfläche schließt jeder eingerollte Finger als ganze Kuppe ab (kuppe) */
  const ruecken = zugewandt < -.35, seite = lage([1, 0, 0]), daumenHinter = (p, n) => n[0] * seite[0] + n[1] * seite[1] > 0 && dort(p[0] + n[0] * 4 * g, p[1] + n[1] * 4 * g).some(b => (b.teil === "daumen" || b.teil === "ballen") && vorn(b, p[0] + n[0] * 4 * g, p[1] + n[1] * 4 * g, 0) > -Infinity);
  const kuppe = i => {
    const eigene = gl.filter(b => b.teil === i), c = bild(S.p.rund[i]), davor = gl.filter(b => b.teil === "daumen" || b.teil < i && S.p.rund[b.teil]), n = 72, l = [];
    const drin = (x, y, L) => L.some(b => vorn(b, x, y, 0) > -Infinity);
    let zug = null, erster = null;
    for (let k = 0; k <= n; k++) {
      const w = k / n * PI2, ux = Math.cos(w), uy = Math.sin(w);
      let a = 0, b = 170 * g;
      while (b > 0 && !drin(c[0] + ux * b, c[1] + uy * b, eigene)) b -= 8 * g;
      for (a = b, b += 8 * g; b - a > .2 * g;) { const m = (a + b) / 2; if (drin(c[0] + ux * m, c[1] + uy * m, eigene)) a = m; else b = m; }
      const q = [c[0] + ux * a, c[1] + uy * a, 0, i], frei = !drin(q[0], q[1], davor) && gl.some(b => b.teil !== i && vorn(b, q[0] + ux * 4 * g, q[1] + uy * 4 * g, 0) > -Infinity);
      if (!frei) zug = null; else { if (!zug) { l.push(zug = []); if (!k) erster = zug; } zug.push(q); }
    }
    if (l.length > 1 && erster && zug && zug !== erster) { zug.push(...erster.slice(1)); l.splice(l.indexOf(erster), 1); }
    return l.filter(P => P.length > 2).map(gleichmaessig);
  };
  const rund = zugewandt > .6 ? S.p.rund : [];
  zuege.forEach((U, z) => {
    rand.push(...suche(U, 0, (k, t) => [1.5, 4].every(d => aussen(k.p(t), k.n(t), k.ich, d * g))).map(alsPunkte));
    if (z < 4 && rund[z]) return innen.push(...kuppe(z));
    innen.push(...suche(U, 0, (k, t) => !aussen(k.p(t), k.n(t), k.ich, 4 * g) && (!(z < 4 && ruecken) || !z && daumenHinter(k.p(t), k.n(t))) && frei(k.p(t), k.ich) && !saum(k.p(t), k.n(t), k.ich)).map(alsPunkte));
  });
  /* Umriss: geschlossene Ringe. Wo ein Finger auf einen anderen trifft, bleibt eine Ecke, damit jede Kante ihren Schwung behält; alles übrige wird
     ein glatter Zug. Winzige Löcher zwischen eingerollten Fingern werden gefüllt */
  let gespreizt = 0;
  const ring = K => {
    const P = K.flat(), n = P.length, dreht = i => { const [a, b, c, d] = [-5, 0, 1, 6].map(j => P[(i + j + n) % n]), w = Math.abs(Math.atan2(d[1] - c[1], d[0] - c[0]) - Math.atan2(b[1] - a[1], b[0] - a[0])); return Math.min(w, PI2 - w) / G; };
    const stoss = [];
    K.reduce((i, Z) => { const e = i + Z.length - 1, s = P[e][3], t = P[(e + 1) % n][3], w = dreht(e); if (s !== t && s !== 9 && t !== 9 && w > 12 || w > (weit(P[e], wurzel) > 200 * g ? 55 : 75)) { const v = ende(stoss); if (v && e - v[0] < 5) { if (w > v[1]) stoss[stoss.length - 1] = [e, w]; } else stoss.push([e, w]); } else if (s !== t) for (let j = -3; j < 5; j++) { const q = (e + j + n) % n; P[q] = [...P[q].slice(0, 3), 9]; } return e + 1; }, 0);
    if (!stoss.length) { const Q = glatt(P, true); return { P: Q, d: kurve(Q, true) }; }
    /* Eine Kehle zwischen zwei Fingern läuft spitz zu */
    const spitze = ([e, w]) => { const a = P[(e - 3 + n) % n], b = P[e], c = P[(e + 1) % n], d = P[(e + 4) % n], u = [b[0] - a[0] + c[0] - d[0], b[1] - a[1] + c[1] - d[1]], l = Math.hypot(...u) || 1, m = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], vor = k => [m[0] + u[0] / l * k, m[1] + u[1] / l * k, 0, b[3]];
      if (w < 100 || weit(b, c) > 12 * g) return [];
      /* Geht in der Kehle eine Linie weiter, endet die Spitze auf ihr */
      const Z = innen.find(Z => lang(Z) > kurz * g && [Z[0], ende(Z)].some(q => weit(q, b) < 12 * g || weit(q, c) < 12 * g)), z = vor(14 * g), q = Z && Z.reduce((a, q) => weit(q, z) < weit(a, z) ? q : a);
      return [q && weit(q, z) < 12 * g ? [q[0], q[1], 0, b[3]] : vor(weit(b, c) * .5 + 3 * g)]; };
    /* Zwischen gespreizten Fingern läuft die Kehle rund aus: Beide Seiten enden, wo sie weit genug auseinander sind, dazwischen liegt ein Bogen */
    const bogen = stoss.map(([e, w]) => {
      const s = P[e][3], t = P[(e + 1) % n][3], daumen = s > 3 || t > 3, breit = (daumen ? 46 : 22) * g, bis = daumen ? 26 : 22;
      if (w < 95) return null;
      for (let k = 1; k < bis; k++) {
        const a = P[(e - k + n) % n], b = P[(e + 1 + k) % n], d = weit(a, b);
        if (d < breit) continue;
        const a8 = P[(e - k - 8 + 2 * n) % n], b8 = P[(e + 9 + k) % n], weite = Math.abs(Math.atan2(a8[1] - a[1], a8[0] - a[0]) - Math.atan2(b8[1] - b[1], b8[0] - b[0])) / G;
        if (Math.min(weite, 360 - weite) > (daumen ? 80 : 42) || weit(a, P[e]) < 25 * g) return null;
        if (!daumen) gespreizt++;
        const a2 = P[(e - k - 4 + 2 * n) % n], b2 = P[(e + 5 + k) % n], tief = d * .62, vor = (v, h) => { const l = weit(v, h) || 1; return [v[0] + (v[0] - h[0]) / l * tief, v[1] + (v[1] - h[1]) / l * tief]; }, c1 = vor(a, a2), c2 = vor(b, b2);
        return { k, punkte: Array.from({ length: 11 }, (_, i) => { const z = (i + 1) / 12, y = 1 - z; return [0, 1].map(j => y * y * y * a[j] + 3 * y * y * z * c1[j] + 3 * y * z * z * c2[j] + z * z * z * b[j]).concat(1, s); }) };
      }
      return null;
    });
    const l = stoss.map((q, i) => {
      const nr = (i + 1) % stoss.length, b = stoss[nr], von = q[0] + 1 + (bogen[i] ? bogen[i].k : 0), ziel = b[0] + (b[0] < q[0] + 1 ? n : 0) - (bogen[nr] ? bogen[nr].k : 0), T = [];
      for (let j = von; j <= ziel; j++) T.push(P[j % n]);
      return T.length ? glatt([...T, ...(bogen[nr] ? bogen[nr].punkte : spitze(b))], false) : [];
    }).filter(T => T.length > 1);
    return { P: l.flat(), d: l.map((T, i) => kurve(T, false, i > 0)).join("") + "Z" };
  };
  const inhalt = P => P.reduce((s, q, i) => { const n = P[(i + 1) % P.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2;
  /* Die äußeren Züge überlappen sich, wo zwei Glieder dieselbe Kante haben. Der Umriss läuft an ihnen entlang: bis ein Zug endet oder auf schon
     Gezeichnetes trifft, dann beim nächsten freien Punkt weiter, bis der Anfang wieder am nächsten liegt */
  const runden = Z => {
    const frisch = Z.map(P => P.map(() => true)), l = [];
    const nimm = q => Z.forEach((P, r) => P.forEach((p, i) => { if (frisch[r][i] && Math.abs(p[0] - q[0]) < 3 * g && Math.abs(p[1] - q[1]) < 3 * g) frisch[r][i] = false; }));
    for (const start of [...Z.keys()].sort((a, b) => lang(Z[b]) - lang(Z[a]))) {
      let i = -1, z = start;
      for (let a = 0; a < Z[start].length && i < 0; a++) { let e = a; while (frisch[start][e]) e++; if (lang(Z[start].slice(a, e)) > 8 * g) i = a; else a = e; }
      if (i < 0) continue;
      const anfang = Z[z][i], K = [];
      for (let schutz = 0; schutz < 400; schutz++) {
        const P = [];
        for (; i < Z[z].length && frisch[z][i]; i++) P.push(Z[z][i]);
        P.forEach(nimm);
        K.push(P);
        const e = ende(P);
        let d = K.length > 1 || P.length > 3 ? weit(e, anfang) : Infinity, fort = false;
        Z.forEach((Q, r) => Q.forEach((q, j) => { if (frisch[r][j] && Math.abs(q[0] - e[0]) < d && Math.abs(q[1] - e[1]) < d && weit(q, e) < d) { d = weit(q, e); z = r; i = j; fort = true; } }));
        if (!fort) break;
        K.sprung = Math.max(K.sprung || 0, d);
      }
      K.sprung = Math.max(K.sprung || 0, weit(ende(ende(K)), anfang));
      l.push(K);
    }
    return l;
  };
  const alle = runden(rand).map(K => [K, inhalt(K.flat())]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const ringe = alle.filter(([K, f], i) => !i || f * alle[0][1] < 0 && Math.abs(f) > 5000 * g * g && K.sprung < 30 * g).map(q => ring(q[0]));
  const fuell = ringe.map(q => q.d).join(""), umfeld = ringe.flatMap(q => q.P);
  /* Linien auf der Hand: was aneinanderstößt, wird ein Zug. Neben einer längeren Linie oder dem Umriss läuft keine zweite her;
     kurze Reste fallen weg; ein Ende nahe am Umriss schließt an ihn an */
  const linien = (() => {
    const offen = ketten(innen.filter(P => lang(P) > 12 * g), 14 * g).map(K => gleichmaessig(K.flat())).sort((a, b) => lang(b) - lang(a)), fertig = [], da = [...umfeld];
    const nahe = (q, d) => da.some(p => Math.abs(p[0] - q[0]) < d && Math.abs(p[1] - q[1]) < d && weit(p, q) < d);
    /* Ein kurzer Zug zählt nur, wenn er von einer Seite des Umrisses zur anderen geht: die Berührung zweier Kuppen */
    const quer = T => { const n = q => umfeld.reduce((a, p) => weit(p, q) < weit(a, q) ? p : a), a = n(T[0]), b = n(ende(T)), i = umfeld.indexOf(a), j = umfeld.indexOf(b), d = Math.abs(i - j); return Math.min(d, umfeld.length - d) * schritt > 2.2 * weit(a, b); };
    for (const P of offen) {
      const teile = [], eng = P.map(q => nahe(q, 9 * g));
      /* Der Zug läuft noch ein Stück in die Linie hinein, auf die er trifft */
      for (let i = 0; i < P.length; i++) if (!eng[i]) { let j = i; while (j + 1 < P.length && !eng[j + 1]) j++; teile.push(Object.assign(P.slice(Math.max(i - 2, 0), j + 3), { innen: j - i })); i = j; }
      const amRand = q => umfeld.some(p => weit(p, q) < (q[3] === 4 ? 34 : 22) * g), amLand = q => nahe(q, 40 * g);
      for (const T of teile) if (T.innen > 1 && (lang(T) > (amLand(T[0]) !== amLand(ende(T)) ? kurz : amLand(T[0]) || nahe(T[0], 64 * g) || nahe(ende(T), 64 * g) ? 50 : 110) * g && T.some(q => umfeld.every(p => weit(p, q) > 26 * g)) || lang(T) > 14 * g && lang(T) < 60 * g && amRand(T[0]) && amRand(ende(T)) && quer(T))) { fertig.push(T); da.push(...T); }
    }
    /* Eine Linie am Daumen, die den Umriss an beiden Enden erreicht, schnitte die Hand in zwei Teile: Dort genügt der Umriss */
    const teilt = T => {
      const n = T.map(q => umfeld.reduce((a, p) => weit(p, q) < weit(a, q) ? p : a)), daumen = l => l.filter(q => q[3] === 4).length > .5 * T.length, z = T.length - 1;
      if (lang(T) > 100 * g) return daumen(T) !== daumen(n) && weit(T[0], n[0]) < 50 * g && weit(T[z], n[z]) < 50 * g;
      /* Von der Seite: kein loser Strich zwischen den eingerollten Fingern und dem Daumen */
      if (Math.abs(zugewandt) < .35 && lang(T) < 90 * g && !daumen(T) && weit(T[0], n[0]) > 60 * g && weit(T[z], n[z]) > 60 * g) return true;
      if ([...T, ...n].some(q => q[3] === 4)) return false;
      /* Kurze Striche zwischen gespreizten Fingern, über einer Kuppe, die zum Betrachter zeigt, und an Kuppen, die sich von der Seite decken */
      return gespreizt > 1 || lang(T) < 60 * g && Math.abs(zugewandt) < .35 || weit(T[0], n[0]) < 24 * g && weit(T[z], n[z]) < 24 * g && n[0][3] === n[z][3];
    };
    for (let i = fertig.length; i--;) if (teilt(fertig[i])) fertig.splice(i, 1);
    /* Trennlinien auf dem Handrücken: von der Kehle im Umriss gerade zum Ansatz der Finger, alle drei oder keine */
    const trenner = [];
    if (ruecken) {
      const o = bild(S.p.mitte), h = bild(plus(S.p.mitte, [0, 100, 0])), l = weit(o, h) || 1, hx = (h[0] - o[0]) / l, hy = (h[1] - o[1]) / l;
      const L = S.p.kehlen.map(bild).map(W => { let b = null, tief = Infinity, quer = 0; for (const q of umfeld) { const dx = q[0] - W[0], dy = q[1] - W[1], a = dx * hx + dy * hy; if (Math.abs(dx * hy - dy * hx) < 24 * g && a > -20 * g && a < tief) { tief = a; b = q; quer = dx * hy - dy * hx; } } return b && [b, [W[0] + hy * quer * .7, W[1] - hx * quer * .7], tief / g]; });
      if (gespreizt < 2 && L.every(Boolean) && Math.max(...L.map(q => q[2])) > Math.max(66, kurz)) for (const [b, W, tief] of L) if (tief > 18) trenner.push(`M${zahl(b)}L${zahl(W)}`);
    }
    return trenner.concat(fertig.map((T, nr) => {
      const andere = [...umfeld, ...fertig.filter((_, i) => i !== nr).flat()];
      const an = (e, v) => {
        const r = [e[0] - v[0], e[1] - v[1]], l = Math.hypot(...r) || 1;
        /* Läuft das Ende schon neben einer Linie her, mündet es ein Stück weiter vorn in sie */
        const z = [e[0] + r[0] / l * 16 * g, e[1] + r[1] / l * 16 * g], dicht = andere.some(q => weit(q, e) < 11 * g), q = dicht && andere.reduce((a, q) => weit(q, z) < weit(a, z) ? q : a);
        if (dicht) return weit(q, z) < 13 * g && weit(q, e) > 5 * g ? [[q[0], q[1], 0, 0]] : [];
        let best, wert = 120 * g;
        for (const q of andere) { const d = weit(q, e); if (d > Math.max(.6 * lang(T), 60 * g)) continue; const c = ((q[0] - e[0]) * r[0] + (q[1] - e[1]) * r[1]) / ((d || 1) * l), m = d * (7 - 6 * c); if (c > .5 && m < wert) { best = q; wert = m; } }
        return best ? [[best[0], best[1], 0, 0]] : [];
      }, h = Math.min(4, T.length - 1);
      return kurve(glatt(gleichmaessig([...an(T[0], T[h]), ...T, ...an(ende(T), T[T.length - 1 - h])]), false), false);
    }));
  })();
  const p = Object.fromEntries(Object.entries(S.p).filter(([, v]) => typeof v[0] === "number").map(([k, v]) => [k, bild(v).slice(0, 2)]));
  const ganz = `<path d="${fuell}" fill="${farbe}" stroke="${INK}" stroke-width="${r1(w)}" stroke-linejoin="round"/>` + (linien.length ? `<path d="${linien.join("")}" fill="none" stroke="${INK}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"/>` : "");
  /* Teile vor einem Ding: dieselbe Zeichnung, ausgeschnitten entlang dieser Teile. So läuft jede Linie vor dem Ding genau weiter */
  const davor = gl.filter(b => vor.includes(b.teil)).map(b => { const c = { ...b, ra: b.ra + w * .56, rb: b.rb + w * .56 }; return umriss(c).map((k, i) => (i ? "" : "M" + zahl(k.p(0))) + (k.r ? [.5, 1].map(t => `A${r1(k.r)},${r1(k.r)} 0 0 1 ${zahl(k.p(t))}`).join("") : "L" + zahl(k.p(1)))).join("") + "Z"; }).join("");
  let marke = 7;
  for (let i = 0; i < davor.length; i++) marke = (marke * 31 + davor.charCodeAt(i)) >>> 0;
  return { ganz, vorn: davor ? `<clipPath id="hand-${marke.toString(36)}"><path d="${davor}"/></clipPath><g clip-path="url(#hand-${marke.toString(36)})">${ganz}</g>` : "", p, w,
    stift: { x: r1((p.zeigefinger[0] + p.daumen[0]) / 2), y: r1((p.zeigefinger[1] + p.daumen[1]) / 2), winkel: dreh + (links ? 160 : 20) } };
}
