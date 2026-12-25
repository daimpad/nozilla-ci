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
     Seite und Winkel aus der Handfläche; n: wohin der Daumennagel zeigt; h: Beugung und Neigung des Handgelenks */
  const HALTUNGEN = {
    offen: { f: [[3, 5, 3, 13], [2, 4, 3, 3], [3, 5, 3, -8], [4, 7, 4, -21]], d: [[50, 14], [46, 8], [36, 4]], n: [.5, .2, -.85], h: [0, 0] },
    flach: { f: [[3, 5, 3, 1], [2, 4, 3, 0], [3, 5, 3, -1], [4, 6, 4, -4]], d: [[36, 14], [22, 10], [12, 8]], n: [.6, 0, -.8], h: [0, 0] },
    zeigt: { f: [[2, 4, 3, 2], [80, 102, 72, 0], [83, 102, 72, 0], [85, 100, 70, 2]], d: [[25, 36], [-34, 46], [-66, 18]], n: [.2, .3, .9], h: [0, 0] },
    greift: { f: [[52, 48, 22, 0], [38, 40, 24, -2], [30, 34, 22, -8], [24, 30, 20, -16]], d: [[24, 35], [9, 49], [-6, 28]], n: [.8, -.5, .4], h: [0, 0] },
    stift: { f: [[50, 48, 14, -2], [60, 66, 30, 0], [66, 74, 38, 0], [70, 78, 40, 0]], d: [[22, 38], [10, 42], [-2, 34]], n: [.8, -.4, .5], h: [-18, 0] },
    griff: { f: [[62, 78, 48, 0], [64, 80, 48, 0], [66, 80, 48, 0], [68, 78, 46, 0]], d: [[25, 40], [-20, 52], [-54, 32]], n: [.2, .2, .95], h: [0, 0] },
    faust: { f: [[82, 104, 74, 0], [83, 104, 74, 0], [85, 104, 74, 0], [87, 102, 72, 2]], d: [[25, 35], [-32, 45], [-65, 20]], n: [.1, .3, .95], h: [0, 0] },
    daumen: { f: [[82, 104, 74, 0], [83, 104, 74, 0], [85, 104, 74, 0], [87, 102, 72, 2]], d: [[52, 22], [58, 8], [66, -8]], n: [-.4, .8, -.4], h: [0, 0] },
    tippt: { f: [[22, 26, 14, 2], [46, 54, 32, 0], [50, 56, 32, 0], [54, 56, 32, 0]], d: [[34, 36], [20, 36], [6, 28]], n: [.7, -.2, .5], h: [-8, 0] }
  };
  /* Blick auf die Hand: Drehung um die Achsen x, y, z in Grad */
  const ANSICHTEN = { flaeche: [0, 0, 0], ruecken: [0, 180, 0], seite: [0, -90, 0], oben: [-42, 180, 0], vorn: [48, 180, 0] };

  function skelett(H, arm) {
    const glieder = [], falten = [], naegel = [], p = {};
    const neu = (a, b, ra, rb, teil, extra) => { glieder.push({ a, b, ra, rb, teil, ...extra }); };
    FINGER.forEach((F, i) => {
      const [a1, a2, a3, s] = H.f[i], u = [Math.sin(s * G), Math.cos(s * G), 0], q = kreuz([0, 0, 1], u);
      let o = F.o, a = 0;
      neu([F.o[0] * .42, WURZEL, 0], o, 56, F.r[0] + 5, "teller", { kette: "k" + i });
      [a1, a2, a3].forEach((w, k) => {
        const alt = a; a += w * G;
        const d = plus(mal(u, Math.cos(a)), [0, 0, Math.sin(a)]), t = plus(o, d, F.l[k]);
        neu(o, t, F.r[k], F.r[k + 1], i, { kette: "k" + i, wurzel: !k });
        const m = (alt + a) / 2 + Math.PI / 2, innen = plus(mal(u, Math.cos(m)), [0, 0, Math.sin(m)]);
        if (k) falten.push({ o, n: innen, q, r: F.r[k], teil: i });
        if (k === 2) naegel.push({ o: t, d, n: mal(plus(mal(u, Math.cos(a + Math.PI / 2)), [0, 0, Math.sin(a + Math.PI / 2)]), -1), q, r: F.r[3], rh: F.r[2], teil: i });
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
      const n = eins(plus(H.n, d, -punkt(H.n, d))), q = kreuz(n, d);
      if (k === 2) { falten.push({ o, n: mal(n, -1), q, r: DAUMEN.r[2], teil: "daumen" }); naegel.push({ o: t, d, n, q, r: DAUMEN.r[3], rh: DAUMEN.r[2], teil: "daumen" }); }
      if (!k) neu(plus(DAUMEN.o, d, 70), [92, -78, 0], 36, 34, "teller");
      o = t;
    });
    p.daumen = o;
    neu([-46, -236, 10], [-94, -74, 6], 58, 42, "teller");
    /* Linien der Handfläche, auf die Haut gelegt */
    const flaeche = glieder.filter(b => b.teil === "teller" || b.teil === "ballen").map(b => ({ ...b, A: b.a, B: b.b }));
    const linien = [[[112, -48], [30, -84], [4, -170], [16, -262]], [[118, -62], [40, -78], [-40, -112], [-104, -158]], [[62, -22], [20, -62], [-50, -74], [-134, -58]]].map(k => Array.from({ length: 19 }, (_, i) => {
      const t = i / 18, u = 1 - t, q = [0, 1].map(j => u ** 3 * k[0][j] + 3 * u * u * t * k[1][j] + 3 * u * t * t * k[2][j] + t ** 3 * k[3][j]);
      return [[...q, Math.max(...flaeche.map(b => vorn(b, ...q, 0)))], [0, 0, 1]];
    }).filter(q => q[0][2] > -100));
    /* Unterarm: zwei Züge nebeneinander, damit er breiter als dick ist */
    const [hb, hs] = H.h, d = [-Math.sin(hs * G), -Math.cos(hb * G) * Math.cos(hs * G), Math.sin(hb * G)], q = eins(kreuz(d, [0, 0, 1]));
    for (const s of [-1, 1]) if (arm > 0) neu(plus([0, WURZEL, 0], q, s * 34), plus(plus([0, WURZEL, 0], d, arm), q, s * (34 + Math.min(arm, 900) * .02)), 58, 58 + Math.min(arm, 900) * .02, "arm");
    { const m = glieder.filter(b => b.teil === 1).slice(0, 3); p.griff = plus(mal(plus(m[1].a, m[1].b), .5), [0, -34, -34]); }
    p.gelenk = [0, WURZEL, 0]; p.mitte = [0, -130, 0];
    return { glieder, falten, naegel, linien, p };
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
  return Object.fromEntries(["f", "d", "n", "h"].map(x => [x, m(A[x], B[x])]));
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
  /* Außen trägt die Füllung den Umriss: ein Zug doppelter Breite, darüber die Fläche. So bleibt er ohne Lücke und überall gleich stark.
     Gerechnet werden die Züge für drei Zwecke: außen (Kehlen runden, vordere Finger), innen (Linien auf der Hand). */
  const aussen = (p, n, ich, d = 1.5 * g) => !gl.some((b, i) => i !== ich && vorn(b, p[0] + n[0] * d, p[1] + n[1] * d, 0) > -Infinity);
  let fuell = "", davor = "", kehlen = "";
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
  const kopf = z => z.s[0][0].p(z.s[0][1]), fuss = z => { const q = z.s[z.s.length - 1]; return q[0].p(q[2]); }, lang = z => z.s.reduce((s, q) => s + q[0].l * (q[2] - q[1]), 0);
  const pfad = z => "M" + zahl(kopf(z)) + z.s.map(q => bogen(q[0], q[1], q[2])).join("");
  let rand = [], innen = [];
  const saeume = [];      // Umriss der vorderen Glieder, um die halbe Linie nach außen gerückt
  gl.forEach((b, i) => {
    const U = umriss(b), voll = "M" + zahl(U[0].p(0)) + U.map(k => U.length === 1 ? bogen(k, 0, .5) + bogen(k, .5, 1) : bogen(k, 0, 1)).join("") + "Z";
    fuell += voll;
    const r = suche(U, b.teil, (k, t) => aussen(k.p(t), k.n(t), i));
    rand.push(...r);
    innen.push(...suche(U, b.teil, (k, t) => !aussen(k.p(t), k.n(t), i, 7 * g) && frei(k.p(t), i) && !saum(k.p(t), k.n(t), i)).map(z => ({ ...z, wurzel: b.wurzel })));
    if (vor.includes(b.teil)) {
      davor += voll;
      const V = umriss({ ...b, ra: b.ra + w / 2, rb: b.rb + w / 2 });
      if (V.length === U.length) saeume.push(...r.map(z => [pfad({ s: z.s.map(q => [V[U.indexOf(q[0])], q[1], q[2]]) }), b.teil]));
      /* Vor einem Ding braucht ein Finger auch die Kante, die sonst der Saum dahinter trägt */
      saeume.push(...suche(U, b.teil, (k, t) => !aussen(k.p(t), k.n(t), i) && frei(k.p(t), i)).filter(z => lang(z) > 8 * g).map(z => [pfad(z), b.teil]));
    }
  });
  rand = rand.filter(z => lang(z) > 1.5 * g);
  /* Wo zwei Kanten in einer Kehle zusammenstoßen, wird sie gerundet */
  const enden = rand.flatMap((z, i) => [{ z, i, e: 0, p: kopf(z) }, { z, i, e: 1, p: fuss(z) }]);
  const zurueck = ({ z, e }, um) => { const q = z.s[e ? z.s.length - 1 : 0], d = Math.min(um / q[0].l, (q[2] - q[1]) * .45); return q[0].p(e ? q[2] - d : q[1] + d); };
  const paare = enden.flatMap((a, i) => enden.slice(i + 1).filter(b => b.i !== a.i).map(b => [a, b, weit(a.p, b.p)])).filter(q => q[2] < 8 * g).sort((p, q) => p[2] - q[2]);
  for (const [a, b] of paare) {
    if (a.zu || b.zu || Math.abs(a.p[2] - b.p[2]) > (finger(a.z.teil) && finger(b.z.teil) ? 24 : 60) * g) continue;
    a.zu = b.zu = true;
    const m = [0, 1].map(j => (a.p[j] + b.p[j]) / 2), um = Math.min((a.z.teil === "arm" || b.z.teil === "arm" ? 60 : 26) * g, lang(a.z) * .45, lang(b.z) * .45);
    kehlen += `M${zahl(zurueck(a, um))}Q${zahl(m)} ${zahl(zurueck(b, um))}L${zahl(m)}Z`;
  }
  const zuege = innen.filter(z => lang(z) > (z.wurzel ? 56 : 28) * g).map(z => [pfad(z), z.teil]);
  /* Beugefalten, Handlinien, Nägel: Punkte auf der Haut, gezeichnet, wo sie zum Betrachter zeigen */
  const fein = [], aufHaut = (liste, teil, ab = .12) => {
    let d = "", war = false, weg = 0, l = 0, alt;
    for (const [p, n] of liste) { const q = bild(p), z = um(n)[2], ist = z > ab && !gl.some(b => b.teil !== teil && vorn(b, q[0], q[1], E) > q[2] + (teil === "teller" ? 9 * g : E)); if (ist && war) l += weit(alt, q); weg = Math.max(weg, l); d += ist ? (war ? "L" : "M") + zahl(q) : ""; war = ist; alt = q; if (!ist) l = 0; }
    if (weg > 16 * g) fein.push([d, teil]);
  };
  if (g >= .3) for (const { o, n, q, r, teil } of S.falten) aufHaut([-34, -17, 0, 17, 34].map(a => { const m = plus(HAND.mal(n, Math.cos(a * G)), q, Math.sin(a * G)); return [plus(o, m, r), m]; }), teil);
  if (g >= .3) for (const l of S.linien) aufHaut(l, "teller");
  if (g >= .3) for (const { o, d, n, q, r, rh, teil } of S.naegel) {
    const l = [];
    for (let i = 0; i <= 24; i++) { const a = i / 24 * PI2, lang = Math.cos(a), quer = Math.sin(a) * .8, e = Math.sign(lang) * Math.abs(lang) ** .7, m = plus(HAND.mal(n, Math.sqrt(1 - quer * quer)), q, quer), s = -.35 * r + e * r * .72, R = s > 0 ? Math.sqrt(Math.max(r * r - s * s, 0)) : r; l.push([plus(plus(o, d, s), m, R), m]); }
    aufHaut(l, teil, .42);
  }
  const z = (l, b) => l.length ? `<path d="${l.map(q => q[0]).join("")}" fill="none" stroke="${INK}" stroke-width="${r1(b)}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
  const nur = l => l.filter(q => vor.includes(q[1])), p = Object.fromEntries(Object.entries(S.p).map(([k, v]) => [k, bild(v).slice(0, 2)]));
  const beide = (stil) => [fuell, kehlen].map(d => d && `<path d="${d}" ${stil}/>`).join("");
  return { ganz: beide(`fill="${INK}" stroke="${INK}" stroke-width="${r1(2 * w)}" stroke-linejoin="round"`) + beide(`fill="${farbe}" stroke="${farbe}" stroke-width=".8"`) + z(fein, w * .55) + z(zuege, w), vorn: davor ? `<path d="${davor}" fill="${farbe}"/>` + z(nur(fein), w * .55) + z([...nur(zuege), ...saeume], w) : "", p, w,
    stift: { x: r1((p.zeigefinger[0] + p.daumen[0]) / 2), y: r1((p.zeigefinger[1] + p.daumen[1]) / 2), winkel: dreh + (links ? 160 : 20) } };
}
