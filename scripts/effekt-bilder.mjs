#!/usr/bin/env node
/* Zeichnet Spezialeffekte (EFFEKTE.md) im Browser und gibt ihre Bilder als SVG zurück.

     node scripts/effekt-bilder.mjs <auftrag.json> <ergebnis.json>

   Auftrag:  {"effekte": [{"js", "paket", "variante", "vorlage", "szenen": {name: svg}, "koepfe": {name: KOPF}, "bilder": [[f, staerke], …]}]}
             ohne "bilder": Probe, vier Bilder über die ganze Länge, dazu jedes Bild einmal auf Abbrüche und die Prüfung,
             ob dasselbe Bild gleich bleibt
             mit "klein": Breite statt der Vorlagen je Bild ein verkleinertes WebP als data:-Adresse (scripts/build-motivbilder.py)
             mit "collage": {wer: Collagefigur} stehen diese statt der gezeichneten Figuren im Motiv (project/effekte/kern/tausch.js)
             mit "rollen": true statt der Bilder die Figuren des Motivs und wie gut sie sich übertragen lassen (scripts/build-besetzung.py)
             mit "messen": true statt der Bilder je Bild, wie viel sich gegen das vorige ändert (scripts/build-takt.py)
   Ergebnis: [[Inhalt eines <svg viewBox="0 0 1920 1080">, …], …] in der Reihenfolge des Auftrags

   Effekte auf einer Zeichenfläche werden zu einem <image> mit verlustfreiem WebP. effekte.py ruft das Skript auf.
   Für ein anderes CI nennt EFFEKTE_PROFIL eine Datei aus scripts/profil.py: {"schriften": [[Name, Gewicht, Datei]],
   "farben": je Kanal [r, g, b, fest]}. Rasterbilder bekommen die Farben hier, alles übrige färbt profil.py um.
   Playwright kommt aus dem Projekt oder aus der globalen Installation (npm install -g playwright). */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const CI = path.dirname(path.dirname(fileURLToPath(import.meta.url))), ORT = path.join(CI, "project", "effekte");
const SCHRIFTEN = [["Space Mono", 700, "SpaceMono-Bold"], ["Zilla Slab", 700, "ZillaSlab-Bold"], ["Inter", 400, "Inter-Regular"], ["Inter", 600, "Inter-SemiBold"]]
  .map(([name, g, datei]) => [name, g, path.join(CI, "project", "fonts", datei + ".ttf")]);
const PROFIL = process.env.EFFEKTE_PROFIL ? JSON.parse(fs.readFileSync(process.env.EFFEKTE_PROFIL, "utf8")) : null;

function playwright() {
  const orte = [CI, process.cwd()];
  try { orte.push(path.join(execFileSync("npm", ["root", "-g"], { encoding: "utf8", shell: process.platform === "win32" }).trim(), "x")); } catch { /* npm fehlt */ }
  for (const ort of orte) {
    const lade = createRequire(path.join(ort, "x.js"));
    for (const name of ["playwright", "@playwright/test", "playwright-core"]) try { return lade(name); } catch { /* weiter */ }
  }
  throw new Error("Playwright fehlt: npm install -g playwright && npx playwright install chromium");
}

/* läuft in der Seite: Rasterbilder in den Farben eines anderen CI. In Masken bleiben sie, dort sind Schwarz und Weiß ein Maß. */
async function umfaerben({ bild, farben }) {
  let aus = "", ab = 0;
  for (const m of bild.matchAll(/<mask\b[\s\S]*?<\/mask>|data:image\/[^"']+/g)) {
    aus += bild.slice(ab, m.index);
    ab = m.index + m[0].length;
    if (m[0].startsWith("<mask")) { aus += m[0]; continue; }
    const b = await createImageBitmap(await (await fetch(m[0])).blob());
    const l = Object.assign(document.createElement("canvas"), { width: b.width, height: b.height }), c = l.getContext("2d", { willReadFrequently: true });
    c.drawImage(b, 0, 0);
    const p = c.getImageData(0, 0, b.width, b.height), d = p.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], v = d[i + 2];
      for (let k = 0; k < 3; k++) d[i + k] = Math.round(farben[k][0] * r + farben[k][1] * g + farben[k][2] * v + farben[k][3]);
    }
    c.putImageData(p, 0, 0);
    aus += l.toDataURL("image/webp", 1);
  }
  return aus + bild.slice(ab);
}

/* läuft in der Seite */
async function zeichne({ auftrag, schriften }) {
  SCHRIFTEN = schriften;
  await Promise.all([...document.fonts].map(s => s.load()));
  Object.assign(SZENEN, auftrag.szenen || {});
  Object.assign(KOPF, auftrag.koepfe || {});
  const e = EFFEKTE[auftrag.js], serie = new XMLSerializer();
  const el = e.leinwand ? Object.assign(document.createElement("canvas"), { width: W, height: H }) : document.createElementNS(NS, "svg");
  if (!e.leinwand) el.setAttribute("viewBox", `0 0 ${W} ${H}`);
  document.body.replaceChildren(el);
  if (auftrag.collage) TAUSCH.besetze(e, auftrag.collage);
  const bau = () => e.baue(el, auftrag.variante || "", { ...(auftrag.vorlage || e.vorlage) });
  if (auftrag.rollen) return TAUSCH.rollen(e, bau);
  await bau();
  if (auftrag.klein) {
    const w = auftrag.klein, h = Math.round(w * H / W), klein = Object.assign(document.createElement("canvas"), { width: w, height: h }), c = klein.getContext("2d"), aus = [];
    c.imageSmoothingQuality = "high";
    for (const [f, an] of auftrag.bilder) {
      e.zeige(f, an);
      let quelle = el;
      if (!e.leinwand) { quelle = svgBild(TAUSCH.defs(e) + serie.serializeToString(el).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")); await quelle.decode(); }
      c.fillStyle = PAPIER; c.fillRect(0, 0, w, h); c.drawImage(quelle, 0, 0, w, h);
      aus.push(klein.toDataURL("image/webp", 0.8));
    }
    return aus;
  }
  if (auftrag.messen) {
    /* Anteil der Bildfläche, der sich gegen das vorige Bild ändert (in Millionstel), klein gezeichnet: So sieht es das Auge */
    const w = 240, h = 135, klein = Object.assign(document.createElement("canvas"), { width: w, height: h }), c = klein.getContext("2d", { willReadFrequently: true });
    const werte = [];
    let vorher = null;
    SCHRIFTEN = "";
    for (let f = 0; f < e.n; f++) {
      e.zeige(f, 1);
      let quelle = el;
      if (!e.leinwand) { quelle = svgBild(serie.serializeToString(el).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")); await quelle.decode(); }
      c.fillStyle = PAPIER; c.fillRect(0, 0, w, h); c.drawImage(quelle, 0, 0, w, h);
      const jetzt = c.getImageData(0, 0, w, h).data;
      let summe = 0;
      if (vorher) for (let i = 0; i < jetzt.length; i += 4) summe += Math.abs(jetzt[i] - vorher[i]) + Math.abs(jetzt[i + 1] - vorher[i + 1]) + Math.abs(jetzt[i + 2] - vorher[i + 2]);
      werte.push(Math.round(summe / (w * h * 765) * 1e6));
      vorher = jetzt;
    }
    return werte;
  }
  const probe = !auftrag.bilder, aus = [], fertig = new Map();
  const inhalt = () => TAUSCH.defs(e) + [...el.childNodes].map(x => serie.serializeToString(x)).join("").replaceAll(` xmlns="${NS}"`, "");
  for (const [f, an] of auftrag.bilder || [0, 0.3, 0.65, 1].map(t => [Math.min(Math.round(e.n * t), e.n - 1), 1])) {
    const k = f + "/" + an;
    if (!fertig.has(k)) {
      e.zeige(f, an);
      fertig.set(k, e.leinwand ? `<image width="${W}" height="${H}" href="${el.toDataURL("image/webp", 1)}"/>`
        : inhalt());
    }
    aus.push(fertig.get(k));
  }
  if (probe) {
    /* Bild für Bild: Ein Abbruch in einem einzigen Bild hält im Film und im Musterbogen alles an */
    const kaputt = new Map(); for (let f = 0; f < e.n; f++) try { e.zeige(f, 1); } catch (x) { kaputt.set(x.message, [...(kaputt.get(x.message) || []), f]); }
    if (kaputt.size) throw new Error([...kaputt].map(([m, l]) => `Bild ${l[0]}${l.length > 1 ? ` bis ${l[l.length - 1]}` : ""}: ${m}`).join("\n  "));
    /* erst nach einem Durchlauf vergleichen: Der erste setzt Attribute, die am Bild nichts ändern */
    const lauf = () => { for (const f of [Math.floor(e.n / 2), e.n - 1, 0]) e.zeige(f, 1); return e.leinwand ? el.toDataURL() : inhalt(); };
    if (lauf() !== lauf()) throw new Error("Bild 0 sieht beim zweiten Aufruf anders aus");
  }
  aus.forEach((b, i) => {
    const x = !e.leinwand && b.match(/.{0,60}(NaN|undefined|Infinity).{0,20}/);
    if (x) throw new Error(`ungültiger Wert im ${i + 1}. Bild: ${x[0]}`);
  });
  return probe ? [] : aus;
}

/* gemeinsame Bausteine neben kern.js, etwa hand.js: alle, nach Namen geordnet */
const BAUSTEINE = fs.readdirSync(path.join(ORT, "kern")).filter(d => d.endsWith(".js") && !["kern.js", "lies.js", "szenen.js"].includes(d)).sort();
const [von, nach] = process.argv.slice(2);
if (!nach) { console.error("Aufruf: node scripts/effekt-bilder.mjs <auftrag.json> <ergebnis.json>"); process.exit(2); }
const { effekte } = JSON.parse(fs.readFileSync(von, "utf8"));
const schriften = (PROFIL?.schriften || SCHRIFTEN).map(([name, g, datei]) => `@font-face{font-family:"${name}";font-weight:${g};src:url(data:font/ttf;base64,${fs.readFileSync(datei).toString("base64")})}`).join("");
const { chromium } = playwright();
const kanal = process.env.EFFEKTE_BROWSER;      // z. B. „chrome“: der installierte Browser statt des mitgelieferten
const browser = await chromium.launch(kanal ? { channel: kanal } : {});
const stufen = {}, einzeln = {}, masse = {}, schnipsel = (s, nur, messen) => {
  stufen[s] ??= fs.readFileSync(path.join(ORT, "collage", `teile-${s}.json`), "utf8");
  if (messen) return masse[s] ??= JSON.stringify(JSON.parse(stufen[s], (k, v) => k === "png" ? "" : v));
  if (!nur) return stufen[s];
  const alle = einzeln[s] ??= JSON.parse(stufen[s]);
  return JSON.stringify(Object.fromEntries(nur.filter(n => alle[n]).map(n => [n, alle[n]])));
};
/* Dinge und Tiere aus Fotos (collage:telefon): nur die, die im Bild vorkommen */
const fotodinge = {}, dingteile = (s, nur) => { const alle = fotodinge[s] ??= JSON.parse(fs.readFileSync(path.join(ORT, "collage", `dinge-${s}.json`), "utf8")); return Object.fromEntries(nur.map(n => [n, alle[n]])); };
const ergebnis = [];
let schlecht = 0, dran = 0;
const arbeite = async () => {
  while (dran < effekte.length) {
    const nr = dran++, auftrag = effekte[nr];
    const seite = await browser.newPage({ viewport: { width: 1920, height: 1080 } }), fehler = [];
    seite.on("pageerror", x => fehler.push(x.message));
    // Kaputte Pfade und negative Maße lässt der Browser still weg und meldet sie nur in der Konsole
    seite.on("console", m => { if (m.type() === "error" && m.text().startsWith("Error: <")) fehler.push(m.text().slice(0, 200)); });
    await seite.goto(pathToFileURL(path.join(ORT, "blatt.html")).href);
    const paket = path.join(ORT, "pakete", auftrag.paket);
    for (const s of [...["kern.js", ...BAUSTEINE, "szenen.js"].map(d => path.join(ORT, "kern", d)), path.join(paket, "szenen.js"), path.join(paket, "effekte.js")])
      if (fs.existsSync(s)) await seite.addScriptTag({ path: s });
    // Schnipsel der Collagefiguren einer Handlung (COLLAGE.md); Motive bringen ihre in szenen.js mit
    if (auftrag.collage || auftrag.rollen || /"(collage|papierhand)":/.test(JSON.stringify(auftrag.vorlage || ""))) {
      // Eine ganze Stufe wiegt bis 5 MB: Zum Messen genügen die Maße der Teile, für eine Besetzung die Teile ihrer Figuren
      const nur = auftrag.collage && !auftrag.rollen && await seite.evaluate(l => l.flatMap(w => COLLAGE.teile(w)), Object.values(auftrag.collage));
      for (const s of ["gross", "mittel", "klein"]) await seite.evaluate(([stufe, teile]) => COLLAGE.lade(stufe, JSON.parse(teile)), [s, schnipsel(s, nur, auftrag.rollen)]);
    }
    const dinge = [...new Set(JSON.stringify(auftrag.vorlage || "").match(/"collage:[a-z]+"/g) || [])].map(s => s.slice(1, -1));
    if (dinge.length) {
      const nur = await seite.evaluate(l => l.flatMap(n => REQUISIT[n]?.teile || []), dinge);
      for (const s of ["gross", "mittel", "klein"]) await seite.evaluate(([stufe, teile]) => COLLAGEDING.lade(stufe, teile), [s, dingteile(s, nur)]);
    }
    try {
      ergebnis[nr] = await seite.evaluate(zeichne, { auftrag, schriften });
      if (PROFIL && !auftrag.messen) {
        // Bilder ohne Bewegung kommen mehrfach vor: jedes nur einmal, und nur, wenn ein Rasterbild darin steckt
        const neu = new Map();
        for (const bild of new Set(ergebnis[nr])) neu.set(bild, bild.includes("data:image/") ? await seite.evaluate(umfaerben, { bild, farben: PROFIL.farben }) : bild);
        ergebnis[nr] = ergebnis[nr].map(b => neu.get(b));
      }
    } catch (x) {
      fehler.push(x.message);
    }
    if (fehler.length) { schlecht++; console.error(`✗ ${auftrag.paket}/${auftrag.js}: ${[...new Set(fehler)].join("\n  ").slice(0, 900)}`); }
    await seite.close();
  }
};
try {
  await Promise.all(Array.from({ length: Math.min(4, effekte.length) }, arbeite));
} finally {
  await browser.close();
}
if (schlecht) process.exit(1);
fs.writeFileSync(nach, JSON.stringify(ergebnis));
