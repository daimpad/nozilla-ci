/* ============================================================================
   Ruhige Glieder: glättet einzelne Stellen eines fertigen Motivs, an denen eine Hand, ein Fuß oder die ganze Figur in einem Bild
   umspringt, und holt eine Hand ans Ding, die es knapp verfehlt. Das Motiv selbst bleibt, wie es ist; außerhalb der genannten
   Bilder ändert sich nichts. Wer ein Motiv neu zeichnet, plant die Bewegung gleich richtig und braucht das hier nicht.

     ruhig("p101stollen", [
       ["bauhelm", "hand1", 96, 102],     Hand 1 läuft von ihrer Haltung in Bild 96 zu der in Bild 102 (0 links, 1 rechts, wie arme in mensch.js)
       ["bauhelm", "unten1", 96, 102],    dasselbe, aber die Hand geht unten herum, wenn sie sonst am Gesicht vorbeiliefe
       ["bauhelm", "fuss0", 60, 66],      der Fuß macht dazwischen einen Schritt
       ["bauhelm", "ganz", 138, 146],     Blick, Rumpf, Kopf, Arme und Beine wechseln gemeinsam, etwa bei einer Drehung
       ["bauhelm", "reicht1", 0, 101],    Die Figur neigt und schiebt sich, bis Hand 1 ihr Ziel fasst; davor und danach je sechs Bilder Übergang
     ]);

   Der Name ist der des Kopfes (wer); tragen ihn zwei Figuren im Bild, gilt die nächstgelegene. Eine fünfte Angabe nennt dafür
   ihren Ort in Bild `von`: ["", "hand0", 10, 16, [820, 900]].
============================================================================ */
"use strict";
const ruhig = (() => {
  const stelle0 = MENSCH.stelle, klemme = MENSCH.klemme, weich = MENSCH.weich, WEG = 6, RAD = Math.PI / 180;
  const abstand = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), misch = (a, b, t) => a + (b - a) * t, punkt = (p, q, t) => [misch(p[0], q[0], t), misch(p[1], q[1], t)];
  const dreh = (a, b, t) => a + ((b - a + 540) % 360 - 180) * t;

  /* wie weit und auf welcher Seite der Ellbogen neben der Linie Schulter–Hand liegt, −1 bis 1 (wie in mensch.js) */
  const beugt = (r, i, g) => { const s = r.schulter[i], h = r.haende[i], e = r.ellbogen[i], d = abstand(h, s) || 1, q = ((h[0] - s[0]) * (e[1] - s[1]) - (h[1] - s[1]) * (e[0] - s[0])) / d / g, k = Math.min(d / g, 33.6), n = (15.6 ** 2 - 18 ** 2 + k * k) / (2 * k); return klemme(q / Math.sqrt(Math.max(15.6 ** 2 - n * n, 1)), -1, 1); };
  /* Wie weit Hüfte und Rumpf der Hand entgegengehen, bis der Arm reicht: [Hüfte quer, Hüfte tief, Neigung]. Kleinste Bewegung,
     die die Schulter um das fehlende Stück versetzt; ohne Suche, damit benachbarte Bilder benachbarte Haltungen ergeben */
  const REICHT = [6, 6, 10];
  function hilfe(p, i, stelle) {
    const ziel = ((p.arme || [])[i] || {}).zu, g = p.g || 3; if (!ziel) return null;
    const st = Math.sin((p.blick || 0) * RAD), f = Math.abs(st) > .3 && st < 0 ? -1 : 1, sitzt = !!p.sitz, q = [0, 0, 0];
    for (let n = 0; n < 5; n++) {
      const r = stelle({ ...setze(p, q), ding: "@@" }), v = [0, 1].map(k => (ziel[k] - r.haende[i][k]) / g); if (Math.hypot(...v) < .4) break;
      const S = r.schulter[i], rx = (S[0] - r.huefte[0]) / g, ry = (S[1] - r.huefte[1]) / g, wh = sitzt ? 0 : .8, wl = 1.2 / 900, a = wh + ry * ry * wl + .03, d = wh + rx * rx * wl + .03, b = -rx * ry * wl, det = a * d - b * b, u = [(d * v[0] - b * v[1]) / det, (a * v[1] - b * v[0]) / det];
      q[0] += wh * u[0]; q[1] += wh * u[1]; q[2] += (-ry * u[0] + rx * u[1]) * wl / RAD * f;
      for (const k of [0, 1, 2]) q[k] = klemme(q[k], k === 1 ? -.5 : -REICHT[k], REICHT[k]);
    }
    return q;
  }
  function setze(p, q) {
    if (!q[0] && !q[1] && !q[2]) return p;
    const h = p.huefte || [0, 0]; return { ...p, huefte: p.sitz ? p.huefte : [h[0] + q[0], h[1] + q[1] + q[0] * q[0] / 48], lehne: (p.lehne || 0) + q[2] };
  }

  return (id, plan) => {
    const e = EFFEKTE[id]; if (!e) throw new Error(`ruhig: ${id} gibt es nicht`);
    const baue = e.baue, zeige = e.zeige; let bilder = new Map(), nun = 0, sammelt = null, hilfen = new Map(), unten = stelle0;
    const stellen = plan.map(([wer, art, von, bis, ort]) => ({ wer, art: art.replace(/\d$/, ""), i: +(art.match(/\d$/) || [0])[0], von, bis, ort }));
    /* alle Figuren eines Bilds, wie das Motiv sie stellt */
    const bild = (f, s) => { if (!bilder.has(f)) { const alt = [sammelt, nun]; sammelt = []; nun = f; zeige.call(e, f, s); bilder.set(f, sammelt); [sammelt, nun] = alt; } return bilder.get(f); };
    const naechste = (liste, wer, x, y) => liste.filter(q => (q.p.wer || "") === wer).sort((a, b) => abstand([a.p.x, a.p.y], [x, y]) - abstand([b.p.x, b.p.y], [x, y]))[0];
    const meint = (q, p, s) => { if (q.wer !== (p.wer || "")) return false; if (!q.ort) return true; const l = bild(nun, s), von = naechste(bild(q.von, s), q.wer, ...q.ort); return !!von && naechste(l, q.wer, von.p.x, von.p.y)?.p.x === p.x; };

    function hol(p, s) {
      for (const q of stellen) if (q.art === "reicht" && nun > q.von - WEG && nun < q.bis + WEG && meint(q, p, s)) {
        const rand = klemme(nun, q.von, q.bis), k = stellen.indexOf(q) + "/", eins = f => { if (!hilfen.has(k + f)) { const r = naechste(bild(f, s), q.wer, p.x, p.y); hilfen.set(k + f, r ? hilfe(r.roh, q.i, stelle0) : null); } return hilfen.get(k + f); };
        /* über fünf Bilder gemittelt, damit der Rumpf nicht zittert */
        const l = [-2, -1, 0, 1, 2].map(d => klemme(rand + d, q.von, q.bis)).map(eins).filter(Boolean), h = l.length ? [0, 1, 2].map(j => l.reduce((m, v) => m + v[j], 0) / l.length) : null;
        if (h) p = setze(p, h.map(v => v * weich(1 - Math.abs(nun - rand) / WEG)));
      }
      return p;
    }
    function gestellt(p) {
      const s = 1, roh = p; if (sammelt) { const r = stelle0(p); if (!/@@/.test(p.ding || "")) sammelt.push({ roh, p, r }); return r; }
      p = hol(p, s); const g = p.g || 3;
      const rand = f => { const n = naechste(bild(f, s), p.wer || "", p.x, p.y); if (!n) return null; const alt = nun; nun = f; const q = hol(n.roh, s); nun = alt; return { p: q, r: stelle0({ ...q, ding: "@@" }) }; };
      for (const q of stellen) {
        if (q.art === "reicht" || nun <= q.von || nun >= q.bis || !meint(q, p, s)) continue;
        const A = rand(q.von), B = rand(q.bis); if (!A || !B) continue;
        const t = (nun - q.von) / (q.bis - q.von), u = weich(t), ganz = q.art === "ganz", a = A.p, b = B.p;
        if (ganz) {
          p = { ...p, blick: dreh(a.blick || 0, b.blick || 0, u), kopf: { ...p.kopf } }; for (const k of ["lehne", "kruemme", "vor"]) p[k] = misch(a[k] || 0, b[k] || 0, u);
          for (const k of ["neig", "dx", "dy"]) p.kopf[k] = misch((a.kopf || {})[k] || 0, (b.kopf || {})[k] || 0, u); if (!p.sitz) p.huefte = punkt(a.huefte || [0, 0], b.huefte || [0, 0], u);
        }
        if (ganz || q.art === "hand" || q.art === "unten") {
          const S = stelle0({ ...p, ding: "@@" }).schulter, arme = [0, 1].map(i => (p.arme || [])[i] || {});
          for (const i of ganz ? [0, 1] : [q.i]) {
            /* die Hand läuft um die Schulter, der Ellbogen wechselt die Seite in der Streckung */
            const lage = (R, h) => [0, 1].map(k => (R.r.haende[i][k] - R.r.schulter[i][k]) / (h.g || 3)), x = lage(A, a), y = lage(B, b), wx = Math.atan2(x[1], x[0]); let dw = Math.atan2(y[1], y[0]) - wx; dw -= 2 * Math.PI * Math.round(dw / 2 / Math.PI);
            if ((Math.abs(dw) > 2.6 || q.art === "unten") && Math.sin(wx + dw / 2) < 0) dw -= 2 * Math.PI * Math.sign(dw);      // fast gegenüber: unten herum, nicht am Gesicht vorbei
            const w = wx + dw * u, l = misch(Math.hypot(...x), Math.hypot(...y), u) * g, P = (a.arme || [])[i] || {}, Q = (b.arme || [])[i] || {}, nah = u < .5 ? P : Q;
            arme[i] = { hand: nah.hand, lage: nah.lage, haelt: nah.haelt, daumen: nah.daumen, zu: [S[i][0] + Math.cos(w) * l, S[i][1] + Math.sin(w) * l], ellbogen: misch(beugt(A.r, i, a.g || 3), beugt(B.r, i, b.g || 3), u), bahn: true, handwinkel: misch(P.handwinkel || 0, Q.handwinkel || 0, u) };
          }
          p = { ...p, arme };
        }
        if (ganz || q.art === "fuss") {
          const beine = [0, 1].map(i => (p.beine || [])[i] || {});
          for (const i of ganz ? [0, 1] : [q.i]) {
            const v = ganz ? weich((t - (i ? .4 : 0)) / .6) : u, rel = (R, h) => [0, 1].map(k => (k ? p.y : p.x) + (R.r.fuesse[i][k] - (k ? h.y : h.x)) / (h.g || 3) * g), weg = abstand(rel(A, a), rel(B, b)) / g, w = h => { const z = ((h.beine || [])[i] || {}).winkel; return typeof z === "number" ? z : 0; }, z = punkt(rel(A, a), rel(B, b), v);
            beine[i] = { fuss: [z[0], z[1] - Math.min(weg * .25, 3) * g * Math.sin(Math.PI * v)], winkel: misch(w(a), w(b), v) };
          }
          p = { ...p, beine };
        }
      }
      return unten(p);
    }
    e.baue = function (...a) { bilder = new Map(); hilfen = new Map(); return baue.apply(e, a); };
    e.zeige = function (f, s) {
      const alt = [MENSCH.stelle, MENSCH.zeichne, nun, sammelt, unten]; unten = MENSCH.stelle; MENSCH.stelle = gestellt; MENSCH.zeichne = p => gestellt(p).svg; sammelt = null;
      try {
        const nah = stellen.filter(q => f > q.von - WEG && f < q.bis + WEG);
        if (nah.length) for (const q of nah) for (const r of new Set([q.von, q.bis, f])) bild(r, s);      // die Ränder zuerst, das Bild selbst zuletzt
        nun = f; return zeige.call(e, f, s);
      } finally { [MENSCH.stelle, MENSCH.zeichne, nun, sammelt, unten] = alt; }
    };
  };
})();
