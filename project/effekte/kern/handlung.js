/* ============================================================================
   Handlungen: Eine Figur oder die große Hand tut etwas mit einem Ding, beschrieben in Worten (HANDLUNG.md).
     const H = HANDLUNG.plane(stueck, { ab: [Bild oder null je Handlung], viertel: [Bilder auf dem Schlag] });
     H.n Zahl der Bilder, H.tut [{ ab, treffer, ende, klang }], H.fehler [Sätze], H.bild(f) ein SVG-Text, H.defs
   Der Plan entsteht einmal, danach ist jedes Bild aus f gerechnet. Dinge: requisit.js, Figur: mensch.js, Hand: hand.js.

   Zwei Regeln halten alles zusammen: Hat eine Hand ein Ding, folgt sie in jedem Bild dem Ding und nicht umgekehrt. Und wer etwas
   erreichen will, geht erst hin: Weg, Wendung und Bücken ergeben sich aus dem Ort des Dings.

   Eine Figur mit „collage“ (COLLAGE.md) handelt genauso: Gerechnet wird eine unsichtbare Hausfigur mit derselben Schulterhöhe,
   collage.js überträgt ihre Haltung auf die Fotoschnipsel. H.defs trägt deren Bilder und steht einmal neben H.bild(f).
============================================================================ */
"use strict";
const HANDLUNG = (() => {
  const RAD = Math.PI / 180, klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); }, gerade = t => klemm(t);
  const faellt = t => t * t, prallt = t => { t = klemm(t); if (t < 0.62) return (t / 0.62) ** 2; const u = (t - 0.62) / 0.24, v = (t - 0.86) / 0.14; return u < 1 ? 1 - 0.32 * u * (1 - u) : 1 - 0.09 * v * (1 - v); };
  const misch = (a, b, u) => u <= 0 ? a : u >= 1 ? b : typeof a === "number" && typeof b === "number" ? a + (b - a) * u : Array.isArray(a) && Array.isArray(b) ? a.map((v, i) => misch(v, b[i], u)) : u < 0.5 ? a : b;
  const dreh = ([x, y], w) => { const c = Math.cos(w * RAD), s = Math.sin(w * RAD); return [x * c - y * s, x * s + y * c]; }, weite = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const BODEN = 868, NAH = 3.4, MIENEN = {
    ruhig: { mund: "ruhig" }, freundlich: { mund: "laecheln" }, froh: { augen: "froh", mund: "lachen" }, ernst: { brauen: "tief", mund: "gerade" }, staunt: { augen: "gross", brauen: "hoch", mund: "staunen" },
    sorge: { augen: "gross", brauen: "sorge", mund: "welle" }, muehe: { brauen: "tief", mund: "gepresst" }, ratlos: { brauen: "hoch", mund: "schief" }, ruft: { brauen: "tief", mund: "lachen" },
    skeptisch: { brauen: "skeptisch", mund: "schief" }, traurig: { brauen: "sorge", mund: "runter" }, stolz: { augen: "sanft", mund: "froh" }, muede: { augen: "halb", mund: "gerade" }, schwindel: { augen: "kneifen", mund: "welle" } };
  const KLANG = { legt: "ablegen", stellt: "abstellen", nimmt: "greifen", klopft: "klopfen", haemmert: "klopfen", stempelt: "stempel", klingelt: "klingel", faellt: "aufprall", schreibt: "schreiben", zeichnet: "schreiben", tippt: "klick", drueckt: "klick", reisst: "reissen", kippt: "aufprall" };

  const FELDER = new Set("i wer tut was auf in an x y wem nach von text zeichen werte wert miene dauer ab wort mit bleibt feld bei blick lauf vor danach schwer auf_wert tempo seite hoch tief dreh schief weit gleichmaessig schrift links dick gruen klang hoert stufe durch liegt mal dazu beide ueber sturz".split(" "));

  /* Ein Wert über die Zeit: Anfang, dann [ab, Dauer, Ziel, Kurve]. Ein Ziel kann selbst von f abhängen */
  class Spur {
    constructor(a) { this.l = [[-1e9, 0, typeof a === "function" ? a : () => a, weich]]; }
    setze(ab, n, z, k = weich) { while (this.l.length > 1 && this.l[this.l.length - 1][0] > ab) this.l.pop(); this.l.push([ab, n, typeof z === "function" ? z : () => z, k]); return this; }
    wert(i, f) { const [ab, n, z, k] = this.l[i]; return !i || f >= ab + n ? z(f) : this.mischt(this.wert(i - 1, f), z(f), k((f - ab) / n), f); }
    mischt(a, b, u) { return misch(a, b, u); }
    bei(f) { let i = this.l.length - 1; while (i && f < this.l[i][0]) i--; return this.wert(i, f); }
  }

  function plane(stueck, { ab: soll = [], viertel = [] } = {}) {
    const fehler = [], melde = m => { if (!fehler.includes(m)) fehler.push(m); }, nah = stueck.sicht === "nah", KANTE = nah && stueck.buehne === "kante", GRUND = KANTE ? 880 : nah ? 560 : stueck.boden ?? BODEN, G = stueck.g ?? 6;
    for (const [n, svg] of Object.entries(stueck.gestalten || {})) REQUISIT[n] ??= requisitGestalt(n, svg);
    const dinge = {}, figuren = {}, haende = {}, reihe = [], kratzer = [], buehne = stueck.buehne ?? (nah ? "frei" : "platte");
    const pfad = (d, fuell, w = 5) => `<path d="${d}" fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

    /* ---- Dinge ----------------------------------------------------------- */
    function lege(q) {
      const R = REQUISIT[q.art]; if (!R) { melde(`„${q.art}“ gibt es nicht als Requisit (KATALOG-REQUISITEN.md)`); return null; }
      const id = q.id ?? q.art; if (dinge[id]) melde(`Zwei Dinge heißen „${id}“`);
      const k = (nah ? NAH : G / 4.5) * (q.groesse ?? 1), d = { id, R, q, k, werte: {}, wo: [[-1e9, { art: "frei" }]], wende: new Spur(q.hinten ? 1 : 0), mass: new Spur(1), wackel: [], schrift: [], da: q.da ?? true, art: q.haelt ?? R.griff };
      if (R.teile) d.stufe = COLLAGEDING.stufe(Math.max(R.b, R.h) * k);      // Ding aus Fotos (COLLAGE.md): Raster nach seiner Größe im Bild
      const eigene = { ...R.werte, ...q.werte }; for (const n in eigene) d.werte[n] = new Spur(eigene[n]);
      for (const n in q.werte || {}) if (!(n in (R.werte || {}))) melde(`„${q.art}“ hat keinen Wert „${n}“; es kennt ${Object.keys(R.werte || {}).join(", ") || "keinen"}`);
      dinge[id] = d; reihe.push(d);
      if (q.auf) { const t = dinge[q.auf]; if (!t) melde(`„${id}“ steht auf „${q.auf}“, das kommt aber nicht oder erst später vor`); else setzt(d, auf(d, t, q.x), -1e9, { art: "auf", id: t.id }); }
      else if (q.in) { const t = dinge[q.in]; if (!t) melde(`„${id}“ liegt in „${q.in}“, das kommt aber nicht oder erst später vor`); else setzt(d, hinein(d, t), -1e9, { art: "in", id: t.id }); }
      if (!d.ort) d.ort = ortSpur([q.x ?? 960, nah && !(KANTE && q.y === undefined) ? (q.y ?? GRUND) + hoehe(d, 0) / 2 : q.y ?? GRUND, q.dreh ?? 0]);
      return d;
    }
    const setzt = (d, z, ab, wo) => { d.ort = ortSpur(z); d.wo.push([ab, wo]); };
    /* Ort eines Dings: [x, y, Drehung] seines Fußpunkts; ein Weg kann im Bogen laufen */
    function ortSpur(a) { const s = new Spur(a); s.bogen = {}; s.mischt = function (p, q, u) { const r = misch(p, q, u); return r; }; const alt = s.wert; s.wert = function (i, f) { const r = alt.call(this, i, f), b = this.bogen[i], [ab, n] = this.l[i]; if (!b || f >= ab + n) return r; const u = klemm((f - ab) / n); return [r[0], r[1] - b * 4 * u * (1 - u), r[2]]; }; s.fahre = function (ab, n, z, { hoch = 0, k = weich } = {}) { this.setze(ab, n, z, k); if (hoch) this.bogen[this.l.length - 1] = hoch; return this; }; return s; }
    const wertVon = (d, f) => { const o = {}; for (const n in d.werte) o[n] = d.werte[n].bei(f); return o; };
    const angabe = (d, f) => ({ ...d.q, ...wertVon(d, f), f, stufe: d.stufe });
    const hoehe = (d, f) => (d.R.hoch ? d.R.hoch(angabe(d, f)) : d.R.h) * d.k, breite = (d, f) => (d.R.breit ? d.R.breit(angabe(d, f)) : d.R.b) * d.k;
    const lage = (d, f) => { const [x, y, w = 0] = d.ort.bei(f); let v = w; for (const [ab, n, a, t] of d.wackel) if (f >= ab && f < ab + n) v += a * (1 - (f - ab) / n) * Math.sin((f - ab) * t); return [x, y, v]; };
    /* Punkt auf dem Ding (Maß des Requisits) im Bild */
    const punkt = (d, p, f) => { const [x, y, w] = lage(d, f), m = d.k * d.mass.bei(f), s = Math.cos(Math.PI * d.wende.bei(f)), q = dreh([p[0] * m * (d.R.spiegelt || Math.abs(d.wende.bei(f) % 1) > 0.001 ? s : 1), p[1] * m], w); return [x + q[0], y + q[1]]; };
    const obenauf = (t, f) => (t.R.auf && !t.R.hoch ? t.R.auf[0] * t.k : -hoehe(t, f));
    const auf = (d, t, x) => { const dx = x === undefined ? 0 : x - lage(t, 0)[0]; return f => { const [X, Y, w] = lage(t, f); return [X + dx, Y + obenauf(t, f), w]; }; };
    const hinein = (d, t) => { if (!t.R.in) melde(`In „${t.id}“ passt nichts hinein`); const b = t.R.in || [0, 0], nr = t.drin = (t.drin ?? -1) + 1, v = nr ? (nr % 2 ? 1 : -1) * Math.min((b[1] * t.k - breite(d, 0)) / 2, 26 * t.k) * (nr > 2 ? 0.5 : 1) : 0; return f => { const [X, Y, w] = lage(t, f), q = dreh([Math.sign(v) * Math.max(Math.abs(v), 0), b[0] * t.k], w); return [X + q[0], Y + q[1], w]; }; };
    /* Was in einem Behälter steckt, wird erst über den Rand gehoben, ehe es vor ihm liegt; gibt die Dauer zurück */
    const heraus = (d, ab) => { const w = woBei(d, 1e6), t = w.art === "in" ? dinge[w.id] : null; if (!t) return 0; const [x, y, v] = lage(d, 1e6), rand = lage(t, 1e6)[1] - hoehe(t, 1e6) - 8; d.ort.fahre(ab, 11, [x, Math.min(y, rand), v]); return 11; };
    /* Durch eine Tür: null vor ihr, die Kennung der Tür in der Öffnung, „weg“ dahinter */
    const tuerStand = (p, f) => { if (p.durch && p.erstDurch && f < p.durch[0][0]) return "weg"; let r = null; for (const [ab, w] of p.durch || []) if (f >= ab) r = w; return r; }; let figur;
    const tuerFuer = (a, id, breit) => { const T = ding(a, a.durch, "durch"); if (!T) return null; if (!T.R.spalt) { melde(`Durch „${T.id}“ geht niemand`); return null; } const [X, Y] = lage(T, 1e6), S = T.R.spalt.map(v => v * T.k); if (breit > S[2]) melde(`„${id}“ passt nicht durch „${T.id}“: Tür größer oder Ding kleiner`); return { id: T.id, x: X + S[0] + S[2] / 2, y: Y, halb: S[2] / 2, S }; };
    const woBei = (d, f) => { let r = d.wo[0][1]; for (const [ab, w] of d.wo) if (f >= ab) r = w; return r; };
    const da = (d, f) => { let r = d.da; for (const [ab, w] of d.sicht || []) if (f >= ab) r = w; return r; };
    function male(d, f) {
      if (!da(d, f)) return "";
      const [x, y, w] = lage(d, f), m = d.mass.bei(f), u = d.wende.bei(f), kipp = Math.cos(Math.PI * u), hinten = kipp < 0, innen = reihe.filter(e => e.R && woBei(e, f).art === "in" && woBei(e, f).id === d.id).map(e => male(e, f)).join("") + (d.R.spalt ? reihe.filter(e => e.grund && tuerStand(e, f) === d.id).map(e => figur(e)).join("") : "");
      if (m < 0.03) return "";
      const z = requisitStift(d.k * m, { nah, gruen: stueck.gruen === d.id, name: d.id, melde: m > 0.97 ? melde : undefined }), svg = d.R.zeichne(z, { ...angabe(d, f), hinten, gruen: stueck.gruen === d.id });
      let schrift = ""; if (!hinten) for (const s of d.schrift) schrift += schreibzug(s, f, z);
      const [h, v] = Array.isArray(svg) ? svg : ["", svg], sx = Math.max(Math.abs(kipp), 0.02) * (hinten && d.R.spiegelt ? -1 : 1), riss = d.riss && f >= d.riss[0] ? d.riss : null, tr = `translate(${r1(x)} ${r1(y)})${w ? ` rotate(${r1(w)})` : ""}${sx < 0.999 ? ` scale(${Math.round(sx * 1e3) / 1e3} 1)` : ""}`;
      if (riss) return zerrissen(d, f, v + schrift, x, y);
      if (!innen) return `<g transform="${tr}">${h}${v}${schrift}</g>`;
      const s = d.R.spalt?.map(v => v * d.k), blende = s ? `<svg x="${r1(x + s[0])}" y="${r1(y + s[1])}" width="${r1(s[2])}" height="${r1(s[3])}" viewBox="${r1(x + s[0])} ${r1(y + s[1])} ${r1(s[2])} ${r1(s[3])}">${innen}</svg>` : innen;   // hinter einer Tür endet alles am Rahmen
      return (h ? `<g transform="${tr}">${h}</g>` : "") + blende + `<g transform="${tr}">${v}${schrift}</g>`;
    }
    /* In zwei Hälften mit gezackter Kante, jede folgt ihrer Hand */
    function zerrissen(d, f, svg, x, y) {
      const u = weich((f - d.riss[0]) / d.riss[1]), b = breite(d, f) / 2 + 20, h = hoehe(d, f), zack = []; for (let i = 0; i <= 8; i++) zack.push([(i % 2 ? 9 : -9) + 8 * (zufall(i + 3) - 0.5), -h - 10 + (h + 20) * i / 8]);
      const kante = zack.map(p => p.map(r1).join(",")).join(" "), id = `riss-${stueck.kennung ?? "h"}${d.id.replace(/\W/g, "")}-${Math.round(f)}`;
      return [-1, 1].map(s => `<g transform="translate(${r1(x + s * u * 90)} ${r1(y + 14 * u)}) rotate(${r1(s * 7 * u)})"><clipPath id="${id}${s > 0 ? "r" : "l"}"><polygon points="${kante} ${r1(s * b)},10 ${r1(s * b)},${r1(-h - 10)}"/></clipPath><g clip-path="url(#${id}${s > 0 ? "r" : "l"})">${svg}<polyline points="${kante}" fill="none" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/></g></g>`).join("");
    }

    /* ---- Schreiben: Text oder Zeichen, Zug um Zug ------------------------ */
    const feldVon = d => d.R.schrift || [0, -d.R.h / 2, d.R.b * 0.8, d.R.h * 0.7];
    const ZEICHEN = { haken: (b, h) => [[[-0.3, 0.02], [-0.08, 0.3], [0.36, -0.34]]], kreuz: () => [[[-0.3, -0.3], [0.3, 0.3]], [[0.3, -0.3], [-0.3, 0.3]]], linie: () => [[[-0.48, 0], [0.48, 0]]], strich: () => [[[-0.48, 0.06], [0.48, -0.06]]], pfeil: () => [[[-0.45, 0], [0.42, 0]], [[0.2, -0.2], [0.44, 0], [0.2, 0.2]]], fragezeichen: () => [bogen(-0.02, -0.18, 0.17, -170, 90), [[0, 0], [0, 0.16]], [[0, 0.32], [0.01, 0.33]]], kreis: () => [bogen(0, 0, 0.44, -100, 275)], unterstrich: () => [[[-0.48, 0.46], [0.48, 0.42]]] };
    function bogen(x, y, r, von, bis) { const l = []; for (let i = 0; i <= 18; i++) { const a = (von + (bis - von) * i / 18) * RAD; l.push([x + r * Math.cos(a), y + r * Math.sin(a)]); } return l; }
    /* Züge in Bildpunkten um den Fußpunkt, dazu die Länge bis zum Ende jedes Zugs (Wege in der Luft zählen ein Drittel) */
    function zuege(s, k) {
      if (s.zuege && s.k === k) return s.zuege;
      const [x, y, b, h] = s.feld.map(v => v * k), ratio = ["kreis", "linie", "strich", "unterstrich", "pfeil"].includes(s.zeichen) ? [b, h] : [Math.min(b, h), Math.min(b, h)], l = (ZEICHEN[s.zeichen] || ZEICHEN.linie)(b, h).map(z => z.map(p => [x + p[0] * ratio[0], y + p[1] * ratio[1]]));
      let g = 0; const aus = l.map((z, i) => { if (i) g += weite(l[i - 1][l[i - 1].length - 1], z[0]) / 3; const von = g; const st = z.map((p, j) => { if (j) g += weite(z[j - 1], p); return g; }); return { p: z, st, von, bis: g }; });
      s.k = k; return s.zuege = { l: aus, lang: g };
    }
    function schreibzug(s, f, z) {
      const u = klemm((f - s.ab) / s.n), k = z.k, w = s.dick ?? (nah ? 11 : 7), farbe = s.gruen ? GRUEN : INK; if (f < s.ab) return "";
      if (s.stempel) { const [x, y, b, h] = s.feld; return z.gruppe(z.kiste(-b / 2, -h / 2, b, h, "none", w * 0.8) + z.text(s.text, 0, 0, b * 0.86, h * 0.72), { x, y, dreh: -7 }); }
      if (s.zeichen) {
        const Z = zuege(s, k), bis = u * Z.lang; let d = "";
        for (const q of Z.l) { if (bis <= q.von) break; d += `M${r1(q.p[0][0])},${r1(q.p[0][1])}`; for (let j = 1; j < q.p.length; j++) { const t = klemm((bis - q.st[j - 1]) / (q.st[j] - q.st[j - 1] || 1)); d += `L${r1(misch(q.p[j - 1][0], q.p[j][0], t))},${r1(misch(q.p[j - 1][1], q.p[j][1], t))}`; if (t < 1) break; } }
        return (s.gruen ? `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 10}" stroke-linecap="round" stroke-linejoin="round"/>` : "") + `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      const T = zeilen(s, k), m = T.zeilen.length, voll = z.text(s.text, s.feld[0], s.feld[1], s.feld[2], s.feld[3], { art: s.art ?? "zilla", links: s.links }); if (u >= 1) return voll;
      const id = `schrift-${s.nr}-${Math.round(f)}`, jetzt = u * T.lang; let r = "";
      T.l.forEach((q, i) => { const v = klemm((jetzt - q.von) / q.b); if (v > 0) r += `<rect x="${r1(q.x - 6)}" y="${r1(q.y - T.gr * 0.98)}" width="${r1(q.b * v + 6)}" height="${r1(T.gr * 1.3)}"/>`; });
      return r && `<clipPath id="${id}">${r}</clipPath><g clip-path="url(#${id})">${voll}</g>`;
    }
    function zeilen(s, k) {
      if (s.T && s.k === k) return s.T;
      const [x, y, b, h] = s.feld.map(v => v * k), { gr, zeilen } = requisitStift.satz(s.text, b, h, s.art === "mono" ? "mono" : "zilla", 1e3 * k), y0 = y - (zeilen.length - 1) * gr * 0.56 + gr * 0.34; let g = 0;
      const l = zeilen.map((t, i) => { const lang = requisitStift.lang(t, s.art === "mono" ? "mono" : "zilla") * gr, q = { x: s.links ? x - b / 2 : x - lang / 2, y: y0 + i * gr * 1.12, b: lang, von: g }; g += lang + (i < zeilen.length - 1 ? gr * 1.4 : 0); return q; });
      s.k = k; return s.T = { zeilen, gr, l, lang: g };
    }
    /* Wo die Spitze des Stifts steht, im Bild */
    function spitze(d, s, f) {
      const k = d.k, u = klemm((f - s.ab) / s.n); let p;
      if (s.zeichen) { const Z = zuege(s, k), bis = u * Z.lang; let q = Z.l[0], vor = null; for (const e of Z.l) { if (bis < e.von) break; vor = q; q = e; } if (bis > q.bis) { const n = Z.l[Z.l.indexOf(q) + 1], t = n ? klemm((bis - q.bis) / (n.von - q.bis || 1)) : 0; p = n ? misch(q.p[q.p.length - 1], n.p[0], t) : q.p[q.p.length - 1]; } else { let j = 1; while (j < q.p.length - 1 && bis > q.st[j]) j++; p = misch(q.p[j - 1], q.p[j], klemm((bis - q.st[j - 1]) / (q.st[j] - q.st[j - 1] || 1))); } }
      else { const T = zeilen(s, k), jetzt = u * T.lang; let i = T.l.length - 1; while (i && jetzt < T.l[i].von) i--; const q = T.l[i], v = (jetzt - q.von) / q.b, n = T.l[i + 1]; p = v > 1 && n ? misch([q.x + q.b, q.y], [n.x, n.y], klemm((jetzt - q.von - q.b) / (n.von - q.von - q.b))) : [q.x + q.b * klemm(v), q.y - T.gr * (0.3 + 0.28 * Math.sin(jetzt / T.gr * 5.2)) * (u > 0 && u < 1 ? 1 : 0.6)]; }
      return punkt(d, [p[0] / k, p[1] / k], f);
    }

    /* ---- Figuren --------------------------------------------------------- */
    function rufe(q) {
      const id = q.id; if (!id || figuren[id]) melde(id ? `Zwei Figuren heißen „${id}“` : "Eine Figur braucht eine id"); if (dinge[id]) melde(`Eine Figur und ein Ding heißen beide „${id}“`);
      const BLICK = { vorn: 0, rechts: 90, hinten: 180, links: 270 }, blick = typeof q.blick === "number" ? q.blick : BLICK[q.blick ?? "vorn"] ?? 0, von = q.x === "links" ? -170 : q.x === "rechts" ? 2090 : q.x ?? 960;
      const p = figuren[id] = { id, q, g: q.g ?? G, wer: q.aussehen ? q.aussehen.join("+") : q.wer ?? "", saat: Object.keys(figuren).length + 2, x: von, y: q.y ?? GRUND, blick, grund: [], bueck: new Spur([0, 0]), lehnt: new Spur(0), neigt: new Spur(0), seh: new Spur([0, 0]), miene: [[-1e9, q.miene ?? "freundlich"]], blasen: [], frei: 0, hat: null, arme: [armSpur(), armSpur()], traeger: [], dick: 0 };
      if (q.collage) alsCollage(p, q); p.hoch ??= 95 * p.g;
      if (q.steht !== undefined) { const d = dinge[q.steht]; if (!d) melde(`„${id}“ steht auf „${q.steht}“, das kommt nicht vor`); else { const [x, y] = tritt(d, q.stufe, 0, q.x); p.x = x; p.y = y; p.traeger.push({ ab: -1e9, d, stufe: q.stufe, y }); if (y - p.hoch < 0) melde(`„${id}“ stößt auf „${d.id}“ oben an den Bildrand: groesse kleiner wählen oder weniger hoch stehen`); } }
      const S0 = steht(p, p.x, blick); p.grund.push({ ab: -1e9, pose: () => S0 });
      if (q.haelt) { const d = dinge[q.haelt]; if (!d) melde(`„${id}“ hält „${q.haelt}“, das kommt nicht vor`); else { p.hat = d; p.armHat = nahe(seiteVon(blick)); d.ort = ortSpur(traegt(p, d)); d.wo.push([-1e9, { art: "hand", id }]); fasst(p, d, -1e9, 0); } }
      reihe.push(p); return p;
    }
    /* Collagefigur: Maßstab wie die Hausfigur (g), Schritt nach der Länge ihrer Beine; dick: um wie viel der Bauch weiter vorsteht */
    function alsCollage(p, q) {
      const M = COLLAGE.masse(q.collage), m = 95 * p.g / 640, g = M.schulter * m / 60, c = COLLAGE.stil(q.collage), bein = M.bein * m / (24.1 * g) * (c.rock || /kaiser|ball/.test(c.rumpf) ? 0.72 : 1);
      return Object.assign(p, { C: { wer: q.collage, m, M, stufe: COLLAGE.stufe(m * (c.gesamt || 1)) }, wer: "", g, hoch: M.hoch * m, dick: Math.max(0, M.bauch * m / g - 13), schritt: 22 * klemm(bein, 0.34, 1.35), takt: Math.max(6, Math.round(11 * Math.sqrt(klemm(bein, 0.3, 1.6)) / 3) * 3) });
    }
    /* Wo eine Figur auf einem Ding steht: auf einer Stufe der Treppe (ab 1 gezählt), auf einem Platz des Siegertreppchens (ab links, ohne Angabe der mittlere), sonst mitten auf der Oberkante */
    const platz = (D, s) => klemm(s ?? Math.ceil(D.R.stand.length / 2), 1, D.R.stand.length);
    function tritt(d, stufe, f, x) {
      const [X, Y] = lage(d, f); if (d.R.sprossen) { const q = d.R.sprossen[klemm(stufe ?? 3, 1, d.R.sprossen.length) - 1]; return [X + q[0] * d.k * (d.q.spiegel ? -1 : 1), Y + q[1] * d.k]; } if (d.R.stand) { const s = d.R.stand[platz(d, stufe) - 1]; return [X + s[0] * d.k, Y + s[1] * d.k]; } if (!d.R.stufen) return [x ?? X, Y + obenauf(d, f)];
      const n = d.q.n || (d.q.stufen ? d.q.stufen.length : 5), i = klemm(stufe ?? n, 1, n); return [X + (-d.R.b / 2 + d.R.b / n * (i - 0.5)) * d.k, Y - d.R.h / n * i * d.k];
    }
    const steht = (p, x, blick) => ({ x, y: p.y, g: p.g, blick, beine: MENSCH.stand(x, p.y, blick, p.g), arme: Math.abs(Math.sin(blick * RAD)) > 0.5 ? [{ winkel: [4, 14] }, { winkel: [-3, 12] }] : [{ winkel: [9, 6] }, { winkel: [9, 6] }] });
    function armSpur() { const s = new Spur(null); s.mischt = (a, b, u) => ({ von: a || {}, nach: b || {}, t: u }); return s; }
    const merke = new Map();
    /* Körper ohne eigene Arme: Ort, Blick, Beine, Rumpf */
    function koerper(p, f) {
      const s = p.id + "/" + f; if (merke.has(s)) return merke.get(s);
      let i = p.grund.length - 1; while (i && f < p.grund[i].ab) i--;
      const K = p.grund[i].pose(f), [t, knie_] = p.bueck.bei(f), knie = K.fest ? 0 : knie_, l = p.lehnt.bei(f), n = p.neigt.bei(f), B = t > 0.01 ? { ...MENSCH.beuge(1, t), ...(K.fest ? { huefte: [0, 0] } : {}) } : { kopf: { neig: 0 }, kruemme: 0, lehne: 0, huefte: [0, 0] };
      const f_ = Math.sin(K.blick * RAD) < -0.01 ? -1 : 1, seit = Math.abs(Math.sin(K.blick * RAD)), r = { ...K, vor: seit < 0.5 ? klemm(t * 0.8) : 0, kruemme: (K.kruemme || 0) + (seit < 0.5 ? 0 : B.kruemme), lehne: (K.lehne || 0) + (seit < 0.5 ? 0 : B.lehne) + l, huefte: [(K.huefte?.[0] || 0) + B.huefte[0] * f_ * seit, (K.huefte?.[1] || 0) + B.huefte[1] + knie], kopf: { neig: (K.kopf?.neig || 0) + B.kopf.neig * (seit < 0.5 ? 0 : 1) + n, dx: K.kopf?.dx, dy: K.kopf?.dy } };
      /* Hebt oder senkt sich, worauf die Figur steht, fährt sie mit */
      let j = p.traeger.length - 1; while (j >= 0 && f < p.traeger[j].ab) j--;
      const T = p.traeger[j]; if (T?.d) { const dy = tritt(T.d, T.stufe, f)[1] - T.y; if (Math.abs(dy) > 0.5) { r.y += dy; r.beine = r.beine.map(b => b.fuss ? { ...b, fuss: [b.fuss[0], b.fuss[1] + dy] } : b); if (r.sitz) r.sitz = [r.sitz[0], r.sitz[1] + dy]; } }
      if (merke.size > 400) merke.clear(); merke.set(s, r); return r;
    }
    const seiteVon = blick => { const s = Math.sin(blick * RAD); return Math.abs(s) > 0.5 ? Math.sign(s) : 0; }, nahe = s => s < 0 ? 1 : 0;
    /* Wo ein Ding in den Händen liegt: Fußpunkt aus dem Körper. Quer zum Blick wandert es von vor dem Bauch neben die Figur */
    function traegt(p, d, wie = d.art) {
      const arm = p.hat === d ? p.armHat : nahe(seiteVon(p.blick));   // von vorn liegt es auf der Seite des Arms, der es hält
      return f => {
        const K = koerper(p, f), g = p.g, s = Math.sin(K.blick * RAD), auf_ = (arm ? 1 : -1) * (Math.cos(K.blick * RAD) < 0 ? -1 : 1) * (1 - Math.abs(s)), b = breite(d, f) / g, h = hoehe(d, f) / g, an = (d.R.an || [0, -d.R.h / 2]).map(v => v * d.k / g), t = dinge[p.q.hinter], kante = t ? (K.y - lage(t, f)[1] - obenauf(t, f)) / g + 1 : 0, yy = u => K.y + (K.huefte[1] - u) * g, xx = u => K.x + (u + s * p.dick) * g;
        if (wie === "henkel") return [xx(s * 3 + auf_ * 20) - an[0] * g * 1, yy(Math.max(26, -an[1] + 1.5) + an[1]), 0];
        if (wie === "stiel") return [xx(s * 21 + auf_ * 17 - an[0]), yy(43 + an[1]), 0];
        if (wie === "hoch") return [xx(s * 20 - an[0]), yy(70 + an[1]), 0];
        if (wie === "arm") return [xx(s * 2), yy(31), 0];
        if (wie === "vor") return [xx(0), yy(Math.max(24, kante + 3, 62 - h)), 0];
        return [xx(s * (12 + b / 2)), yy(Math.max(kante, klemm(41 - h / 2, 23, 40))), 0];
      };
    }
    /* Wo eine Hand das Ding fasst; gilt vom Greifen bis zum Loslassen in jedem Bild */
    function griffAn(p, d, i, f, wie = d.art) {
      const K = koerper(p, f), s = seiteVon(K.blick), g = p.g, b = breite(d, f), h = hoehe(d, f), [x, y] = lage(d, f), nah_ = nahe(s) === i, wort = d.R.duenn && (d.q.text || d.q.rueck) && b < 46 * g && h < 24 * g;   // ein Wort bleibt lesbar: die Hände fassen die Unterkante
      if (["stiel", "henkel", "hoch"].includes(wie)) { const P = punkt(d, d.R.an || [0, -d.R.h / 2], f); return { zu: wie === "hoch" && !nah_ ? [P[0], P[1] - 9 * g] : P, hand: "faust", haelt: wie === "stiel" && !s ? true : undefined }; }
      if (wie === "arm") return { zu: [x + s * 4 * g, y - 1.5 * g], hand: "offen" };
      if (!s) { const v = Math.cos(K.blick * RAD) < 0 ? -1 : 1; return { zu: [x + (i ? 1 : -1) * v * Math.min(b / 2 + (wort ? -2 : -1.2) * g, 24 * g), wort ? y + 1.4 * g : y - Math.min(h * 0.4, 12 * g)], hand: "locker", haelt: true }; }
      const kante = x - s * b / 2, tief = d.R.duenn ? Math.min(h * 0.3, 7 * g) : 2.5 * g;
      return nah_ ? { zu: [kante + s * Math.min((d.R.duenn ? 4 : 5) * g, b * 0.6), wort ? y + 1.4 * g : y - tief], hand: "locker" } : { zu: [kante + s * Math.min(b * 0.8, 14 * g), y - (d.R.duenn ? 3 * g : 1.5 * g)], hand: "locker", lage: "hinten" };
    }
    const beideHaende = wie => !["stiel", "henkel", "arm"].includes(wie);
    function fasst(p, d, ab, n, wie = d.art) { p.armHat = nahe(seiteVon(p.blick)); const s0 = f => nahe(seiteVon(koerper(p, f).blick)); for (const i of [0, 1]) if (beideHaende(wie) || i === s0(ab + n)) p.arme[i].setze(ab, n, f => griffAn(p, d, i, f, wie)); }
    const laesst = (p, ab, n = 11) => { for (const a of p.arme) if (a.l.length > 1 && a.l[a.l.length - 1][2](ab) !== null) a.setze(ab, n, () => null); };
    /* Wie tief sich die Figur bücken muss, damit ihre Hände hinreichen: [Tiefe, Knie] */
    function tiefe(p, x, blick, ziele) {
      if (p.sitzt && p.sitzt.art !== "kniet") return { t: [0, 0] }; const K = p.sitzt ? p.sitzt.sitzt(1) : steht(p, x, blick), fest = !!p.sitzt, prof = seiteVon(blick); let best = [0, 0], rest = 1e9;
      for (const [t, knie] of [[0, 0], [0.15, 0], [0.3, 0], [0.45, 1], [0.6, 2], [0.75, 3], [0.9, 4], [1.05, 5], [1.15, 7], [1.2, 9]]) {
        const B = MENSCH.beuge(1, t), F = prof || 1, q = MENSCH.stelle({ ...K, ...(prof ? B : { vor: klemm(t * 0.8), kopf: {} }), ...(fest ? { lehne: (K.lehne || 0) + (prof ? B.lehne : 0) } : { huefte: [prof ? B.huefte[0] * F : 0, B.huefte[1] + knie] }), arme: ziele }).fehlt;
        if (q < rest - 0.05) { rest = q; best = [t, knie]; } if (q <= 0.5) break;
      }
      return rest > 6 ? { t: best, zuWeit: rest } : { t: best };
    }
    /* Arme, die nichts halten */
    const freieArme = p => !p.hat ? [0, 1] : beideHaende(p.hat.art) ? [] : [1 - p.armHat];
    /* Eine Haltung (kniet, liegt, lehnt): u = 0 steht die Figur in A, u = 1 hat sie die Haltung. Was im Gehen oder Drehen folgt, richtet sie vorher auf */
    function nimmtEin(p, ab, n, art, sitzt, mehr = {}) { const A = sitzt(0); p.grund.push({ ab, pose: f => sitzt(gerade((f - ab) / n)) }); p.sitzt = { A, sitzt, xs: p.x, blick: p.blick, art, n, ...mehr }; return ab + n; }
    function hoch(p, ab) {
      const S = p.sitzt; if (!S?.art) return ab; if (S.art === "leiter") { melde(`„${p.id}“ steht auf der Leiter und muss erst herunter: „steigt“ ohne auf`); return ab; }
      if (!p.hat) laesst(p, ab, 9); p.bueck.setze(ab, 9, [0, 0]); p.neigt.setze(ab, 9, 0); p.grund.push({ ab, pose: f => S.sitzt(1 - gerade((f - ab) / S.n)) }); p.sitzt = null; p.x = S.xs; p.blick = S.blick; return ab + S.n;
    }
    /* Gehen und Drehen; geben das Bild zurück, in dem die Figur steht */
    function dreht(p, ab, blick, n = 12) {
      const a = p.blick; ab = hoch(p, ab); if (Math.abs(((blick - a + 540) % 360) - 180) < 8) return ab; p.sitzt = null; const x = p.x, A = steht(p, x, a), B = steht(p, x, blick);
      p.grund.push({ ab, pose: f => f >= ab + n ? B : MENSCH.wechsel(A, B, klemm((f - ab) / n)) }); p.blick = blick; return ab + n;
    }
    const TAKT = 11, SCHRITT = 22;
    const dauerWeg = (p, x) => MENSCH.gang(0, { von: p.x, bis: x, y: p.y, g: p.g, takt: p.takt ?? TAKT, schritt: p.schritt ?? SCHRITT }).dauer;
    function geht(p, ab, x, { takt = p.takt ?? TAKT, schritt = p.schritt ?? SCHRITT, blick, lauf } = {}) {
      ab = hoch(p, ab); if (Math.abs(x - p.x) < 2.5 * p.g) return ab; p.sitzt = null;
      const oben = p.traeger[p.traeger.length - 1]?.d; if (oben && Math.abs(x - lage(oben, 1e6)[0]) > breite(oben, 0) / 2) melde(`„${p.id}“ steht auf „${oben.id}“ und muss erst herunter: „steigt“ ohne auf`);
      const von = p.x, w = { von, bis: x, y: p.y, g: p.g, ab, takt: lauf ? 8 : takt, schritt: lauf ? 32 : schritt, blick, lauf }, n = Math.ceil(MENSCH.gang(ab, w).dauer), A = steht(p, von, p.blick), ziel = blick ?? (x > von ? 90 : 270), E = steht(p, x, ziel);
      p.grund.push({ ab, pose: f => f >= ab + n ? E : MENSCH.antritt(A, MENSCH.gang(f, w), f - ab) }); p.x = x; p.blick = ziel; return ab + n;
    }
    /* Hingehen, damit bei „soll“ gehandelt wird: Der Weg liegt davor, wenn die Figur frei ist */
    function hin(p, t, x, blick, wunsch) {
      if (p.sitzt) { if (p.sitzt.art !== "liegt" && Math.abs(x - p.x) <= 34 * p.g) return Math.max(p.frei, wunsch ?? t); if (p.sitzt.art) { t = hoch(p, Math.max(p.frei, t)); p.frei = Math.max(p.frei, t); } p.sitzt = null; }   // was in Reichweite liegt, geschieht im Sitzen
      const weit = Math.abs(x - p.x) >= 2.5 * p.g, richtung = x > p.x ? 90 : 270, n = (weit ? Math.ceil(dauerWeg(p, x)) : 0) + (blick !== undefined && Math.abs((((weit ? richtung : p.blick) - blick + 540) % 360) - 180) >= 8 ? 12 : 0);
      let ab = Math.max(p.frei, wunsch !== undefined ? wunsch - n : t); ab = geht(p, ab, x); if (blick !== undefined) ab = dreht(p, ab, blick); return Math.max(ab, wunsch ?? ab);
    }
    const imTakt = (ab, off, frueh = 0) => { let best = ab, w = 99; for (const v of viertel) { const d = v - off - ab; if (d >= -frueh && d <= 11 && Math.abs(d) < w) { w = Math.abs(d); best = ab + d; } } return Math.round(best); };
    const schaut = (p, ab, z) => p.seh.setze(ab, 6, z ? f => { const [x, y] = z(f), K = koerper(p, f), g = p.g; return [klemm((x - K.x) / (26 * g), -1, 1), klemm((y - (K.y - 80 * g)) / (26 * g), -1, 1)]; } : () => [0, 0]);
    const mitteVonDing = d => f => { const [x, y] = lage(d, f); return [x, y - hoehe(d, f) / 2]; };
    /* Collage: Das Papier hat nur eine Ansicht. Wer nach vorn oder hinten sieht, behält die Seite, die zuletzt galt; sonst blickt er zur Bildmitte */
    function seiteCollage(p, f) {
      const k = "s/" + p.id + "/" + f; if (merke.has(k)) return merke.get(k);
      let i = p.grund.length - 1, r = 0; while (i && f < p.grund[i].ab) i--;
      for (let g = f; i >= 0 && !r; g = p.grund[i]?.ab ?? 0, i--) for (const h of [g, Math.max(g - 6, p.grund[i].ab), p.grund[i].ab]) { const s = Math.sin(p.grund[i].pose(Math.max(h, -1e6)).blick * RAD); if (!r && Math.abs(s) > 0.35) r = Math.sign(s); }
      r ||= p.grund[0].pose(0).x > 960 ? -1 : 1; merke.set(k, r); return r;
    }
    /* Collage: Wer ein Ding anfasst, das nicht an ihm hängt, bewegt sich fließend, sonst löst sich die Hand beim Lagewechsel vom Griff */
    const fasstAn = (p, f) => !reihe.some(d => d.R && woBei(d, f).art === "hand" && woBei(d, f).id === p.id) && p.arme.some(a => COLLAGE.festheit(a.bei(f)) > 0.4);
    function stelleFigur(p, f, F = f) {
      const K = koerper(p, f), s = seiteVon(K.blick); let m = p.miene[0][1]; for (const [ab, n] of p.miene) if (f >= ab) m = n;
      const arme = p.arme.map((a, i) => { const r = (q) => q === null || q === undefined ? K.arme?.[i] || {} : q.von || q.nach ? { ...q, von: r(leer(q.von)), nach: r(leer(q.nach)) } : q, leer = q => q && Object.keys(q).length ? q : null; return r(a.bei(f)); });
      const hat = reihe.filter(d => d.R && woBei(d, F).art === "hand" && woBei(d, F).id === p.id), P = { ...K, wer: p.wer, arme, seh: p.seh.bei(f), lid: MENSCH.lid(f, p.saat), brauen: undefined, augen: "punkt", ...(typeof m === "string" ? MIENEN[m] : m), strich: 5, ding: hat.map(d => male(d, f)).join("") };
      if (p.C) {   // alle drei Bilder eine neue Lage; beim Umdrehen wird das Papier schmal
        const seite = seiteCollage(p, f), wendet = f > 2 && (seite !== seiteCollage(p, f + 3) || seite !== seiteCollage(p, f - 3)), einarmig = hat.length && !beideHaende(hat[0].art);
        return COLLAGE.figur({ P: { ...P, ding: "" }, S: MENSCH.stelle({ ...P, ding: "" }), wer: p.C.wer, m: p.C.m, seite, f, schmal: wendet ? 0.5 : 1, saat: p.saat, hebt: p.q.hinter ? 14 : 0, haelt: !!hat.length, ding: P.ding, fernVorn: !!hat.length && (einarmig ? p.armHat !== nahe(seite) : !s), redet: p.blasen.some(b => b.art === "sagt" && F >= b.ab + 3 && F < b.ab + Math.max(26, 3 * b.text.length)) });
      }
      if (!s && Math.cos(K.blick * RAD) < 0) { P.hinten = P.ding; P.ding = ""; }
      return MENSCH.stelle(P);
    }
    /* Wer liegt, ist im Ganzen gekippt: um einen Punkt an der Hüfte */
    const gekippt = (S, k) => !k ? S : { ...S, svg: `<g transform="rotate(${r1(k[0])} ${r1(k[1][0])} ${r1(k[1][1])})">${S.svg}</g>`, kopf: (q => [k[1][0] + q[0], k[1][1] + q[1]])(dreh([S.kopf[0] - k[1][0], S.kopf[1] - k[1][1]], k[0])) };
    /* Blase: rund wie die Figur; wer spricht, hat ein Oval mit Zipfel, wer denkt, eine Wolke auf zwei Kreisen (FIGUR.md) */
    function blase(p, b, f, S) {
      const u = f < b.ab + 12 ? haus((f - b.ab) / 12) : f > b.bis - 8 ? 1 - weich((f - b.bis + 8) / 8) : 1; if (f < b.ab || f >= b.bis || u < 0.03) return "";
      const g = p.g, [kx, ky] = S.kopf, r = seiteVon(koerper(p, f).blick), s = b.seite ?? (r || (kx > 960 ? -1 : 1)), zeichen = ["?", "!", "…", "✓", "✗"].includes(b.text), T = zeichen ? { gr: 74, zeilen: [b.text] } : { gr: 40, zeilen: umbruch(b.text) }, tb = Math.max(...T.zeilen.map(z => requisitStift.lang(z, "zilla"))) * T.gr, th = T.zeilen.length * T.gr * 1.1, B = Math.max(tb / 2 + 38, 74), H_ = Math.max(th / 2 + 26, 58), fuss = [kx + s * (S.rand ?? 13 * g), ky - (S.rand ? S.rand * 0.62 : 8 * g)], M = [fuss[0] + s * (B * 0.72 + 14), fuss[1] - H_ - 34];
      M[0] = klemm(M[0], B + 30, W - B - 30); M[1] = Math.max(M[1], H_ + 30);
      const oval = []; for (let i = 0; i < 72; i++) { const a = i * 5 * RAD, e = v => Math.sign(v) * Math.abs(v) ** 0.8; oval.push([M[0] + B * e(Math.cos(a)), M[1] + H_ * e(Math.sin(a))]); }
      let form;
      if (b.art === "denkt") form = NATUR.wolke(M[0], M[1] + H_, B * 2.15, {}).replace(/scale/g, "scale") + `<circle cx="${r1(fuss[0] + s * 6)}" cy="${r1(fuss[1] + 2)}" r="8" fill="${WEISS}" stroke="${INK}" stroke-width="5"/><circle cx="${r1(fuss[0] + s * 26)}" cy="${r1(fuss[1] - 20)}" r="13" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>`;
      else { let j = 0, w = 1e9; oval.forEach((q, i) => { const d = weite(q, fuss); if (d < w) { w = d; j = i; } }); const l = [...oval.slice(j + 3), ...oval.slice(0, Math.max(j - 2, 0))]; if (j + 3 > 72) l.splice(0, j + 3 - 72); form = `<polygon points="${ecken([...l, fuss])}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; }
      const farbe = b.text === "✓" && stueck.gruen === "haken" ? GRUEN : INK, y0 = M[1] - (T.zeilen.length - 1) * T.gr * 0.55 + T.gr * 0.33, my = b.art === "denkt" ? H_ * 0.02 : 0;
      const innen = b.text === "✓" ? pfadZug(`M${M[0] - 28},${M[1] + 2}l20,20l36,-44`, 12, farbe) : b.text === "✗" ? pfadZug(`M${M[0] - 20},${M[1] - 20}l40,40m0,-40l-40,40`, 12) : b.text === "…" ? [-28, 0, 28].map(x => `<circle cx="${r1(M[0] + x)}" cy="${r1(M[1] + my)}" r="8"/>`).join("") : T.zeilen.map((z, i) => `<text x="${r1(M[0])}" y="${r1(y0 + my + i * T.gr * 1.1)}" ${requisitStift.schrift("zilla", T.gr, INK, "middle")}>${requisitStift.rein(z)}</text>`).join("");
      return `<g transform="translate(${r1(fuss[0] * (1 - u))} ${r1(fuss[1] * (1 - u))}) scale(${Math.round(u * 1e3) / 1e3})">${form}${innen}</g>`;
    }
    const pfadZug = (d, w, farbe = INK) => `<path d="${d}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const umbruch = t => { const w = t.split(" "); if (t.length <= 9 || w.length < 2) return [t]; let b = [t], m = t.length; for (let i = 1; i < w.length; i++) { const z = [w.slice(0, i).join(" "), w.slice(i).join(" ")], l = Math.max(z[0].length, z[1].length); if (l < m) { m = l; b = z; } } return b; };

    /* ---- Die große Hand -------------------------------------------------- */
    const VON = { rechts: { dreh: -62 }, links: { dreh: 62, links: true }, unten: { dreh: -10 }, oben: { dreh: 186, links: true } }, HG = stueck.hand ?? 0.66;
    const HALT = { karte: { haltung: "greift", ansicht: "flaeche", an: "daumen", vor: ["daumen"] }, stange: { haltung: "griff", ansicht: "flaeche", an: "griff", vor: [0, 1, 2, 3, "daumen"] }, auf: { haltung: "flach", ansicht: "ruecken", an: "mittelfinger", vor: [] }, spitz: { haltung: "zeigt", ansicht: "ruecken", an: "zeigefinger", vor: [] }, tippt: { haltung: "tippt", ansicht: "ruecken", an: "zeigefinger", vor: [] }, stift: { haltung: "stift", ansicht: "seite", an: "zeigefinger", vor: ["daumen"], stift: true } };
    function handVon(name) {
      if (haende[name]) return haende[name];
      const von = name.split("-")[1] || "rechts"; if (!VON[von]) melde(`„${name}“: Eine Hand kommt von rechts, links, unten oder oben (hand, hand-links, hand-unten, hand-oben)`);
      const h = haende[name] = { id: name, von, ...(VON[von] || VON.rechts), frei: 0, hat: null, l: [] }; return h;
    }
    /* so weit den Arm entlang, dass Hand und Ding aus dem Bild sind */
    const draussen = (h, x, y) => { const a = dreh([0, 1], h.dreh), R_ = 400, t = Math.min(a[0] > 0.05 ? (W + R_ - x) / a[0] : a[0] < -0.05 ? (-R_ - x) / a[0] : 1e9, a[1] > 0.05 ? (H + R_ - y) / a[1] : a[1] < -0.05 ? (-R_ - y) / a[1] : 1e9); return [x + a[0] * t, y + a[1] * t]; };
    /* Fasst ein Ding: am Stiel, am Henkel oder mit dem Daumen auf der Kante, an der der Arm liegt */
    function griff(h, d) {
      const st = ["stiel", "henkel", "hoch"].includes(d.art);
      return f => {
        if (st) { const P = punkt(d, d.R.an || [0, -d.R.h / 2], f); return { ...HALT.stange, x: P[0], y: P[1] }; }
        const b = breite(d, 0) / d.k, H_ = hoehe(d, 0) / d.k, e = 62 / d.k, q = h.von === "unten" ? [b * 0.16, -Math.min(e, H_ * 0.3)] : h.von === "oben" ? [b * 0.1, -H_ + Math.min(e, H_ * 0.3)] : [(h.von === "links" ? -1 : 1) * (b / 2 - Math.min(e, b * 0.3)), -H_ * 0.42], P = punkt(d, q, f); return { ...HALT.karte, x: P[0], y: P[1] };
      };
    }
    const handSetze = (h, ab, n, z, k = weich) => h.l.push({ ab, n, z: typeof z === "function" ? z : () => z, k });
    function handBei(h, f, i = h.l.length - 1) {
      while (i >= 0 && f < h.l[i].ab) i--; if (i < 0) return null; const s = h.l[i], Z = s.z(f); if (f >= s.ab + s.n || !i) return Z;
      let A = handBei(h, f, i - 1); if (!A || !Z) return Z || (s.n ? A : null); const u = s.k((f - s.ab) / s.n), nenn = q => typeof q.ansicht === "string" ? HAND.ANSICHTEN[q.ansicht] : q.ansicht;
      if (A.an !== Z.an) { const P = zeige(h, A).p[Z.an]; A = { ...A, an: Z.an, x: P[0], y: P[1] }; }
      return { ...(u < 0.5 ? A : Z), an: Z.an, x: misch(A.x, Z.x, u), y: misch(A.y, Z.y, u), schraeg: misch(A.schraeg || 0, Z.schraeg || 0, u), ...(A.spitze && Z.spitze ? { spitze: misch(A.spitze, Z.spitze, u) } : {}), form: (e => typeof e.haltung === "string" ? e.haltung : e.form)(u < 0.5 ? A : Z), haltung: A.haltung === Z.haltung ? Z.haltung : handMischen(A.haltung, Z.haltung, u), ansicht: A.ansicht === Z.ansicht ? Z.ansicht : misch(nenn(A), nenn(Z), u) };
    }
    const zeige = (h, q) => handZeichnen({ g: HG, dreh: h.dreh + (q.schraeg || 0), links: !!h.links, haltung: q.haltung, ansicht: q.ansicht, an: q.an, vor: q.vor, x: q.x, y: q.y, strich: 7, arm: 2600 });
    /* Der Stift liegt so in der Hand, dass seine Spitze an (x, y) steht */
    const STIFT = {}; function mitStift(h, x, y) { const s = STIFT[h.id] ??= (() => { const H_ = zeige(h, { ...HALT.stift, x: 0, y: 0 }).stift, w = H_.winkel * RAD, vor = 128 * HG / 0.62; return { dx: H_.x - vor * Math.cos(w), dy: H_.y - vor * Math.sin(w), w: H_.winkel }; })(); return { ...HALT.stift, x: x - s.dx, y: y - s.dy, spitze: [x, y], winkel: s.w }; }
    const zeichenstift = q => `<g transform="translate(${r1(q.spitze[0])} ${r1(q.spitze[1])}) rotate(${r1(q.winkel)}) scale(${r1(HG / 0.66 * 10) / 10})"><polygon points="0,0 58,-25 372,-25 372,25 58,25" fill="${stueck.gruen === "stift" ? GRUEN : WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="0,0 24,-10 24,10"/><path d="M58,-25V25" stroke="${INK}" stroke-width="5"/><rect x="336" y="-25" width="42" height="50" stroke="${INK}" stroke-width="6"/></g>`;
    /* Papierhand (Feld „papierhand“: Ärmel anzug, jeans oder pulli, COLLAGE.md): dieselben Wege, gezeichnet aus Fotoschnipseln. Sie liegt ganz über dem Ding. */
    const PAPIERFORM = { greift: "greift", griff: "greift", flach: "legt", zeigt: "zeigt", tippt: "zeigt", stift: "greift", offen: "offen" };
    const papierhand = (h, q) => COLLAGE.hand({ art: PAPIERFORM[q.form ?? q.haltung] ?? "legt", zu: q.stift && q.spitze ? [q.spitze[0] + 74 * Math.cos(q.winkel * RAD), q.spitze[1] + 74 * Math.sin(q.winkel * RAD)] : [q.x, q.y], dreh: 90 + (h.links ? -1 : 1) * (h.dreh + (q.schraeg || 0)), g: HG * 1.5, aermel: stueck.papierhand, seite: h.links ? 1 : -1 });
    /* Erst die Hände, die etwas fassen: Das Ding liegt zwischen Handfläche und Daumen. Darüber die Hände, die zeigen, tippen oder schreiben */
    function maleHaende(f) {
      const l = Object.values(haende).map(h => ({ h, q: handBei(h, f) })).filter(e => e.q).map(e => ({ ...e, H_: zeige(e.h, e.q) })), fasst_ = l.filter(e => e.q.vor.length && !e.q.stift), frei = l.filter(e => !fasst_.includes(e));
      const hat = reihe.filter(d => d.R && woBei(d, f).art === "hand" && haende[woBei(d, f).id]).map(d => male(d, f)).join("");
      if (stueck.papierhand) return hat + l.map(e => (e.q.spitze ? zeichenstift(e.q) : "") + papierhand(e.h, e.q)).join("");
      return fasst_.map(e => e.H_.ganz).join("") + hat + fasst_.map(e => e.H_.vorn).join("") + frei.map(e => e.H_.ganz + (e.q.spitze ? zeichenstift(e.q) + e.H_.vorn : "")).join("");
    }
    /* Hand kommt zu z, wenn sie nicht schon da ist; gibt das Bild zurück, in dem sie anliegt */
    function kommt(h, t, z, n = 14) { const ab = Math.max(t, h.frei); if (!h.l.length || h.l[h.l.length - 1].weg) { h.l.push({ ab, n: 0, z: f => { const q = z(f), [x, y] = draussen(h, q.x, q.y); return { ...q, x, y, ...(q.spitze ? { spitze: [q.spitze[0] + x - q.x, q.spitze[1] + y - q.y] } : {}) }; }, k: weich }); } handSetze(h, ab, n, z, haus); return ab + n; }
    function gehtWeg(h, ab, n = 13) { const letzte = h.l[h.l.length - 1].z, P = letzte(ab), hat = h.hat; const [x, y] = draussen(h, P.x, P.y); h.l.push({ ab, n, weg: true, k: t => t * t, z: f => f >= ab + n ? null : { ...P, x, y } }); h.l[h.l.length - 1].z = f => ({ ...P, x, y, ...(P.spitze ? { spitze: [P.spitze[0] + x - P.x, P.spitze[1] + y - P.y] } : {}) }); h.l.push({ ab: ab + n, n: 0, weg: true, z: () => null, k: weich }); if (hat) { h.hat = null; hat.ort.fahre(ab, n, (([a, b, w]) => [a + x - P.x, b + y - P.y, w])(hat.ort.bei(ab)), { k: t => t * t }); hat.wo.push([ab + n, { art: "frei" }]); (hat.sicht ??= []).push([ab + n, false]); } return ab + n; }

    /* ---- Ziele ----------------------------------------------------------- */
    const ding = (a, name, wo) => { const d = dinge[name]; if (!d) melde(`${wo}: „${name}“ steht nicht unter „dinge“`); return d; };
    /* Wohin etwas gelegt wird: { ort(f), wo, x, y } */
    function wohin(a, d, t, titel) {
      const ziel = a.in ?? a.auf ?? a.an, T = ziel !== undefined ? ding(a, ziel, titel) : null;
      if (a.in !== undefined && T) return { T, ort: hinein(d, T), wo: { art: "in", id: T.id }, drin: true };
      if (a.auf !== undefined && T) {
        if (!nah) return { T, ort: auf(d, T, a.x), wo: { art: "auf", id: T.id } };
        const [X, Y] = lage(T, t), dx = (a.x ?? X) - X, dy = (a.y ?? Y - hoehe(T, t) / 2) + hoehe(d, t) / 2 - Y; return { T, ort: f => { const [x, y, w] = lage(T, f); return [x + dx, y + dy, (a.dreh ?? 0) + w]; }, wo: { art: "auf", id: T.id } };
      }
      if (a.an !== undefined && T) { const P = f => punkt(T, T.R.leine ? [((a.x ?? lage(T, f)[0]) - lage(T, f)[0]) / T.k, T.R.leine(((a.x ?? lage(T, f)[0]) - lage(T, f)[0]) / T.k)] : T.R.an || [0, -T.R.h * 0.62], f); return { T, ort: f => { const [x, y] = P(f); return [x, y + hoehe(d, f) + (T.R.leine ? 4 : -hoehe(d, f) / 2), 0]; }, wo: { art: "auf", id: T.id } }; }
      const [x0, y0] = lage(d, t); return { ort: [a.x ?? x0, nah ? (a.y !== undefined ? a.y + hoehe(d, t) / 2 : y0) : a.y ?? GRUND, a.dreh ?? 0], wo: { art: "frei" } };
    }
    const alsFn = o => typeof o === "function" ? o : () => o;

    /* ---- Was eine Figur tut ---------------------------------------------- */
    /* Seitenlage: Wer hinter einem Tisch steht, bleibt von vorn; sonst greift er von der Seite */
    function standort(p, d, L, wie = d.art) {
      if (p.q.hinter) { const x = klemm(p.x, L[0] - 14 * p.g, L[0] + 14 * p.g); return { x, blick: 0 }; }
      const s = Math.abs(L[0] - p.x) < 4 * p.g ? seiteVon(p.blick) || 1 : Math.sign(L[0] - p.x), eins = !beideHaende(wie) || wie === "hoch", an = (d.R.an || [0, 0])[0] * d.k;
      return { x: eins ? L[0] + an - s * (20 + p.dick) * p.g : L[0] - s * (breite(d, 0) / 2 + (12.5 + p.dick) * p.g), blick: s > 0 ? 90 : 270 };
    }
    const TUT = {
      kommt(p, a, t, w) { const x = a.x ?? 960, e = geht(p, Math.max(p.frei, w ?? t), x, { lauf: a.lauf }); let z = e; if (a.blick) z = dreht(p, e, { vorn: 0, rechts: 90, links: 270, hinten: 180 }[a.blick] ?? 0); return [z - (e - (w ?? t)), e, z]; },
      /* Stufe um Stufe hinauf oder hinunter: ein Fuß geht vor, der Körper folgt, am Ende stehen beide */
      steigt(p, a, t, w) {
        const d = a.auf !== undefined ? ding(a, a.auf, "steigt") : null, T0 = p.traeger[p.traeger.length - 1], von = T0?.d; if (!d && !von) { melde(`„${p.id}“ steigt: auf fehlt, oder die Figur steht auf nichts und kann nicht hinunter`); return; }
        const D = d || von, lt = !!D.R.sprossen, rueck = D.R.klettern === "hinten", tr = lt || !!D.R.stufen, n = lt ? D.R.sprossen.length : tr ? (D.q.n || D.q.stufen?.length || 5) : 1, pl = !!D.R.stand, jetzt_ = von === D ? (pl ? platz(D, T0.stufe) : tr ? T0.stufe ?? n : 1) : 0, ziel = d ? (pl ? platz(D, a.stufe) : tr ? klemm(a.stufe ?? (lt ? [3, 2].find(i => i <= n && tritt(D, i, 1e6)[1] - p.hoch >= 30) ?? 1 : n), 1, n) : 1) : 0, X0 = lage(D, 1e6)[0], halb = breite(D, 0) / 2;
        const seite = lt ? (D.q.spiegel ? 1 : -1) : tr ? -1 : a.nach === "rechts" ? 1 : a.nach === "links" ? -1 : Math.sign(p.x - X0) || -1, punkte = [], unten = rueck ? [X0, GRUND] : [lt ? tritt(D, 1, 1e6)[0] + seite * 12 * p.g : X0 + seite * (halb + 11 * p.g), GRUND]; if (!jetzt_ && von && !d) return;
        /* Auf das Siegertreppchen geht es von der Seite, Platz um Platz */
        if (pl) { const aus = seite < 0 ? 0 : D.R.stand.length + 1, Z = ziel || aus; for (let i = jetzt_ || aus; i !== Z;) { i += Math.sign(Z - i); punkte.push(i === aus ? unten : tritt(D, i, 1e6)); } }
        else for (let i = jetzt_; i !== ziel;) { i += Math.sign(ziel - i); punkte.push(i ? tritt(D, i, 1e6, tr ? undefined : a.x) : unten); }
        if (!punkte.length) return [t, t, t]; if (Math.min(...punkte.map(q => q[1])) - p.hoch < 0) melde(`„${p.id}“ stößt auf „${D.id}“ oben an den Bildrand: groesse kleiner wählen oder weniger hoch steigen`); const s = lt ? -seite : Math.sign(punkte[0][0] - (jetzt_ ? p.x : unten[0])) || 1, blick = rueck ? 180 : s > 0 ? 90 : 270; if (p.sitzt?.art === "leiter") p.sitzt = null; let ab = jetzt_ ? dreht(p, Math.max(p.frei, w ?? t), blick) : hin(p, t, unten[0], blick, w); ab = imTakt(ab, 12);
        const A0 = steht(p, p.x, blick), A = lt && jetzt_ ? { ...A0, ...p.grund[p.grund.length - 1].pose(1e6) } : A0, orte = [[p.x, p.y], ...punkte], N = lt ? 15 : 13, fuesse = A0.beine.map(b => [(b.fuss[0] - p.x) * (lt && !rueck ? 0.5 : 1), b.fuss[1] - p.y]), m = punkte.length, erst = nahe(s) ? 0 : 1;
        /* Fuß i setzt bei Schritt j um (j = 1 … m); im letzten halben Schritt schließt der andere auf */
        const fuss = (i, u) => { let q = orte[0], l = 0; for (let j = 1; j <= m + 1; j++) { const dran = j <= m ? (j % 2 === 1) === (i === erst) : (m % 2 === 1) !== (i === erst); if (!dran) continue; const z = orte[Math.min(j, m)], v = klemm((u - (j - 1)) / 0.92); if (v <= 0) break; const h = Math.min(q[1], z[1]) - 7 * p.g, k = weich(v); l = [misch(q[0], z[0], k), v < 1 ? (v < 0.5 ? misch(q[1], h, weich(v * 2)) : misch(h, z[1], weich(v * 2 - 1))) : z[1]]; if (v < 1) return [[l[0] + fuesse[i][0], l[1] + fuesse[i][1]], Math.sin(Math.PI * v)]; q = z; } return [[q[0] + fuesse[i][0], q[1] + fuesse[i][1]], 0]; };
        /* Auf der Leiter greifen die Hände über Kreuz mit den Füßen nach; der Holm endet oben, dort liegen sie auf */
        const oben_ = lt ? D.R.sprossen[n - 1] : null, sp = D.q.spiegel ? -1 : 1, holm = (i, y) => { const [LX, LY] = lage(D, 1e6), k = D.k, v = Math.max((y - (rueck ? 78 : 60) * p.g * (i === nahe(s) ? 0.94 : 1.04) - LY) / k, (D.R.oben ?? oben_)[1]), A_ = D.R.sprossen[0], t_ = (v - A_[1]) / (oben_[1] - A_[1]); return [LX + (rueck ? (i ? -1 : 1) * (D.R.b / 2 - 6) * k : (A_[0] + (oben_[0] - A_[0]) * t_) * k * sp), LY + v * k]; };
        const griff = (i, u) => { let y = orte[0][1]; for (let j = 1; j <= m + 1; j++) { const dran = j <= m ? (j % 2 === 1) !== (i === erst) : (m % 2 === 1) === (i === erst); if (!dran) continue; const v = klemm((u - (j - 1)) / 0.8); if (v <= 0) break; y = misch(y, orte[Math.min(j, m)][1], weich(v)); } return { zu: holm(i, y), hand: "faust" }; };
        const mitte = u => { const v = klemm(u - 0.45, 0, m), j = Math.min(Math.floor(v), m - 1), k = weich(v - j); return [misch(orte[j][0], orte[j + 1][0], v - j), misch(orte[j][1], orte[j + 1][1], k)]; }, zurueck_ = lt && !rueck ? 5 * p.g : 0, E0 = steht({ ...p, y: orte[m][1] }, orte[m][0], blick), E = lt && ziel ? { ...E0, x: E0.x - s * zurueck_, lehne: rueck ? 0 : 5, beine: fuesse.map(q => ({ fuss: [orte[m][0] + q[0], orte[m][1] + q[1]], winkel: 0 })), arme: [0, 1].map(i => griff(i, 99)) } : E0, dauer = Math.round(N * (m + 1));
        p.grund.push({ ab, pose: f => { const u = (f - ab) / N; if (u >= m + 1) return E; const [x, y] = mitte(u), auf = klemm(u * 2) * klemm((m + 1 - u) * 2), S = Math.sin(u * Math.PI); const hk = lt ? klemm(jetzt_ ? 1 : u * 1.4) * (ziel ? 1 : klemm((m + 1 - u) * 1.2)) : 0; return { ...A, x: x - s * zurueck_ * hk, y: y + 1.6 * p.g * auf, beine: [0, 1].map(i => { const [F, v] = fuss(i, u); return { fuss: F, winkel: -10 * v * s }; }), lehne: rueck ? 0 : lt ? 5 * hk : (ziel > jetzt_ ? 7 : 2) * auf, arme: lt ? [0, 1].map(i => ({ von: A0.arme[i], nach: griff(i, u), t: hk })) : [{ winkel: [misch(4, 20 * S, auf), 16] }, { winkel: [misch(-3, -20 * S, auf), 14] }] }; } });
        p.traeger.push({ ab: ab + Math.round(N * 0.45), d: null }, { ab: ab + dauer, d: ziel ? D : null, stufe: ziel, y: orte[m][1] }); [p.x, p.y] = orte[m]; p.blick = blick; if (lt && ziel) p.sitzt = { art: "leiter" }; let z = ab + dauer; if (a.blick && !(lt && ziel)) z = dreht(p, z, { vorn: 0, rechts: 90, links: 270, hinten: 180 }[a.blick] ?? 0); return [ab, ab + dauer - 4, z];
      },
      dreht(p, a, t, w) { const ab = Math.max(p.frei, w ?? t), b = typeof a.nach === "number" ? a.nach : { vorn: 0, rechts: 90, links: 270, hinten: 180 }[a.nach] ?? (figuren[a.nach] || dinge[a.nach] ? ((figuren[a.nach]?.x ?? lage(dinge[a.nach], ab)[0]) > p.x ? 90 : 270) : 0), e = dreht(p, ab, b); return [ab, e, e]; },
      nimmt(p, a, t, w) {
        const d = ding(a, a.was, "nimmt"); if (!d) return; if (p.hat) melde(`„${p.id}“ hält noch „${p.hat.id}“ und kann „${d.id}“ nicht nehmen`); if (d.art === "fest") melde(`„${d.id}“ lässt sich nicht tragen (griff: fest)`);
        const L = lage(d, 1e6), S = standort(p, d, L); let ab = hin(p, t, S.x, S.blick, w); const Z = [0, 1].map(i => beideHaende(d.art) || i === nahe(seiteVon(p.blick)) ? griffAn({ ...p, id: p.id + "@", grund: [{ ab: -1e9, pose: () => steht(p, p.x, p.blick) }], bueck: new Spur([0, 0]), lehnt: new Spur(0), neigt: new Spur(0) }, d, i, 1e6) : {}), T = tiefe(p, p.x, p.blick, Z);
        if (T.zuWeit) melde(`„${p.id}“ erreicht „${d.id}“ nicht, es fehlen ${Math.round(T.zuWeit * p.g)} Bildpunkte`);
        const n = T.t[0] > 0.1 ? 15 : 11; ab = imTakt(ab, n); const c = ab + n; schaut(p, ab - 4, mitteVonDing(d)); fasst(p, d, ab, n); if (T.t[0]) p.bueck.setze(ab, n, T.t);
        const h = heraus(d, c + 2), e = c + h; d.wo.push([e, { art: "hand", id: p.id }]); d.ort.fahre(e + 2, 15, traegt(p, d)); if (T.t[0]) p.bueck.setze(e + 2, 15, [0, 0]); p.hat = d; schaut(p, e + 14, null); return [ab, c, e + 17];
      },
      legt(p, a, t, w) {
        const d = p.hat; if (!d) { melde(`„${p.id}“ hält nichts und kann nichts legen`); return; }
        const Z = wohin(a, d, 1e6, "legt"), ort = alsFn(Z.ort), L = ort(1e6), oben = Z.drin ? [L[0], lage(Z.T, 1e6)[1] - hoehe(Z.T, 1e6) - 10, 0] : L, S = standort(p, d, oben); let ab = hin(p, t, S.x, S.blick, w);
        const geist = { ...p, id: p.id + "@", grund: [{ ab: -1e9, pose: () => steht(p, p.x, p.blick) }], bueck: new Spur([0, 0]), lehnt: new Spur(0), neigt: new Spur(0) }, D = { ...d, ort: ortSpur(oben), wackel: [] }, H_ = [0, 1].map(i => beideHaende(d.art) || i === nahe(seiteVon(p.blick)) ? griffAn(geist, D, i, 1e6) : {}), T = tiefe(p, p.x, p.blick, H_);
        if (T.zuWeit) melde(`„${p.id}“ kommt mit „${d.id}“ nicht ans Ziel, es fehlen ${Math.round(T.zuWeit * p.g)} Bildpunkte`);
        const n = T.t[0] > 0.1 ? 17 : 14, faellt_ = Z.drin ? 9 : 0; ab = imTakt(ab, n + faellt_); const c = ab + n; if (T.t[0]) p.bueck.setze(ab, n, T.t); schaut(p, ab, mitteVonDing(d)); d.ort.fahre(ab, n, Z.drin ? oben : Z.ort, { hoch: Z.drin ? 20 : 8 });
        d.wo.push([c, Z.wo]); if (Z.drin) d.ort.fahre(c, faellt_, Z.ort, { k: faellt }); laesst(p, c + 1); if (T.t[0]) p.bueck.setze(c + 3, 13, [0, 0]); p.hat = null; schaut(p, c + 14, null); return [ab, c + faellt_, c + 14];
      },
      reicht(p, a, t, w) {
        const d = p.hat, q = figuren[a.wem]; if (!d || !q) { melde(!d ? `„${p.id}“ hält nichts und kann nichts reichen` : `reicht: „${a.wem}“ ist keine Figur`); return; }
        const s = Math.sign(q.x - p.x) || 1, b = breite(d, 0) / p.g, weit = (beideHaende(d.art) ? 24 + b : 41) * p.g; let ab = hin(p, t, q.x - s * weit, s > 0 ? 90 : 270, w); const e = dreht(q, Math.max(q.frei, ab - 12), s > 0 ? 270 : 90); ab = imTakt(Math.max(ab, e), 12); const c = ab + 12;
        fasst(q, d, ab, 12); schaut(q, ab - 3, mitteVonDing(d)); schaut(p, ab - 3, mitteVonDing(d)); d.wo.push([c + 3, { art: "hand", id: q.id }]); d.ort.fahre(c + 2, 12, traegt(q, d)); laesst(p, c + 4); p.hat = null; q.hat = d; q.frei = c + 15; schaut(p, c + 12, f => [koerper(q, f).x, q.y - 80 * q.g]); schaut(q, c + 14, null); return [ab, c, c + 15];
      },
      zeigt(p, a, t, w) {
        if (a.vor !== undefined || a.was !== undefined && p.hat && p.hat.id === a.was) { const d = p.hat; if (!d) { melde(`„${p.id}“ hält nichts und kann nichts vorzeigen`); return; } let ab = hin(p, t, p.x, 0, w); ab = imTakt(ab, 10); d.ort.fahre(ab, 10, traegt(p, d, "vor"), { k: haus }); d.wackel; if (beideHaende(d.art)) fasst(p, d, ab, 4); const e = ab + 12 + (a.dauer ?? 30); if (!a.bleibt) d.ort.fahre(e, 10, traegt(p, d)); return [ab, ab + 10, e + (a.bleibt ? 0 : 10)]; }
        const Z = zielpunkt(a, "zeigt"), [X] = Z(1e6), s = Math.sign(X - p.x) || 1; let ab = hin(p, t, p.x, s > 0 ? 90 : 270, w); ab = imTakt(ab, 9); const i = p.hat && beideHaende(p.hat.art) ? -1 : p.hat ? 1 - nahe(s) : nahe(s); if (i < 0) melde(`„${p.id}“ hat beide Hände voll und kann nicht zeigen`); const arm = p.arme[Math.max(i, 0)];
        arm.setze(ab, 9, f => { const K = koerper(p, f), P = Z(f), S = [K.x, K.y - 60 * p.g], v = Math.atan2(Math.abs(P[0] - S[0]), P[1] - S[1]) / RAD; return { winkel: [klemm(v, 35, 155), 2], hand: "zeigen" }; }); schaut(p, ab - 3, Z); const e = ab + 9 + (a.dauer ?? 34); if (!a.bleibt) { arm.setze(e, 11, () => null); schaut(p, e, null); } return [ab, ab + 9, a.bleibt ? ab + 14 : e + 6];
      },
      schiebt(p, a, t, w, zieht = false) {
        const d = ding(a, a.was, "schiebt"); if (!d || a.x === undefined) { if (d) melde("schiebt: Es fehlt das Ziel x"); return; }
        const [x0, y0] = lage(d, 1e6), s = Math.sign(a.x - x0) || 1, b = breite(d, 0) / 2, seite = zieht ? s : -s, xs = x0 + seite * (b + (zieht ? 22 : 15) * p.g), hh = Math.min(hoehe(d, 0) * (zieht ? 0.5 : 0.68), 46 * p.g); let ab = hin(p, t, xs, s > 0 ? 90 : 270, w); ab = imTakt(ab, 12); const c = ab + 12, von = p.x;
        const H_ = i => f => { const [x, y] = lage(d, f); return { zu: [x + seite * b - seite * (zieht ? -1 : 1) * 1.5 * p.g, y - hh - (i === nahe(s) ? 0 : 5 * p.g)], hand: zieht ? "faust" : "offen", ...(zieht ? {} : { lage: i === nahe(s) ? "vorn" : "hinten" }) }; };
        const eine = zieht ? [nahe(s)] : [0, 1]; for (const i of eine) p.arme[i].setze(ab, 12, H_(i)); p.lehnt.setze(ab, 12, zieht ? 6 : 13); p.bueck.setze(ab, 12, hh < 34 * p.g ? [0.35, 2] : [0, 1.5]); p.miene.push([ab + 6, a.miene ?? "muehe"]);
        const e = geht(p, c, von + a.x - x0, { takt: a.schwer === false ? 12 : 15, schritt: 17 }); d.ort.setze(c, 0, f => [x0 + koerper(p, Math.min(f, e)).x - koerper(p, c).x, y0, 0]); if (d.R.faehrt) d.werte.weg = new Spur(f => (koerper(p, Math.min(Math.max(f, c), e)).x - von) / d.k); for (const i of eine) p.arme[i].setze(e + 2, 11, () => null); p.lehnt.setze(e + 2, 11, 0); p.bueck.setze(e + 2, 11, [0, 0]); p.miene.push([e + 6, a.danach ?? p.q.miene ?? "freundlich"]); return [ab, c + 2, e + 12];
      },
      zieht(p, a, t, w) { return TUT.schiebt(p, a, t, w, true); },
      oeffnet(p, a, t, w, ziel = 1) {
        const d = ding(a, a.was, "oeffnet"); if (!d) return; const wert = a.wert ?? "offen"; if (!d.werte[wert]) { melde(`„${d.id}“ hat keinen Wert „${wert}“`); return; }
        const [x0] = lage(d, 1e6), s = d.R.griff === "fest" && d.R.an && Math.abs(d.R.an[0]) > d.R.b * 0.2 ? -Math.sign(d.R.an[0]) : Math.sign(x0 - p.x) || 1, P = f => d.R.griff === "fest" && d.R.an ? punkt(d, d.R.an, f) : [lage(d, f)[0] - s * breite(d, f) * 0.3, lage(d, f)[1] - hoehe(d, f)], q = P(1e6); let ab = hin(p, t, q[0] - s * 21 * p.g, s > 0 ? 90 : 270, w); const i = nahe(s), T = tiefe(p, p.x, p.blick, [0, 1].map(j => j === i ? { zu: q } : {})); if (T.zuWeit) melde(`„${p.id}“ erreicht „${d.id}“ nicht`); ab = imTakt(ab, 10); const c = ab + 10;
        if (T.t[0]) p.bueck.setze(ab, 10, T.t); schaut(p, ab, P); p.arme[i].setze(ab, 10, f => ({ zu: q, hand: "faust" })); d.werte[wert].setze(c, 14, a.auf_wert ?? ziel); p.arme[i].setze(c, 14, { zu: [q[0] - s * 4 * p.g, q[1] - (ziel ? 8 : -2) * p.g], hand: "faust" }); p.arme[i].setze(c + 15, 11, () => null); if (T.t[0]) p.bueck.setze(c + 15, 12, [0, 0]); return [ab, c, c + 24];
      },
      schliesst(p, a, t, w) { return TUT.oeffnet(p, a, t, w, 0); },
      dreht_um(p, a, t, w) { const d = p.hat; if (!d) { melde(`„${p.id}“ hält nichts und kann nichts umdrehen`); return; } const ab = imTakt(Math.max(p.frei, w ?? t), 7), z = Math.round(d.wende.bei(1e6)) + 1; d.wende.setze(ab, 14, z); return [ab, ab + 7, ab + 15]; },
      liest(p, a, t, w) { const ab = Math.max(p.frei, w ?? t), n = a.dauer ?? 45, d = p.hat ?? dinge[a.was]; p.neigt.setze(ab, 10, 11); if (d) p.seh.setze(ab, 6, f => { const K = koerper(p, f), s = seiteVon(K.blick); return [(s || 0) * 0.55 + 0.4 * Math.sin((f - ab) / 5), 0.8]; }); p.neigt.setze(ab + n, 10, 0); schaut(p, ab + n, null); return [ab, ab + 8, ab + n + 6]; },
      schreibt(p, a, t, w) {
        const d = ding(a, a.auf ?? a.was, "schreibt"); if (!d) return; const s = neueSchrift(d, a), z = s.zeichen ? null : zeilen(s, d.k), g = p.g, tafel = hoehe(d, 0) > 40 * g || lage(d, 1e6)[1] < p.y - 46 * g || p.q.steht_davor;
        const start = d2 => (s.ab = 0, s.n = 1, spitze(d2, s, -1)), P0 = start(d); let ab, e;
        if (z && tafel) {
          const X = q => punkt(d, [q / d.k, 0], 1e6)[0]; ab = null; const teile = z.l.map(q => [X(q.x), X(q.x + q.b), Math.max(12, Math.round(q.b / (a.tempo ?? 9)))]); let c = hin(p, t, teile[0][0] + 21 * g, 270, w); ab = c; const plan = []; p.arme[1].setze(c, 9, () => ({ zu: hand(jetzt.f), hand: "faust" })); c += 9;
          teile.forEach(([x0, x1, n], i) => { if (i) { const nn = 12; p.grund.push({ ab: c, pose: rutscht(p, c, nn, p.x, x0 + 21 * g, 270) }); p.x = x0 + 21 * g; plan.push([c, nn, z.l[i].von]); c += nn; } const xe = Math.max(x1 + 21 * g - 16 * g, p.x); if (xe - p.x > 5 * g) { const von = p.x; p.grund.push({ ab: c, pose: rutscht(p, c, n, von, xe, 270) }); p.x = xe; } plan.push([c, n, z.l[i].von + z.l[i].b]); c += n; });
          const bahn = f => { let v = 0; for (const [c0, n, ziel] of plan) { if (f < c0) break; v = misch(v, ziel, klemm((f - c0) / n)); } return v; }; s.ab = ab + 9; s.n = 1e6; s.fort = f => klemm(bahn(f) / z.lang); e = c;
          const frei_ = Math.max(...teile.map(q => q[1])) + 19 * g; if (frei_ - p.x > 3 * g) { p.grund.push({ ab: c + 3, pose: rutscht(p, c + 3, 14, p.x, frei_, 270) }); p.x = frei_; }
        } else { const S = standort(p, { ...d, art: "stiel", R: { ...d.R, an: [0, 0] } }, [P0[0], P0[1]], "stiel"); ab = hin(p, t, p.q.hinter ? p.x : S.x, p.q.hinter ? 0 : S.blick, w); const i = nahe(seiteVon(p.blick)); s.ab = ab + 10; s.n = a.dauer ?? (s.zeichen ? 14 : Math.max(18, 3 * s.text.length)); s.fort = f => klemm((f - ab - 10) / s.n); e = s.ab + s.n; const T = tiefe(p, p.x, p.blick, [0, 1].map(j => j === i ? { zu: P0 } : {})); if (T.t[0]) { p.bueck.setze(ab, 10, T.t); p.bueck.setze(e, 12, [0, 0]); } p.arme[i].setze(ab, 10, () => ({ zu: hand(jetzt.f), hand: "faust" })); p.neigt.setze(ab, 10, 8).setze(e, 10, 0); }
        const hand = f => { const q = spitze(d, s, f), r = seiteVon(koerper(p, f).blick) || 1; return [q[0] - r * 2.4 * g, q[1] - 2.8 * g]; };
        p.stifte = [...(p.stifte || []), { ab: ab + 2, bis: e + 3, d, s }]; for (const x of p.arme) if (x.l.length > 1 && x.l[x.l.length - 1][0] >= ab) { const l = x.l[x.l.length - 1]; l[2] = f => ({ zu: hand(f), hand: "faust" }); x.setze(e + 2, 11, () => null); }
        schaut(p, ab, f => spitze(d, s, f)); schaut(p, e + 4, null); return [ab, s.ab, e + 6];
      },
      sagt(p, a, t, w, art = "sagt") { const ab = Math.max(w ?? t, 0), n = a.dauer ?? 48; p.blasen.push({ ab, bis: a.bleibt ? 1e9 : ab + n + 20, text: String(a.text ?? a.was ?? "…"), art, seite: a.seite === "links" ? -1 : a.seite === "rechts" ? 1 : undefined }); if (art === "sagt" && !a.miene) p.miene.push([ab, a.text === "?" ? "ratlos" : "ruft"], [ab + 26, p.q.miene ?? "freundlich"]); return [ab, ab + 6, ab + (a.bleibt ? 14 : n)]; },
      denkt(p, a, t, w) { return TUT.sagt(p, a, t, w, "denkt"); },
      nickt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t); for (const [i, v] of [[0, 13], [6, 1], [12, 11], [18, 0]]) p.neigt.setze(ab + i, 6, v); return [ab, ab + 6, ab + 24]; },
      schuettelt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t); p.seh.setze(ab, 4, f => [0.9 * Math.sin((f - ab) / 3.2), 0]); p.seh.setze(ab + 30, 5, () => [0, 0]); p.miene.push([ab, a.miene ?? "ernst"], [ab + 34, p.q.miene ?? "freundlich"]); return [ab, ab + 5, ab + 34]; },
      zuckt(p, a, t, w) { let ab = hin(p, t, p.x, 0, w); ab = imTakt(ab, 8); for (const i of freieArme(p)) { p.arme[i].setze(ab, 8, () => ({ winkel: [30, 78], hand: "offen" })); p.arme[i].setze(ab + 26, 10, () => null); } p.miene.push([ab, a.miene ?? "ratlos"], [ab + 34, p.q.miene ?? "freundlich"]); return [ab, ab + 8, ab + 36]; },
      winkt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t), i = p.hat ? freieArme(p)[0] ?? 1 : seiteVon(p.blick) ? (p.C ? 1 - nahe(seiteVon(p.blick)) : nahe(seiteVon(p.blick))) : 1 /* Collagefigur: mit dem fernen Arm, sonst steht die Hand vor dem Gesicht */, n = a.dauer ?? 40; p.arme[i].setze(ab, 9, f => ({ winkel: p.C && seiteVon(p.blick) ? [66, 87 + 9 * Math.sin((f - ab) / 3.4)] : seiteVon(p.blick) ? [-150, 14 + 14 * Math.sin((f - ab) / 3.4)] : [140, 18 + 18 * Math.sin((f - ab) / 3.4)], hand: "offen" })); p.arme[i].setze(ab + n, 11, () => null); return [ab, ab + 9, ab + n + 10]; },
      freut(p, a, t, w) { const ab = imTakt(Math.max(p.frei, w ?? t), 9), n = a.dauer ?? 46, F = f => MENSCH.freude(f - ab, { blick: koerper(p, f).blick }); for (const i of freieArme(p)) { p.arme[i].setze(ab, 9, f => F(f).arme[i]); p.arme[i].setze(ab + n, 11, () => null); } p.miene.push([ab, "froh"], [ab + n + 8, p.q.miene ?? "freundlich"]); return [ab, ab + 9, ab + n + 11]; },
      klatscht(p, a, t, w) { const ab = imTakt(Math.max(p.frei, w ?? t), 10), n = a.dauer ?? 43; for (const i of [0, 1]) { p.arme[i].setze(ab, 8, f => { const K = koerper(p, f), s = seiteVon(K.blick), u = Math.abs(Math.sin((f - ab - 10) * Math.PI / 10.7)), v = (i ? 1 : -1) * (1.6 + 8 * u); return { zu: s ? [K.x + (s * 23) * p.g, K.y - (47 + v * 0.8) * p.g] : [K.x + v * p.g, K.y - 45 * p.g], hand: "offen" }; }); p.arme[i].setze(ab + n, 11, () => null); } p.miene.push([ab, a.miene ?? "froh"], [ab + n + 8, p.q.miene ?? "freundlich"]); return [ab, ab + 10, ab + n + 11]; },
      stemmt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t); [[-15.5, -1], [15.5, 1]].forEach(([x, e], i) => freieArme(p).includes(i) && p.arme[i].setze(ab, 10, f => { const K = koerper(p, f); return { zu: [K.x + x * p.g, K.y - 36 * p.g], ellbogen: e, hand: "faust" }; })); return [ab, ab + 10, ab + 14]; },
      gruebelt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t), s = seiteVon(p.blick), i = freieArme(p).includes(s ? nahe(s) : 1) ? (s ? nahe(s) : 1) : freieArme(p)[0] ?? 1; p.arme[i].setze(ab, 11, f => { const K = koerper(p, f), C = p.C; return { zu: C ? [K.x + (seiteCollage(p, f) * C.M.kopf[0] * 0.8) * C.m, K.y - (C.M.kopf[1] - 1.9 * C.M.ohr) * C.m] : [K.x + (s ? s * 14 : 5) * p.g, K.y - 65 * p.g], hand: "zeigen", lage: "vorn" }; }); p.neigt.setze(ab, 11, 6); p.miene.push([ab, a.miene ?? "skeptisch"]); p.seh.setze(ab, 8, () => [(s || 1) * 0.5, -0.8]); return [ab, ab + 11, ab + 22]; },
      /* Hörer oder Handy am Ohr: Kopf und Hörer neigen sich zueinander. Wer spricht, bewegt den Mund; mit „hoert“ hört die Figur nur zu */
      telefoniert(p, a, t, w) {
        const d = p.hat; if (!d || d.art !== "stiel") { melde(`„${p.id}“ braucht zum Telefonieren ein Handy oder einen Hörer in der Hand`); return; }
        let ab = hin(p, t, p.x, p.sitzt ? undefined : 0, w); ab = imTakt(ab, 12); const g = p.g, n = a.dauer ?? 60, S = p.armHat ? 1 : -1, e = ab + 12 + n, flach = d.q.art === "handy", um = flach ? 0.33 : S < 0 && d.R.spiegelt ? 1 : 0, an = [d.R.an[0] * d.k * Math.cos(Math.PI * um), d.R.an[1] * d.k];
        const ohr = f => { const K = koerper(p, f), wn = S * 9, m = dreh(an, wn); if (p.C) { const C = p.C; return [K.x + (seiteCollage(p, f) * C.M.kopf[0] * 0.4 + S * C.M.ohr * 0.8) * C.m - m[0], K.y - C.M.kopf[1] * C.m + 0.1 * C.M.ohr * C.m - m[1], wn]; } return [K.x + S * (flach ? 17.5 : 19) * g - m[0], K.y + (K.huefte[1] - (flach ? 70 : 76)) * g - m[1], wn]; };
        d.ort.fahre(ab, 12, ohr); if (um) d.wende.setze(ab, 12, um); p.neigt.setze(ab, 12, S * 5); p.seh.setze(ab, 8, () => [-0.5 * S, -0.25]);
        const ruhe = a.miene ?? p.q.miene ?? "freundlich"; p.miene.push([ab, ruhe]);
        if (!a.hoert) for (let f = ab + 14, i = 0; f < e - 6; i++) { const auf = [5, 7, 4, 6][i % 4], zu = [4, 3, 5, 9][i % 4]; p.miene.push([f, { ...MIENEN[ruhe], mund: i % 3 === 1 ? "o" : "sprechen" }], [f + auf, ruhe]); f += auf + zu; }
        /* „dazu“: Die freie Hand holt einen zweiten Hörer ans andere Ohr und legt ihn danach zurück; der Kopf bleibt gerade */
        if (a.dazu !== undefined) {
          const D = ding(a, a.dazu, "telefoniert"), j = 1 - p.armHat, S2 = -S; if (!D) return; if (D.art !== "stiel") melde(`„${D.id}“ ist kein Hörer`); const L = lage(D, 1e6), wo = woBei(D, 1e6), um2 = D.R.spiegelt && S2 < 0 ? 1 : 0, an2 = [D.R.an[0] * D.k * Math.cos(Math.PI * um2), D.R.an[1] * D.k];
          const Z = [0, 1].map(i => i === j ? { zu: punkt(D, D.R.an, 1e6) } : {}), B = tiefe(p, p.x, p.blick, Z); if (B.zuWeit) melde(`„${p.id}“ erreicht „${D.id}“ nicht, es fehlen ${Math.round(B.zuWeit * g)} Bildpunkte`);
          const ohr2 = f => { const K = koerper(p, f), m = dreh(an2, S2 * 9); return [K.x + S2 * 19 * g - m[0], K.y + (K.huefte[1] - 76) * g - m[1], S2 * 9]; }, c = ab + 14;
          p.neigt.setze(ab, 12, 0); p.arme[j].setze(c, 11, f => griffAn(p, D, j, f, "stiel")); if (B.t[0]) p.bueck.setze(c, 11, B.t).setze(c + 13, 12, [0, 0]); D.wo.push([c + 11, { art: "hand", id: p.id }]); D.ort.fahre(c + 12, 13, ohr2); if (um2) D.wende.setze(c + 12, 13, 1);
          if (!a.bleibt) { D.ort.fahre(e, 13, L); if (um2) D.wende.setze(e, 13, 0); D.wo.push([e + 13, wo]); p.arme[j].setze(e + 14, 11, () => null); }
        }
        if (!a.bleibt) { d.ort.fahre(e, 12, traegt(p, d)); if (um) d.wende.setze(e, 12, 0); p.neigt.setze(e, 12, 0); schaut(p, e, null); } return [ab, ab + 12, a.bleibt ? ab + 16 : e + 12];
      },
      haengt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t); laesst(p, ab); p.neigt.setze(ab, 10, 0); schaut(p, ab, null); return [ab, ab + 8, ab + 11]; },
      klopft(p, a, t, w) { const d = ding(a, a.an ?? a.auf ?? a.was, "klopft"); if (!d) return; const [x0, y0] = lage(d, 1e6), s = Math.sign(x0 - p.x) || 1, h = Math.min(hoehe(d, 0) * 0.62, 58 * p.g), P = [x0 - s * Math.min(breite(d, 0) / 2, 60) * 0.4, y0 - h]; let ab = hin(p, t, P[0] - s * 26 * p.g, s > 0 ? 90 : 270, w); ab = imTakt(ab, 10); p.arme[nahe(s)].setze(ab, 8, f => ({ zu: [P[0] - s * (3 + 7 * Math.abs(Math.cos((f - ab - 10) * Math.PI / 10.7))) * p.g, P[1]], hand: "faust" })); p.arme[nahe(s)].setze(ab + 34, 11, () => null); d.wackel.push([ab + 10, 24, 0.5, 1.2]); return [ab, ab + 10, ab + 44]; },
      drueckt(p, a, t, w) { const d = ding(a, a.auf ?? a.was, "drueckt"); if (!d) return; const s = Math.sign(lage(d, 1e6)[0] - p.x) || 1, Z = zielpunkt({ ...a, auf: d.id, bei: a.bei ?? d.R.knopf ?? [-s * d.R.b * 0.25, -d.R.h * 0.82] }, "drueckt"), P = Z(1e6); let ab = hin(p, t, P[0] - s * 25 * p.g, s > 0 ? 90 : 270, w); const i = nahe(s), T = tiefe(p, p.x, p.blick, [0, 1].map(j => j === i ? { zu: P } : {})); ab = imTakt(ab, 11); if (T.t[0]) p.bueck.setze(ab, 11, T.t).setze(ab + 18, 12, [0, 0]); schaut(p, ab, Z); p.arme[i].setze(ab, 11, () => ({ zu: P, hand: "zeigen" })); p.arme[i].setze(ab + 18, 11, () => null); aendere(d, a.werte, ab + 11, 4); return [ab, ab + 11, ab + 28]; },
      wirft(p, a, t, w) { const d = p.hat; if (!d) { melde(`„${p.id}“ hält nichts und kann nichts werfen`); return; } const Z = wohin(a, d, 1e6, "wirft"), L = alsFn(Z.ort)(1e6), s = Math.sign(L[0] - p.x) || 1; let ab = hin(p, t, p.x, s > 0 ? 90 : 270, w); const n = Math.round(klemm(Math.abs(L[0] - p.x) / 34, 14, 26)); ab = imTakt(ab, 8 + n); p.lehnt.setze(ab, 7, -8).setze(ab + 7, 5, 9).setze(ab + 14, 12, 0); d.ort.fahre(ab, 7, f => { const q = traegt(p, d)(f); return [q[0] - s * 8 * p.g, q[1] + 6 * p.g, 0]; }); d.wo.push([ab + 8, { art: "frei" }]); const rand = Z.drin ? [L[0], lage(Z.T, 1e6)[1] - hoehe(Z.T, 1e6) - 8, 0] : null, m = Z.drin ? n - 6 : n; d.ort.fahre(ab + 8, m, rand ?? Z.ort, { k: gerade, hoch: a.hoch ?? 260 }); if (rand) { d.wo.push([ab + 8 + m, Z.wo]); d.ort.fahre(ab + 8 + m, 6, Z.ort, { k: gerade }); } laesst(p, ab + 9); p.hat = null; schaut(p, ab, mitteVonDing(d)); schaut(p, ab + n + 20, null); return [ab, ab + 8 + n, ab + n + 16]; },
      /* Hammer in der Hand: ausholen, zuschlagen, wieder hoch; mit „werte“ ändert sich das Ding Schlag für Schlag */
      haemmert(p, a, t, w) {
        const d = p.hat, T = ding(a, a.auf ?? a.was, "haemmert"); if (!T) return; if (!d || d.art !== "stiel") { melde(`„${p.id}“ braucht einen Hammer in der Hand`); return; }
        const s = Math.sign(lage(T, 1e6)[0] - p.x) || 1, mal = a.mal ?? 3, N = 17, k = d.k, an = d.R.an, weit = (d.R.h - 15 + an[1]) * k, bahn = d.R.b / 2 * k;
        const treff = f => { const [x, y] = T.R.schlag ? punkt(T, T.R.schlag(angabe(T, f)), f) : [lage(T, f)[0] - s * Math.min(breite(T, f) / 2, 60) * 0.3, lage(T, f)[1] + obenauf(T, f)]; return [x, y]; }, P0 = treff(1e6);
        const griff_ = u => f => { const P = treff(f); return [P[0] - s * (weit - 5 * p.g * u), P[1] - bahn - 24 * p.g * u]; }, ort_ = u => f => { const q = griff_(u)(f), v = s * misch(90, -14, u), m = dreh([an[0] * k, an[1] * k], v); return [q[0] - m[0], q[1] - m[1], v]; };
        let ab = hin(p, t, P0[0] - s * (weit + 21 * p.g), s > 0 ? 90 : 270, w); const i = nahe(s), Z = [0, 1].map(j => j === i ? { zu: griff_(0)(1e6) } : {}), B = tiefe(p, p.x, p.blick, Z); if (B.zuWeit) melde(`„${p.id}“ trifft „${T.id}“ nicht, es fehlen ${Math.round(B.zuWeit * p.g)} Bildpunkte`);
        ab = imTakt(ab, 14); const c = ab + 10, hub = f => { const v = (f - c) / N, j = Math.floor(v), q = (v - j) * N; if (v < 0) return 1; if (j >= mal) return 0; return q < 4 ? 1 - (q / 4) ** 2 : q < 6 ? 0 : j === mal - 1 ? 0 : weich((q - 6) / (N - 6)); };
        fasst(p, d, ab, 4, "stiel"); d.ort.fahre(ab, 10, ort_(1)); d.ort.setze(c, 0, f => ort_(hub(f))(f)); if (B.t[0]) p.bueck.setze(ab, 10, B.t); schaut(p, ab, f => treff(f));
        const vor = Object.fromEntries(Object.keys(a.werte || {}).map(n => [n, T.werte[n] ? T.werte[n].bei(1e6) : 0])); for (let j = 0; j < mal; j++) { const h = c + j * N + 4; T.wackel.push([h, 8, 0.7, 1.6]); if (a.werte) aendere(T, Object.fromEntries(Object.entries(a.werte).map(([n, z]) => [n, misch(vor[n], z, (j + 1) / mal)])), h, 2); }
        const e = c + (mal - 1) * N + 9; d.ort.fahre(e, 13, traegt(p, d)); if (B.t[0]) p.bueck.setze(e, 13, [0, 0]); schaut(p, e + 6, null); return [ab, c + 4, e + 14];
      },
      /* Löffel in der Hand: über den Rand, hinein, im Kreis und wieder heraus; der Topf verdeckt, was in ihm steckt */
      ruehrt(p, a, t, w) {
        const d = p.hat, T = ding(a, a.in ?? a.auf ?? a.was, "ruehrt"); if (!T) return; if (!d || d.art !== "stiel") { melde(`„${p.id}“ braucht einen Löffel in der Hand`); return; } if (!T.R.in) { melde(`In „${T.id}“ lässt sich nichts rühren`); return; }
        const [X, Y] = lage(T, 1e6), s = Math.sign(X - p.x) || 1, n = a.dauer ?? 60, r = T.R.in[1] * T.k * 0.26, an = d.R.an.map(v => v * d.k), rand = hoehe(T, 0) + 14, tief_ = -T.R.in[0] * T.k + 6;
        const ort_ = (u, hebt) => { const q = u * Math.PI * 2 / 26; return [X + r * Math.cos(q), Y - tief_ - 7 * Math.sin(q) - hebt, -s * 34 - 7 * Math.cos(q)]; }, hand_ = o => { const m = dreh(an, o[2]); return [o[0] + m[0], o[1] + m[1]]; }, H0 = hand_(ort_(0, 0));
        let ab = hin(p, t, X - s * (Math.abs(X - hand_(ort_(6.5, 0))[0]) + 27 * p.g), s > 0 ? 90 : 270, w); const i = nahe(s), B = tiefe(p, p.x, p.blick, [0, 1].map(j => j === i ? { zu: H0 } : {})); if (B.zuWeit) melde(`„${p.id}“ reicht nicht in „${T.id}“, es fehlen ${Math.round(B.zuWeit * p.g)} Bildpunkte`);
        ab = imTakt(ab, 20); if (B.t[0]) p.bueck.setze(ab + 11, 9, B.t); d.ort.fahre(ab, 11, ort_(0, rand - tief_ + 10)); d.wo.push([ab + 11, { art: "in", id: T.id }]); const c = ab + 20; d.ort.fahre(ab + 11, 9, ort_(0, 0)); d.ort.setze(c, 0, f => ort_(Math.min(f - c, n), 0));
        schaut(p, ab + 6, f => [X, Y - hoehe(T, f)]); const e = c + n; d.ort.fahre(e, 9, ort_(n, rand - tief_ + 10)); d.wo.push([e + 9, { art: "hand", id: p.id }]); d.ort.fahre(e + 9, 12, traegt(p, d)); if (B.t[0]) p.bueck.setze(e, 12, [0, 0]); schaut(p, e + 6, null); if (T.werte.ruehrt) T.werte.ruehrt.setze(c, 4, 1).setze(e, 6, 0); return [ab, c, e + 22];
      },
      /* Im Sitzen am Tisch: Der Kopf sinkt, bis er auf der Platte liegt, die Arme liegen dahinter. Dort bleibt er bis hebt_kopf */
      senkt_kopf(p, a, t, w) {
        const T = ding(a, a.auf, "senkt_kopf"), s = seiteVon(p.blick); if (!T) return; if (!p.sitzt || !s) { melde(`„${p.id}“ muss dafür von der Seite an „${T.id}“ sitzen (setzt)`); return; }
        const ab = imTakt(Math.max(p.frei, w ?? t), 15), K = koerper(p, 1e6), platte = lage(T, 1e6)[1] + obenauf(T, 1e6), n = 18; let best = null;
        for (let b = 0.3; b <= 1.5; b += 0.02) { const B = MENSCH.beuge(1, b), S = MENSCH.stelle({ ...K, kruemme: B.kruemme, lehne: B.lehne, huefte: [B.huefte[0] * s, (K.huefte?.[1] || 0) + B.huefte[1]], kopf: { neig: B.kopf.neig } }), d = S.kopf[1] + 17 * p.g - platte; if (!best || Math.abs(d) < Math.abs(best.d)) best = { b, d, x: S.kopf[0] }; }
        if (Math.abs(best.d) > 4 * p.g) melde(`„${p.id}“ kommt mit dem Kopf nicht auf „${T.id}“: Es fehlen ${Math.round(Math.abs(best.d))} Bildpunkte`); if (Math.abs(best.x - lage(T, 1e6)[0]) > breite(T, 0) / 2) melde(`Der Kopf von „${p.id}“ liegt neben „${T.id}“: Den Stuhl näher heranstellen`);
        p.bueck.setze(ab, n, [best.b, 0], v => v * v * (2.2 - 1.2 * v)); for (const i of freieArme(p)) p.arme[i].setze(ab, n, () => ({ zu: [best.x + s * (i === nahe(s) ? 17 : 22) * p.g, platte - 2.2 * p.g], hand: "offen", lage: "hinten" }));
        p.miene.push([ab, a.miene ?? "muede"], [ab + n, a.miene ?? { augen: "zu", mund: "gerade" }]); return [ab, ab + n - 3, ab + n + 4];
      },
      hebt_kopf(p, a, t, w) { const ab = Math.max(p.frei, w ?? t); p.bueck.setze(ab, 16, [0, 0]); for (const i of freieArme(p)) p.arme[i].setze(ab, 14, () => null); p.miene.push([ab + 4, p.q.miene ?? "freundlich"]); return [ab, ab + 12, ab + 17]; },
      giesst(p, a, t, w) { const d = p.hat, T = ding(a, a.auf, "giesst"); if (!d || !T) { if (!d) melde(`„${p.id}“ hält nichts und kann nicht gießen`); return; } const [x0, y0] = lage(T, 1e6), s = Math.sign(x0 - p.x) || 1; if (s > 0) melde(`giesst: Die Tülle zeigt nach links, „${p.id}“ muss rechts von „${T.id}“ stehen`); let ab = hin(p, t, x0 - s * 38 * p.g, s > 0 ? 90 : 270, w); const n = a.dauer ?? 44, an = d.R.an.map(v => v * d.k), hoch = f => { const K = koerper(p, f); return [K.x + s * 22 * p.g, K.y - 52 * p.g]; }, um = w_ => f => { const P = hoch(f), q = dreh(an, w_); return [P[0] - q[0], P[1] - q[1], w_]; }; ab = imTakt(ab, 16); d.ort.fahre(ab, 9, um(0)); d.ort.fahre(ab + 9, 8, um(s * 30)); d.ort.fahre(ab + 17 + n, 9, um(0)); d.ort.fahre(ab + 26 + n, 10, traegt(p, d)); kratzer.push({ ab: ab + 16, bis: ab + 18 + n, art: "wasser", d, s, unten: y0 - (T.R.id === "pflanze" ? 60 : 60) * T.k }); return [ab, ab + 16, ab + n + 34]; },
      setzt(p, a, t, w) { const d = ding(a, a.auf, "setzt"); if (!d) return; if (!d.R.sitz) { melde(`Auf „${d.id}“ kann niemand sitzen`); return; } const X = punkt(d, d.R.sitz, 1e6), s = a.blick === "links" || !a.blick && d.q.spiegel ? -1 : 1, vorn = d.q.art === "sessel" || !!d.R.vorn, blick = vorn ? 0 : s > 0 ? 90 : 270, xs = X[0] + (vorn ? 0 : s * 9 * p.g); let ab = hin(p, t, xs, blick, w); ab = imTakt(ab, 14); const A = steht(p, xs, blick), B = { ...A, x: X[0], sitz: X, beine: [0, 1].map(i => ({ fuss: vorn ? [X[0] + (i ? 1 : -1) * 9 * p.g, p.y + 2 * p.g] : [X[0] + s * (17 + (i === nahe(s) ? 2 : -1)) * p.g, p.y - (i === nahe(s) ? 0 : 2 * p.g)] })) }, n = 15; B.arme = vorn ? [{ winkel: [16, 30] }, { winkel: [16, 30] }] : [{ winkel: [30, 52] }, { winkel: [26, 50] }]; const sitzt = u => { if (u >= 1) return B; const hy = p.y - (MENSCH.HUEFTE - 2 + 5.6) * p.g, S = [misch(xs, X[0], u), misch(hy + 8 * p.g, X[1], u)]; return { ...A, x: S[0], sitz: S, beine: [0, 1].map(i => ({ fuss: misch(A.beine[i].fuss, B.beine[i].fuss, weich(u * 1.3)) })), lehne: vorn ? 0 : 20 * Math.sin(Math.PI * u), arme: [0, 1].map(i => ({ von: A.arme[i], nach: B.arme[i], t: u })) }; };
        p.grund.push({ ab, pose: f => sitzt(weich((f - ab) / n)) }); p.sitzt = { A, sitzt, xs, blick }; if (d.werte.mulde) d.werte.mulde.setze(ab + 10, 8, 1); return [ab, ab + 14, ab + 18]; },
      /* Auf ein Knie, mit „beide“ auf beide, mit „tief“ auf alle viere; „vor“ einem Ding in Griffweite */
      kniet(p, a, t, w, art = "kniet") {
        const g = p.g, D = a.vor !== undefined ? ding(a, a.vor, art) : null; if (a.vor !== undefined && !D) return; const vorn = a.blick === "vorn" || !!p.q.hinter;
        let s = a.blick === "links" ? -1 : a.blick === "rechts" ? 1 : D ? Math.sign(lage(D, 1e6)[0] - p.x) || 1 : a.x !== undefined ? Math.sign(a.x - p.x) || 1 : seiteVon(p.blick) || (p.x > 960 ? -1 : 1); const x = D ? lage(D, 1e6)[0] - s * (breite(D, 0) / 2 + (a.tief ? 30 : 17) * g + p.dick * g) : a.x ?? p.x;
        let ab = hin(p, t, x, vorn ? 0 : s > 0 ? 90 : 270, w); ab = hoch(p, ab); const n = a.tief ? 22 : 17; ab = imTakt(ab, n - 2); const A = steht(p, p.x, p.blick), y = p.y, nah_ = nahe(s), B = 12.05;
        const sitzt = u0 => {
          const u = weich(u0); if (u <= 0) return A; if (vorn || art === "hockt") return { ...A, fest: true, hockt: true, huefte: [vorn ? 0 : -5 * s * u, 13 * u], lehne: vorn ? 0 : 13 * u, beine: A.beine.map((b, i) => ({ fuss: [b.fuss[0] + (vorn ? (i ? 1 : -1) * 1.5 * g * u : 0), b.fuss[1]], winkel: vorn ? 0 : (i === nah_ ? 6 : 24) * u })), arme: vorn ? [0, 1].map(i => ({ von: A.arme[i], nach: { zu: [p.x + (i ? 1 : -1) * 9 * g, y - 23 * g] }, t: u })) : [0, 1].map(i => ({ von: A.arme[i], nach: { winkel: [34, 30] }, t: u })) };
          const w1 = 6 * u, w2 = 112 * u, w3 = 80 * weich(u0 * 1.6), bein = { winkel: [w1, w2], fusswinkel: w3 }, vier = a.tief ? weich(u0 * 1.9 - 0.9) : 0, h = B * Math.cos(w1 * RAD) + Math.max(5.5, B * Math.cos((w1 - w2) * RAD) + 5.6 * Math.cos(w3 * RAD) + 11 * Math.sin(w3 * RAD)), fern = i => i !== nah_, auf_ = [A.beine[1 - nah_].fuss[0] + s * 13 * g * weich(u0 * 1.5), A.beine[1 - nah_].fuss[1] - Math.sin(Math.PI * klemm(u0 * 1.5)) * 2.5 * g];
          return { ...A, fest: true, kniet: true, huefte: [0, 2 * B + 5.6 - h], lehne: 8 * Math.sin(Math.PI * u) + 76 * vier, beine: [0, 1].map(i => a.beide || a.tief || !fern(i) ? bein : { fuss: auf_, winkel: 0 }), kopf: { neig: -46 * vier }, arme: [0, 1].map(i => ({ von: A.arme[i], nach: a.tief ? { zu: [p.x + s * (29 + (i === nah_ ? 0 : 3)) * g, y - 2 * g], hand: "offen" } : { winkel: [24, 42] }, t: a.tief ? weich(u0 * 1.6 - 0.6) : u })) };
        };
        const e = nimmtEin(p, ab, n, "kniet", sitzt); if (D) { schaut(p, ab, mitteVonDing(D)); } return [ab, e - 2, e + 2];
      },
      hockt(p, a, t, w) { return TUT.kniet(p, a, t, w, "hockt"); },
      /* Etwas Schweres vom Boden: in die Hocke, mit beiden Händen fassen, aus den Knien hoch */
      hebt(p, a, t, w) {
        const d = ding(a, a.was, "hebt"); if (!d) return; if (p.hat) { melde(`„${p.id}“ hält noch „${p.hat.id}“ und kann „${d.id}“ nicht heben`); return; } if (!beideHaende(d.art)) { melde(`„${d.id}“ wird mit einer Hand genommen: „nimmt“`); return; } if (d.art === "fest") melde(`„${d.id}“ lässt sich nicht tragen (griff: fest)`);
        const S = standort(p, d, lage(d, 1e6)); let ab = hin(p, t, S.x, S.blick, w); ab = hoch(p, ab); const r = TUT.kniet(p, { blick: { 0: "vorn", 90: "rechts", 270: "links" }[S.blick] }, ab, ab, "hockt"), c = r[1] + 1; schaut(p, ab, mitteVonDing(d)); fasst(p, d, ab + 4, c - ab - 4); p.miene.push([ab, a.miene ?? "muehe"]);
        d.wo.push([c, { art: "hand", id: p.id }]); p.hat = d; const e = hoch(p, c + 3); d.ort.fahre(c + 3, e - c - 1, traegt(p, d)); p.miene.push([e + 4, a.danach ?? p.q.miene ?? "freundlich"]); schaut(p, e, null); return [ab, c, e + 3];
      },
      /* Auf ein Möbel oder den Boden: erst setzen, dann zurücklegen. nach: wo der Kopf liegt */
      legt_sich(p, a, t, w) {
        const g = p.g, D = a.auf !== undefined ? ding(a, a.auf, "legt_sich") : null; if (a.auf !== undefined && !D) return; if (D && !D.R.sitz) { melde(`Auf „${D.id}“ kann niemand liegen`); return; } if (p.hat) { melde(`„${p.id}“ hält noch „${p.hat.id}“ und kann sich nicht hinlegen`); return; }
        const L = D?.R.liege, s = a.nach === "rechts" || !a.nach && D?.q.spiegel ? -1 : 1, lang = p.C ? p.C.M.bein * p.C.m : 24.1 * g, X = D ? punkt(D, L?.sitz ?? D.R.sitz, 1e6) : [a.x ?? p.x, p.y], xh = D && !L ? klemm(X[0] + s * 8 * g, lage(D, 1e6)[0] - breite(D, 0) / 2, lage(D, 1e6)[0] + breite(D, 0) / 2) : X[0], dicke = p.C ? 50 * p.C.m : 8 * g, H = [xh, X[1] - dicke], W0 = (L?.winkel ?? -88) * s;
        const xs = xh + s * 9 * g; let ab = hin(p, t, xs, s > 0 ? 90 : 270, w); ab = hoch(p, ab); ab = imTakt(ab, 30); const A = steht(p, p.x, p.blick), N = 34, y = p.y, hh = p.C ? 26 * p.C.m : 8 * g;
        const sitzt = u0 => {
          if (u0 <= 0) return A; const u = weich(u0 / 0.45), v = weich((u0 - 0.42) / 0.58), hy = y - (MENSCH.HUEFTE - 2 + 5.6) * g, S = [misch(A.x, xh, u), misch(hy + 8 * g, H[1] + hh, u)], P = [S[0], S[1] - hh], k = W0 * v, tief = X[1] > y - 8 * g;
          const fuss = [0, 1].map(i => { const n_ = i === nahe(s), sitzF = [xh + s * (tief ? lang * 0.86 : lang * 0.72 + 3 * g) + s * (n_ ? 1.5 : -1.5) * g, y - (n_ ? 0 : 2 * g)], liegtF = L?.fuss ? punkt(D, L.fuss, 1e6) : [xh + s * (lang * (n_ ? 0.99 : 0.97) + 5 * g), X[1] - dicke + (n_ ? 1 : -1) * g], F = misch(misch(A.beine[i].fuss, sitzF, weich(u0 / 0.4)), liegtF, v), q = dreh([F[0] - P[0], F[1] - P[1]], -k); return { fuss: [P[0] + q[0], P[1] + q[1]], winkel: 0 }; });
          return { ...A, fest: true, x: S[0], sitz: S, kipp: [k, P], lehne: 20 * Math.sin(Math.PI * klemm(u0 / 0.45)) * (1 - v), beine: fuss, arme: [0, 1].map(i => ({ von: A.arme[i], nach: { winkel: i === nahe(s) ? [9, 18] : [5, 14] }, t: u })), kopf: { neig: (L ? 12 : 4) * v } };
        };
        const e = nimmtEin(p, ab, N, "liegt", sitzt); if (D?.werte.mulde) D.werte.mulde.setze(ab + 10, 8, 1); if (a.schlaeft ?? a.miene === undefined) p.miene.push([e, p.q.miene ?? "freundlich"]); return [ab, e - 3, e + 2];
      },
      /* Im Sitzen nach hinten: von der Seite kippt der Rücken, von vorn liegen die Arme auf den Lehnen */
      lehnt_zurueck(p, a, t, w) {
        const S = p.sitzt; if (!S || S.art) { melde(`„${p.id}“ sitzt nicht und kann sich nicht zurücklehnen (setzt)`); return; } const ab = imTakt(Math.max(p.frei, w ?? t), 14), s = seiteVon(p.blick), g = p.g, n = 15; p.sitzt.zurueck = f => { p.lehnt.setze(f, 10, 0); p.neigt.setze(f, 10, 0); laesst(p, f, 10); schaut(p, f, null); };
        if (s) p.lehnt.setze(ab, n, a.weit ?? -22); p.neigt.setze(ab, n, s ? -4 : 9); for (const i of freieArme(p)) p.arme[i].setze(ab, n, f => { const K = koerper(p, f), q = K.sitz || [K.x, K.y - 15 * g]; return s ? { zu: [q[0] + s * (i === nahe(s) ? 5 : 8) * g, q[1] - (i === nahe(s) ? 15 : 16) * g] } : { zu: [q[0] + (i ? 1 : -1) * 18.5 * g, q[1] - 11 * g] }; });
        p.seh.setze(ab, 8, () => [(s || 1) * 0.3, -0.5]); return [ab, ab + n - 2, ab + n + 3];
      },
      /* Mit dem Rücken an Wand, Tür oder Schrank, die Arme verschränkt */
      lehnt_an(p, a, t, w) {
        const g = p.g, D = a.an !== undefined ? ding(a, a.an, "lehnt_an") : null; if (!D && a.x === undefined) { if (a.an === undefined) melde("lehnt_an: an (ein Ding) oder x (die Wand) fehlt"); return; }
        const X = D ? lage(D, 1e6)[0] : a.x, s = a.nach === "links" ? -1 : a.nach === "rechts" ? 1 : Math.sign(p.x - X) || 1, kante = X + (D ? s * breite(D, 0) / 2 : 0), b = p.C ? (30 + 0.36 * p.C.M.ruecken) * p.C.m : 10 * g, W0 = a.weit ?? 9; let ab = hin(p, t, kante + s * (b + 6 * g), s > 0 ? 90 : 270, w); ab = hoch(p, ab); ab = imTakt(ab, 12); const A = steht(p, p.x, p.blick), x1 = kante + s * (b + 34 * g * Math.sin(W0 * RAD)), frei = freieArme(p);
        const sitzt = u0 => { const u = weich(u0), x = misch(A.x, x1, u); return u0 <= 0 ? A : { ...A, x, fest: true, lehne: -W0 * u, huefte: [0, 1.2 * u], beine: A.beine.map((q, i) => ({ fuss: [q.fuss[0] + s * (i === nahe(s) ? 3 : 9) * g * weich(u0 * 1.4), q.fuss[1] - Math.sin(Math.PI * klemm(u0 * 1.4)) * 2 * g], winkel: 0 })), arme: [0, 1].map(i => frei.length < 2 ? A.arme[i] : { von: A.arme[i], nach: { zu: [x + s * (i === nahe(s) ? 9 : 7) * g, p.y - (i === nahe(s) ? 44 : 41) * g] }, t: u }) }; };
        const e = nimmtEin(p, ab, 14, "lehnt", sitzt); return [ab, e - 2, e + 2];
      },
      /* Beide Hände auf die Tischplatte; wer hinter dem Tisch steht, stützt sich von vorn auf */
      stuetzt(p, a, t, w) {
        const g = p.g, D = ding(a, a.auf, "stuetzt"); if (!D) return; if (p.hat) { melde(`„${p.id}“ hält „${p.hat.id}“ und hat keine Hand zum Aufstützen frei`); return; } const [X] = lage(D, 1e6), Y = lage(D, 1e6)[1] + obenauf(D, 1e6), hinter = p.q.hinter === D.id, s = hinter ? 0 : Math.sign(X - p.x) || 1, kante = X - s * breite(D, 0) / 2;
        let ab = hin(p, t, hinter ? p.x : kante - s * (15 + p.dick) * g, hinter ? 0 : s > 0 ? 90 : 270, w); ab = hoch(p, ab); ab = imTakt(ab, 11); const A = steht(p, p.x, p.blick), Z = i => hinter ? [p.x + (i ? 1 : -1) * 17 * g, Y - (p.C ? 3 : 4.5) * g] : [kante + s * (i === nahe(s) ? 5 : 11) * g, Y - 1.5 * g];
        const sitzt = u0 => { const u = weich(u0); return u0 <= 0 ? A : { ...A, fest: true, vor: hinter ? 0.28 * u : 0, lehne: hinter ? 0 : 20 * u, huefte: hinter ? [0, 0] : [-3 * s * u, 0.6 * u], arme: [0, 1].map(i => ({ von: A.arme[i], nach: { zu: Z(i), hand: "offen" }, t: u })) }; };
        const e = nimmtEin(p, ab, 13, "stuetzt", sitzt); return [ab, e - 2, e + 2];
      },
      /* Der Fuß bleibt hängen, der Körper schießt nach vorn, ein langer Schritt fängt ihn ab; mit „sturz“ landet die Figur auf Händen und Knien */
      stolpert(p, a, t, w) {
        const g = p.g, D = a.ueber !== undefined ? ding(a, a.ueber, "stolpert") : null; if (a.ueber !== undefined && !D) return; if (p.hat && a.sturz) { melde(`„${p.id}“ hält „${p.hat.id}“: für den Sturz müssen die Hände frei sein`); return; }
        const s = a.nach === "links" ? -1 : a.nach === "rechts" ? 1 : Math.sign((D ? lage(D, 1e6)[0] : a.x ?? p.x + 1) - p.x) || seiteVon(p.blick) || 1, x = D ? lage(D, 1e6)[0] - s * (breite(D, 0) / 2 + 6 * g) : a.x ?? p.x; let ab = hin(p, t, x, s > 0 ? 90 : 270, w); ab = hoch(p, ab); ab = imTakt(ab, 9); const A = steht(p, p.x, p.blick), i0 = nahe(s), W1 = (p.C ? Math.min(30, 30 * p.C.M.bein * p.C.m / (24.1 * g)) : 30) * g, frei = freieArme(p), alt = p.q.miene ?? "freundlich"; p.miene.push([ab, a.miene ?? "staunt"]);
        const fuss = (i, f) => { const q = A.beine[i].fuss, vorn = i === i0, [von, bis] = vorn ? [2, 11] : [a.sturz ? 90 : 16, a.sturz ? 99 : 26], u = klemm((f - ab - von) / (bis - von)), e = weich(u); return { fuss: [q[0] + s * W1 * e, q[1] - Math.sin(Math.PI * u) * (vorn ? 5 : 4) * g], winkel: vorn ? 24 * Math.sin(Math.PI * u) : 46 * klemm((f - ab) / 7) * (1 - e) }; };
        const neig = f => { const q = f - ab; return q < 9 ? 34 * weich(q / 9) : q < 13 ? 34 : 34 * (1 - weich((q - 13) / 15)); }, x_ = f => A.x + s * W1 * (0.62 * weich((f - ab) / 11) + 0.38 * weich((f - ab - 13) / 13)), rudert = f => frei.length === 2 ? [0, 1].map(i => ({ winkel: [misch(8, i === i0 ? 44 : -52, klemm((f - ab) / 7) * (1 - weich((f - ab - 16) / 12))) + 14 * Math.sin((f - ab) / 2.2 + i * 2) * klemm((f - ab) / 6) * klemm((26 - f + ab) / 10), i === i0 ? 34 : 12] })) : A.arme;
        if (!a.sturz) { const E = steht(p, p.x + s * W1, p.blick); p.grund.push({ ab, pose: f => f >= ab + 29 ? E : { ...A, x: x_(f), lehne: neig(f), huefte: [0, 3.4 * klemm((f - ab) / 8) * (1 - weich((f - ab - 14) / 12))], beine: [fuss(0, f), fuss(1, f)], arme: rudert(f) } }); p.x = E.x; p.miene.push([ab + 34, a.danach ?? alt]); return [ab, ab + 10, ab + 31]; }
        const c = ab + 9; p.grund.push({ ab, pose: f => ({ ...A, x: x_(f), lehne: neig(f), huefte: [0, 3.4 * klemm((f - ab) / 8)], beine: [fuss(0, f), fuss(1, f)], arme: rudert(f) }) }); const V = { ...A, ...p.grund[p.grund.length - 1].pose(c) }; p.x = V.x;
        const q = { ...p, grund: [{ ab: -1e9, pose: () => steht(p, p.x, p.blick) }], sitzt: null, frei: 0, seh: new Spur([0, 0]), bueck: new Spur([0, 0]), neigt: new Spur(0), lehnt: new Spur(0) }; TUT.kniet(q, { tief: true, blick: s > 0 ? "rechts" : "links" }, 0, 0); const Z = q.sitzt.sitzt, B = Z(1), n = 9;
        p.grund.push({ ab: c, pose: f => { const u = klemm((f - c) / n); if (u >= 1) return B; const k = u * u; return { ...B, lehne: misch(V.lehne, B.lehne, k), huefte: [0, misch(V.huefte[1], B.huefte[1], k)], kopf: { neig: B.kopf.neig * k }, arme: [0, 1].map(i => ({ von: V.arme[i], nach: B.arme[i], t: weich(u * 1.3) })), beine: [0, 1].map(i => ({ winkel: [misch(i === i0 ? 40 : -20, 6, k), misch(i === i0 ? 50 : 40, 112, k)], fusswinkel: misch(i === i0 ? 10 : 46, 80, k) })) }; } }); p.sitzt = { A: Z(0), sitzt: Z, xs: p.x, blick: p.blick, art: "kniet", n: 24 }; return [ab, c + n - 1, c + n + 6];
      },
      /* Rückwärts, der Blick bleibt vorn: einen Schritt zurück oder bis x */
      weicht(p, a, t, w) {
        const g = p.g, Q = a.vor !== undefined ? zielpunkt({ auf: a.vor }, "weicht")(1e6)[0] : null, s = Q !== null ? Math.sign(Q - p.x) || 1 : a.x !== undefined ? -Math.sign(a.x - p.x) || 1 : seiteVon(p.blick) || 1; let ab = Math.max(p.frei, w ?? t); ab = dreht(p, hoch(p, ab), s > 0 ? 90 : 270); ab = imTakt(ab, 8); const x = a.x ?? p.x - s * (a.weit ?? 260), frei = freieArme(p), alt = p.q.miene ?? "freundlich";
        p.miene.push([ab, a.miene ?? "sorge"]); p.lehnt.setze(ab, 8, -11); for (const i of frei) p.arme[i].setze(ab, 9, { winkel: i === nahe(s) ? [42, 78] : [58, 66], hand: "offen" }); const e = geht(p, ab + 2, x, { blick: s > 0 ? 90 : 270, takt: 9, schritt: 17 }); p.lehnt.setze(e, 10, 0); if (!a.bleibt) { for (const i of frei) p.arme[i].setze(e + 6, 11, () => null); p.miene.push([e + 12, a.danach ?? alt]); } return [ab, ab + 8, e + (a.bleibt ? 2 : 14)];
      },
      steht_auf(p, a, t, w) { const S = p.sitzt; if (S?.art) { const ab = Math.max(p.frei, w ?? t), e = hoch(p, ab); return [ab, e - 3, e + 1]; } if (S?.zurueck) { S.zurueck(Math.max(p.frei, w ?? t)); delete S.zurueck; } if (!S) { melde(`„${p.id}“ sitzt nicht`); return; } const ab = Math.max(p.frei, w ?? t); p.grund.push({ ab, pose: f => { const u = 1 - weich((f - ab) / 15); return u <= 0 ? S.A : S.sitzt(u); } }); p.sitzt = null; p.x = S.xs; p.blick = S.blick; return [ab, ab + 12, ab + 16]; },
      bueckt(p, a, t, w) { const ab = Math.max(p.frei, w ?? t), n = a.dauer ?? 24; p.bueck.setze(ab, 12, [a.tief ?? 0.8, 2]).setze(ab + 12 + n, 12, [0, 0]); return [ab, ab + 12, ab + 24 + n]; },
      schaut(p, a, t, w) { const ab = Math.max(w ?? t, 0), Z = zielpunkt(a, "schaut"); schaut(p, ab, Z); return [ab, ab + 5, ab + 10]; }
    };
    const ohneTuer = TUT.kommt;
    TUT.kommt = (p, a, t, w) => {
      if (a.durch === undefined) return ohneTuer(p, a, t, w); const T = tuerFuer(a, p.id, 0); if (!T) return; const s = a.von === "links" ? 1 : -1, ab = Math.max(p.frei, w ?? t), vorn = p.y;
      p.x = T.x - s * (T.halb + 24 * p.g); p.y = T.y - 10; p.blick = s > 0 ? 90 : 270; const A0 = steht(p, p.x, p.blick); p.grund.push({ ab, pose: () => A0 }); (p.durch ??= []).push([ab, T.id]); let e = dreht(p, geht(p, ab, T.x), 0, 10);
      const A = steht(p, T.x, 0); p.y = vorn; const B = steht(p, T.x, 0); p.grund.push({ ab: e, pose: f => MENSCH.wechsel(A, B, klemm((f - e) / 6)) }); p.durch.push([e, null]); p.frei = e + 6; if (a.x === undefined) return [ab, e, e + 6]; const r = ohneTuer(p, a, e + 6); return [ab, e, r[2]];
    };
    TUT.geht = (p, a, t, w) => {
      if (a.durch === undefined) return ohneTuer(p, { ...a, x: a.x === "links" ? -170 : a.x === "rechts" ? 2090 : a.x }, t, w);
      const T = tuerFuer(a, p.id, 0); if (!T) return; const s = a.nach === "links" ? -1 : 1, e = hin(p, t, T.x, 180, w), A = steht(p, T.x, 180); p.y = T.y - 10; const B = steht(p, T.x, 180); p.grund.push({ ab: e, pose: f => MENSCH.wechsel(A, B, klemm((f - e) / 6)) }); (p.durch ??= []).push([e, T.id]);
      const z = geht(p, e + 6, T.x + s * (T.halb + 24 * p.g)); p.durch.push([z, "weg"]); return [e, e + 6, z];
    };
    TUT.stellt = TUT.haengt_auf = TUT.klebt = TUT.legt;
    /* seitlicher Schritt beim Schreiben: gleichmäßig, die Füße setzen um */
    const rutscht = (p, ab, n, von, bis, blick) => { const w = { von, bis, y: p.y, g: p.g, ab, takt: 12, schritt: 12, blick }, d = MENSCH.gang(ab, w).dauer, E = steht(p, bis, blick); return f => f >= ab + n ? E : { ...E, ...MENSCH.gang(ab + (f - ab) * d / n, w) }; };
    const jetzt = { f: 0 };
    let nummer = 0;
    function neueSchrift(d, a) { if (a.text && !a.feld && d.q.leer === undefined) d.q = { ...d.q, leer: true }; const s = { nr: `${stueck.kennung ?? "h"}${++nummer}`, ab: 0, n: 1, feld: a.feld ?? feldVon(d), text: a.text, zeichen: a.zeichen, art: a.schrift ?? "zilla", links: a.links, gruen: stueck.gruen === "strich" || a.gruen, dick: a.dick }; if (!a.text && !a.zeichen) melde(`Beim Schreiben auf „${d.id}“ fehlt text oder zeichen`); if (a.zeichen && !ZEICHEN[a.zeichen]) melde(`Das Zeichen „${a.zeichen}“ gibt es nicht: ${Object.keys(ZEICHEN).join(", ")}`); if (a.text && requisitStift.satz(a.text, s.feld[2] * d.k, s.feld[3] * d.k, "zilla").gr < requisitStift.KLEINSTE) melde(`„${a.text}“ wird auf „${d.id}“ kleiner als ${requisitStift.KLEINSTE} Bildpunkte`); d.schrift.push(s); return s; }
    /* Punkt, auf den etwas zeigt: ein Ding, eine Figur oder x und y */
    function zielpunkt(a, titel) { const n = a.auf ?? a.wem ?? a.was; if (n === undefined) return () => [a.x ?? 960, a.y ?? 400]; const q = figuren[n], d = dinge[n]; if (!q && !d) { melde(`${titel}: „${n}“ kommt nicht vor`); return () => [960, 400]; } return q ? f => { const K = koerper(q, f); return [K.x, K.y - 70 * q.g]; } : f => { const [x, y] = lage(d, f); return a.bei ? punkt(d, a.bei, f) : nah || !d.R.an || d.R.griff !== "fest" ? [x, y - hoehe(d, f) / 2] : punkt(d, d.R.an, f); }; }
    function aendere(d, werte, ab, n, k = weich) { for (const w in werte || {}) if (d.werte[w]) d.werte[w].setze(ab, n, werte[w], k); else if (["text", "rueck"].includes(w)) (d.texte ??= []).push([ab, w, werte[w]]); else melde(`„${d.id}“ hat keinen Wert „${w}“; es kennt ${Object.keys(d.werte).join(", ") || "keinen"}`); }

    /* ---- Was die große Hand tut ------------------------------------------ */
    const HTUT = {
      nimmt(h, a, t, w, folgt) { const d = ding(a, a.was, "nimmt"); if (!d) return; const G_ = griff(h, d), auf_ = f => ({ ...G_(f), haltung: G_(f).haltung === "griff" ? "offen" : "flach" }); let ab = imTakt(Math.max(h.frei, w !== undefined ? w - 14 : t), 18); const c = kommt(h, ab, auf_); handSetze(h, c - 3, 7, G_); const z = heraus(d, c + 4), e = c + z; d.wo.push([z ? e : ab, { art: "hand", id: h.id }]); h.hat = d; d.mass.setze(e + 4, 8, 1.05); if (!folgt) return [ab, c + 4, gehtWeg(h, e + 14)]; return [ab, c + 4, e + 12]; },
      legt(h, a, t, w, folgt) {
        const d = h.hat ?? ding(a, a.was, "legt"); if (!d) return; const neu_ = !h.hat, Z = wohin(a, d, 1e6, "legt"), L = alsFn(Z.ort)(1e6), G_ = griff(h, d); let ab = imTakt(Math.max(h.frei, w !== undefined ? w - (neu_ ? 8 : 0) : t), 17); const n = 17, c = ab + n, oben = Z.drin ? [L[0], lage(Z.T, 1e6)[1] - hoehe(Z.T, 1e6) - 6, 0] : null;
        if (neu_) { d.da = false; (d.sicht ??= []).push([ab, true]); const O = draussen(h, L[0], oben ? oben[1] : L[1]); d.ort = ortSpur([...O, a.dreh ?? 0]); d.wo.push([ab, { art: "hand", id: h.id }]); d.mass.setze(ab, 0, 1.05); h.l.push({ ab, n: 0, z: G_, k: weich }); }
        d.ort.fahre(ab, n, oben ?? Z.ort, { k: neu_ ? haus : weich, hoch: neu_ ? 0 : 40 }); d.mass.setze(c - 5, 5, 1); d.wo.push([Z.drin ? c + 1 : c + (folgt ? 8 : 21), Z.wo]); let e = c; if (Z.drin) { d.ort.fahre(c + 1, 9, Z.ort, { k: faellt }); e = c + 10; }
        const L2 = G_(1e6), P = Z.drin ? { ...L2, x: L2.x - L[0] + oben[0], y: L2.y - L[1] + oben[1] } : null; handSetze(h, c + 1, 6, f => ({ ...(P ?? G_(f)), haltung: "flach" })); h.hat = null; if (!folgt) gehtWeg(h, c + 8); return [ab, e, c + (folgt ? 9 : 14)];
      },
      haelt(h, a, t, w) { const d = ding(a, a.was, "haelt"); if (!d) return; const L = [a.x ?? lage(d, 0)[0], a.y !== undefined ? a.y + hoehe(d, 0) / 2 : lage(d, 0)[1], a.dreh ?? 0], G_ = griff(h, d), ab = imTakt(Math.max(h.frei, w ?? t), 16), O = draussen(h, L[0], L[1]); d.da = false; (d.sicht ??= []).push([ab, true]); d.ort = ortSpur([...O, 0]); d.wo.push([ab, { art: "hand", id: h.id }]); d.ort.fahre(ab, 16, L, { k: haus }); h.l.push({ ab, n: 0, z: G_, k: weich }); h.hat = d; return [ab, ab + 12, ab + 20]; },
      geht(h, a, t, w) { const ab = Math.max(h.frei, w ?? t); if (!h.l.length) return [ab, ab, ab]; return [ab, ab + 8, gehtWeg(h, ab)]; },
      bewegt(h, a, t, w) { const d = h.hat; if (!d) { melde(`Die Hand hält nichts und kann nichts bewegen`); return; } const [x0, y0, w0] = lage(d, 1e6), ab = imTakt(Math.max(h.frei, w ?? t), 14); d.ort.fahre(ab, a.dauer ?? 16, [a.x ?? x0, a.y !== undefined ? a.y + hoehe(d, 0) / 2 : y0, a.dreh ?? w0]); return [ab, ab + 14, ab + (a.dauer ?? 16) + 2]; },
      schuettelt(h, a, t, w) { const d = h.hat; if (!d) { melde("Die Hand hält nichts und kann nichts schütteln"); return; } const ab = Math.max(h.frei, w ?? t), n = a.dauer ?? 32; d.wackel.push([ab, n, 9, 0.95]); return [ab, ab + 4, ab + n]; },
      dreht_um(h, a, t, w, folgt) { const d = h.hat ?? ding(a, a.was, "dreht_um"); if (!d) return; let ab = Math.max(h.frei, w ?? t); const G_ = griff(h, d), fest = !!h.hat; if (!fest) { ab = kommt(h, Math.max(h.frei, w !== undefined ? w - 14 : t), G_, 14); d.wo.push([ab - 14, { art: "hand", id: h.id }]); } ab = imTakt(ab + 2, 9); const z = Math.round(d.wende.bei(1e6)) + 1, [x0, y0, w0] = lage(d, 1e6); d.wende.setze(ab, 18, z); d.ort.fahre(ab, 9, [x0, y0 - 46, w0]).fahre(ab + 9, 9, [x0, y0, w0]); if (!fest) { d.wo.push([ab + (folgt ? 25 : 38), { art: "frei" }]); handSetze(h, ab + 19, 6, f => ({ ...G_(f), haltung: "flach" })); if (!folgt) gehtWeg(h, ab + 25); } return [ab, ab + 9, ab + 24]; },
      schiebt(h, a, t, w, folgt) { const d = ding(a, a.was, "schiebt"); if (!d) return; const Z = f => { const [x, y] = lage(d, f), q = h.von === "links" ? -1 : 1; return { ...HALT.auf, x: x + (["unten", "oben"].includes(h.von) ? 0 : q * breite(d, 0) * 0.12), y: y - hoehe(d, 0) * (h.von === "unten" ? 0.35 : 0.5) }; }; let ab = kommt(h, Math.max(h.frei, w !== undefined ? w - 14 : t), Z); ab = imTakt(ab + 2, 4); const L = wohin(a, d, 1e6, "schiebt"), n = a.dauer ?? Math.round(klemm(weite(lage(d, 1e6), alsFn(L.ort)(1e6)) / 28, 14, 34)); d.ort.fahre(ab, n, L.ort); if (!folgt) gehtWeg(h, ab + n + 3); return [ab, ab + n - 3, ab + n + 8]; },
      wischt(h, a, t, w, folgt) { const l = [].concat(a.was ?? []).map(n => ding(a, n, "wischt")).filter(Boolean), s = h.von === "links" ? 1 : -1, ys = l.length ? l.reduce((m, d) => m + lage(d, 1e6)[1] - hoehe(d, 0) / 2, 0) / l.length : a.y ?? 560, von = s < 0 ? 1840 : 80, bis = s < 0 ? -260 : 2180; let ab = kommt(h, Math.max(h.frei, w !== undefined ? w - 12 : t), () => ({ ...HALT.auf, an: "mitte", x: von, y: ys }), 12); ab = imTakt(ab, 6); const n = a.dauer ?? 26, X = f => misch(von, bis, weich((f - ab) / n)); handSetze(h, ab, 0, f => ({ ...HALT.auf, an: "mitte", x: X(f), y: ys + 26 * Math.sin((f - ab) / 4) })); for (const d of l) { const L = lage(d, 1e6), rand = s * (breite(d, 0) / 2 + 170); d.ort.setze(ab, 0, f => { const x = X(f) + rand; return s < 0 ? [Math.min(L[0], x), L[1], L[2] - 12 * klemm((L[0] - x) / 300)] : [Math.max(L[0], x), L[1], L[2] + 12 * klemm((x - L[0]) / 300)]; }); (d.sicht ??= []).push([ab + n + 1, false]); } h.l.push({ ab: ab + n, n: 0, weg: true, z: () => null, k: weich }); return [ab, ab + 6, ab + n]; },
      zeigt(h, a, t, w, folgt, H0 = HALT.spitz) { const Z = zielpunkt(a, "zeigt"), z = f => { const [x, y] = Z(f), v = dreh([0, 1], h.dreh); return { ...H0, x: x + v[0] * 16, y: y + v[1] * 16 }; }, ab = imTakt(Math.max(h.frei, w ?? t), 12), c = kommt(h, ab, z, 12); if (!folgt && !a.bleibt) gehtWeg(h, c + (a.dauer ?? 30)); return [ab, c, c + (a.bleibt || folgt ? 6 : (a.dauer ?? 30) + 8)]; },
      tippt(h, a, t, w, folgt) { const Z = zielpunkt(a, "tippt"), v = dreh([0, 1], h.dreh), H0 = q => f => { const [x, y] = Z(f); return { ...HALT.tippt, x: x + v[0] * q, y: y + v[1] * q }; }, start = Math.max(h.frei, w !== undefined ? w - 10 : t), c0 = kommt(h, start, H0(70), 12), ab = imTakt(c0, 4); handSetze(h, ab, 4, H0(4)); handSetze(h, ab + 6, 6, H0(70)); const d = dinge[a.auf ?? a.was]; if (d) { d.mass.setze(ab + 3, 2, 0.97).setze(ab + 7, 4, 1); aendere(d, a.werte, ab + 4, 5); } if (!folgt) gehtWeg(h, ab + 14); return [start, ab + 4, ab + 16]; },
      schreibt(h, a, t, w, folgt) {
        const d = ding(a, a.auf ?? a.was, "schreibt"); if (!d) return; const s = neueSchrift(d, a); s.ab = 0; const lang = s.zeichen ? zuege(s, d.k).lang : zeilen(s, d.k).lang; s.n = a.dauer ?? Math.round(klemm(lang / (s.zeichen ? 34 : 17), s.zeichen ? 9 : 16, 80)); const start = Math.max(h.frei, w !== undefined ? w - 12 : t), Z = f => mitStift(h, ...spitze(d, s, f)); s.ab = 1e6; const c = imTakt(kommt(h, start, Z, 13) + 1, s.zeichen ? s.n : 0); s.ab = c;
        if (!folgt) { const P = c + s.n + 3; gehtWeg(h, P); } return [start, s.zeichen ? c + s.n : c, c + s.n + 8];
      },
      stempelt(h, a, t, w, folgt) {
        const d = ding(a, a.auf, "stempelt"); if (!d) return; const F = a.feld ?? d.R.stempel ?? [d.R.b * 0.12, -d.R.h * 0.22, d.R.b * 0.6, d.R.h * 0.2], st = dinge["stempel " + h.id] ?? lege({ id: "stempel " + h.id, art: "stempel", x: -900, y: 400 }), hoch = v => f => { const P = punkt(d, [F[0], F[1]], f); return [P[0], P[1] - v, 0]; }, start = Math.max(h.frei, w !== undefined ? w - 18 : t), c = imTakt(start + 14, 5), P = hoch(170)(start);
        if (h.hat !== st) { st.ort = ortSpur([...draussen(h, P[0], P[1]), 0]); st.wo.push([start, { art: "hand", id: h.id }]); h.l.push({ ab: start, n: 0, z: griff(h, st), k: weich }); h.hat = st; } st.ort.fahre(start, 13, hoch(170), { k: haus }).fahre(c, 5, hoch(0), { k: faellt }).fahre(c + 9, 8, hoch(190));
        d.schrift.push({ nr: `st${++nummer}`, ab: c + 5, n: 1, feld: F, text: a.text ?? "OK", art: "mono", stempel: true }); d.wackel.push([c + 5, 12, 1.2, 1.4]); if (!folgt) gehtWeg(h, c + 18); return [start, c + 5, c + (folgt ? 17 : 30)];
      },
      oeffnet(h, a, t, w, folgt, ziel = 1) { const d = ding(a, a.was, "oeffnet"); if (!d) return; const wert = a.wert ?? "offen"; if (!d.werte[wert]) { melde(`„${d.id}“ hat keinen Wert „${wert}“`); return; } const P = f => { const u = d.werte[wert].bei(f), b = punkt(d, d.R.griff === "fest" && d.R.an ? d.R.an : [d.R.b * 0.3, -d.R.h], 0); return { ...HALT.karte, x: b[0], y: b[1] - (d.q.art === "schublade" ? -62 : 70) * d.k * u }; }; const start = Math.max(h.frei, w !== undefined ? w - 14 : t), c = imTakt(kommt(h, start, P) + 2, 2); d.werte[wert].setze(c, 16, ziel); if (!folgt) gehtWeg(h, c + 20); return [start, c + 2, c + 22]; },
      schliesst(h, a, t, w, folgt) { return HTUT.oeffnet(h, a, t, w, folgt, 0); },
      reisst(h, a, t, w) { const d = ding(a, a.was, "reisst"); if (!d) return; const l = handVon("hand-links"), r = handVon("hand"), start = Math.max(l.frei, r.frei, w !== undefined ? w - 14 : t), seite = (g_, s) => f => { const q = griff(g_, d)(f), u = d.riss ? weich((f - d.riss[0]) / d.riss[1]) : 0; return { ...q, x: q.x + s * u * 90, y: q.y + 14 * u }; }; kommt(l, start, seite(l, -1)); const c = imTakt(kommt(r, start, seite(r, 1)) + 2, 3); d.riss = [c, 12]; d.wo.push([start, { art: "hand", id: r.id }]); r.frei = l.frei = c + 26; return [start, c + 3, c + 26]; },
      giesst(h, a, t, w) {
        const d = h.hat, T = ding(a, a.auf, "giesst"); if (!d) { melde("Die Hand hält nichts und kann nicht gießen"); return; } if (!T) return;
        /* Die Kanne kommt so über den Topf, dass das Wasser hineinfällt; danach steht sie wieder aufrecht in der Hand */
        const an = (d.R.an || [0, -d.R.h / 2]).map(v => v * d.k), n = a.dauer ?? 44, W_ = -30, [X, Y] = lage(T, 1e6), unten = Y - 60 * T.k, u = dreh([-86 * d.k, -88 * d.k], W_);
        const F = [X + 40 * d.k - u[0], unten - 42 * d.k - u[1]], P = [F[0] + dreh(an, W_)[0], F[1] + dreh(an, W_)[1]], um = q => { const v = dreh(an, q); return [P[0] - v[0], P[1] - v[1], q]; }, ab = imTakt(Math.max(h.frei, w !== undefined ? w - 14 : t), 24);
        d.ort.fahre(ab, 14, um(0)).fahre(ab + 13, 10, um(W_)).fahre(ab + 24 + n, 9, um(0));
        kratzer.push({ ab: ab + 23, bis: ab + 26 + n, art: "wasser", d, s: -1, unten }); return [ab, ab + 24, ab + n + 34];
      }
    };
    HTUT.zeichnet = HTUT.streicht = (h, a, ...r) => HTUT.schreibt(h, { zeichen: "linie", ...a }, ...r); HTUT.klebt = HTUT.stellt = HTUT.steckt = HTUT.haengt = HTUT.legt; HTUT.drueckt = HTUT.klopft = HTUT.tippt;

    /* ---- Was ein Ding von selbst tut ------------------------------------- */
    const DTUT = {
      erscheint(d, a, t) { (d.sicht ??= []).push([t, true]); d.mass.setze(t, 0, 0); d.mass.setze(t, 10, 1, haus); return [t, t + 4, t + 10]; },
      verschwindet(d, a, t) { const n = 9; d.mass.setze(t, n, 0); (d.sicht ??= []).push([t + n, false]); return [t, t + 6, t + n]; },
      faellt(d, a, t) { const L = lage(d, 1e6), ziel = wohin({ x: L[0], y: nah ? L[1] - hoehe(d, 0) / 2 : L[1], ...a }, d, 1e6, "faellt"), n = 19; (d.sicht ??= []).push([t, true]); if (d.kommtNeu) { d.ort.setze(t, 0, [alsFn(ziel.ort)(1e6)[0], -60, a.schief ?? 0]); } d.ort.fahre(t, n, ziel.ort, { k: prallt }); if (ziel.wo.art !== "frei") d.wo.push([t + 11, ziel.wo]); return [t, t + 12, t + n]; },
      kommt(d, a, t) { const L = lage(d, 1e6), von = a.von === "links" ? -breite(d, 0) : a.von === "oben" ? null : W + breite(d, 0), n = a.dauer ?? 22; (d.sicht ??= []).push([t, true]); d.ort.setze(t, 0, von === null ? [L[0], -40, 0] : [von, L[1], 0]); d.ort.fahre(t, n, L, { k: haus }); if (d.R.faehrt) d.werte.weg = new Spur(f => (lage(d, f)[0] - (von ?? 0)) / d.k); return [t, t + n - 6, t + n]; },
      geht(d, a, t) { const L = lage(d, 1e6), n = a.dauer ?? 24, x = a.nach === "links" ? -breite(d, 0) : W + breite(d, 0); if (a.nach === "oben") d.ort.fahre(t, n, [L[0], -60, 0], { k: faellt }); else d.ort.fahre(t, n, [x, L[1], L[2]], { k: faellt }); if (d.R.faehrt) d.werte.weg = new Spur(f => (lage(d, f)[0] - L[0]) / d.k); (d.sicht ??= []).push([t + n, false]); return [t, t + 6, t + n]; },
      wandert(d, a, t) { const L = lage(d, 1e6), Z = wohin(a, d, 1e6, "wandert"), n = a.dauer ?? Math.round(klemm(weite(L, alsFn(Z.ort)(1e6)) / 24, 14, 48)); d.ort.fahre(t, n, Z.ort, { hoch: a.hoch ?? 0 }); if (d.R.faehrt) d.werte.weg = new Spur(f => (lage(d, f)[0] - L[0]) / d.k); if (Z.wo.art !== woBei(d, 1e6).art) d.wo.push([t + n, Z.wo]); return [t, t + n - 3, t + n]; },
      rollt(d, a, t) { const L = lage(d, 1e6), n = a.dauer ?? 30, r = hoehe(d, 0) / 2, X = a.x ?? L[0], w = (X - L[0]) / r / RAD; d.ort.setze(t, 0, f => { const u = weich((f - t) / n), v = w * u, q = dreh([0, r], v); return [misch(L[0], X, u) + q[0], L[1] - r + q[1], v]; }); return [t, t + n - 3, t + n]; },
      kippt(d, a, t) { const s = a.nach === "links" ? -1 : 1, L = lage(d, 1e6), b = breite(d, 0) / 2, e = [L[0] + s * b, L[1]], n = 16, w = a.weit ?? 90; d.ort.setze(t, 0, f => { const v = s * w * prallt((f - t) / n), q = dreh([-s * b, 0], v); return f < t ? L : [e[0] + q[0], e[1] + q[1], v]; }); return [t, t + 10, t + n]; },
      dreht_um(d, a, t) { d.wende.setze(t, 16, Math.round(d.wende.bei(1e6)) + 1); return [t, t + 8, t + 16]; },
      aendert(d, a, t) { const n = a.dauer ?? 18; aendere(d, a.werte, t, n, a.gleichmaessig ? gerade : weich); return [t, t + Math.min(6, n), t + n]; },
      oeffnet(d, a, t) { return DTUT.aendert(d, { ...a, werte: { [a.wert ?? "offen"]: 1 } }, t); },
      schliesst(d, a, t) { return DTUT.aendert(d, { ...a, werte: { [a.wert ?? "offen"]: 0 } }, t); },
      waechst(d, a, t) { const n = a.dauer ?? 16; if (d.werte.wachs) d.werte.wachs.setze(t, n, a.auf ?? 1); else d.mass.setze(t, n, a.auf ?? 1.3); return [t, t + n - 4, t + n]; },
      wackelt(d, a, t) { const n = a.dauer ?? 28; d.wackel.push([t, n, a.weit ?? 5, 0.9]); return [t, t + 2, t + n]; },
      klingelt(d, a, t) { const n = a.dauer ?? 42; if (d.werte.schwung) d.werte.schwung.setze(t, 0, f => f > t + n ? 0 : 22 * Math.sin((f - t) * Math.PI / 5.35) * (1 - ((f - t) / n) ** 2)); else d.wackel.push([t, n, 4, 1.5]); kratzer.push({ ab: t, bis: t + n, art: "laut", d }); return [t, t + 3, t + n]; }
    };
    const dingOhneTuer = { kommt: DTUT.kommt, geht: DTUT.geht };
    DTUT.kommt = (d, a, t) => {
      if (a.durch === undefined) return dingOhneTuer.kommt(d, a, t); const T = tuerFuer(a, d.id, breite(d, 0)); if (!T) return; const L = lage(d, 1e6), s = a.von === "links" ? 1 : -1, X0 = T.x - s * (T.halb + breite(d, 0) / 2 + 10), n = 14;
      (d.sicht ??= []).push([t, true]); d.wo.push([t, { art: "in", id: T.id }], [t + n, { art: "frei" }]); d.ort.setze(t, 0, [X0, T.y - 10, 0]); d.ort.fahre(t, n, [T.x, T.y - 10, 0]).fahre(t + n, 8, [T.x, GRUND, 0]); let e = t + n + 8; const x = a.x ?? L[0]; if (Math.abs(x - T.x) > 4) { const m = a.dauer ?? Math.round(klemm(Math.abs(x - T.x) / 20, 14, 60)); d.ort.fahre(e, m, [x, a.y ?? L[1], L[2]]); e += m; }
      if (d.R.faehrt) d.werte.weg = new Spur(f => (lage(d, f)[0] - X0) / d.k); return [t, t + n, e];
    };
    DTUT.geht = (d, a, t) => {
      if (a.durch === undefined) return dingOhneTuer.geht(d, a, t); const T = tuerFuer(a, d.id, breite(d, 0)); if (!T) return; const L = lage(d, 1e6), s = a.nach === "links" ? -1 : 1, m = Math.abs(L[0] - T.x) > 4 ? a.dauer ?? Math.round(klemm(Math.abs(L[0] - T.x) / 20, 14, 60)) : 0, e = t + m;
      if (m) d.ort.fahre(t, m, [T.x, L[1], 0]); d.ort.fahre(e, 8, [T.x, T.y - 10, 0]).fahre(e + 8, 14, [T.x + s * (T.halb + breite(d, 0) / 2 + 10), T.y - 10, 0]); d.wo.push([e + 6, { art: "in", id: T.id }]); (d.sicht ??= []).push([e + 22, false]); if (d.R.faehrt) d.werte.weg = new Spur(f => (lage(d, f)[0] - L[0]) / d.k); return [t, e + 8, e + 22];
    };
    DTUT.steigt = DTUT.wandert; DTUT.faehrt = DTUT.wandert;
    /* ---- Das Licht: hart aus und an, wie ein Schalter -------------------- */
    const schalter = [], LICHT = Object.fromEntries([["aus", true], ["an", false]].map(([n, v]) => [n, (_, a, t) => { schalter.push([t, v]); return [t, t, t + (a.dauer ?? 8)]; }]));
    const finster = f => { let r = schalter.length ? !schalter[0][1] : false; for (const [ab, v] of schalter) if (f >= ab) r = v; return r; }, TAUSCH = { "#fff": "#000", "#000": "#fff", [PAPIER.toLowerCase()]: "#000" };
    const nachts = svg => `<g fill="#fff">${svg.replace(/#fff\b|#000\b|#fffee5\b/gi, c => TAUSCH[c.toLowerCase()])}</g>`;

    /* ---- Plan ------------------------------------------------------------ */
    for (const q of stueck.dinge || []) lege(q);
    const tut = (stueck.tut || []).map((a, i) => ({ ...a, i }));
    /* Was erst im Lauf der Szene kommt, ist vorher nicht da */
    for (const id in dinge) { const erste = tut.find(a => a.wer === id || [].concat(a.was ?? []).includes(id)); if (erste && (erste.wer === id && ["erscheint", "kommt"].includes(erste.tut) || erste.wer === id && erste.tut === "faellt" && erste.ab !== 0 && !erste.liegt)) { dinge[id].da = false; dinge[id].kommtNeu = true; } }
    for (const q of stueck.figuren || []) rufe(q);
    for (const id in figuren) { const erste = tut.find(a => a.wer === id); figuren[id].erstDurch = erste?.tut === "kommt" && erste.durch !== undefined; }
    if ((stueck.figuren || []).length > 3) melde("Höchstens drei Figuren in einem Bild");
    const aus = []; let ende = 0, beginn = 0;
    for (const a of tut) {
      for (const n in a) if (!FELDER.has(n)) melde(`Handlung ${a.i + 1}: Das Feld „${n}“ gibt es nicht`);
      const wunsch = soll[a.i] ?? a.ab ?? undefined, t = a.mit ? beginn : ende, p = figuren[a.wer], d = dinge[a.wer], hand = !p && !d && /^hand(-|$)/.test(a.wer ?? "") ? handVon(a.wer) : null, wort = `Handlung ${a.i + 1} (${a.wer} ${a.tut})`; let r;
      merke.clear(); const vorher = fehler.length;
      /* Ein Ding, das noch jemand hält, hinlegt oder das noch fällt, ist erst danach frei */
      const was = [].concat(a.was ?? []).map(n => dinge[n]).filter(Boolean), hatte = (p || hand)?.hat, frei = Math.max(-1, ...was.filter(e => e.zuletzt !== a.wer).map(e => e.benutzt ?? -1)), T0 = d ? t : Math.max(t, frei), W0 = wunsch === undefined ? undefined : Math.max(wunsch, d ? wunsch : frei);
      const liste = p ? TUT : d ? DTUT : hand ? HTUT : a.wer === "licht" ? LICHT : null;
      if (!liste) { melde(`${wort}: „${a.wer}“ ist weder Figur noch Ding noch Hand, auch nicht „licht“`); aus.push({ i: a.i, ab: t, treffer: t, ende: t }); continue; }
      if (!liste[a.tut]) { melde(`${wort}: „${a.tut}“ gibt es hier nicht; möglich sind ${Object.keys(liste).join(", ")}`); aus.push({ i: a.i, ab: t, treffer: t, ende: t }); continue; }
      if (p?.sitzt?.art && ["setzt", "steigt", "schiebt", "zieht", "haemmert", "wirft", "giesst", "freut", "kniet", "hockt", "hebt", "legt_sich", "lehnt_an", "stuetzt", "stolpert", "weicht"].includes(a.tut) && p.sitzt.art !== "leiter") p.frei = hoch(p, Math.max(p.frei, t));
      if (a.miene && p) p.miene.push([wunsch ?? Math.max(t, p.frei), a.miene]); if (a.miene && !MIENEN[a.miene]) melde(`Die Miene „${a.miene}“ gibt es nicht: ${Object.keys(MIENEN).join(", ")}`);
      if (hand) { const n = tut.slice(a.i + 1).find(b => b.wer === a.wer), folgt = !!n && !(n.wort || n.ab !== undefined || soll[n.i] !== undefined && soll[n.i] !== null) && tut.slice(a.i + 1, n.i).every(b => b.mit) || a.bleibt || !!n && ["nimmt", "haelt"].includes(a.tut); if (a.tut === "stempelt" && folgt && n?.tut !== "stempelt") r = liste[a.tut](hand, a, T0, W0, false); else r = liste[a.tut](hand, a, T0, W0, folgt); }
      else if (d) { let s = Math.max(wunsch ?? t, 0); if (s > 0 && viertel.length) { const probe = { erscheint: 4, faellt: 12, klingelt: 3, kippt: 10, wackelt: 2, dreht_um: 8 }[a.tut]; if (probe) s = imTakt(s, probe, wunsch !== undefined ? 5 : 0); } r = liste[a.tut](d, a, Math.max(s, d.frei ?? 0)); if (r) d.frei = a.tut === "wackelt" ? d.frei : r[2]; }
      else if (p) r = liste[a.tut](p, a, T0, W0); else r = liste[a.tut](null, a, Math.max(0, imTakt(wunsch ?? t, 0)));
      r ??= [t, t, t]; for (const e of new Set([...was, hatte, (p || hand)?.hat, d && !["wackelt", "klingelt", "aendert", "waechst"].includes(a.tut) ? d : null])) if (e) { e.benutzt = ["legt", "stellt", "klebt", "haengt_auf", "steckt", "haengt"].includes(a.tut) ? r[1] + 4 : r[2]; e.zuletzt = a.wer; }
      if (p && !["sagt", "denkt", "schaut"].includes(a.tut)) p.frei = Math.max(p.frei, r[2]); if (hand) hand.frei = Math.max(hand.frei, r[2]);
      for (let k = vorher; k < fehler.length; k++) if (!fehler[k].startsWith("Handlung")) fehler[k] = `${wort}: ${fehler[k]}`;
      aus.push({ i: a.i, ab: Math.round(r[0]), treffer: Math.round(r[1]), ende: Math.round(r[2]), klang: KLANG[a.tut] }); beginn = r[0]; ende = Math.max(a.mit ? ende : 0, r[2]);
    }
    merke.clear();
    const n = Math.max(2, Math.ceil(Math.max(...aus.map(a => a.ende), ...Object.values(haende).map(h => h.frei), 0)) + 1);

    /* ---- Ein Bild -------------------------------------------------------- */
    function hintergrund() {
      const boden = (l, r) => NATUR.platte(l, r, GRUND + 4, { tiefe: 62, dicke: 18 });
      if (buehne === "frei") return "";
      if (buehne === "tisch") return `<rect x="110" y="70" width="1700" height="1100" fill="${WEISS}" stroke="${INK}" stroke-width="6"/>`;
      if (buehne === "kante") return NATUR.platte(90, 1830, GRUND + 6, { tiefe: 120, dicke: 26, strich: 6 });
      if (buehne === "zimmer") return `<rect x="-20" y="${GRUND - 74}" width="1960" height="50" fill="${WEISS}" stroke="${INK}" stroke-width="5"/>` + boden(-200, 2120);
      if (buehne === "draussen") return NATUR.wolke(420, 210, 230, { form: 0 }) + NATUR.wolke(1480, 170, 190, { form: 1 }) + boden(-200, 2120) + pfadZug([250, 700, 1220, 1690].map((x, i) => `M${x + i * 13},${GRUND - 14}l-9,-24m9,24l2,-30m-2,30l13,-22`).join(""), 4);
      return boden(stueck.von ?? 230, stueck.bis ?? 1690);
    }
    const grund = `<defs>${requisitStift.defs}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/>` + hintergrund();
    function bild(f) {
      jetzt.f = f; for (const d of Object.values(dinge)) { for (const s of d.schrift) if (s.fort) { const u = s.fort(f); s.ab = f - u * 1e4; s.n = 1e4; if (u <= 0) s.ab = f + 1; } if (d.texte) { d.q = { ...d.q0 ?? (d.q0 = d.q) }; for (const [ab, w, v] of d.texte) if (f >= ab) d.q[w] = v; } }
      const stellen = {}, lose = reihe.filter(d => d.R && ["frei", "auf"].includes(woBei(d, f).art)), fertig = new Set(); let s = "", oben = "", vorn = "";
      figur = p => { const F = p.C && !fasstAn(p, f) ? Math.floor(f / 3) * 3 : f, S = stellen[p.id] = gekippt(stelleFigur(p, F, f), koerper(p, F).kipp); let st = ""; for (const q of p.stifte || []) if (f >= q.ab && f < q.bis) { const [x, y] = spitze(q.d, q.s, f), r = seiteVon(koerper(p, f).blick) || 1; st = `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r > 0 ? 180 + 38 : -38})"><path d="M0,0L16,-6H${8 * p.g}V6H16Z" fill="${WEISS}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`; } return st + S.svg; };
      const malt = d => { if (fertig.has(d)) return ""; fertig.add(d); let r = reihe.filter(p => p.grund && p.q.hinter === d.id).map(p => (fertig.add(p), figur(p))).join("") + male(d, f); for (const e of lose) if (woBei(e, f).art === "auf" && woBei(e, f).id === d.id) r += malt(e); return r; };
      for (const d of lose) if (!(woBei(d, f).art === "auf") && !d.q.vorn) s += malt(d);
      for (const p of reihe) if (p.grund && !fertig.has(p) && tuerStand(p, f) === null) s += figur(p);
      for (const d of lose) if (!fertig.has(d)) vorn += malt(d);
      for (const p of Object.values(figuren)) for (const b of p.blasen) oben += blase(p, b, f, stellen[p.id]);
      const haendeSvg = maleHaende(f);
      for (const k of kratzer) if (f >= k.ab && f < k.bis) oben += beiwerk(k, f);
      const ganz = grund + s + vorn + haendeSvg + oben; return finster(f) ? nachts(ganz) : ganz;
    }
    function beiwerk(k, f) {
      if (k.art === "laut") { const [x, y] = lage(k.d, f), h = hoehe(k.d, f), b = breite(k.d, f) / 2 + 26, u = (f - k.ab) % 11 / 11; let d = ""; for (const s of [-1, 1]) for (const i of [0, 1, 2]) { const a = (-28 + i * 28) * RAD, r0 = b + 16 * u, r = r0 + 26 * (1 - u); d += `M${r1(x + s * r0 * Math.cos(a))},${r1(y - h / 2 + r0 * Math.sin(a))}L${r1(x + s * r * Math.cos(a))},${r1(y - h / 2 + r * Math.sin(a))}`; } return pfadZug(d, 5); }
      if (k.art === "wasser") { const P = punkt(k.d, [-86, -88], f); let d = ""; for (let i = 0; i < 7; i++) { const u = ((f - k.ab) / 13 + i / 7) % 1; if ((f - k.ab) / 13 + i / 7 < 1 && i / 7 + (f - k.ab) / 13 < u) continue; const y = P[1] + (k.unten - P[1]) * u * u, x = P[0] - 34 * k.d.k * u + (i % 3 - 1) * 8; if (y < k.unten) d += `M${r1(x)},${r1(y)}l${nah ? "-7,40" : "-3,17"}`; } return pfadZug(d, nah ? 9 : 5); }
      return "";
    }
    const defs = COLLAGE.defs(Object.values(figuren).filter(p => p.C).map(p => [p.C.wer, p.C.stufe])) + (stueck.papierhand ? [...new Set(Object.values(PAPIERFORM))].map((a, i) => i ? COLLAGE.handDefs(a, null) : COLLAGE.handDefs(a, stueck.papierhand)).join("") : "") + COLLAGEDING.defs(Object.values(dinge).filter(d => d.stufe).map(d => [d.q.art, d.stufe]));
    return { n, tut: aus, fehler, bild, defs: defs && `<defs>${defs}</defs>`, dinge, figuren };
  }
  return { plane, MIENEN };
})();
