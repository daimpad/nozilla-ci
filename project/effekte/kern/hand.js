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
    { o: [106, 0, 0], l: [124, 82, 58], r: [40, 36, 33, 28] },
    { o: [35, 14, 0], l: [138, 92, 62], r: [40, 37, 33, 28] },
    { o: [-36, 4, 0], l: [128, 86, 60], r: [39, 35, 32, 27] },
    { o: [-100, -26, -4], l: [96, 60, 52], r: [36, 31, 28, 24] }];
  const DAUMEN = { o: [62, -236, 18], l: [128, 96, 66], r: [62, 46, 42, 33] };
  const WURZEL = -292;

  /* Haltungen. f: je Finger Beugung der drei Gelenke und Spreizung zur Daumenseite; d: je Glied des Daumens Winkel zur
     Seite und Winkel aus der Handfläche; h: Beugung und Neigung des Handgelenks */
  const HALTUNGEN = {
    offen: { f: [[3, 5, 3, 13], [2, 4, 3, 3], [3, 5, 3, -8], [4, 7, 4, -21]], d: [[50, 14], [46, 8], [36, 4]], h: [0, 0] },
    flach: { f: [[3, 5, 3, 1], [2, 4, 3, 0], [3, 5, 3, -1], [4, 6, 4, -4]], d: [[36, 14], [22, 10], [12, 8]], h: [0, 0] },
    zeigt: { f: [[2, 4, 3, 2], [80, 102, 72, 0], [83, 102, 72, 0], [85, 100, 70, 2]], d: [[25, 36], [-34, 46], [-66, 18]], h: [0, 0] },
    greift: { f: [[52, 48, 22, 0], [38, 40, 24, -2], [30, 34, 22, -8], [24, 30, 20, -16]], d: [[24, 35], [9, 49], [-6, 28]], h: [0, 0] },
    stift: { f: [[50, 48, 14, -2], [60, 66, 30, 0], [66, 74, 38, 0], [70, 78, 40, 0]], d: [[22, 38], [10, 42], [-2, 34]], h: [-18, 0] },
    griff: { f: [[62, 78, 48, 0], [64, 80, 48, 0], [66, 80, 48, 0], [68, 78, 46, 0]], d: [[25, 40], [-20, 52], [-54, 32]], h: [0, 0] },
    faust: { f: [[82, 104, 74, 0], [83, 104, 74, 0], [85, 104, 74, 0], [87, 102, 72, 2]], d: [[25, 35], [-32, 45], [-65, 20]], h: [0, 0] },
    daumen: { f: [[82, 104, 74, 0], [83, 104, 74, 0], [85, 104, 74, 0], [87, 102, 72, 2]], d: [[52, 22], [58, 8], [66, -8]], h: [0, 0] },
    tippt: { f: [[22, 26, 14, 2], [46, 54, 32, 0], [50, 56, 32, 0], [54, 56, 32, 0]], d: [[34, 36], [20, 36], [6, 28]], h: [-8, 0] }
  };
  /* Blick auf die Hand: Drehung um die Achsen x, y, z in Grad */
  const ANSICHTEN = { flaeche: [0, 0, 0], ruecken: [0, 180, 0], seite: [0, -90, 0], oben: [-42, 180, 0], vorn: [48, 180, 0] };

  function skelett(H, arm) {
    const glieder = [], p = {};
    const neu = (a, b, ra, rb, teil, extra) => { glieder.push({ a, b, ra, rb, teil, ...extra }); };
    FINGER.forEach((F, i) => {
      const [a1, a2, a3, s] = H.f[i], u = [Math.sin(s * G), Math.cos(s * G), 0], q = kreuz([0, 0, 1], u);
      let o = F.o, a = 0;
      neu([F.o[0] * .42, WURZEL, 0], o, 56, F.r[0] + 5, "teller", { kette: "k" + i });
      [a1, a2, a3].forEach((w, k) => {
        a += w * G;
        const d = plus(mal(u, Math.cos(a)), [0, 0, Math.sin(a)]), t = plus(o, d, F.l[k]);
        neu(o, t, F.r[k], F.r[k + 1], i, { kette: "k" + i, wurzel: !k });
        o = t;
      });
      /* Eingerollt schließt sich der Finger: Ein kleiner Rest in der Mitte wird gefüllt */
      const g3 = glieder.slice(-3), mitte = mal(plus(plus(plus(g3[0].a, g3[1].a), g3[2].a), o), .25), loch = Math.min(...g3.map(b => { const v = plus(b.b, b.a, -1), t = Math.min(Math.max(punkt(plus(mitte, b.a, -1), v) / punkt(v, v), 0), 1); return Math.hypot(...plus(mitte, plus(b.a, v, t), -1)) - b.ra; }));
      if (a > 3.6) { const f = Math.max(loch, 0) + 24; neu(mitte, plus(F.o, [0, -14, 34]), f, f, i); g3[2].oben = q; }
      p[["zeigefinger", "mittelfinger", "ringfinger", "kleiner"][i]] = o;
    });
    let o = DAUMEN.o;
    H.d.forEach(([w, h], k) => {
      const d = [Math.sin(w * G) * Math.cos(h * G), Math.cos(w * G) * Math.cos(h * G), Math.sin(h * G)], t = plus(o, d, DAUMEN.l[k]);
      neu(o, t, DAUMEN.r[k], DAUMEN.r[k + 1], k ? "daumen" : "ballen", { kette: "kd" });
      if (!k) neu(plus(DAUMEN.o, d, 70), [92, -78, 0], 36, 34, "teller");
      o = t;
    });
    p.daumen = o;
    neu([-46, -236, 10], [-94, -74, 6], 58, 42, "teller");
    /* Unterarm: zwei Züge nebeneinander, damit er breiter als dick ist */
    const [hb, hs] = H.h, d = [-Math.sin(hs * G), -Math.cos(hb * G) * Math.cos(hs * G), Math.sin(hb * G)], q = eins(kreuz(d, [0, 0, 1]));
    for (const s of [-1, 1]) if (arm > 0) neu(plus([0, WURZEL, 0], q, s * 34), plus(plus([0, WURZEL, 0], d, arm), q, s * (34 + Math.min(arm, 900) * .02)), 58, 58 + Math.min(arm, 900) * .02, "arm");
    { const m = glieder.filter(b => b.teil === 1).slice(0, 3); p.griff = plus(mal(plus(m[1].a, m[1].b), .5), [0, -34, -34]); }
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
  return { FINGER, DAUMEN, HALTUNGEN, ANSICHTEN, skelett, vorn, umriss, plus, mal, punkt, kreuz, eins };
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
  const { skelett, vorn, umriss, plus, punkt } = HAND, G = Math.PI / 180;
  const H = typeof haltung === "string" ? HAND.HALTUNGEN[haltung] : haltung, blick = typeof ansicht === "string" ? HAND.ANSICHTEN[ansicht] : ansicht;
  const S = skelett(H, arm), w = strich || Math.min(Math.max(8 * Math.sqrt(g), 3), 10);
  const dreher = (i, j, a) => p => { const q = [...p], c = Math.cos(a * G), s = Math.sin(a * G); q[i] = p[i] * c - p[j] * s; q[j] = p[i] * s + p[j] * c; return q; };
  const rx = dreher(1, 2, blick[0]), ry = dreher(2, 0, blick[1]), rz = dreher(0, 1, blick[2]), um = p => rz(rx(ry(p)));
  /* Handraum → Bild (y nach unten, z zum Betrachter), dann in die Bildfläche gedreht */
  const flach = p => { const q = um(p); return [(links ? -q[0] : q[0]) * g, -q[1] * g, q[2] * g]; }, inDreh = dreher(0, 1, dreh);
  const lage = p => inDreh(flach(p));
  const anker = lage(typeof an === "string" ? S.p[an] : an), bild = p => { const q = lage(p); return [q[0] - anker[0] + x, q[1] - anker[1] + y, q[2]]; };
  const gl = S.glieder.map(b => ({ ...b, oben: b.oben && Math.abs(um(b.oben)[2]) > .7 ? 26 : 0, A: bild(b.a), B: bild(b.b), ra: b.ra * g, rb: b.rb * g }));
  for (const b of gl) { const [p, q, s, t] = [0, 1].flatMap(i => [Math.min(b.A[i] - b.ra, b.B[i] - b.rb), Math.max(b.A[i] + b.ra, b.B[i] + b.rb)]); b.feld = [p - 8 * g, q + 8 * g, s - 8 * g, t + 8 * g]; }
  const E = .25 * g, finger = t => t === "daumen" || typeof t === "number", weit = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /* Eine Kante ist zu sehen, wo kein anderes Glied davor liegt. Glieder einer Kette sind verwachsen, ein schwacher Knick gibt
     keine Linie; Handteller und Arm geben im Inneren nie eine.
     Zwei Finger, die sich berühren, behalten die Linie dazwischen. */
  const frei = (p, ich) => !gl.some((b, i) => {
    const a = gl[ich];
    if (i === ich) return false;
    const zwei = finger(a.teil) && finger(b.teil) && a.teil !== b.teil, zuerst = a.teil === "daumen" || a.teil < b.teil;
    const e = E + (zwei ? zuerst ? b.ra * .12 : -6 * g : 0), fest = a.teil === "teller" && b.teil === "teller" || (a.teil === "arm" || b.teil === "arm") && !finger(a.teil) && !finger(b.teil), tiefe = (fest ? -70 * g : a.kette && a.kette === b.kette && !a.oben || zwei && !zuerst ? -16 * g : E) + (a.oben && (!finger(b.teil) || a.teil === b.teil) ? a.oben * g : 0);
    return vorn(b, p[0], p[1], e) > p[2] + tiefe;
  });
  /* Schaut dahinter nur ein schmaler Saum hervor, trägt er die Linie: keine doppelten Umrisse */
  const saum = (p, n, ich) => { const da = d => gl.some((b, i) => i !== ich && vorn(b, p[0] + n[0] * d, p[1] + n[1] * d, 0) > -Infinity); return da(2 * g) && (!da(12 * g) || !da(26 * g) && !gl.some(b => (b.teil === "daumen" || b.teil === "ballen") && b.teil !== gl[ich].teil && vorn(b, p[0] + n[0] * 3 * g, p[1] + n[1] * 3 * g, 0) > -Infinity)); };
  const zahl = p => r1(p[0]) + "," + r1(p[1]), bogen = (k, t0, t1) => k.r ? `A${r1(k.r)},${r1(k.r)} 0 ${k.l / k.r * (t1 - t0) > Math.PI ? 1 : 0} 1 ${zahl(k.p(t1))}` : "L" + zahl(k.p(t1));
  /* Gerechnet werden die Züge für drei Zwecke: außen (Umriss), innen (Linien auf der Hand), vorn (Teile vor einem Ding). */
  const aussen = (p, n, ich, d = 1.5 * g) => !gl.some((b, i) => i !== ich && vorn(b, p[0] + n[0] * d, p[1] + n[1] * d, 0) > -Infinity);
  let davor = "";
  const suche = (U, teil, gut) => {      // Züge eines Umrisses, auf denen gut(Stück, Stelle) gilt: { teil, s: [[Stück, von, bis], …] }
    const l = [];
    let z = null;
    for (const k of U) {
      const n = Math.max(Math.ceil(k.l / Math.max(5 * g, 2)), 4);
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
  /* Ein Zug als Punkte in gleichem Abstand; am Unterarm bleiben sie beim Glätten liegen */
  const wurzel = bild(S.p.gelenk), schritt = 5 * g, alsPunkte = z => z.s.flatMap(([k, a, b], i) => { const n = Math.max(Math.round(k.l * (b - a) / schritt), 1); return Array.from({ length: n + (i ? 0 : 1) }, (_, j) => { const t = a + (b - a) * (j + (i ? 1 : 0)) / n; const q = k.p(t); return [q[0], q[1], z.teil === "arm" ? Math.min(Math.max(weit(q, wurzel) / g / 60 - 2, 0), 1) : 0, typeof z.teil === "number" ? 1 : 0]; }); });
  const lang = P => { let l = 0; for (let i = 1; i < P.length; i++) l += weit(P[i - 1], P[i]); return l; }, ende = P => P[P.length - 1];
  const gleichmaessig = (P, zu) => {
    const Q = zu ? [...P, P[0]] : P, n = Math.max(Math.round(lang(Q) / schritt), 2), d = lang(Q) / n, l = [Q[0]];
    for (let i = 1, weg = 0; i < Q.length; i++) { const s = weit(Q[i - 1], Q[i]); while (l.length < n && weg + s >= l.length * d) { const u = (l.length * d - weg) / s; l.push(Q[i].map((v, j) => Q[i - 1][j] + (v - Q[i - 1][j]) * u)); } weg += s; }
    return zu ? l : [...l, ende(Q)];
  };
  /* Glätten nimmt die Knicke an den Gelenken; der zweite Durchgang gibt Kuppen und Knöcheln ihre Rundung zurück */
  const kern = breit => { const m = Math.ceil(breit * 2.5), k = Array.from({ length: 2 * m + 1 }, (_, i) => Math.exp(-((i - m) ** 2) / (2 * breit * breit))), s = k.reduce((a, b) => a + b); return k.map(v => v / s); }, GROB = kern(3.6), FEIN = kern(2), WEIT = kern(8);
  const glatt = (P, zu) => {
    const n = P.length, holen = (A, i) => { if (zu) return A[((i % n) + n) % n]; if (i >= 0 && i < n) return A[i]; const e = A[i < 0 ? 0 : n - 1], q = A[Math.min(Math.max(i < 0 ? -i : 2 * n - 2 - i, 0), n - 1)]; return [2 * e[0] - q[0], 2 * e[1] - q[1]]; };
    const mittel = (A, k) => { const m = (k.length - 1) / 2; return A.map((q, i) => { if (P[i][2] === 1) return q; let x = 0, y = 0; for (let j = 0; j < k.length; j++) { const q = holen(A, i + j - m); x += q[0] * k[j]; y += q[1] * k[j]; } return [x, y]; }); };
    const K = zu || n > 24 ? GROB : FEIN, A = mittel(P, K), B = mittel(P.map((q, i) => [q[0] - A[i][0], q[1] - A[i][1]]), K), C = mittel(A.map((q, i) => [q[0] + B[i][0], q[1] + B[i][1]]), FEIN);
    if (!zu) return C;
    /* Wo weit und breit keine Kuppe oder Kehle liegt, glättet ein breiterer Zug */
    const D = mittel(P, WEIT), dreht = P.map((_, i) => { const [a, b, c] = [-5, 0, 5].map(j => holen(A, i + j)), u = [b[0] - a[0], b[1] - a[1]], v = [c[0] - b[0], c[1] - b[1]]; return Math.abs(Math.atan2(u[0] * v[1] - u[1] * v[0], u[0] * v[0] + u[1] * v[1])) / G; });
    const eng = mittel(P.map((_, i) => { let m = 0; for (let j = -8; j <= 8; j++) m = Math.max(m, dreht[(i + j + n) % n]); return [Math.min(Math.max((m - 17) / 13, 0), 1), 0]; }), GROB);
    const F = mittel(C.map((c, i) => c.map((v, j) => D[i][j] + (v - D[i][j]) * eng[i][0])), FEIN);
    return P.map((q, i) => F[i].map((v, j) => v + (q[j] - v) * (q[2] || 0)));
  };
  const kurve = (P, zu) => {      // jeder zweite Punkt trägt, die Bögen treffen sich in den Mitten; auf Geraden genügen die Enden
    const gerade = i => { const a = P[i - 4], b = P[i], c = P[i + 4]; return a && c && Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) < .02 * weit(a, c); };
    const Q = P.filter((q, i) => !(i % 2) && !gerade(i) || !zu && i === P.length - 1), mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = Q.length;
    if (zu) return "M" + zahl(mitte(Q[n - 1], Q[0])) + Q.map((q, i) => `Q${zahl(q)} ${zahl(mitte(q, Q[(i + 1) % n]))}`).join("") + "Z";
    return "M" + zahl(Q[0]) + Q.slice(1, -1).map((q, i) => `Q${zahl(q)} ${zahl(i === n - 3 ? Q[n - 1] : mitte(q, Q[i + 2]))}`).join("") + (n < 3 ? "L" + zahl(Q[n - 1]) : "");
  };
  /* Züge aneinanderhängen: Ende an den nächsten Anfang; alle Umrisse laufen gleich herum. Gibt [Punkte, geschlossen] */
  const kehrt = (a, b) => { const n = a.length, i = Math.max(n - 4, 0), j = Math.min(3, b.length - 1); return (a[n - 1][0] - a[i][0]) * (b[j][0] - b[0][0]) + (a[n - 1][1] - a[i][1]) * (b[j][1] - b[0][1]) < 0; };
  const ketten = (Z, bis) => {
    const nach = Z.map(() => -1), vorher = Z.map(() => -1);
    for (const [i, j] of Z.flatMap((a, i) => Z.map((b, j) => [i, j, weit(ende(a), b[0])])).filter(q => q[2] < bis && (bis === Infinity || !kehrt(Z[q[0]], Z[q[1]]))).sort((a, b) => a[2] - b[2])) if (nach[i] < 0 && vorher[j] < 0 && (i !== j || bis === Infinity)) { nach[i] = j; vorher[j] = i; }
    const da = new Set(), l = [];
    for (const i of [...Z.keys()].sort((a, b) => (vorher[a] < 0 ? 0 : 1) - (vorher[b] < 0 ? 0 : 1))) {
      if (da.has(i)) continue;
      const P = [];
      let j = i;
      while (j >= 0 && !da.has(j)) { da.add(j);
        /* Greift der nächste Zug zurück, beginnt er erst dort, wo der letzte endet */
        const n = P.length, e = P[n - 1], v = n > 3 && [e[0] - P[n - 4][0], e[1] - P[n - 4][1]], ab = v ? Z[j].findIndex(q => (q[0] - e[0]) * v[0] + (q[1] - e[1]) * v[1] > 0) : 0;
        P.push(...Z[j].slice(bis === Infinity || ab < 0 || ab > 6 ? 0 : ab)); j = nach[j]; }
      l.push([P, j === i]);
    }
    return l;
  };
  const rand = [], innen = [], saeume = [];
  gl.forEach((b, i) => {
    const U = umriss(b), r = suche(U, b.teil, (k, t) => [1.5, 4, 7].every(d => aussen(k.p(t), k.n(t), i, d * g)));
    rand.push(...r.map(alsPunkte));
    innen.push(...suche(U, b.teil, (k, t) => !aussen(k.p(t), k.n(t), i, 7 * g) && frei(k.p(t), i) && !saum(k.p(t), k.n(t), i)).map(alsPunkte).filter(P => lang(P) > (b.wurzel ? 56 : 28) * g));
    if (vor.includes(b.teil)) {
      davor += "M" + zahl(U[0].p(0)) + U.map(k => U.length === 1 ? bogen(k, 0, .5) + bogen(k, .5, 1) : bogen(k, 0, 1)).join("") + "Z";
      const V = umriss({ ...b, ra: b.ra + w / 2, rb: b.rb + w / 2 });      // um die halbe Linie nach außen, wie der Umriss
      if (V.length === U.length) saeume.push(...r.map(z => alsPunkte({ ...z, s: z.s.map(q => [V[U.indexOf(q[0])], q[1], q[2]]) })));
      /* Vor einem Ding braucht ein Finger auch die Kante, die sonst der Saum dahinter trägt */
      saeume.push(...suche(U, b.teil, (k, t) => !aussen(k.p(t), k.n(t), i) && frei(k.p(t), i)).map(alsPunkte).filter(P => lang(P) > 8 * g));
    }
  });
  /* Umriss: geschlossene Ringe. Winzige Löcher zwischen eingerollten Fingern werden gefüllt */
  const inhalt = P => P.reduce((s, q, i) => { const n = P[(i + 1) % P.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0) / 2;
  const alle = ketten(rand.filter(P => lang(P) > 1.5 * g), Infinity).map(q => gleichmaessig(q[0], true)).map(P => [P, inhalt(P)]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
  const ringe = alle.filter(([P, f], i) => !i || P.length > 8 && f * alle[0][1] < 0 && Math.abs(f) > 2600 * g * g).map(q => glatt(q[0], true));
  const fuell = ringe.map(P => kurve(P, true)).join(""), saumlinie = ringe.flat();
  /* Linien auf der Hand: was aneinanderstößt, wird ein Zug. Neben einer längeren Linie oder dem Umriss läuft keine zweite her;
     kurze Reste fallen weg; ein Ende nahe am Umriss schließt an ihn an */
  const zeichne = (Z, umfeld, kurz) => {
    const offen = ketten(Z, 14 * g).map(q => gleichmaessig(q[0])).sort((a, b) => lang(b) - lang(a)), fertig = [], da = [...umfeld];
    /* Ein abgeschnittener Zug schließt an die Linie an, neben der er endete */
    const zum = q => { const d = fertig.flat().reduce((a, d) => weit(d, q) < weit(a, q) ? d : a, [1e9, 1e9]); return weit(d, q) < 11 * g ? d : null; };
    for (const P of offen) {
      const eng = P.map(q => da.some(d => Math.abs(d[0] - q[0]) < 11 * g && Math.abs(d[1] - q[1]) < 11 * g && weit(d, q) < 11 * g)), teile = [[]];
      for (let i = 0; i < P.length;) { let j = i; while (j < P.length && eng[j] === eng[i]) j++; if (eng[i] && j - i > 5) { const a = i && zum(P[i]), b = j < P.length && zum(P[j - 1]); if (a) { ende(teile).push(a); ende(teile).hinten = true; } teile.push(b ? [b] : []); ende(teile).vorn = !!b; } else ende(teile).push(...P.slice(i, j)); i = j; }
      for (const T of teile) if (T.length > 2 && lang(T) > (T.vorn || T.hinten ? 1.3 : T[T.length >> 1][3] > .5 && weit(T[0], ende(T)) > .97 * lang(T) && umfeld.some(q => weit(q, T[0]) < 26 * g || weit(q, ende(T)) < 26 * g) ? .7 : 1) * kurz * g) { fertig.push(T); da.push(...T); }
    }
    return fertig.map(T => {
      const an = (e, v) => {
        const r = [e[0] - v[0], e[1] - v[1]], l = Math.hypot(...r) || 1;
        let best, wert = 75 * g;
        for (const q of umfeld) { const d = weit(q, e), c = ((q[0] - e[0]) * r[0] + (q[1] - e[1]) * r[1]) / ((d || 1) * l), m = d * (3 - 2 * c); if (d < 1.5 * g) return []; if (c > .3 && m < wert) { best = q; wert = m; } }
        return best ? [best] : [];
      }, h = Math.min(4, T.length - 1);
      return kurve(glatt(gleichmaessig([...(T.vorn ? [] : an(T[0], T[h])), ...T, ...(T.hinten ? [] : an(ende(T), T[T.length - 1 - h]))]), false));
    });
  };
  const zuege = zeichne(innen, saumlinie, 60), vorne = zeichne(saeume, [], 16);
  const z = l => l.length ? `<path d="${l.join("")}" fill="none" stroke="${INK}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  const p = Object.fromEntries(Object.entries(S.p).map(([k, v]) => [k, bild(v).slice(0, 2)]));
  /* Die Füllung trägt den Umriss: ein Zug doppelter Breite, darüber die Fläche. So bleibt er ohne Lücke und überall gleich stark */
  return { ganz: `<path d="${fuell}" fill="${INK}" stroke="${INK}" stroke-width="${r1(2 * w)}" stroke-linejoin="round"/><path d="${fuell}" fill="${farbe}" stroke="${farbe}" stroke-width=".8"/>` + z(zuege), vorn: davor ? `<path d="${davor}" fill="${farbe}"/>` + z(vorne) : "", p, w,
    stift: { x: r1((p.zeigefinger[0] + p.daumen[0]) / 2), y: r1((p.zeigefinger[1] + p.daumen[1]) / 2), winkel: dreh + (links ? 160 : 20) } };
}
