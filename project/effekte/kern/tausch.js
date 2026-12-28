/* ============================================================================
   Besetzung: ein fertiges Motiv mit Collagefiguren (COLLAGE.md) statt der Hausfigur. Das Motiv selbst weiß davon nichts: Es stellt seine
   Figuren wie immer mit MENSCH.stelle, hier wird die Haltung auf die Schnipsel übertragen. Ohne Besetzung ändert sich kein Bild.

     TAUSCH.besetze(e, { "vollbart": "riese", "": "raglan" })     e: Eintrag aus EFFEKTE, vor e.baue; Name des Kopfes (wer) → Collagefigur
     TAUSCH.besetze(e, null)                                      wieder die Hausfigur
     TAUSCH.defs(e)                                               Schnipsel zum zuletzt gezeigten Bild, einmal daneben in <defs>
     TAUSCH.rollen(e, bau)                                        bau: () => e.baue(…); { wer: { hoch, bilder, hinten, daneben, … } } aus einem Durchlauf (build-besetzung.py)

   Manche Motive zeichnen die Faust der Hausfigur als weißen Kreis noch einmal über das Ding, das sie hält. Bei einer Collagefigur
   steht dort ihre eigene Hand.

   Steht derselbe Kopf mehrmals zugleich im Bild, heißt der zweite „vollbart#2“ (ohne Merkmal „#2“) und bekommt eine eigene Figur.

   Papier hat nur eine Seite je Blickrichtung: Schaut die Figur nach vorn oder nach hinten, behält sie die Seite, auf der sie vorher war.
   Dafür läuft das Motiv beim Besetzen einmal still durch, so gilt in jedem Bild dieselbe Seite, gleich in welcher Reihenfolge es gezeigt wird.
============================================================================ */
"use strict";
const TAUSCH = (() => {
  const stelle0 = MENSCH.stelle, zeichne0 = MENSCH.zeichne, RAD = Math.PI / 180, SEITLICH = 0.3, NAH = 260;
  let besetzt = null, spur = [], notiert = null, bild = 0, benutzt = new Map(), griffe = [], doppelt = false;
  const sinus = p => Math.sin((p.blick || 0) * RAD), abstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  /* Seite im Bild f: aus dem Blick, sonst die des nächstgelegenen früheren, dann späteren Bilds, sonst die Seite, nach der die Hände greifen */
  const naechste = (f, wer, ort) => { let m = null, d = NAH; for (const q of spur[f] || []) if (q.wer === wer) { const a = abstand(q.ort, ort); if (a < d) { d = a; m = q; } } return m; };
  function seite(f, p) {
    const wer = p.wer || "", s = sinus(p); if (Math.abs(s) > SEITLICH) return Math.sign(s);
    for (const r of [-1, 1]) { let ort = [p.x, p.y]; for (let k = f + r; k >= 0 && k < spur.length; k += r) { const q = naechste(k, wer, ort); if (!q) break; if (q.seite) return q.seite; ort = q.ort; } }
    const zu = (p.arme || []).filter(a => a?.zu).map(a => a.zu[0] - p.x), m = zu.reduce((a, b) => a + b, 0) / (zu.length || 1);
    return Math.abs(m) > 8 * (p.g || 3) ? Math.sign(m) : p.x > 960 ? -1 : 1;
  }
  /* Beim Umdrehen wird der Schnipsel für zwei Bilder schmal */
  const wendet = (f, p, s) => [-1, 1].some(r => { const q = spur[f + r] && naechste(f + r, p.wer || "", [p.x, p.y]); return q && q.seite && q.seite !== s; });

  /* Personen mit demselben Kopf auseinanderhalten: Wer im nächsten Bild am nächsten steht, ist derselbe; wer zugleich woanders steht, ein anderer.
     fest: Figuren aus baue, sie zählen nur, wenn der Kopf in keinem Bild neu gestellt wird. Aufrufe, die nur eine Hand messen, zählen nicht */
  const MESSEN = "@@", FERN = 18, heisst = (wer, nr) => nr > 1 ? wer + "#" + nr : wer;
  function nummeriere(l, fest = []) {
    const stand = {}, inBild = new Set(l.flatMap(b => b.filter(q => !q.misst).map(q => q.wer)));
    for (const b of [fest.filter(q => !inBild.has(q.wer)), ...l]) {
      const orte = {}; for (const q of b) if (!q.misst) { const o = orte[q.wer] ??= []; if (!o.some(x => abstand(x.ort, q.ort) < FERN * q.g)) o.push({ ort: q.ort }); }
      for (const wer in orte) {
        const o = orte[wer], da = stand[wer] ??= [], frei = new Set(da.keys()), offen = new Set(o);
        const paare = o.flatMap(x => da.map((ort, i) => [abstand(x.ort, ort), x, i])).sort((a, c) => a[0] - c[0]);
        for (const [, x, i] of paare) if (offen.has(x) && frei.has(i)) { x.nr = i; offen.delete(x); frei.delete(i); }
        for (const x of offen) x.nr = da.push(x.ort) - 1; for (const x of o) da[x.nr] = x.ort;
      }
      for (const q of b) if (!q.misst) q.nr = orte[q.wer].reduce((a, x) => abstand(x.ort, q.ort) < abstand(a.ort, q.ort) ? x : a).nr + 1;
    }
  }
  function name(f, wer, ort) { let m = null; for (const q of spur[f] || []) if (q.wer === wer && q.nr && (!m || abstand(q.ort, ort) < abstand(m.ort, ort))) m = q; return heisst(wer, m ? m.nr : 1); }

  function stelle(p) {
    const wer = p.wer || "", ziel = besetzt?.[doppelt ? name(bild, wer, [p.x, p.y]) : wer];
    if (notiert) { const S = stelle0(p); notiert.push({ wer, ort: [p.x, p.y], g: p.g || 3, misst: p.ding === MESSEN, seite: Math.abs(sinus(p)) > SEITLICH ? Math.sign(sinus(p)) : 0, p, S }); return S; }
    if (!ziel) return stelle0(p);
    const S = stelle0({ ...p, ding: "", hinten: "", vorn: "" }), c = uebertrage(p, S, ziel);
    c.haende.forEach((ort, i) => ort && c.hand[i] && griffe.push({ orte: [ort, S.haende[i]].filter(Boolean), g: p.g || 3, svg: c.hand[i] }));
    return { ...S, svg: (p.hinten || "") + c.svg + (p.vorn || ""), haende: c.haende, kopf: c.kopf };
  }
  function uebertrage(p, S, wer) {
    const g = p.g || 3, m = 60 * g / COLLAGE.masse(wer).schulter, s = seite(bild, p), st = COLLAGE.stufe(m * (COLLAGE.stil(wer).gesamt || 1));
    benutzt.set(JSON.stringify(wer) + st, [wer, st]);
    return COLLAGE.figur({ P: { ...p, g, lehne: (p.lehne || 0) + (p.kruemme || 0) * 0.35 }, S, wer, m, seite: s, f: bild, ding: p.ding || "", haelt: !!p.ding, schmal: wendet(bild, p, s) ? 0.5 : 1 });
  }
  MENSCH.stelle = stelle; MENSCH.zeichne = p => besetzt || notiert ? MENSCH.stelle(p).svg : zeichne0(p);

  /* Fäuste aus Tinte über dem Ding durch die Hand der Collagefigur ersetzen; vor dem nächsten Bild steht alles wieder da, wie das Motiv es kennt */
  function haendeUeber(el, l) {
    const da = [], nah = (h, q, n) => h.orte.some(o => abstand(o, q) < n * h.g);
    if (l.length) for (const k of el.querySelectorAll('circle[fill="#fff"], path[fill="#fff"]')) {
      let x, y, r;
      if (k.tagName === "circle") [x, y, r] = ["cx", "cy", "r"].map(n => +k.getAttribute(n));
      else { const m = /^M(-?[\d.]+)[ ,](-?[\d.]+)/.exec(k.getAttribute("d")); if (!m || !l.some(h => nah(h, [+m[1], +m[2]], 9))) continue; const b = k.getBBox(); x = b.x + b.width / 2; y = b.y + b.height / 2; r = Math.max(b.width, b.height) / 2; if (Math.min(b.width, b.height) < 1.2 * r) continue; }
      const h = l.find(h => r > 3.4 * h.g && r < 7 * h.g && nah(h, [x, y], 2)); if (!h) continue;
      const n = document.createElementNS("http://www.w3.org/2000/svg", "g"); n.innerHTML = h.svg; k.replaceWith(n); da.push([n, k]);
    }
    return () => da.forEach(([n, k]) => n.replaceWith(k));
  }

  const alt = new WeakMap();
  function laufe(e, zeige, je) { for (let f = 0; f < e.n; f++) { notiert = []; try { zeige.call(e, f, 1); je(f, notiert); } finally { notiert = null; } } }
  function besetze(e, wen) {
    if (alt.has(e)) { Object.assign(e, alt.get(e).vorher); alt.delete(e); }
    if (!wen) return;
    /* Jedes Motiv hat seinen eigenen Stand, auf der Portalseite laufen mehrere zugleich */
    const { zeige, baue } = e, q = { vorher: { zeige, baue }, spur: [], bau: new Map(), bild: new Map(), zurueck: () => {} }; alt.set(e, q);
    const mehrfach = Object.keys(wen).some(k => k.includes("#")), an = (f, nutzt) => { besetzt = wen; doppelt = mehrfach; spur = q.spur; bild = f; benutzt = nutzt; }, aus = () => { besetzt = null; doppelt = false; spur = []; };
    const merke = () => laufe(e, zeige, (f, l) => { q.spur[f] = l.map(({ p, S, ...x }) => x); });
    e.baue = async function (...a) {
      q.el = a[0]; q.zurueck = () => {}; q.spur = []; q.bau = new Map(); let fest = [], r;
      if (mehrfach) { notiert = fest; try { await baue.apply(e, a); } finally { notiert = null; } merke(); nummeriere(q.spur, fest); }
      an(0, q.bau); if (mehrfach) spur = [fest]; try { r = await baue.apply(e, a); } finally { aus(); }
      if (!mehrfach) merke(); return r;
    };
    e.zeige = function (f, s) { q.zurueck(); griffe = []; an(f, q.bild = new Map()); try { const r = zeige.call(e, f, s); q.zurueck = haendeUeber(q.el, griffe); return r; } finally { aus(); } };
  }
  const defs = e => { const q = alt.get(e), l = q ? [...new Map([...q.bau, ...q.bild]).values()] : []; return l.length ? `<defs>${COLLAGE.defs(l)}</defs>` : ""; };

  /* daneben: Einheiten, um die eine Hand ihr Ziel weiter verfehlt als die der Hausfigur, im schlechtesten Bild; jedes dritte zählt */
  async function rollen(e, bau, probe = "raglan") {
    const aus = {}; notiert = []; const fest = notiert; try { await bau(); } finally { notiert = null; }
    spur = []; laufe(e, e.zeige, (f, l) => { spur[f] = f % 3 ? l.map(({ p, S, ...x }) => x) : l; }); nummeriere(spur, fest); spur[0] = [...fest, ...spur[0]];
    spur.forEach((l, f) => f % 3 ? 0 : l.forEach(({ wer, nr, p, S }) => {
      const g = p.g || 3, r = aus[nr ? heisst(wer, nr) : name(f, wer, [p.x, p.y])] ??= { hoch: 0, bilder: 0, hinten: 0, daneben: 0, wo: 0 }; bild = f;
      r.hoch = Math.max(r.hoch, Math.round(95 * g)); r.bilder++; if (Math.cos((p.blick || 0) * RAD) < -0.35 && Math.abs(sinus(p)) < 0.6) r.hinten++;
      const c = uebertrage(p, S, probe);
      (p.arme || []).forEach((a, i) => { if (a?.zu) { const d = Math.round((abstand(c.haende[i], a.zu) - abstand(S.haende[i], a.zu)) / g * 10) / 10; if (d > r.daneben) { r.daneben = d; r.wo = f; } } });
    }));
    spur = []; benutzt = new Map(); return aus;
  }
  return { besetze, defs, rollen };
})();
