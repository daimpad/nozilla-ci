/* ============================================================================
   Die bewegliche Hausfigur für Metaphern: dieselbe Form wie scripts/kontur.py, aber in jedem Bild aus Gelenken
   gerechnet. So greift eine Hand das Ding, der Fuß bleibt stehen, und kein Ellbogen knickt falsch herum.

     MENSCH.zeichne({ x, y, g, blick, wer, … })      ein SVG-Text
     MENSCH.stelle({ … })                            dasselbe mit Orten: { svg, haende, fuesse, kopf, schulter, fehlt }

   x, y   Standlinie unter der Körpermitte, in Bildpunkten     g      Bildpunkte je Einheit: 3 = rund 290 hoch
   blick  0 von vorn, 90 nach rechts, 180 von hinten, 270 nach links; Zwischenwinkel sind erlaubt
   wer    Name aus KOPF (quelle.py: koepfe()), "" ohne Merkmal
   Seiten der Arme und Beine: [0] links, [1] rechts im Bild einer Figur von vorn. Blickt sie nach rechts, ist [0]
   nah und [1] fern; blickt sie nach links, umgekehrt.

   arme   je Seite  { zu: [X, Y] }           Handfläche an diesen Punkt des Bilds, der Ellbogen findet sich selbst
                    { winkel: [a, b] }       a Oberarm (0 hängt, 90 waagerecht nach vorn oder außen, 180 hoch), b Beugung;
                                             quer: [a, b] gilt daneben, solange die Figur von vorn oder hinten zu sehen ist
                    { von: …, nach: …, t }   Übergang zwischen zwei Armen auf einem Weg, den ein Arm gehen kann
          dazu      hand: locker, offen, zeigen, faust, daumen; handwinkel; ellbogen (−1 bis 1, nie gegen das Gelenk); lage: hinten, zwischen,
                    vorn, kreuzt; haelt: die Hand schließt sich über `ding`
   beine  je Seite  { fuss: [X, Y], winkel }  Sohle an diesen Punkt, winkel: Ferse hoch positiv, Spitze hoch negativ
                    { winkel: [a, b], fusswinkel }   a Oberschenkel nach vorn, b Knie
   huefte [dx, dy] in Einheiten; sitz: [X, Y] setzt das Gesäß auf diesen Punkt; die Sitzfläche liegt
          14 bis 17 Einheiten über dem Boden und die Füße stehen davor, sonst sieht Sitzen wie Stehen aus
   lehne  Rumpf um die Hüfte, kruemme  Rundung des Rückens, beides in Grad nach vorn; vor: von vorn oder hinten gebeugt, 0 bis 1
   kopf   { neig, dx, dy }; augen, brauen, mund wie in FIGUR.md; seh: [x, y] von −1 bis 1; lid: 0 offen, 1 zu
   ding   liegt vor dem Körper und hinter dem nahen Arm; hinten, vorn: ganz hinter oder vor der Figur
   strich Umriss im Bild (5)

   Bewegungen geben Teile dieser Angaben zurück, sie werden mit { ...a, ...b } zusammengesetzt:
     gang(f, { von, bis, y, ab, g, takt, schritt, lauf })   Gehen Fuß vor Fuß; kein Fuß rutscht, Anfang und Ende stehen
     weg(f, { punkte: [[x, y], …], blicke, … })             dasselbe über mehrere Punkte; an einer Umkehr eine Wendung ohne Halt
     stand(x, y, blick, g)   stehende Füße, als beine; im Profil einer vor dem anderen
     beuge(u, tief)          bücken: erst Kopf, dann Oberkörper, dann Becken; die Füße bleiben stehen
     sprung(u, hoch, …)      in die Knie, Absprung, Flug mit gelösten Beinen, Landung; nie ein Hüpfen aus dem Stand
     haengt(griffe, f, …)    hängt an den Händen; Rumpf, Beine und Füße schwingen nacheinander
                             von vorn liegen die Griffe je 24 Einheiten neben der Mitte, sonst verdeckt der Kopf die Hände
     leiter(hoch, …)         klettert Sprosse für Sprosse, Hand und Gegenfuß zusammen; von hinten gesehen. Sprossen 11 bis 14
                             Einheiten auseinander, Holme je 24 bis 27 Einheiten neben der Mitte (breit)
     freude(f, { blick })    Arme und Kopf, ohne zu springen
     lid(f, saat)            Lidschlag alle paar Sekunden
     misch(a, b, t)          Übergang zwischen zwei Haltungen; t selbst mit haus() oder weich() formen. blick in beiden angeben,
                             auch blick: 0, sonst springt die Figur im letzten Bild nach vorn
     wechsel(a, b, t)        dasselbe über eine Drehung, für zwei Haltungen im Stand: die Hände laufen auf gerader Bahn, die
                             Füße setzen nacheinander um. t läuft gleichmäßig von 0 bis 1, zehn bis sechzehn Bilder lang
============================================================================ */
"use strict";
const KOPF = {};
const MENSCH = (() => {
  const RAD = Math.PI / 180, R = 15.5, HUEFTE = 26, OBERARM = 15.6, UNTERARM = 13.8, HANDTIEFE = 4.2, BEIN = 12.05, ARM_R = [5.2, 5, 4.7, 4.4, 4.1], BEIN_R = [6.8, 5.6, 5];
  /* Höhe, halbe Breite von vorn, Tiefe zum Bauch, Tiefe zum Rücken (kontur.py) */
  const RUMPF = [[18, 7, 6.5, 6.5], [19.2, 11.5, 10, 10], [22.5, 15, 13, 13], [30, 16.6, 14.4, 14], [42, 16.8, 14.6, 14], [54, 16.2, 14, 13.6], [60, 14.8, 12.8, 12.6], [64.5, 11.8, 10.4, 10.4], [67.5, 7, 7, 7]];
  const HAND = { // Finger, Daumen (längs, quer) ab dem Handgelenk, halbe Dicke der Finger
    locker: [[3.1, 0, 5.2, -.2], [2.7, 2.2, 3.6, 4.8, 4.9, 6.6], 5], offen: [[3.1, 0, 6, -.3], [2.6, 2.4, 3.3, 5.2, 4.4, 7.3], 4.9],
    zeigen: [[3.1, 0, 7.4, 0], [2.6, 2.4, 3.3, 5, 4.4, 6.8], 4.6], daumen: [[3.1, 0, 5.2, -.2], [2.7, 2.6, 2.9, 5.8, 2.6, 8.4], 5], faust: [[3.1, 0, 5, 0], [3, 1, 3.8, 1.6, 4.6, 1.6], 5.1] };
  /* Umriss des Schuhs ab dem Knöchel je Richtung (build-figur.py, schuhform()) */
  const SCHUH = {0:[-7.2,5.5,-7.1,-.7,-6.2,-2.6,-5.5,-3.5,-3.5,-4.9,-1.2,-5.6,1.2,-5.6,3.5,-4.9,5.5,-3.5,6.2,-2.6,7.1,-.7,7.2,5.5,6.9,6.5,5.5,8.1,3.1,9.2,1.6,9.5,-1.6,9.5,-3.1,9.2,-5.5,8.1,-6.9,6.5],45:[-4.9,2,-4.7,-3.9,-4.3,-4.5,-2.6,-5.4,.1,-5.6,3.5,-5.3,8.6,-3.9,11.3,-2.5,12.6,-.8,12.7,5.2,11.8,6.8,9.5,7.9,6.5,8.4,3.1,8.1,-1.4,6.3,-3.6,4.6,-4.7,2.9],90:[-5.1,-3.2,-4.9,-3.8,-3.4,-4.9,-.6,-5.9,1.2,-6.3,5.1,-6.8,7.1,-6.8,10.7,-6.4,13.6,-5.4,15.1,-4,15.3,-3.2,15.3,2,15.1,2.8,13.6,4.2,12.3,4.8,9,5.5,5.1,5.6,3.1,5.4,-.6,4.7,-3.4,3.7,-4.9,2.6,-5.1,2],135:[-4.9,-3.2,-4.3,-4.9,-2.6,-6.7,-.1,-8.2,3.1,-9.3,6.5,-9.6,9.5,-9.1,11.8,-8,12.7,-6.4,12.7,-1.2,12.1,.5,8.6,2.7,3.5,4.1,.1,4.4,-1.4,4.4,-3.6,3.8,-4.7,2.7,-4.9,2],180:[-7.2,-6.7,-6.4,-8.6,-5.5,-9.3,-3.1,-10.4,-1.6,-10.7,1.6,-10.7,4.4,-10,6.4,-8.6,7.2,-6.7,7.2,-1.5,6.8,.4,5.5,2.3,3.5,3.7,1.2,4.5,-1.2,4.4,-3.5,3.7,-5.5,2.3,-6.8,.4,-7.2,-1.5]};
  const klemme = (v, a, b) => Math.min(Math.max(v, a), b), weich = t => { t = klemme(t, 0, 1); return t * t * (3 - 2 * t); }, z1 = v => Math.round(v * 100) / 100;
  const plus = (p, q, f = 1) => [p[0] + q[0] * f, p[1] + q[1] * f], dreh = (p, w) => { const c = Math.cos(w), s = Math.sin(w); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };

  /* ---- Formen ---- */
  function kurve(p, n = 4) {
    const g = i => p[klemme(i, 0, p.length - 1)], aus = [];
    for (let i = 0; i < p.length - 1; i++) for (let s = 0; s < n; s++) {
      const t = s / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      aus.push(b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)));
    }
    return aus.concat([p[p.length - 1]]);
  }
  const P = p => z1(p[0]) + " " + z1(p[1]);
  const rund = p => { const m = p.map((a, i) => { const b = p[(i + 1) % p.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }); return `M${P(m[m.length - 1])}` + p.map((a, i) => `Q${P(a)} ${P(m[i])}`).join("") + "Z"; };
  const offen = p => p.length < 3 ? "M" + p.map(P).join("L") : `M${P(p[0])}` + p.slice(1, -1).map((a, i) => { const b = p[i + 2], e = i === p.length - 3 ? b : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; return `Q${P(a)} ${P(e)}`; }).join("");
  /* Gelenk weich gebogen: vor und nach dem Knick eine kurze Rundung */
  function gebogen([a, e, b], weit = 4) {
    const da = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, db = Math.hypot(b[0] - e[0], b[1] - e[1]) || 1, p = mischp(e, a, Math.min(weit, da * .8) / da), q = mischp(e, b, Math.min(weit, db * .6) / db), aus = [a, mischp(a, p, .5)];
    for (let i = 0; i <= 6; i++) { const t = i / 6; aus.push([0, 1].map(k => (1 - t) ** 2 * p[k] + 2 * t * (1 - t) * e[k] + t * t * q[k])); }
    return aus.concat([mischp(q, b, .5), b]);
  }
  const mischp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  /* Rohr um eine Linie, der Halbmesser läuft durch die Werte von r */
  /* ab: die Ränder ab diesem Punkt als Listen, für den Unterarm vor dem Rumpf */
  function rohr(l, r, ab) {
    const s = [0]; for (let i = 1; i < l.length; i++) s.push(s[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]));
    const links = [], rechts = [], n = l.length - 1, wert = u => { const q = u * (r.length - 1), i = Math.min(Math.floor(q), r.length - 2); return r[i] + (r[i + 1] - r[i]) * (q - i); };
    let erste = 0, letzte = 0;
    l.forEach((p, i) => {
      const a = l[Math.max(i - 1, 0)], b = l[Math.min(i + 1, n)], w = Math.atan2(b[1] - a[1], b[0] - a[0]), h = wert(s[i] / (s[n] || 1));
      if (!i) erste = w; if (i === n) letzte = w;
      links.push([p[0] + Math.sin(w) * h, p[1] - Math.cos(w) * h]); rechts.push([p[0] - Math.sin(w) * h, p[1] + Math.cos(w) * h]);
    });
    /* innen am Knick lägen Randpunkte im Rohr selbst: weg damit */
    const frei = p => l.every((a, i) => { if (!i) return true; const b = l[i - 1], dx = a[0] - b[0], dy = a[1] - b[1], q = dx * dx + dy * dy || 1, t = klemme(((p[0] - b[0]) * dx + (p[1] - b[1]) * dy) / q, 0, 1); return Math.hypot(p[0] - b[0] - dx * t, p[1] - b[1] - dy * t) > wert((s[i - 1] + (s[i] - s[i - 1]) * t) / (s[n] || 1)) - .12; });
    const kappe = (p, w, h) => [-60, -30, 0, 30, 60].map(q => [p[0] + Math.cos(w + q * RAD) * h, p[1] + Math.sin(w + q * RAD) * h]);
    if (ab) return { links: links.slice(ab), kappe: kappe(l[n], letzte, wert(1)), rechts: rechts.slice(ab).reverse() };
    return rund([...links.filter(frei), ...kappe(l[n], letzte, wert(1)), ...rechts.filter(frei).reverse(), ...kappe(l[0], erste + Math.PI, wert(0))]);
  }

  /* ---- Gelenke ---- */
  /* zwei Knochen von S nach T; c: Seite des Gelenks, dazwischen zeigt es zum Betrachter */
  function knochen(S, T, l1, l2, c, eng = 7) {
    const dx = T[0] - S[0], dy = T[1] - S[1], D = Math.hypot(dx, dy) || 1e-6, d = klemme(D, Math.max(Math.abs(l1 - l2) + 1, eng), (l1 + l2) * .999), u = [dx / D, dy / D];
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)) * c;
    return { E: [S[0] + u[0] * a - u[1] * h, S[1] + u[1] * a + u[0] * h], T: plus(S, u, d), fehlt: Math.max(D - d, 0) };
  }
  const richtung = (w, f) => [Math.sin(w * RAD) * f, Math.cos(w * RAD)];
  const winkelVon = (a, b, f) => Math.atan2((b[0] - a[0]) * f, b[1] - a[1]) / RAD;

  /* Beugt der Arm wie im Profil (nach vorn) oder wie von vorn (Ellbogen außen, bei der Hand weit draußen unten)? */
  /* Zwischen 30 und 44 Grad gehen beide Lesarten eines Arms ineinander über, damit er beim Umdrehen nicht umspringt: 0 außen, 1 vorn */
  const vorneAnteil = st => weich((Math.abs(st) - .5) / .19);
  function ellbogenseite(S, T, seite, st, f) {
    const v = vorneAnteil(st); if (v >= 1) return f; if (v > 0) return mische(ellbogenseite(S, T, seite, 0, f), f, v);
    const w = winkelVon(S, T, seite);          // 0 unten, 90 außen, ±180 oben, negativ innen
    return seite * (w < -100 ? 1 : w < 20 ? -1 : w < 62 ? -1 + 2 * weich((w - 20) / 42) : 1);
  }
  /* Ein Ellbogen beugt nie nach innen (Auftraggeber, 28. 12. 2026): Eine Angabe wirkt nur, wo beide Seiten möglich sind (weit draußen,
     schräge Ansicht) oder den Arm flacher macht. Widerspricht sie dem Gelenk, gilt das Gelenk. bahn: Zwischenlage einer Drehung */
  const ellbogen = (a, c) => a.ellbogen === undefined ? c : a.bahn || a.ellbogen * c > 0 ? a.ellbogen : c + (a.ellbogen - c) * (1 - Math.min(Math.abs(c), 1));
  /* seite: zu welcher Seite des Bilds „außen“ liegt. Von hinten gesehen sind die Seiten vertauscht, die Arme hängen auch dort neben dem Körper */
  function arm(a, S, seite, st, f, welt, nah) {
    const vorn = Math.abs(st) > .5 ? f : seite;
    if (a.von) {
      const p = arm(a.von, S, seite, st, f, welt, nah), q = arm(a.nach, S, seite, st, f, welt, nah), t = a.t, m = (x, y) => x + (y - x) * t;
      return { ...form(S, m(p.a, q.a), m(p.b, q.b), vorn, m(p.l1, q.l1), m(p.l2, q.l2)), hand: a.hand || (t < .5 ? p : q).hand, hw: m(p.hw, q.hw), fehlt: 0, wie: { ...(t < .5 ? a.von : a.nach), ...a } };
    }
    let r;
    if (a.zu) {
      const T = welt(a.zu), c = ellbogen(a, ellbogenseite(S, T, seite, st, f)), k = knochen(S, T, OBERARM, UNTERARM + HANDTIEFE, c);
      let o = winkelVon(S, k.E, vorn), u = winkelVon(k.E, k.T, vorn);
      if (o < -115) o += 360;                  // nach hinten hebt sich ein Arm höchstens bis 115 Grad
      const l1 = Math.hypot(k.E[0] - S[0], k.E[1] - S[1]), l2 = Math.hypot(k.T[0] - k.E[0], k.T[1] - k.E[1]) - HANDTIEFE;
      let b = u - o; b = ((b + 180) % 360 + 360) % 360 - 180;
      r = { ...form(S, o, b, vorn, l1, l2), fehlt: k.fehlt };
    } else if (vorneAnteil(st) > 0 && vorneAnteil(st) < 1) {
      const t = vorneAnteil(st), p = arm(a, S, seite, 0, f, welt, nah), q = arm(a, S, seite, .8 * f, f, welt, nah), L = OBERARM * (a.kurz || 1), l = UNTERARM * (a.kurz || 1), T = mischp(p.M, q.M, t);
      const k = knochen(S, T, L, l + HANDTIEFE, mische(Math.sign(p.b) * seite, Math.sign(q.b) * f, t)), o = winkelVon(S, k.E, vorn), b = ((winkelVon(k.E, k.T, vorn) - o + 180) % 360 + 360) % 360 - 180;
      r = { ...form(S, o, b, vorn, L, l), fehlt: 0 };
    } else {
      let [o, b, lang = 1] = Math.abs(st) <= .5 && a.quer || a.winkel || (Math.abs(st) > .9 ? [-4, 18] : Math.abs(st) > .5 ? (nah ? [-13, 15] : [9, 8]) : [12, -8]);
      if (Math.abs(st) > .5) b = klemme(b, 0, 155);
      lang *= a.kurz || 1; r = { ...form(S, o, b, vorn, OBERARM * lang, UNTERARM * lang), fehlt: 0 };
    }
    return { ...r, hand: a.hand || "locker", hw: a.handwinkel || 0, wie: a };
  }
  function form(S, a, b, vorn, l1, l2) {
    const E = plus(S, richtung(a, vorn), l1), v = richtung(a + b, vorn), H = plus(E, v, l2);
    return { S, E, H, M: plus(H, v, HANDTIEFE), a, b, l1, l2, v };
  }

  /* ---- Gesicht (build-ausdruck.py, gesicht()) ---- */
  /* Platz der Augen und Mitte des Munds; seh dreht das Gesicht, am Rand des Kopfs bleibt es stehen */
  const innen = v => Math.sqrt(Math.max(0, 1 - v * v)) - .1;
  function augenplatz(t, augen, seh) {
    const st = Math.sin(t), al = Math.asin(.36), zug = 1 - .25 * Math.abs(st), dx = seh[0] * .32 * R;
    let mx = dx + .66 * R * st, pos = [-al, al].map(e => [dx + R * Math.sin(t + e) * zug, Math.min(Math.cos(t + e) / Math.cos(al), 1)]).filter(q => q[1] > .13), zurueck = 0;
    for (const [ex, c] of pos) zurueck = Math.max(zurueck, Math.abs(ex) - (innen(-.12 + seh[1] * .22) * R - (augen === "gross" ? .19 : .15) * R * Math.max(c, .7)));
    if (zurueck > 0) { zurueck *= Math.sign(pos[0][0] + pos[pos.length - 1][0]); pos = pos.map(([a, c]) => [a - zurueck, c]); mx -= zurueck; }
    return { mx, pos };
  }
  /* Wie weit seh das Gesicht dreht, [quer, senkrecht] in Einheiten, und wohin ein Punkt auf dem Kopf dabei wandert */
  function versatz(p, th) {
    const seh = p.seh || [0, 0], t = th * RAD, von = augenplatz(t, p.augen, [0, 0]).pos, nach = augenplatz(t, p.augen, seh).pos;
    return [von.length && nach.length ? Math.round((nach[0][0] - von[0][0]) * 4) / 4 : 0, von.length ? Math.round(seh[1] * .22 * R * 4) / 4 * .8 : 0];
  }
  const wandert = (x, y, dx, dy) => { const k = Math.max(1 - (x * x + y * y) / (R * 1.07) ** 2, 0) ** .95; return [x + dx * k, y + dy * k]; };
  /* Brille aus starren Gläsern (grund.py, Gestell): Jedes Glas ist eine Scheibe vor dem Gesicht, die zur Seite nur schmaler
     wird; im Profil steht allein das nahe Glas vor dem Gesicht. seh rückt das Gestell mit dem Gesicht, die Augen darin nur wenig */
  function glaeser(p, th) {
    const G = KOPF[p.wer].glas, t = th * RAD, c = Math.cos(t), st = Math.sin(t), [dx, dy] = versatz(p, th).map(v => v * .8), aus = [];
    for (const q of [-1, 1]) {
      const tief = G.vor * c - q * G.cx * st, quer = Math.max(Math.abs(Math.cos(t + q * G.woelb)), G.schmal / G.rx);
      if (c > -.55) aus.push({ q, tief, x: q * G.cx * c + G.vor * st + dx * Math.abs(c), dy, quer });
    }
    aus.sort((a, b) => a.tief - b.tief); return Math.abs(st) > .9 ? aus.slice(-1) : aus;
  }
  function brille(p, th, w) {
    const G = KOPF[p.wer].glas, l = glaeser(p, th); if (!l.length) return "";
    const st = Math.sin(th * RAD), c = Math.cos(th * RAD), breit = v => z1(v / 2.5 * w), y = G.y + l[0].dy, rand = (e, a) => [e.x + a * G.rx * e.quer, y], f = st < 0 ? -1 : 1;
    const zug = (...q) => `<path d="${offen(q)}" fill="none" stroke="${INK}" stroke-width="${breit(G.w)}" stroke-linecap="round"/>`;
    let s = Math.abs(st) > .2 ? zug(rand(l[l.length - 1], -f * .92), [-f * 14.6 * Math.abs(c), G.y - .7]) : l.map(e => zug(rand(e, e.q * .92), [e.q * 15.2 * c, G.y - .5])).join("");
    if (l.length > 1) { const [a, b] = [...l].sort((a, b) => a.x - b.x), xa = a.x + G.rx * a.quer, xb = b.x - G.rx * b.quer; if (xb - xa > .3) s += zug([xa, y + .6], [(xa + xb) / 2, y - .6], [xb, y + .6]); }
    for (const e of l) for (const t of G.formen) if (t.q === e.q) {
      const q = []; for (let i = 0; i < t.p.length; i += 2) q.push([e.x + t.p[i] * e.quer, e.dy + t.p[i + 1]]);
      const d = t.hart ? "M" + q.map(P).join("L") + (t.zu ? "Z" : "") : t.zu ? rund(q) : offen(q);
      s += `<path d="${d}" fill="${t.f}" stroke="${t.c}" stroke-width="${breit(t.w)}" stroke-linejoin="${t.hart ? "miter" : "round"}" stroke-linecap="round"/>`;
    }
    return s;
  }
  function glasaugen(p, th) {
    const G = KOPF[p.wer].glas, st = Math.sin(th * RAD), seh = p.seh || [0, 0], profil = Math.abs(st) > .9, rand = G.frei ? 11.8 : 99; if (G.dunkel || Math.cos(th * RAD) < -.2) return [];
    return glaeser(p, th).sort((a, b) => a.x - b.x).map(e => { const r = profil ? 1.5 : Math.min(2.35, G.rx * e.quer * .48); return [klemme(e.x - (profil ? 4.6 * Math.sign(st) : 0), -rand, rand) + .6 * seh[0], Math.min(1, 3 * r / 7), G.auge + e.dy + .12 * R + .7 * seh[1], r]; });
  }
  /* Ein unbekannter Name ließe Auge, Braue oder Mund einfach weg: lieber ein Fehler in der Probe. augen „keine“ ist für Motive, die die Augen selbst zeichnen */
  const NAMEN = { augen: ["keine", "punkt", "gross", "klein", "froh", "sanft", "zu", "halb", "kneifen"], brauen: ["keine", "hoch", "weit", "gerade", "tief", "sorge", "aerger", "skeptisch"],
    mund: ["keiner", "ruhig", "laecheln", "klein", "froh", "runter", "staunen", "o", "warnen", "lachen", "sprechen", "gerade", "schief", "schmunzeln", "welle", "gepresst"] };
  function gesicht(p, th, w) {
    for (const k in NAMEN) if (p[k] && !NAMEN[k].includes(p[k])) throw new Error(`MENSCH: ${k} „${p[k]}“ gibt es nicht (${NAMEN[k].join(", ")})`);
    const t = th * RAD, st = Math.sin(t), cm = Math.cos(t), seh = p.seh || [0, 0], lid = p.lid || 0, augen = lid > .75 && !["froh", "sanft", "kneifen"].includes(p.augen) ? "zu" : p.augen || "punkt", brauen = p.brauen || "keine", mund = p.mund || "laecheln";
    const dy = seh[1] * .22 * R, Y = v => dy + v * R, wm = w * .74, wf = w * .82;
    const zieh = (d, b = wm) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${z1(b)}" stroke-linecap="round" stroke-linejoin="round"/>`, linie = (a, b, c, d, br) => zieh(`M${P([a, b])}L${P([c, d])}`, br), bogen = (a, b, c, d, e, g, br) => zieh(`M${P([a, b])}Q${P([c, d])} ${P([e, g])}`, br);
    let { mx, pos } = augenplatz(t, augen, seh), bz = 0, s = "";
    const glas = KOPF[p.wer]?.glas; if (glas) pos = glasaugen(p, th);
    for (const [ex, c] of pos) bz = Math.max(bz, Math.abs(ex) + .16 * R * Math.max(c, .35) - innen(-.55 + seh[1] * .22) * R);
    bz *= Math.sign(mx);
    pos.forEach(([ex, c, dg = dy, breit = 99], i) => {
      const Y = v => dg + v * R, eng = .7, nach = pos.length === 1 ? (st < 0 ? 1 : -1) : mx > ex + .01 ? 1 : -1, b = .17 * R * Math.max(c, .35), r = { punkt: .15, gross: glas ? .165 : .19, klein: .1 }[augen];
      if (r) s += `<ellipse cx="${z1(ex)}" cy="${z1(Y(-.12))}" rx="${z1(Math.min(r * R * (glas || c > .98 ? 1 : Math.max(c, eng)), breit))}" ry="${z1(r * R * (1 - lid))}" fill="${INK}"/>`;
      else if (augen === "froh") s += bogen(ex - b, Y(-.06), ex, Y(-.3), ex + b, Y(-.06), wf);
      else if (augen === "sanft") s += bogen(ex - b, Y(-.18), ex, Y(.04), ex + b, Y(-.18), wf);
      else if (augen === "zu") s += linie(ex - b, Y(-.12), ex + b, Y(-.12), wf);
      else if (augen === "halb") { const a = .17 * R, rx = a * Math.max(c, eng); s += `<path d="M${P([ex - rx, Y(-.14)])}A${z1(rx)} ${z1(a)} 0 0 0 ${P([ex + rx, Y(-.14)])}Z" fill="${INK}"/>` + linie(ex - rx * 1.3, Y(-.14), ex + rx * 1.3, Y(-.14)); }
      else if (augen === "kneifen") s += zieh(`M${P([ex - nach * b, Y(-.25)])}L${P([ex + nach * b * .7, Y(-.12)])}L${P([ex - nach * b, Y(.01)])}`, wf);
      const bb = .16 * R * Math.max(c, .35), e = ex - bz, au = e - nach * bb, inn = e + nach * bb, art = brauen === "skeptisch" ? (i === 0 ? "weit" : "tief") : brauen;
      s += { hoch: () => bogen(e - bb, Y(-.48), e, Y(-.6), e + bb, Y(-.48)), weit: () => bogen(e - bb, Y(-.52), e, Y(-.7), e + bb, Y(-.52)), gerade: () => linie(e - bb, Y(-.5), e + bb, Y(-.5)), tief: () => linie(e - bb, Y(-.4), e + bb, Y(-.4)), sorge: () => linie(au, Y(-.42), inn, Y(-.6)), aerger: () => linie(au, Y(-.6), inn, Y(-.38)) }[art]?.() || "";
    });
    if (cm <= -.05 || mund === "keiner") return s;
    const q = cm > .98 ? 1 : Math.max(cm, .45), platz = Math.max(0, innen(.45 + seh[1] * .22) - ({ laecheln: .42, froh: .44, lachen: .4, ruhig: .38 }[mund] || .3) * q) * R, B = v => v * R * q;
    mx = klemme(mx, -platz, platz);
    const weit = { ruhig: [.38, .28, .58], laecheln: [.42, .24, .66], klein: [.2, .36, .44], froh: [.44, .22, .72], runter: [.3, .58, .28] }[mund], oval = { staunen: [.13, .17, .42], o: [.08, .1, .44], warnen: [.18, .13, .44] }[mund], auf = { lachen: [.4, .24, .86], sprechen: [.26, .32, .7] }[mund];
    if (weit) s += bogen(mx - B(weit[0]), Y(weit[1]), mx, Y(weit[2]), mx + B(weit[0]), Y(weit[1]), mund === "froh" ? wf : wm);
    else if (oval) s += `<ellipse cx="${z1(mx)}" cy="${z1(Y(oval[2]))}" rx="${z1(oval[0] * R * (cm > .98 ? 1 : Math.max(cm, .7)))}" ry="${z1(oval[1] * R)}" fill="none" stroke="${INK}" stroke-width="${z1(wm)}"/>`;
    else if (auf) s += `<path d="M${P([mx - B(auf[0]), Y(auf[1])])}L${P([mx + B(auf[0]), Y(auf[1])])}Q${P([mx, Y(auf[2])])} ${P([mx - B(auf[0]), Y(auf[1])])}Z" fill="${WEISS}" stroke="${INK}" stroke-width="${z1(wf)}" stroke-linejoin="round"/>`;
    else if (mund === "gerade") s += linie(mx - B(.24), Y(.44), mx + B(.24), Y(.44));
    else if (mund === "schief") s += linie(mx - B(.24), Y(.5), mx + B(.24), Y(.36));
    else if (mund === "schmunzeln") s += bogen(mx - B(.3), Y(.4), mx - B(.02), Y(.58), mx + B(.3), Y(.3));
    else if (mund === "welle") s += zieh(`M${P([mx - B(.3), Y(.44)])}Q${P([mx - B(.225), Y(.36)])} ${P([mx - B(.15), Y(.44)])}T${P([mx, Y(.44)])}T${P([mx + B(.15), Y(.44)])}T${P([mx + B(.3), Y(.44)])}`);
    else if (mund === "gepresst") s += `<rect x="${z1(mx - B(.28))}" y="${z1(Y(.34))}" width="${z1(2 * B(.28))}" height="${z1(.2 * R)}" rx="${z1(.06 * R)}" fill="${WEISS}" stroke="${INK}" stroke-width="${z1(wm)}"/>` + linie(mx - B(.28), Y(.44), mx + B(.28), Y(.44));
    return s;
  }
  /* Unter einem vollen Bart ist kein Mund zu sehen; nur wer staunt, warnt oder lacht, öffnet ihn: ein kleines oder großes schwarzes Rund */
  function bartmund(p, th) {
    const m = { o: [2.2, 2.6], warnen: [2.9, 2.3], staunen: [3.3, 4.1], lachen: [4.1, 3.4] }[p.mund], c = Math.cos(th * RAD); if (!m || c < -.05) return "";
    const [dx, dy] = versatz(p, th), [x, y] = wandert(.72 * R * Math.sin(th * RAD), 8.6, dx, dy);
    return `<ellipse cx="${z1(x)}" cy="${z1(y)}" rx="${z1(m[0] * Math.max(c, .5))}" ry="${z1(m[1])}" fill="${INK}"/>`;
  }
  /* Haar, Bart, Hut: aus quelle.py für die nächste gespeicherte Richtung, [hinter dem Kopf, davor] */
  const teile = new Map();
  /* Dreht seh das Gesicht, dreht das Haar mit: Was auf dem Kopf liegt, wandert wie auf einer Kugel, der Umriss bleibt.
     Lange Stücke werden vorher geteilt, damit ein Hutband sich wölbt und nicht knickt */
  function mitdrehen(t, dx, dy) {
    const ort = (x, y) => wandert(x / 3, y / 3, dx, dy).map(v => z1(v * 3)).join(",");
    return t.replace(/ d="([^"]+)"/g, (_, d) => {
      let aus = "", x = 0, y = 0, ax = 0, ay = 0;
      const teilt = (n, wo) => { for (let i = 1; i <= n; i++) aus += "L" + ort(...wo(i / n)); };
      for (const [, art, z] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
        const v = z.match(/-?[\d.]+/g)?.map(Number) || [];
        if (art === "Z") { const l = Math.hypot(ax - x, ay - y); if (l > 12) teilt(Math.ceil(l / 8), u => [x + (ax - x) * u, y + (ay - y) * u]); aus += "Z"; x = ax; y = ay; continue; }
        for (let i = 0; i < v.length; i += art === "Q" ? 4 : 2) {
          const [p, q, e, g] = art === "Q" ? v.slice(i, i + 4) : [0, 0, v[i], v[i + 1]], l = Math.hypot(e - x, g - y);
          if (art === "M" && !i) { aus += "M" + ort(e, g); ax = e; ay = g; }
          else if (l > 12) { const X = x, Y = y; teilt(Math.ceil(l / 8), art === "Q" ? u => [(1 - u) ** 2 * X + 2 * u * (1 - u) * p + u * u * e, (1 - u) ** 2 * Y + 2 * u * (1 - u) * q + u * u * g] : u => [X + (e - X) * u, Y + (g - Y) * u]); }
          else aus += art === "Q" ? "Q" + ort(p, q) + " " + ort(e, g) : "L" + ort(e, g);
          x = e; y = g;
        }
      }
      return ` d="${aus}"`;
    });
  }
  function aussehen(p, th, w) {
    const wer = p.wer || "", fertig = haarfuer(wer, th, w); if (!wer) return fertig;
    const [dx, dy] = versatz(p, th), s = wer + th + "/" + z1(w) + "/" + dx + "/" + dy; if (!dx && !dy) return fertig;
    if (!teile.has(s)) teile.set(s, [fertig[0], mitdrehen(fertig[1], dx, dy)]);
    return teile.get(s);
  }
  function haarfuer(wer, th, w) {
    const l = KOPF[wer];
    if (!wer) return ["", ""];
    if (!l) throw new Error(`MENSCH: „${wer}“ fehlt in KOPF, siehe koepfe() in quelle.py`);
    const n = ((Math.round(th / 45) * 45) % 360 + 360) % 360, s = wer + n + "/" + z1(w);
    if (!teile.has(s)) teile.set(s, l[n].map(t => t.replace(/stroke-width="([\d.]+)"/g, (_, v) => `stroke-width="${z1(v / 2.5 * w * 3)}"`)));
    return teile.get(s);
  }

  /* ---- Die ganze Figur ---- */
  function stelle(p) {
    const g = p.g || 3, w = (p.strich || 5) / g, th = ((p.blick || 0) % 360 + 360) % 360, st = Math.sin(th * RAD), ct = Math.cos(th * RAD), um = ct < -.001 ? -1 : 1, seitlich = Math.abs(st), f = st < -.01 ? -1 : 1, nah = st < 0 ? 1 : 0;
    const sohle = 5.6 + 1.1 * ct * Math.abs(ct), h0 = [0, 0], welt = q => [(q[0] - p.x) / g, (q[1] - p.y) / g], bild = q => [p.x + q[0] * g, p.y + q[1] * g];
    let H = plus([0, -(HUEFTE - 2 + sohle)], p.huefte || h0);
    if (p.sitz) H = plus(welt(p.sitz), [0, -8]);
    /* Rückgrat: die Höhe z über dem Fußpunkt liegt auf einer Linie, die an der Hüfte kippt und sich nach oben rundet */
    const kipp = seitlich > .3 ? f : 1, vor = p.vor || 0, neigung = z => ((p.lehne || 0) + (p.kruemme || 0) * weich((z - 26) / 38)) * kipp * RAD, stufen = [];
    let ort = [H[0], H[1]];
    for (let z = HUEFTE; z <= 82; z += 2) { stufen.push([z, ort]); const a = neigung(z + 1), l = 2 * (1 - .42 * vor * weich((z - 26) / 20)); ort = plus(ort, [Math.sin(a) * l, -Math.cos(a) * l]); }
    const auf = z => { if (z < HUEFTE) { const a = neigung(HUEFTE); return plus(H, [Math.sin(a), -Math.cos(a)], z - HUEFTE); } const i = Math.min(Math.floor((z - HUEFTE) / 2), stufen.length - 2), t = (z - stufen[i][0]) / 2; return mischp(stufen[i][1], stufen[i + 1][1], t); };
    const quer = (z, x) => { const a = neigung(z); return plus(auf(z), [Math.cos(a), Math.sin(a)], x); };
    const links = [], rechts = [];
    for (const [z, b, v, r] of kurve(RUMPF, 3)) { links.push(quer(z, -Math.hypot(b * ct, (st > 0 ? r : v) * st))); rechts.push(quer(z, Math.hypot(b * ct, (st > 0 ? v : r) * st))); }
    const rumpf = rund([...links, ...rechts.reverse()]);
    /* Alles außer dem Rumpf samt halber Linie: Ein abgewandter Arm, der vor einem Ding liegt, kommt hinter dem Rumpf hervor.
       Die Kennung hängt am Umriss, gleiche Kennungen auf einer Seite meinen also dieselbe Fläche */
    const neben = () => {
      const l = [], r = [], h = w / 2, lang = kurve(RUMPF, 3).map(([z, b, v, t]) => [z < 20 ? z - h : z > 66 ? z + h : z, b, v, t]);
      for (const [z, b, v, t] of lang) { l.push(quer(z, -Math.hypot(b * ct, (st > 0 ? t : v) * st) - h)); r.push(quer(z, Math.hypot(b * ct, (st > 0 ? v : t) * st) + h)); }
      const d = "M-400 -400H400V400H-400Z" + rund([...l, ...r.reverse()]); let n = 7; for (let i = 0; i < d.length; i++) n = (n * 31 + d.charCodeAt(i)) >>> 0;
      return { id: "mn" + n.toString(36), d };
    };
    /* Kopf */
    const kp = p.kopf || {}, kw = neigung(67) + (kp.neig || 0) * kipp * RAD, hals = auf(67.5), K = plus(plus(hals, [Math.sin(kw), -Math.cos(kw)], 13.9 * (1 - .3 * vor)), [(kp.dx || 0) * kipp + 1.6 * st, kp.dy || 0]);
    /* Arme */
    const schulter = [-1, 1].map(s => { const nahe = seitlich < .1 ? 0 : s * st < 0 ? 1 : -1; return quer(56.5 - 1.6 * nahe * seitlich, s * (14 + (seitlich > .1 && seitlich < .95 ? 2 : 0)) * ct); });
    const A = [0, 1].map(i => arm((p.arme || [])[i] || {}, schulter[i], (i ? 1 : -1) * um, st, f, welt, (i ? 1 : -1) * st < 0));
    /* Beine */
    const S0 = [-1, 1].map(s => { const nahe = s * st < 0 ? 1 : -1; return quer(HUEFTE - .8 * nahe * seitlich, s * 8.5 * ct); });
    const sk = SCHUH[[0, 45, 90, 135, 180][Math.round((th > 180 ? 360 - th : th) / 45)]], sp = th > 180 ? -1 : 1;
    const B = [0, 1].map(i => {
      const b = (p.beine || [])[i] || {}, s = i ? 1 : -1, nahe = s * st < 0 ? 1 : -1, c = seitlich > .5 ? -f : s * um * -.6;
      let A0, wk = (b.fusswinkel ?? (Array.isArray(b.winkel) ? 0 : b.winkel)) || 0, k;
      if (Array.isArray(b.winkel)) {
        const v = seitlich > .5 ? f : s * um, o = plus(S0[i], richtung(b.winkel[0], v), BEIN); A0 = plus(o, richtung(b.winkel[0] - b.winkel[1], v), BEIN); k = { E: o, T: A0, fehlt: 0 };
        wk = b.fusswinkel ?? b.winkel[1] - b.winkel[0];
      } else {
        const steht = plus([H[0] * (p.huefte ? 0 : 1), 0], standfuss(s, th)), F = b.fuss ? welt(b.fuss) : steht;
        const rolle = wk > 0 ? [7 * f * seitlich, 0] : [-3 * f * seitlich, 0], a = wk * f * RAD * (seitlich > .3 ? 1 : 0), e = dreh([-rolle[0], -sohle], a);
        A0 = plus(plus(F, rolle), e); k = knochen(S0[i], A0, BEIN, BEIN, c, 5); A0 = k.T;
      }
      const aw = wk * f * RAD * (seitlich > .3 ? 1 : 0), schuh = [];
      for (let j = 0; j < sk.length; j += 2) schuh.push(plus(A0, dreh([sk[j] * sp, sk[j + 1] * (1 - .3 * Math.max(ct, 0) ** 2)], aw)));
      return { svg: teil(rohr(gebogen([S0[i], k.E, A0], 5), BEIN_R)) + teil(rund(schuh)), nahe, A0, fehlt: k.fehlt, knie: k.E };
    });
    function teil(d, fuell = WEISS) { return `<path d="${d}" fill="${fuell}" stroke="${INK}" stroke-width="${z1(w)}" stroke-linejoin="round"/>`; }
    const hand = (a, i) => {
      const [fi, da, r] = HAND[a.hand] || HAND.locker, wl = Math.atan2(a.v[1], a.v[0]) + a.hw * RAD * (seitlich > .5 ? f : (i ? 1 : -1) * um), steil = Math.abs(Math.sin(wl)) > .75;
      /* Die Hand hat ein Vorn und Hinten: waagerecht liegt der Daumen oben, am hängenden Arm vorn, an der erhobenen Hand
         zum Kopf. Von der Seite heißt das hinten, nur bei einer Hand hinter dem Kopf vorn */
      let q = a.wie.daumen; if (!q) q = !steil ? (Math.cos(wl) > 0 ? -1 : 1) : seitlich > .5 ? (Math.sin(wl) < 0 && (a.H[0] - K[0]) * f < -6 ? f : -f) : (Math.sin(wl) > 0 ? 1 : -1) * (i ? 1 : -1) * um;
      const z = l => { const o = []; for (let j = 0; j < l.length; j += 2) o.push(plus(a.H, dreh([l[j], l[j + 1] * q], wl))); return o; }, zug = (l, b, c) => `<path d="${offen(l)}" fill="none" stroke="${c}" stroke-width="${z1(b)}" stroke-linecap="round" stroke-linejoin="round"/>`, F = z(fi), D = z(da);
      return zug(F, 2 * r + w, INK) + zug(D, 4.4 + w, INK) + zug(F, 2 * r - w, WEISS) + zug(D, 4.4 - w, WEISS);
    };
    /* Von der Seite halten beide Hände ein Ding: Zu sehen ist nur die nahe, die ferne liegt dahinter (Auftraggeber, 28. 12. 2026) */
    const beidhaendig = seitlich > .75 && p.ding && A.every(a => a.wie.zu) && Math.hypot(A[0].M[0] - A[1].M[0], A[0].M[1] - A[1].M[1]) < 40;
    const lagen = { hinten: "", kreuzt: "", zwischen: "", haelt: "", vorn: "" };
    for (const i of nah ? [0, 1] : [1, 0]) {
      const a = A[i], s = i ? 1 : -1, nahe = s * st < 0, innen = Math.abs(a.M[0] - auf(45)[0]) < 14 && a.M[1] < H[1] + 6 && a.M[1] > K[1] + 12, amKopf = Math.hypot(a.M[0] - K[0], a.M[1] - K[1]) < R + 3 && a.M[1] > K[1] - 5;
      let lage = a.wie.lage || (seitlich > .5 ? (nahe ? "vorn" : "hinten") : ct < 0 ? "hinten" : innen ? "kreuzt" : amKopf ? "vorn" : "hinten"), l = gebogen([a.S, a.E, a.H]), h = hand(a, i);
      if (beidhaendig && !nahe) { lagen.hinten += teil(rohr(l, ARM_R)) + h; continue; }
      /* Der abgewandte Arm sitzt hinter der Brust: Seine Schulter ist nie zu sehen, auch wenn die Hand vor einem Ding liegt */
      if (lage === "vorn" && seitlich > .5 && !nahe) {
        if (Math.abs(a.M[0] - auf(45)[0]) < 9 && a.M[1] < H[1] + 4 && a.M[1] > K[1] + 15) lage = "kreuzt";
        else { const n = neben(); lagen.vorn += `<clipPath id="${n.id}"><path d="${n.d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${n.id})">${teil(rohr(l, ARM_R))}</g>` + h; continue; }
      }
      if (lage === "kreuzt") {
        /* Ellbogen vor dem Rumpf: der ganze Arm liegt davor. Ellbogen daneben: Oberarm dahinter, Unterarm davor; seine
           innere Kante beginnt in der Ellenbeuge oder, wenn die vor dem Rumpf läge, am Umriss des Rumpfs */
        const m = auf(45)[0], sr = Math.sign(a.E[0] - m) || 1, davor = Math.abs(a.E[0] - m) < 15, ziel = a.wie.haelt ? "zwischen" : "vorn", grad = [a.H[0] - a.E[0], a.H[1] - a.E[1]], innenseite = Math.sign((a.S[0] - a.E[0]) * -grad[1] + (a.S[1] - a.E[1]) * grad[0]) || 1;
        let q;
        if (davor) q = teil(rohr(l, ARM_R));
        else {
          lagen.hinten += teil(rohr(l, ARM_R));
          const { links, kappe, rechts } = rohr(l, ARM_R, 3), lang = Math.hypot(...grad), nq = [-grad[1] / lang * innenseite, grad[0] / lang * innenseite], os = [(a.S[0] - a.E[0]) / a.l1, (a.S[1] - a.E[1]) / a.l1], kante = t => plus(plus(a.E, grad, t), nq, 4.7 - .6 * Math.max(t, 0));
          const halb = Math.acos(klemme((os[0] * grad[0] + os[1] * grad[1]) / lang, -1, 1)) / 2, beuge = 4.7 / Math.tan(Math.max(halb, .2)) / lang; let t0 = Math.min(beuge, .9);
          for (let n = 0; n < 40 && (kante(t0)[0] - m) * sr < 16.4 - 1.4 * weich((-a.E[1] - 54) / 8); n++) t0 -= .03;
          for (let n = 0; n < 40 && t0 < .9 && (kante(t0)[0] - m) * sr > 16.9; n++) t0 += .03;
          const innenK = [0, .25, .5, .75, 1].map(t => kante(t0 + (1 - t0) * t)), linksInnen = Math.sign((links[links.length - 1][0] - a.H[0]) * nq[0] + (links[links.length - 1][1] - a.H[1]) * nq[1]) > 0, zug = offen(linksInnen ? [...innenK, ...kappe, ...rechts] : [...links, ...kappe, ...innenK.reverse()]);
          q = `<path d="${zug}Z" fill="${WEISS}"/><path d="${zug}" fill="none" stroke="${INK}" stroke-width="${z1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`;
        }
        lagen[ziel] += q; lagen[a.wie.haelt ? "haelt" : "vorn"] += h;
      }
      else { lagen[lage] += teil(rohr(l, ARM_R)); lagen[a.wie.haelt && lage !== "vorn" ? "haelt" : lage] += h; }
    }
    const [haarH, haarV] = aussehen(p, th, w), kopfgruppe = s => s && `<g transform="translate(${P(K)}) rotate(${z1(kw / RAD)})">${s}</g>`, haar = s => s && `<g transform="scale(${1 / 3})">${s}</g>`;
    const kopf = kopfgruppe(`<circle r="${R}" fill="${WEISS}" stroke="${INK}" stroke-width="${z1(w)}"/>` + (KOPF[p.wer]?.glas ? haar(haarV) + brille(p, th, w) : "") + gesicht(KOPF[p.wer]?.mund ? { ...p, mund: "keiner" } : p, th, w) + (KOPF[p.wer]?.glas ? "" : haar(haarV)) + (KOPF[p.wer]?.bart ? bartmund(p, th) : ""));
    const beine = [...B].sort((a, b) => a.nahe - b.nahe).map(b => b.svg).join(""), einheiten = s => `<g transform="translate(${r1(p.x)} ${r1(p.y)}) scale(${g})">${s}</g>`;
    const koerper = p.beineVorn ? teil(rumpf) + beine : beine + teil(rumpf);
    const svg = (p.hinten || "") + einheiten(kopfgruppe(haar(haarH)) + lagen.hinten + koerper + (vor > .3 && ct < 0 ? "" : lagen.zwischen + kopf)) + (p.ding || "") + einheiten(lagen.haelt + lagen.vorn) + (p.vorn || "");
    return { svg, haende: A.map(a => bild(a.M)), fuesse: B.map(b => bild(plus(b.A0, [0, sohle]))), kopf: bild(K), kopfwinkel: kw / RAD, schulter: schulter.map(bild), ellbogen: A.map(a => bild(a.E)), huefte: bild(H), arme: A.map(a => [a.a, a.b]), fehlt: Math.max(...A.map(a => a.fehlt), ...B.map(b => b.fehlt)) };
  }

  /* ---- Bewegungen ---- */
  const stuetz = (t, l) => { if (t <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (t < l[i][0]) return l[i - 1][1] + (l[i][1] - l[i - 1][1]) * weich((t - l[i - 1][0]) / (l[i][0] - l[i - 1][0])); return l[l.length - 1][1]; };
  /* Stand: im Profil ein Fuß eine halbe Schuhlänge vor dem anderen, sonst nebeneinander; Abstand vom Punkt unter der Körpermitte in Einheiten */
  function standfuss(s, th) {
    const st = Math.sin(th * RAD), ct = Math.cos(th * RAD), a = Math.abs(st), nahe = s * st < 0 ? 1 : -1;
    return [s * 8 * ct + nahe * (st < 0 ? -1 : 1) * mische(-2 * a, 3.4, weich((a - .74) / .24)), nahe < 0 ? -3 * a : 0];
  }
  const stand = (x, y, blick = 0, g = 3) => [-1, 1].map(s => { const [a, b] = standfuss(s, blick); return { fuss: [x + a * g, y + b * g], winkel: 0 }; });
  /* Gehen: In jedem Augenblick steht ein Bein vor und eines hinter dem Körper, das Gewicht liegt dazwischen. Die Schritte sind lang und
     gestreckt; schritt und takt bestellen nur Weg und Dauer, bei kurzen Schritten macht die Figur in derselben Zeit weniger, größere.
     Kein Schritt gleicht dem anderen genau: Tempo und Länge schwanken ein wenig, wie bei Menschen */
  const gang = (f, { von, bis, y = 0, blick, erster = 0, ...o }) => weg(f, { ...o, erster, punkte: [von, bis].map(p => Array.isArray(p) ? p : [p, y]), blicke: blick === undefined ? undefined : [blick] });
  /* Weg über mehrere Punkte in einem Zug. An einer Ecke geht die Figur weiter. Kehrt sie um, bremst sie auf dem vorderen Fuß, dreht sich
     mit beiden Füßen am Ort zum Betrachter hin um und geht aus der Drehung heraus zurück: eine Wendung ohne Halt */
  function weg(f, { punkte, blicke, ab = 0, g = 3, lauf = false, takt = lauf ? 8 : 13, schritt = lauf ? 30 : 17, erster }) {
    const saat = Math.round(punkte[0][0] + punkte[1][0] * 3 + punkte[0][1]) % 97, zuf = i => zufall(saat + i * 7.31) * 2 - 1;
    /* Aufsetzpunkte F, Körper K und seine Geschwindigkeit V beim Aufsetzen, Blick T, Schrittlänge L */
    const F = [punkte[0]], K = [punkte[0]], V = [[0, 0]], T = [], L = [0], kehren = []; let dauer = takt;
    for (let q = 1; q < punkte.length; q++) {
      const A = punkte[q - 1], Z = punkte[q], weite = Math.hypot(Z[0] - A[0], Z[1] - A[1]), r = [(Z[0] - A[0]) / (weite || 1), (Z[1] - A[1]) / (weite || 1)], schraeg = Math.abs(r[1]) > .22 && Math.abs(r[0]) > .22;
      const th = blicke?.[q - 1] ?? (schraeg ? (r[0] > 0 ? (r[1] > 0 ? 45 : 135) : r[1] > 0 ? 315 : 225) : r[0] < 0 ? 270 : 90), prof = Math.abs(Math.sin(th * RAD)), rueck = r[0] * Math.sin(th * RAD) < 0 && prof > .3 ? -1 : 1;
      const bestellt = Math.max(1, Math.round(weite / (schritt * g))), gross = Math.max(schritt, Math.min(schritt * (1 + (lauf ? .25 : .36) * prof), (lauf ? 42 : 28) * (rueck < 0 ? .75 : 1)));
      let n = Math.max(1, Math.round(weite / (gross * g))); if (n < bestellt && weite / n / g > gross * 1.12) n++;
      const h = weite / n, vor = rueck * Math.min(3.8 * g, .16 * h) * prof, m = F.length - 1, um = m > 0 && r[0] * V[m][0] + r[1] * V[m][1] < -.3 * Math.hypot(...V[m]);
      dauer += bestellt * takt;
      if (m > 0) { if (um) { kehren.push(m); V[m] = V[m].map(v => v * .55); } else V[m] = plus(V[m], r, h).map(v => v / 2); }
      if (!T.length) T.push(th);
      for (let i = 1; i <= n; i++) {
        const d = (i + (i < n ? .045 * zuf(m + i) : 0)) * h, k = lauf ? (i === 1 && !m || i === n ? .42 : .24) * h : .5 * h - vor, v = um && i === 1 ? .6 : i === n && q === punkte.length - 1 ? .72 : 1;
        F.push([A[0] + r[0] * d, A[1] + r[1] * d]); K.push([A[0] + r[0] * (i * h - k), A[1] + r[1] * (i * h - k)]); V.push([r[0] * h * v, r[1] * h * v]); T.push(th); L.push(h);
      }
    }
    const n = F.length - 1, N = n + 1; F.push(F[n]); K.push(F[n]); V.push([0, 0]); T.push(T[n]); L.push(L[n]);
    const takte = dauer / N, s0 = klemme((f - ab) / takte, 0, N), hu = Math.min(1, s0, N - s0), t = klemme(s0 + (lauf ? .03 : .075) * weich(Math.min(s0, N - s0) / 1.3) * Math.sin(1.75 * s0 + saat), 0, N), k = Math.min(Math.floor(t), N - 1), u = t - k, u2 = u * u, u3 = u2 * u;
    const mitte = [0, 1].map(c => (2 * u3 - 3 * u2 + 1) * K[k][c] + (u3 - 2 * u2 + u) * V[k][c] + (3 * u2 - 2 * u3) * K[k + 1][c] + (u3 - u2) * V[k + 1][c]), huelle = weich(hu * .8 + .2 * hu), h = mische(L[k] || L[1], L[k + 1], u), kurz = Math.min(1, h / g / 24);
    /* Der Blick folgt dem Weg. Eine Kehre führt über die Ansicht von vorn, wenn die Beine dabei nicht kreuzen, sonst über die von hinten;
       ohne Angabe beginnt der Fuß, mit dem die erste Kehre nach vorn geht */
    const rechts = q => V[q][0] > 0 ? 1 : 0; erster ??= kehren.length ? (kehren[0] + rechts(kehren[0])) % 2 : 0;
    const dreht = (a, b, q) => { let d = ((b - a + 540) % 360 + 360) % 360 - 180; if (Math.abs(d) > 170) d = (a % 360 < 180 ? -180 : 180) * ((q + erster) % 2 === rechts(q) ? 1 : -1); return d; };
    const th = (T[k] + dreht(T[k], T[k + 1], k) * weich((u - .02) / .9) + 360) % 360, st = Math.sin(th * RAD), ct = Math.cos(th * RAD), prof = Math.abs(st), vorn = st < -.01 ? -1 : 1, rueck = V[Math.min(k + (u > .5 ? 1 : 0), n)][0] * vorn < 0 && prof > .3 && !kehren.some(q => Math.abs(t - q - .5) < 1) ? -1 : 1;
    const glocke = v => Math.abs(v) >= 1 ? 0 : (1 - v * v) ** 2, wendung = Math.min(1, kehren.reduce((s, q) => s + glocke((t - q - .5) / 1.1), 0));
    const beide = lauf ? -.42 : .15;          // so lange stehen nach dem Aufsetzen beide Füße; beim Laufen fliegt die Figur
    const beine = [0, 1].map(i => {
      /* der Fuß i setzt mit den Schritten auf, deren Nummer zu ihm passt; Schritt N stellt ihn neben den anderen */
      const mein = q => q >= 1 && (q + erster) % 2 === i, los = q => q <= 1 ? 0 : Math.max(0, q - 1 + beide), seite = i ? 1 : -1, nahe = seite * st < 0 ? 1 : -1;
      let j = 1; while (j <= N && (!mein(j) || j <= t)) j++;            // der nächste Schritt dieses Fußes
      const ort = q => { const p = F[klemme(q, 0, N)], v = q < 1 || q >= n ? standfuss(seite, th) : [seite * 6.5 * ct * (1 - .75 * wendung), nahe < 0 ? -3 * prof : 0]; return [p[0] + v[0] * g, p[1] + v[1] * g]; };
      const vorher = Math.max(j - 2, 0), alt = ort(vorher), klein = kurz * (j >= N ? .6 : 1), hub = (lauf ? 40 : 35) * klein;
      if (j <= N && t >= los(j)) {                                     // schwingt nach vorn
        const v = (t - los(j)) / (j - los(j)), neu = ort(j), e = v - Math.sin(PI2 * v) / PI2 * .8, p = mischp(alt, neu, e), hoch = (lauf ? 7.5 : 2.6) * klein * Math.sin(Math.PI * v ** .8);
        return { fuss: [p[0], p[1] - hoch * g], winkel: klein * stuetz(v, lauf ? [[0, j === 1 ? 10 : 40], [.32, 68], [.72, 8], [.95, -8], [1, -8]] : [[0, j === 1 ? 6 : 35], [.16, 42], [.56, 6], [.9, -15], [1, -15]]) };
      }
      let wk = 0; const war = t - vorher;                              // steht: rollt ab, dann hebt sich die Ferse
      if (vorher >= 1 && war < .18) wk = -(lauf ? 8 : 15) * kurz * (vorher >= N ? .6 : 1) * (1 - weich(war / .18));
      if (j <= N && j > 1) { const bis1 = los(j) - t, l = lauf ? .3 : .52; if (bis1 < l) wk += hub * weich(1 - bis1 / l); }
      return { fuss: alt, winkel: wk };
    });
    /* Die Hüfte steht so hoch, wie die gestreckten Beine reichen; so wippt die Figur von selbst */
    const sohle = 5.6 + 1.1 * ct * Math.abs(ct), reicht = beine.map((b, i) => { const a = b.winkel * vorn * RAD * (prof > .3 ? 1 : 0), um = (b.winkel > 0 ? 7 : -3) * vorn * prof, e = dreh([-um, -sohle], a), x = (b.fuss[0] - mitte[0]) / g + um + e[0] - (i ? 1 : -1) * 8.5 * ct, y1 = (b.fuss[1] - mitte[1]) / g + e[1], l = Math.sqrt(Math.max(576 - x * x, 225)); return y1 - l + 24 + sohle; });
    const grund = lauf ? 1.4 + 1.9 * Math.cos(PI2 * (t - .22)) : .55, tief = klemme(Math.log([...reicht, grund].reduce((s, v) => s + Math.exp(2.2 * v), 0)) / 2.2 - .2, -1, 7);
    /* Beim Bremsen lehnt sich der Körper schon in die neue Richtung */
    const brems = kehren.reduce((s, q) => s - 8 * glocke((t - q - .1) / .75) + 5 * glocke((t - q - 1.15) / .8), 0) * (lauf ? 1.6 : 1);
    const weit = (lauf ? 46 : 27 * (.55 + .45 * kurz)) * huelle * (1 - .5 * wendung), arme = [0, 1].map(i => {
      const z = i === (1 + erster) % 2 ? rueck : -rueck, w = z * Math.cos(Math.PI * (t - .04)) * weit * (1 + .1 * zuf(i + 40)), nach = z * Math.cos(Math.PI * (t - .2)) * weit;   // der Unterarm schwingt dem Oberarm nach
      return { winkel: [w - 3, lauf ? 14 + 78 * huelle + Math.max(w, 0) * .35 : 15 + 5 * huelle + nach * .42], quer: lauf ? [20, 60 * huelle] : [14 + .1 * w, -8, 1 - .1 * Math.max(w, 0) / 27], hand: lauf ? "faust" : "locker" };
    });
    return { x: mitte[0], y: mitte[1], blick: th, huefte: [0, tief * huelle], beine, arme, lehne: ((lauf ? 13 : 3.2) * rueck * (1 - wendung) + (lauf ? 1.5 : 1.1) * Math.sin(PI2 * t + .6) + brems) * huelle * weich((prof - .25) / .5), kopf: { neig: (lauf ? 1.5 : 1.2) * Math.sin(PI2 * t - .9) * huelle }, unterwegs: t > 0 && t < N, dauer };
  }
  function beuge(u, tief = 1) {
    const k = weich(u / .5), b = weich((u - .14) / .6), h = weich((u - .34) / .66);
    return { kopf: { neig: 16 * k * tief }, kruemme: 36 * b * tief, lehne: 43 * h * tief, huefte: [-6 * h * tief, 4.5 * h * tief] };
  }
  function sprung(u, hoch = 14, { x, y, g = 3, blick = 0, weit = 0 } = {}) {
    const f = Math.sin(blick * RAD) < -.01 ? -1 : 1, ct = Math.cos(blick * RAD), st = Math.sin(blick * RAD), v = klemme((u - .34) / .4, 0, 1), luft = v > 0 && v < 1, dy = u < .34 ? stuetz(u, [[0, 0], [.24, 6.5], [.34, -.4]]) : luft ? -.4 - hoch * 4 * v * (1 - v) : stuetz(u, [[.74, -.4], [.84, 5.5], [1, 0]]);
    const zieh = luft ? 5.5 * Math.sin(Math.PI * v) ** .8 : 0, sx = weit * v, beine = [0, 1].map(i => { const s = i ? 1 : -1, nahe = s * st < 0 ? 1 : -1; return { fuss: [x + ((Math.abs(st) > .9 ? nahe * 3.4 * f : s * 8.5 * ct + (Math.abs(st) > .1 ? nahe * -2 * f : 0)) - f * Math.abs(st) * zieh * .9 * (1 - v) + s * ct * zieh * .35) * g + sx, y + (Math.min(0, luft ? dy + .4 - zieh * (i ? 1 : .7) : 0) - (nahe < 0 ? 3 * Math.abs(st) : 0)) * g], winkel: luft ? 34 * (1 - v) * Math.sin(Math.PI * Math.min(v * 1.6 + .2, 1)) + 14 * Math.sin(Math.PI * v) : u > .26 && u < .34 ? 30 * (u - .26) / .08 : 0 }; });
    const seitlich = Math.abs(st) > .5, z = seitlich ? .76 : 1, o = stuetz(u, [[0, 6], [.22, -34], [.42, 138 * z], [.7, 118 * z], [.86, 34], [1, 6]]), n = stuetz(u - .03, [[0, 6], [.22, -34], [.44, 130 * z], [.7, 110 * z], [.86, 30], [1, 6]]);
    return { x: x + sx, y, blick, huefte: [seitlich ? -Math.max(dy, 0) * .5 * f : 0, dy], lehne: seitlich ? stuetz(u, [[0, 0], [.22, 16], [.36, -3], [.74, 4], [.84, 13], [1, 0]]) : 0, beine, arme: [o, n].map(w => ({ winkel: seitlich ? [w, 24] : [Math.max(Math.abs(w), 12), w > 40 ? 24 : -6], hand: "offen" })), kopf: { neig: seitlich ? stuetz(u, [[0, 0], [.2, 8], [.4, -9], [.74, 0], [.84, 9], [1, 0]]) : 0, dy: stuetz(u, [[0, 0], [.24, .8], [.38, -.6], [.74, 0], [.84, 1.2], [1, 0]]) } };
  }
  function haengt(griffe, f, { g = 3, blick = 0, weit = 9, takt = 54, zug = 0 } = {}) {
    const phase = PI2 * f / takt, w = weit * Math.sin(phase), w1 = weit * 1.45 * Math.sin(phase - .55), w2 = weit * 2 * Math.sin(phase - 1.15), w3 = weit * 1.3 * Math.sin(phase - 1.7), M = mischp(griffe[0], griffe[1] || griffe[0], .5), r = a => [Math.sin(a * RAD), Math.cos(a * RAD)], fr = Math.sin(blick * RAD) < -.01 ? -1 : 1, st = Math.sin(blick * RAD), ct = Math.cos(blick * RAD);
    const H = plus(M, r(w), (30.5 - zug) * g + (56.5 - HUEFTE) * g), x = H[0], y = H[1] + (HUEFTE - 2 + 5.6 + 1.1 * ct * Math.abs(ct)) * g;
    const beine = [0, 1].map(i => { const s = i ? 1 : -1, nach = i ? 0 : .25, q = plus(plus(plus(H, [s * 8.5 * ct * Math.cos(w * RAD) * g, 0]), r(w1 + s * 2 * ct), BEIN * g), r(w2 - (Math.abs(st) > .5 ? 14 * fr : 0) + nach * w3), BEIN * g * .985), wk = (Math.abs(st) > .5 ? 26 : 0) - w3 * fr * .7; return { fuss: [q[0], q[1] + 5.6 * g], winkel: wk }; });
    return { x, y, blick, lehne: -w * (Math.abs(st) > .3 ? fr : 1), arme: [{ zu: griffe[0], hand: "faust" }, { zu: griffe[1] || griffe[0], hand: "faust" }], beine, kopf: { neig: w * .5 * (Math.abs(st) > .3 ? fr : 1) } };
  }
  function leiter(hoch, { x, y, sprosse, g = 3, breit = 24, blick = 180 }) {
    /* hoch: gestiegene Bildpunkte; bei jedem Vielfachen von sprosse steht die Figur mit beiden Füßen fest. Bei 0 steht der untere Fuß noch eine Sprosse unter y: Wer vom Boden losklettert, setzt y auf Boden − sprosse. */
    const u = Math.max(hoch / sprosse, 0), k = Math.floor(u), r = u - k, e = weich((r - .12) / .7), heb = Math.sin(Math.PI * klemme((r - .12) / .7, 0, 1)), griff = Math.max(2, Math.round(82 * g / sprosse));
    const stufe = i => { const ruht = k - ((k + i) % 2 ? 1 : 0); return ruht === k ? [k, 0] : [k - 1 + 2 * e, heb]; }, s = i => (i ? 1 : -1) * Math.sign(Math.cos(blick * RAD)), zeile = v => y - v * sprosse;
    return { x, y: zeile(k - 1 + weich(r)), blick, huefte: [(k % 2 ? 1 : -1) * 1.1 * Math.sin(Math.PI * r), 0], kopf: { neig: 0, dy: -.6 },
      arme: [0, 1].map(i => { const [v, h] = stufe(1 - i); return { zu: [x + s(i) * breit * g, zeile(v + griff) - h * 2 * g], hand: "faust", lage: "hinten" }; }),
      beine: [0, 1].map(i => { const [v, h] = stufe(i); return { fuss: [x + s(i) * 8 * g, zeile(v) - h * 1.5 * g] }; }) };
  }
  /* im Profil vor dem Gesicht vorbei nach oben, schräg der nahe Arm nach außen: Das Gesicht bleibt frei */
  function freude(f, { blick = 0, takt = 26 } = {}) {
    const st = Math.sin(blick * RAD), nah = st < 0 ? 1 : 0;
    return { arme: [0, 1].map(i => { const w = 11 * Math.sin(PI2 * f / takt + i * .9), b = 12 * Math.sin(PI2 * f / takt + i * .9 - .8), a = Math.abs(st) < .5 ? [146 + w, 16 + b] : Math.abs(st) > .95 ? [108 + w * .7, 14 + b * .6] : i === nah ? [-152 - w * .7, 14 + b * .5] : [128 + w * .7, 16 + b]; return { winkel: a, hand: "offen" }; }), kopf: { neig: 5 * Math.sin(PI2 * f / takt - .4), dy: -.5 }, huefte: [0, .35 + .35 * Math.sin(PI2 * f / takt * 2)], mund: "froh", augen: "froh" };
  }
  const lid = (f, saat = 0) => { const q = f + 37 * saat, k = Math.floor(q / 112), d = q - k * 112 - 18 - 76 * zufall(k + 13 * saat + 3); return d >= 0 && d < 6 ? [.45, 1, 1, 1, .6, .25][Math.floor(d)] : 0; };
  const drehung = (a, b, t) => a + ((b - a + 540) % 360 - 180) * t;
  const dreht = (a, b) => Math.abs(drehung(0, (b.blick || 0) - (a.blick || 0), 1)) > 20;
  /* wie weit und auf welcher Seite der Ellbogen neben der Linie Schulter–Hand liegt, −1 bis 1 */
  const beugt = (S, i, g) => { const s = S.schulter[i], h = S.haende[i], e = S.ellbogen[i], d = Math.hypot(h[0] - s[0], h[1] - s[1]) || 1, q = ((h[0] - s[0]) * (e[1] - s[1]) - (h[1] - s[1]) * (e[0] - s[0])) / d / g, l = OBERARM + UNTERARM + HANDTIEFE, k = Math.min(d / g, l), n = (OBERARM ** 2 - (l - OBERARM) ** 2 + k * k) / (2 * k); return klemme(q / Math.sqrt(Math.max(OBERARM ** 2 - n * n, 1)), -1, 1); };
  /* In einer Drehung wechselt der Winkel eines Arms seine Bedeutung (vorn, außen); die Hände laufen darum auf gerader Bahn,
     bei einer Wende von Profil zu Profil über die Haltung von vorn oder hinten, sonst kreuzen sich die Arme vor dem Bauch */
  const wende = (a, b, g) => { const w = a.blick || 0, d = drehung(0, (b.blick || 0) - w, 1), s = Math.sin(w * RAD) * Math.sin((b.blick || 0) * RAD); if (s > -.1) return null; const v = (Math.ceil(Math.min(w, w + d) / 180) * 180 - w) / d; return [v, stelle({ ...misch(a, b, v, false), g, ding: "@@" })]; };
  const armeGerade = (a, b, A, B, u, g) => {
    const W = wende(a, b, g), [P, Q, v] = !W ? [A, B, u] : u < W[0] ? [A, W[1], u / W[0]] : [W[1], B, (u - W[0]) / (1 - W[0])];
    return [0, 1].map(i => { const q = ((u < .5 ? a : b).arme || [])[i] || {}; return { zu: mischp(P.haende[i], Q.haende[i], v), ellbogen: mische(beugt(P, i, g), beugt(Q, i, g), v), bahn: true, hand: q.hand, lage: q.lage, haelt: q.haelt, handwinkel: q.handwinkel, daumen: q.daumen }; });
  };
  function misch(a, b, t, gerade = true) {
    if (t <= 0) return a; if (t >= 1) return b;
    /* Maß, Ort und Strich, die nur eine Haltung nennt, gelten für beide; andere Zahlen fehlen als 0 */
    const m = (p, q, k) => k === "arme" ? [0, 1].map(i => ({ von: (p || [])[i] || {}, nach: (q || [])[i] || {}, t })) : typeof (p ?? q) === "number" ? ["g", "x", "y", "strich"].includes(k) ? mische(p ?? q, q ?? p, t) : mische(p ?? 0, q ?? 0, t) : Array.isArray(p) && Array.isArray(q) ? p.map((v, i) => m(v, q[i])) : p && q && typeof p === "object" ? alles(p, q) : t < .5 ? p : q;
    const alles = (p, q) => Object.fromEntries([...new Set([...Object.keys(p), ...Object.keys(q)])].map(k => k === "blick" ? [k, drehung(p[k] || 0, q[k] ?? p[k] ?? 0, t)] : [k, k in p && k in q || ["huefte", "kopf"].includes(k) || typeof (p[k] ?? q[k]) === "number" || k === "arme" ? m(k === "huefte" ? p[k] || [0, 0] : k === "kopf" ? p[k] || {} : p[k], k === "huefte" ? q[k] || [0, 0] : k === "kopf" ? q[k] || {} : q[k], k) : t < .5 ? p[k] : q[k]]));
    const m0 = alles(a, b), g = a.g || b.g;
    if (gerade && g && dreht(a, b) && (a.x ?? b.x) !== undefined && (a.y ?? b.y) !== undefined) { const o = { g, x: a.x ?? b.x, y: a.y ?? b.y }, p = { ...o, ...a }, q = { ...o, x: b.x ?? a.x, y: b.y ?? a.y, ...b }; m0.arme = armeGerade(p, q, ...[p, q].map(h => stelle({ ...h, ding: "@@" })), t, g); }
    return m0;
  }
  /* Umdrehen auf der Stelle: dieselbe Haltung P zwischen den Blickrichtungen von und bis. Die Hände laufen auf gerader Bahn, denn ein Winkel
     heißt von vorn etwas anderes als im Profil; wer nur blick verändert, lässt die Arme bei 30 und 150 Grad umspringen. */
  function wendet(P, von, bis, t) {
    const a = { ...P, blick: von }, b = { ...P, blick: bis }; if (t <= 0) return a; if (t >= 1) return b;
    const { arme, blick } = misch(a, b, t); return { ...P, arme, blick };
  }
  /* Losgehen aus dem Stand P: Die Figur dreht sich in den ersten n Bildern des Gangs in die Richtung s, statt in einem Bild umzuspringen. */
  function antritt(P, s, d, n = 7) {
    const S = { ...P, ...s }; if (d >= n || !dreht(P, S)) return S;
    return { ...misch({ ...P, x: S.x, y: S.y, g: S.g }, S, weich((d + 1) / (n + 1))), beine: S.beine, huefte: S.huefte };
  }
  function wechsel(a, b, t) {
    if (t <= 0) return a; if (t >= 1) return b;
    const g = a.g || b.g || 3, u = weich(t), m = misch(a, b, u, false), [A, B] = [a, b].map(q => stelle({ ...q, g, ding: "@@" }));
    if (dreht(a, b)) m.arme = armeGerade(a, b, A, B, u, g);
    const weit = i => Math.hypot(A.fuesse[i][0] - B.fuesse[i][0], A.fuesse[i][1] - B.fuesse[i][1]), erst = weit(0) >= weit(1) ? 0 : 1, wk = (q, i) => { const w = ((q.beine || [])[i] || {}).winkel; return typeof w === "number" ? w : 0; };
    m.beine = [0, 1].map(i => { const v = weich((t - (i === erst ? 0 : .42)) / .58), p = mischp(A.fuesse[i], B.fuesse[i], v); return { fuss: [p[0], p[1] - (weit(i) > 2 ? 2.6 * g * Math.sin(Math.PI * v) : 0)], winkel: mische(wk(a, i), wk(b, i), v) }; });
    return m;
  }

  return { gang, weg, stand, antritt, wendet, beuge, sprung, haengt, leiter, freude, lid, misch, wechsel, stelle, zeichne: p => stelle(p).svg, knochen, rohr, rund, offen, gebogen, weich, klemme, HUEFTE, BEIN };
})();
