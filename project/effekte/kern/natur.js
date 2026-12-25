/* ============================================================================
   Was in vielen Metaphern wiederkehrt und überall gleich aussehen soll: Wolke, Wasser, Leiter, Standfläche.

     NATUR.wolke(x, y, breite, { form, strich, fuell })           runde Wolke, (x, y) Mitte der Unterkante; form 0 bis 2
     NATUR.moire(id, f, { tempo, dichte, tinte })                 <defs> für eine bewegte Fläche; danach fill="url(#id)"
     NATUR.wasser(id, f, { oben, unten, links, rechts, welle, laenge, tempo, strich, tinte })   Wasser mit Moiré
     NATUR.wellenhoehe(f, x, { oben, welle, laenge, tempo })      Höhe der Oberfläche unter x: Boote und Flaschen setzen
     NATUR.leiter(x, unten, oben, { breit, sprosse, strich })     Leiter mit Abschluss oben und unten
     NATUR.platte(links, rechts, y, { tiefe, dicke, strich, fuell, seite })   Standfläche statt Horizontlinie; y: hier stehen Füße
============================================================================ */
"use strict";
const NATUR = (() => {
  const z = v => Math.round(v * 10) / 10;
  const kontur = (w, f) => ` fill="${f}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  /* Bögen als [Sehne x, Sehne y, Halbmesser] ab links unten, breite 100 */
  const FORMEN = [
    [[2, -19, 12], [15, -11, 11], [25, -9, 15.5], [23, 9, 14], [17, 13, 11.5], [8, 17, 10]],
    [[5, -16, 10], [22, -14, 14.5], [30, 2, 17], [24, 12, 13], [9, 16, 10]],
    [[3, -15, 9.5], [14, -10, 9.5], [20, -10, 12], [24, 6, 14], [18, 12, 11.5], [12, 17, 11]]];
  function wolke(x, y, breite, { form = 0, strich = 5, fuell = WEISS } = {}) {
    const s = breite / 100, l = FORMEN[form % FORMEN.length], b = l.reduce((a, q) => a + q[0], 0);
    return `<path d="M${z(x - b / 2 * s)} ${z(y)}${l.map(([dx, dy, r]) => `a${z(r * s)} ${z(r * s)} 0 0 1 ${z(dx * s)} ${z(dy * s)}`).join("")}Z"${kontur(strich, fuell)}/>`;
  }
  /* Zwei Punktraster, eines leicht gedreht und gedehnt: Wo sie sich treffen, entstehen Bänder, und schon ein kleiner Versatz lässt sie wandern */
  function moire(id, f, { tempo = 1, dichte = 1, tinte = 1, grund = WEISS } = {}) {
    const a = 7 / dichte, r = 1.25 * tinte, t = f * tempo, raster = (n, w, k, dx, dy) => `<pattern id="${id}${n}" width="${z(a)}" height="${z(a)}" patternUnits="userSpaceOnUse" patternTransform="translate(${z(dx)} ${z(dy)}) rotate(${w}) scale(${k})"><circle cx="${z(a / 2)}" cy="${z(a / 2)}" r="${r}" fill="${INK}"/></pattern>`;
    return `<defs>${raster("a", 0, 1, 0, 0)}${raster("b", 2.4, 1.035, -t * .06, 1.6 * Math.sin(t * .035))}<pattern id="${id}" width="${W * 2}" height="${H * 2}" x="${-W / 2}" y="${-H / 2}" patternUnits="userSpaceOnUse"><rect width="${W * 2}" height="${H * 2}" fill="${grund}"/><rect width="${W * 2}" height="${H * 2}" fill="url(#${id}a)"/><rect width="${W * 2}" height="${H * 2}" fill="url(#${id}b)"/></pattern></defs>`;
  }
  const wellenhoehe = (f, x, { oben, welle = 10, laenge = 210, tempo = 1 }) => oben + welle * (.7 * Math.sin(PI2 * (x / laenge - f * tempo / 75)) + .3 * Math.sin(PI2 * (x / (laenge * .62) + f * tempo / 110)));
  function wasser(id, f, { oben, unten = H + 20, links = -20, rechts = W + 20, welle = 10, laenge = 210, tempo = 1, strich = 5, tinte = 1, kanten = false }) {
    const p = []; for (let x = links; x < rechts; x += 15) p.push([x, wellenhoehe(f, x, { oben, welle, laenge, tempo })]); p.push([rechts, wellenhoehe(f, rechts, { oben, welle, laenge, tempo })]);
    const l = "M" + p.map(q => z(q[0]) + " " + z(q[1])).join("L"), zu = `${l}L${rechts} ${unten}L${links} ${unten}Z`;
    return moire(id, f, { tempo, tinte }) + `<path d="${zu}" fill="url(#${id})"/>` + `<path d="${kanten ? zu : l}"${kontur(strich, "none")}/>`;
  }
  function leiter(x, unten, oben, { breit = 72, sprosse = 38, strich = 5, dicke = 12 } = {}) {
    let s = ""; for (let y = unten - sprosse; y > oben + sprosse * .6; y -= sprosse) s += `<path d="M${z(x - breit)} ${z(y)}H${z(x + breit)}"${kontur(strich, "none")}/>`;
    return s + [-1, 1].map(q => `<rect x="${z(x + q * breit - dicke / 2)}" y="${z(oben)}" width="${dicke}" height="${z(unten - oben)}"${kontur(strich, WEISS)}/>`).join("") + `<rect x="${z(x - breit - dicke / 2)}" y="${z(oben)}" width="${2 * breit + dicke}" height="${dicke}"${kontur(strich, WEISS)}/>`;
  }
  /* Fläche leicht von oben gesehen: Füße stehen auf ihr, nicht auf einer Linie. Sie endet im Bild und trägt alles, was dazugehört */
  function platte(links, rechts, y, { tiefe = 46, dicke = 16, strich = 5, fuell = WEISS, seite = WEISS, schraeg = .9 } = {}) {
    const h = y - tiefe * .62, v = y + tiefe * .38, e = tiefe * schraeg;
    return `<path d="M${z(links - e * .4)} ${z(v)}H${z(rechts + e * .4)}V${z(v + dicke)}H${z(links - e * .4)}Z"${kontur(strich, seite)}/><path d="M${z(links + e * .6)} ${z(h)}H${z(rechts - e * .6)}L${z(rechts + e * .4)} ${z(v)}H${z(links - e * .4)}Z"${kontur(strich, fuell)}/>`;
  }
  return { wolke, moire, wasser, wellenhoehe, leiter, platte };
})();
