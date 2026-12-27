/* ============================================================================
   Requisiten: flach gezeichnete Dinge, die eine Figur oder die große Hand nimmt, trägt, legt, umdreht (HANDLUNG.md).
     REQUISIT.karton = { zweck, b, h, griff, …, zeichne(z, o) }
   Jede Datei requisiten-*.js in diesem Ordner trägt welche ein und wird von selbst geladen.

   Maß 1 = 1 Bildpunkt neben einer Figur mit g = 4.5 (rund 430 hoch). Der Fußpunkt, unten in der Mitte, liegt bei (0, 0); nach oben negativ.
   b, h     Breite und Höhe
   griff    wie eine Figur es hält: vorn (beide Hände), henkel (hängt am Arm), stiel (eine Hand vor der Brust), hoch (Stiel mit beiden Händen),
            arm (unter dem Arm), fest (wird nicht getragen)
   an       [x, y] Punkt, an dem Henkel, Stiel oder die große Hand es fasst; ohne Angabe die Mitte
   auf      [y, links, rechts] Fläche, auf der etwas steht;  auf: 0 … ohne Angabe die Oberkante
   in       [y, b] Boden und Breite eines Hohlraums, in den etwas fällt; zeichne gibt dann [hinten, vorn] zurück
   werte    was sich ändern kann, mit Anfangswert: { offen: 0 }; eine Handlung ändert jeden Wert mit „aendert“
   spiegelt true: Umgedreht zeigt es sein Spiegelbild (Hörer, Schuh), sonst zeichnet es die Rückseite selbst
   schrift  [x, y, b, h] Feld, in das eine Hand schreibt
   text     steht im Feld „text“ einer Szene; dreht sich das Ding um, zeigt es „rueck“

   zeichne(z, o): z ist der Stift, o sind die Werte mit text, rueck, hinten (Rückseite zu sehen), gruen (trägt die grüne Stelle), f (Bild).
     z.kiste(x, y, b, h, fuell, w)   Rechteck ab links oben       z.eck([[x, y], …], fuell, w)       Vieleck
     z.form(d, fuell, w)             geschlossene Form            z.zug(d, w, farbe)                 offene Linie
     z.ring(x, y, r, fuell, w)       Kreis                        z.oval(x, y, rx, ry, fuell, w)     Ellipse
     z.text(t, x, y, b, h, { farbe, art, dreh, links })           Schrift, mittig um (x, y), so groß wie das Feld b × h es zulässt
     z.gruppe(svg, { x, y, dreh, sx, sy })                        verschoben, gedreht, gestreckt
     z.A, z.I Umriss und innere Linie; z.RASTER Punktraster als Füllung; z.GRUEN die grüne Stelle oder Weiß
   Pfade in d nur mit M L H V Q T C S Z (groß oder klein), keine Bögen A: Der Stift vergrößert die Zahlen, nicht die Linie.
============================================================================ */
"use strict";
const REQUISIT = {};
const requisitStift = (() => {
  const MONO = 0.612, KLEINSTE = 28;      // Breite eines Zeichens der Space Mono je Schriftgröße; kleinste Schrift im Bild (G-106)
  /* Breiten der Zilla Slab Bold in Hundertsteln der Schriftgröße (project/fonts/zilla-slab-bold-umrisse.json): So passt ein Wort auch ohne Browser */
  const WEITEN = { 19: " ", 21: "'", 22: ",’‚", 23: ".·‘", 24: "|", 25: ":;", 26: "!j", 28: "l", 29: "()", 30: "[]i{}", 32: "-", 34: "f", 35: "I", 36: "°", 37: "×", 38: "/", 39: "\"", 40: "+1<>t“”„", 42: "*\\", 44: "`r", 46: "s", 47: "^cç", 48: "?ezèé", 49: "$J", 50: "7_", 51: "aàâä", 52: "5oö", 53: "3vy", 54: "2689=x", 55: "bkq", 56: "LS", 57: "#4Fdgp~", 58: "0huü", 59: "EZnñ–€", 60: "P", 62: "B", 63: "§", 64: "CR", 65: "TY", 66: "…", 67: "KX", 68: "GVß", 69: "AÄ", 70: "&D", 71: "OÖ", 72: "QUÜ", 74: "%", 76: "HNw", 88: "m", 89: "@", 90: "M", 99: "W", 103: "—" }, JE = {}; for (const w in WEITEN) for (const c of WEITEN[w]) JE[c] = w / 100;
  const lang = (t, art = "mono") => art === "mono" ? t.length * MONO : [...t].reduce((s, c) => s + (JE[c] ?? 0.6), 0);
  const rein = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  /* Text so auf Zeilen verteilt, dass er so groß wie möglich wird: { zeilen, gr } */
  function satz(t, b, h, art = "mono", hoechst = 400) {
    const teile = String(t).split("\n");
    let best = { gr: 0, zeilen: teile };
    const probe = zeilen => { const gr = Math.min(b / Math.max(...zeilen.map(z => lang(z, art))), h / (zeilen.length * 1.12 - 0.22), hoechst); if (gr > best.gr) best = { gr, zeilen }; };
    if (teile.length > 1) probe(teile);
    else {
      const w = teile[0].split(" "), n = w.length;
      for (let m = 0; m < 1 << Math.min(n - 1, 8); m++) { const z = [w[0]]; for (let i = 1; i < n; i++) if (m >> (i - 1) & 1) z.push(w[i]); else z[z.length - 1] += " " + w[i]; probe(z); }
    }
    return best;
  }
  const schrift = (art, gr, farbe, anker) => `font-family="${art === "mono" ? "'Space Mono',monospace" : "'Zilla Slab',serif"}" font-weight="700" font-size="${r1(gr)}" fill="${farbe}" text-anchor="${anker}"`;
  return Object.assign((k = 1, { nah = false, gruen = false, melde = () => {}, name = "" } = {}) => {
    const A = nah ? 6 : 5, I = nah ? 4 : 3.5, q = v => r1(v * k), GR = gruen ? GRUEN : WEISS;
    const pfad = d => d.replace(/-?\d*\.?\d+(e-?\d+)?/g, v => q(+v));
    const rand = (fuell, w) => `fill="${fuell}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
    const z = {
      k, A, I, nah, q, RASTER: "url(#requisit-raster)", GRUEN: GR, satz,
      kiste: (x, y, b, h, fuell = WEISS, w = A) => `<rect x="${q(x)}" y="${q(y)}" width="${q(b)}" height="${q(h)}" ${rand(fuell, w)}/>`,
      flaeche: (d, fuell) => `<path d="${pfad(d)}" fill="${fuell}"/>`,
      eck: (p, fuell = WEISS, w = A) => `<polygon points="${p.map(e => q(e[0]) + "," + q(e[1])).join(" ")}" ${rand(fuell, w)}/>`,
      form: (d, fuell = WEISS, w = A) => `<path d="${pfad(d)}" ${rand(fuell, w)}/>`,
      zug: (d, w = I, farbe = INK) => `<path d="${pfad(d)}" fill="none" stroke="${farbe}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
      ring: (x, y, r, fuell = WEISS, w = A) => `<circle cx="${q(x)}" cy="${q(y)}" r="${q(r)}" ${rand(fuell, w)}/>`,
      oval: (x, y, rx, ry, fuell = WEISS, w = A) => `<ellipse cx="${q(x)}" cy="${q(y)}" rx="${q(rx)}" ry="${q(ry)}" ${rand(fuell, w)}/>`,
      gruppe: (svg, { x = 0, y = 0, dreh = 0, sx = 1, sy = 1 } = {}) => `<g transform="translate(${q(x)} ${q(y)})${dreh ? ` rotate(${r1(dreh)})` : ""}${sx !== 1 || sy !== 1 ? ` scale(${Math.round(sx * 1e3) / 1e3} ${Math.round(sy * 1e3) / 1e3})` : ""}">${svg}</g>`,
      text(t, x, y, b, h, { farbe = INK, art = "mono", dreh = 0, links = false, hoechst = 1e3 } = {}) {
        if (t === undefined || t === null || t === "") return "";
        const { gr, zeilen } = satz(t, b * k, h * k, art, hoechst * k);
        if (gr < KLEINSTE - 0.05) melde(`„${t}“ passt nicht auf ${name || "das Ding"}: ${r1(gr)} statt mindestens ${KLEINSTE} Bildpunkte. Kürzer schreiben oder das Ding größer machen (groesse).`);
        const y0 = y * k - (zeilen.length - 1) * gr * 0.56 + gr * 0.34, X = links ? q(x - b / 2) : q(x);
        const s = zeilen.map((l, i) => `<text x="${X}" y="${r1(y0 + i * gr * 1.12)}" ${schrift(art, gr, farbe, links ? "start" : "middle")}>${rein(l)}</text>`).join("");
        return dreh ? `<g transform="rotate(${dreh} ${q(x)} ${q(y)})">${s}</g>` : s;
      },
      /* Zeilen als Striche: n Zeilen im Feld ab links oben, die letzte kürzer */
      zeilen: (x, y, b, n, abstand, w = I, farbe = INK) => { let d = ""; for (let i = 0; i < n; i++) d += `M${x},${y + i * abstand}h${i === n - 1 && n > 1 ? b * 0.6 : b}`; return z.zug(d, w, farbe); },
      haken: (x, y, g, w = nah ? 10 : 8, farbe = INK) => z.zug(`M${x - g},${y}L${x - g * 0.25},${y + g * 0.75}L${x + g},${y - g * 0.8}`, w, farbe),
      kreuz: (x, y, g, w = nah ? 10 : 8, farbe = INK) => z.zug(`M${x - g},${y - g}L${x + g},${y + g}M${x + g},${y - g}L${x - g},${y + g}`, w, farbe)
    };
    return z;
  }, { satz, lang, schrift, rein, KLEINSTE, defs: '<pattern id="requisit-raster" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="3" cy="3" r="1.3"/></pattern>' });
})();
/* Ein Fabelwesen oder Tier als Ding einer Handlung: seine Vorlage im Maß der Figur, die Linien so stark wie an ihr. Es steht, schaut nach rechts
   und wird nicht getragen; spiegel: true schaut nach links. */
const requisitGestalt = (name, svg) => {
  const [x, y, b, h] = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number), innen = svg.replace(/^[\s\S]*?<\/title>|<\/svg>\s*$/g, "");
  return { zweck: name, gruppe: "gestalt", b: b * 4.5, h: -y * 4.5, griff: "fest", werte: {},
    zeichne: (z, o) => `<g transform="scale(${r1(z.k * 4.5 * (o.spiegel ? -1 : 1) * 100) / 100} ${r1(z.k * 450) / 100})">${innen.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${r1(w * 2 / (z.k * 4.5) * 100) / 100}"`)}</g>` };
};
