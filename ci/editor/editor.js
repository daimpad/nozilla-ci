/* ============================================================================
   CI-Editor: ein Profil einstellen, ansehen, hoch- und herunterladen. Alles
   bleibt im Browser. Zeigt das VideoStudio die Seite (?studio), kommen
   Speichern und Rendern auf dem eigenen Rechner dazu.
============================================================================ */
import { FARBEN, alsText, cssName, dateien, entpacke, form, kennung, kontrastVon, pruefe, schriftInfo, umfaerben, zahl, zip } from "./profil.mjs";

const $ = (id) => document.getElementById(id);
const el = (art, eigen = {}, ...kinder) => { const e = Object.assign(document.createElement(art), eigen); e.append(...kinder); return e; };
const STUDIO = ["127.0.0.1", "localhost"].includes(location.hostname) && new URLSearchParams(location.search).has("studio");

const VORLAGEN = { neu: ["Neues Profil", "../profil/nozilla/profil.json"], beispiel: ["Beispiel: Stadtbibliothek Schieferwiek", "../profil/beispiel/profil.json"],
  nozilla: ["nozilla", "../profil/nozilla/profil.json"] };
const F = "../project/fonts/", B = "../profil/beispiel/schriften/";
/** Mitgelieferte Schriften, alle unter der SIL Open Font License: Name, fetter Schnitt, normaler Schnitt. */
const SCHRIFTEN = [["Zilla Slab", F + "ZillaSlab-Bold.ttf"], ["Inter", F + "Inter-Bold.ttf", F + "Inter-Regular.ttf", F + "Inter-SemiBold.ttf"], ["Space Mono", F + "SpaceMono-Bold.ttf"],
  ["Sora", B + "Sora-Bold.ttf"], ["Source Sans 3", B + "SourceSans3-Bold.ttf", B + "SourceSans3-Regular.ttf", B + "SourceSans3-Bold.ttf"], ["Barlow", B + "Barlow-Bold.ttf"]];
const FARBNAMEN = { grund: ["Grund", "Hintergrund des Bildes"], flaeche: ["Fläche", "Karten, Figuren und Dinge"], tinte: ["Tinte", "Linien, Schrift, dunkle Flächen"],
  akzent: ["Akzent", "die eine farbige Stelle je Bild"], gedaempft: ["Leise Schrift", "Nebentexte"] };
const ROLLEN = { titel: ["Titel", "Überschriften und Karten, fetter Schnitt"], text: ["Text", "Tabellen und Listen, normaler Schnitt"], bezeichnung: ["Bezeichnung", "kurze Zeilen in Großbuchstaben, fetter Schnitt"] };

let p = null;                 // das Profil, wie es in profil.json steht
let d = {};                   // seine Dateien: {Name im Profil: Bytes}
let idVonHand = false;        // sonst folgt die Kennung dem Namen
let gespeichert = null;       // Stand auf dem Rechner, auf dem diese Fassung beruht (nur im VideoStudio)
let geaendert = false;
let ansicht = "motiv";
const bilder = {}, infos = {};

/* ── Meldungen ───────────────────────────────────────────────────────────── */
function melde(text, fehler = false, tu = null) {
  $("meldung").replaceChildren(text, ...(tu ? [" ", el("button", { type: "button", className: "meldung__tun", textContent: tu.name, onclick: versuche(tu.tu) })] : []));
  $("meldung").hidden = !text;
  $("meldung").classList.toggle("ist-fehler", fehler);
}
const versuche = (tu) => async (...a) => { try { await tu(...a); } catch (e) { melde(e.message, true); } };

/* ── Dateien ─────────────────────────────────────────────────────────────── */
const bytesVon = async (quelle) => {
  const antwort = await fetch(quelle);
  if (!antwort.ok) throw new Error(`${quelle.split("/").pop()} ließ sich nicht laden (${antwort.status}).`);
  return new Uint8Array(await antwort.arrayBuffer());
};
const einfach = (name) => name.split(/[\\/]/).pop();

/** Übernimmt ein Profil. `lies(Angabe)` liefert die Bytes einer Datei oder undefined. */
async function uebernimm(neu, lies) {
  const fehler = form(neu);
  if (fehler.length > 3) throw new Error("Diese Datei ist kein CI-Profil.");
  if (fehler.length) throw new Error(`Diese profil.json ist unvollständig. ${fehler.map((f) => f.text).join(" ")}`);
  const q = structuredClone(neu), inhalt = {};
  q.schriften.bezeichnung.sperrungEm ??= 0.12;
  if (!q.schriften.text.dateiFett) delete q.schriften.text.dateiFett;
  for (const [feld, angabe] of dateien(neu)) {
    const ziel = feld === "wortmarke" ? einfach(angabe) : `schriften/${einfach(angabe)}`;
    if (feld === "wortmarke") q.wortmarke = ziel;
    else q.schriften[feld.split(".")[1]][feld.split(".")[2]] = ziel;
    const bytes = await lies(angabe);
    if (bytes) inhalt[ziel] = bytes;
  }
  p = q; d = inhalt; gespeichert = null; geaendert = false;
  idVonHand = p.id !== kennung(p.name);
  zeigeFassungen();
  schreibeFelder();
  await alles();
}

/** Öffnet etwas anderes. Was dabei an Ungespeichertem aus der Seite verschwindet, holt ein Knopf in der Meldung zurück. */
async function wechsle(oeffne, sage = () => [""]) {
  const vorher = geaendert ? { p, d, gespeichert, geaendert, idVonHand } : null, wahl = zuletztGewaehlt;
  try { await oeffne(); }
  catch (e) { $("vorlage").value = wahl; $("frueher").value = ""; throw e; }
  zuletztGewaehlt = $("vorlage").value;
  const [text, fehler] = sage();
  if (!vorher) return melde(text, fehler);
  melde(`${text} Ihre vorigen Änderungen waren noch nicht gespeichert.`.trim(), fehler, { name: "Zurückholen", tu: async () => {
    ({ p, d, gespeichert, geaendert, idVonHand } = vorher);
    $("vorlage").value = zuletztGewaehlt = wahl;
    schreibeFelder();
    await alles();
    if (STUDIO) await zeigeFrueher();
    melde("");
  } });
}
let zuletztGewaehlt = "";

async function vorlage(schluessel) {
  const adresse = VORLAGEN[schluessel][1], neu = await (await fetch(adresse)).json(), ab = adresse.replace(/[^/]*$/, "");
  if (schluessel === "neu") Object.assign(neu, { id: "neue-organisation", name: "Neue Organisation", claim: "", wortmarke: "wortmarke.svg" });
  await uebernimm(neu, (angabe) => (schluessel === "neu" && angabe === "wortmarke.svg" ? undefined : bytesVon(ab + angabe)));
  idVonHand = false;           // ein neuer Name soll auch die Kennung der Vorlage ablösen
}

/** Dateien von Hand: ein ZIP, eine profil.json mit ihren Dateien, oder nur Schrift und Wortmarke. */
async function hochgeladen(liste) {
  let inhalt = {};
  for (const datei of liste) {
    const bytes = new Uint8Array(await datei.arrayBuffer());
    if (/\.zip$/i.test(datei.name)) Object.assign(inhalt, await entpacke(bytes));
    else inhalt[datei.webkitRelativePath || datei.name] = bytes;
  }
  const profile = Object.keys(inhalt).filter((n) => einfach(n).toLowerCase() === "profil.json" || (/\.json$/i.test(n) && Object.keys(inhalt).length === 1));
  if (profile.length > 1) throw new Error("Hier liegen mehrere Profile. Bitte eines nach dem anderen hochladen.");
  if (!profile.length) {
    const marke = Object.keys(inhalt).find((n) => /\.(svg|png)$/i.test(n)), schrift = Object.keys(inhalt).filter((n) => /\.(ttf|otf)$/i.test(n));
    if (marke && !schrift.length) return neueMarke(einfach(marke), inhalt[marke]);
    throw new Error(schrift.length ? "Schriften bitte unten bei Titel, Text oder Bezeichnung wählen, damit klar ist, wofür sie gelten." : "Hier ist keine profil.json dabei.");
  }
  let neu;
  try { neu = JSON.parse(new TextDecoder().decode(inhalt[profile[0]])); } catch { throw new Error("Diese profil.json lässt sich nicht lesen."); }
  const ordner = profile[0].slice(0, -einfach(profile[0]).length);
  const mitgeliefert = Object.fromEntries(SCHRIFTEN.flatMap(([, ...orte]) => orte.map((o) => [einfach(o), o])));
  // Erst der genaue Ort, dann derselbe Dateiname: Wer Dateien einzeln wählt, verliert ihre Ordner
  await wechsle(() => uebernimm(neu, (angabe) => {
    const genau = inhalt[ordner + angabe.replace(/^\.\//, "")] || inhalt[Object.keys(inhalt).find((n) => einfach(n) === einfach(angabe))];
    return genau || (mitgeliefert[einfach(angabe)] ? bytesVon(mitgeliefert[einfach(angabe)]) : undefined);
  }).then(() => { $("vorlage").value = ""; }), () => {
    const fehlt = dateien(p).filter(([, n]) => !d[n]).map(([, n]) => einfach(n));
    return [`„${p.name}“ ist geladen.${fehlt.length ? ` Es fehlen noch: ${fehlt.join(", ")}.` : ""}`, fehlt.length > 0];
  });
}

function neueMarke(name, bytes) {
  if (!/\.(svg|png)$/i.test(name)) throw new Error("Die Wortmarke ist ein SVG oder PNG.");
  const svg = /\.svg$/i.test(name), text = svg ? new TextDecoder().decode(bytes) : "";
  if (svg && !/<svg\b/.test(text)) throw new Error("Diese Datei ist kein SVG.");
  if (!svg && !(bytes[0] === 0x89 && bytes[1] === 0x50)) throw new Error("Diese Datei ist kein PNG.");
  delete d[p.wortmarke];
  p.wortmarke = svg ? "wortmarke.svg" : "wortmarke.png";
  d[p.wortmarke] = bytes;
  melde(svg && /<text\b/.test(text) ? "Diese Wortmarke enthält Text statt Umrissen. Im Film steht er womöglich in einer Ersatzschrift. Bitte ein SVG verwenden, in dem die Schrift in Pfade umgewandelt ist." : "", true);
  return aendere();
}

async function neueSchrift(rolle, feld, name, bytes, familie) {
  const info = schriftInfo(bytes), s = p.schriften[rolle], alt = s[feld];
  s[feld] = `schriften/${name.replace(/[^\w.-]+/g, "-")}`;
  if (feld === "datei") {
    s.familie = (familie || info.familie || name.replace(/\.\w+$/, "")).replace(/["'<>;,&]/g, " ").trim();
    if (rolle === "text") delete s.dateiFett;       // ein fetter Schnitt der alten Schrift passt nicht mehr
  }
  d[s[feld]] = bytes;
  if (alt && !dateien(p).some(([, n]) => n === alt)) delete d[alt];
  schreibeFelder();
  await aendere();
}

/** Nur die Dateien, die das Profil nennt, mit profil.json. */
const paket = () => ({ "profil.json": new TextEncoder().encode(alsText(p)), ...Object.fromEntries(dateien(p).filter(([, n]) => d[n]).map(([, n]) => [n, d[n]])) });

function herunterladen() {
  const adresse = URL.createObjectURL(new Blob([zip(paket())], { type: "application/zip" }));
  el("a", { href: adresse, download: `${p.id || "profil"}.zip` }).click();
  setTimeout(() => URL.revokeObjectURL(adresse), 10000);
  const offen = pruefe(p, (n) => n in d).length;
  melde(offen ? "Das Profil ist heruntergeladen. Vor dem Rendern ist noch etwas zu klären, siehe Prüfung." : "Das Profil ist heruntergeladen.");
}

/* ── Zwischenstand im Browser, damit ein Neuladen nichts kostet ──────────── */
const lager = (art, tu) => new Promise((ja, nein) => {
  const auf = indexedDB.open("ci-editor", 1);
  auf.onupgradeneeded = () => auf.result.createObjectStore("stand");
  auf.onerror = () => nein(auf.error);
  auf.onsuccess = () => {
    const vorgang = auf.result.transaction("stand", art), anfrage = tu(vorgang.objectStore("stand"));
    vorgang.oncomplete = () => { auf.result.close(); ja(anfrage.result); };
    vorgang.onerror = vorgang.onabort = () => nein(vorgang.error);
  };
});
let sichern;
const merke = () => { clearTimeout(sichern); sichern = setTimeout(() => lager("readwrite", (s) => s.put({ p, d, gespeichert, geaendert }, "jetzt")).catch(() => {}), 400); };

/* ── Bedienfelder ────────────────────────────────────────────────────────── */
const hole = (pfad) => pfad.split(".").reduce((o, k) => o[k], p);
const setze = (pfad, wert) => { const t = pfad.split("."), k = t.pop(); t.reduce((o, n) => o[n], p)[k] = wert; };

function baueFelder() {
  for (const [k, [name]] of Object.entries(VORLAGEN)) $("vorlage").append(new Option(name, k));
  $("vorlage").append(new Option("Eigenes Profil", "", false, false));
  $("vorlage").lastChild.hidden = true;
  for (const k of FARBEN) {
    const [name, zweck] = FARBNAMEN[k];
    const zeile = el("div", { className: "farbe" },
      el("input", { type: "color", id: `farbe-${k}`, ariaLabel: `${name}, Farbe wählen` }),
      el("div", {}, el("b", { textContent: name }), el("small", { id: `zweck-${k}`, textContent: zweck })),
      el("input", { className: "nz-input mono", id: `wert-${k}`, maxLength: 7, spellcheck: false, ariaLabel: `${name} als Farbwert` }));
    zeile.dataset.feld = `farben.${k}`;
    if (k === "gedaempft") zeile.append(el("label", { className: "deckkraft" }, "Deckkraft", el("input", { type: "range", className: "nz-range", id: "deckkraft", min: 30, max: 100 }), el("output", { id: "deckkraft-wert" })));
    $("farben").append(zeile);
    const neu = (wert) => {
      const mit = k === "gedaempft" ? wert + Math.round($("deckkraft").value * 2.55).toString(16).padStart(2, "0").toUpperCase() : wert;
      p.farben[k] = mit;
      aendere();
    };
    $(`farbe-${k}`).addEventListener("input", (e) => { $(`wert-${k}`).value = e.target.value.toUpperCase(); neu(e.target.value.toUpperCase()); });
    $(`wert-${k}`).addEventListener("input", (e) => {
      let wert = e.target.value.trim().toUpperCase().replace(/^#?/, "#");
      if (/^#[0-9A-F]{3}$/.test(wert) && e.inputType === "insertFromPaste") wert = "#" + [...wert.slice(1)].map((z) => z + z).join("");
      if (/^#[0-9A-F]{6}$/.test(wert)) { $(`farbe-${k}`).value = wert; neu(wert); }
    });
    $(`wert-${k}`).addEventListener("change", schreibeFelder);         // eine halbe Eingabe fällt auf den gültigen Wert zurück
    if (k === "gedaempft") $("deckkraft").addEventListener("input", () => { $("deckkraft-wert").value = `${$("deckkraft").value} %`; neu(p.farben.gedaempft.slice(0, 7)); });
  }
  for (const [rolle, [name, zweck]] of Object.entries(ROLLEN)) {
    const wahl = el("select", { className: "nz-select", id: `schrift-${rolle}`, ariaLabel: `Schrift für ${name}` });
    for (const [familie, fett, normal] of SCHRIFTEN) if (rolle !== "text" || normal) wahl.append(new Option(familie, familie));
    wahl.append(new Option("", "eigene"));
    const lade = (feld, text) => {
      const eingabe = el("input", { type: "file", className: "nz-sr-only", accept: ".ttf,.otf" });
      eingabe.addEventListener("change", versuche(async () => {
        const datei = eingabe.files[0];
        eingabe.value = "";
        if (datei) { await neueSchrift(rolle, feld, datei.name, new Uint8Array(await datei.arrayBuffer())); melde(""); }
      }));
      return el("label", { className: "nz-btn nz-btn--secondary nz-btn--sm" }, text, eingabe);
    };
    const zeile = el("div", { className: "schrift" }, el("div", { className: "schrift__kopf" }, el("b", { textContent: name }), el("small", { textContent: zweck })),
      el("div", { className: "schrift__wahl" }, wahl, lade("datei", "Eigene Datei")));
    zeile.dataset.feld = `schriften.${rolle}`;
    if (rolle === "text") zeile.append(el("div", { className: "schrift__wahl", id: "fett", style: "margin-top:10px" }, el("small", { className: "nz-muted", id: "fett-name" }), lade("dateiFett", "Fetter Schnitt")));
    if (rolle === "bezeichnung") {
      const regler = el("input", { type: "range", className: "nz-range", min: 0, max: 0.3, step: 0.01, id: "sperrung" });
      regler.addEventListener("input", () => { p.schriften.bezeichnung.sperrungEm = Number(regler.value); $("sperrung-wert").value = zahl(regler.value); aendere(); });
      zeile.append(el("label", { className: "nz-field" }, el("span", { className: "nz-field__label" }, "Sperrung ", el("output", { id: "sperrung-wert" })), regler));
    }
    $("schriften").append(zeile);
    wahl.addEventListener("change", versuche(async () => {
      const [familie, fett, normal, halbfett] = SCHRIFTEN.find(([n]) => n === wahl.value), ort = rolle === "text" ? normal : fett;
      await neueSchrift(rolle, "datei", einfach(ort), await bytesVon(ort), familie);
      if (rolle === "text" && halbfett) await neueSchrift("text", "dateiFett", einfach(halbfett), await bytesVon(halbfett));
    }));
  }
  for (const feld of document.querySelectorAll("[data-pfad]")) feld.addEventListener("input", () => {
    const pfad = feld.dataset.pfad;
    setze(pfad, feld.type === "range" ? Number(feld.value) : feld.value);
    if (pfad === "id") idVonHand = feld.value !== "";
    if (pfad === "name" && !idVonHand) document.querySelector('[data-pfad="id"]').value = p.id = kennung(p.name);
    aendere();
  });
  for (const [k, [name]] of Object.entries(ANSICHTEN)) {
    const knopf = el("button", { type: "button", id: `ansicht-${k}` }, el("div", { className: "rahmen" }), el("span", { textContent: name }));
    knopf.addEventListener("click", () => { ansicht = k; zeichne(); });
    $("streifen").append(knopf);
  }
  $("gross").append(el("div", { className: "rahmen" }));
}

function schreibeFelder() {
  for (const feld of document.querySelectorAll("[data-pfad]")) feld.value = hole(feld.dataset.pfad);
  for (const k of FARBEN) {
    const wert = String(p.farben[k]).slice(0, 7).toUpperCase();
    $(`farbe-${k}`).value = $(`wert-${k}`).value = wert;
  }
  const g = p.farben.gedaempft;
  $("deckkraft").value = g.length === 9 ? Math.round(parseInt(g.slice(7), 16) / 2.55) : 100;
  $("deckkraft-wert").value = `${$("deckkraft").value} %`;
  for (const rolle of Object.keys(ROLLEN)) {
    const s = p.schriften[rolle], wahl = $(`schrift-${rolle}`), eigene = wahl.querySelector('[value="eigene"]');
    const bekannt = SCHRIFTEN.some(([n, ...orte]) => n === s.familie && orte.some((o) => einfach(o) === einfach(s.datei)));
    eigene.textContent = `${s.familie} (eigene Datei)`;
    eigene.hidden = bekannt;
    wahl.value = bekannt ? s.familie : "eigene";
  }
  $("fett-name").textContent = p.schriften.text.dateiFett ? `Fett: ${einfach(p.schriften.text.dateiFett)}` : "Ohne fetten Schnitt, das ist möglich.";
  $("sperrung").value = p.schriften.bezeichnung.sperrungEm;
  $("sperrung-wert").value = zahl(p.schriften.bezeichnung.sperrungEm);
}

/* ── Vorschau ────────────────────────────────────────────────────────────── */
const maskiere = (t) => t.replace(/[&<>"]/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[z]));
const blatt = (stil, innen) => `<div class="blatt" style="position:absolute;${stil}">${innen}</div>`;
const punkte = ["Ding aussuchen", "Mit Ausweis <mark>leihen</mark>", "Zurückbringen"];
const balken = [["Bohrmaschine", 420, "<mark>18</mark>"], ["Leiter", 257, "11"], ["Kanu", 163, "7"]];
/* Maße aus dem VideoStudio, src/compositions/Erklaerfilm.tsx: Titel, Zusammenfassung, Abspann, Karte, Tabelle, Balken */
const ANSICHTEN = {
  titel: ["Titel", () => `<div class="mitte" style="gap:28px"><div class="bez">Bibliothek der Dinge · Folge 1</div><div class="tit" style="font-size:128px;line-height:1.08"><mark>Leihen</mark> statt<br>kaufen.</div></div>`],
  szene: ["Alltag", () => `<img class="zeichnung" alt="" src="${bilder.szene}"><div class="bez" style="position:absolute;left:1500px;top:120px;font-size:32px;background:var(--flaeche);border:2px solid;padding:6px 14px">Am Schalter</div>`],
  motiv: ["Motiv", () => `<img class="zeichnung" alt="" src="${bilder.motiv}">`],
  daten: ["Karten", () => blatt("left:120px;top:96px;padding:28px 36px 32px", `<div class="tit" style="font-size:64px;line-height:1.1">Leihen statt kaufen</div><div style="font-size:40px;margin-top:12px">Mit dem Ausweis</div>`)
    + blatt("left:120px;top:390px", `<table><tr><th class="bez">Ding</th><th class="bez">Leihfrist</th></tr><tr><td>Bohrmaschine</td><td>1 Woche</td></tr><tr><td>Leiter</td><td>2 Wochen</td></tr><tr><td>Kanu</td><td>1 Tag</td></tr></table>`)
    + blatt("left:1080px;top:390px;padding:32px 40px 36px;display:flex;flex-direction:column;gap:40px", balken.map(([n, w, z]) => `<div><div class="bez" style="height:42px">${n}</div><div style="display:flex;align-items:center;gap:24px;margin-top:4px;font-size:32px"><div style="width:420px"><div class="balken" style="width:${w}px"></div></div>${z}</div></div>`).join(""))],
  schluss: ["Fazit", () => blatt("left:120px;top:480px;transform:translateY(-50%);padding:48px 64px 48px 48px;display:flex;flex-direction:column;gap:40px", punkte.map((t, i) => `<div style="display:flex;align-items:center;gap:32px;font-size:52px;white-space:nowrap"><div class="zahl" style="width:80px;height:80px;font-size:40px">${i + 1}</div><div>${t}</div></div>`).join(""))],
  abspann: ["Abspann", () => `<div class="mitte" style="align-items:center;gap:36px">${bilder.marke ? `<img alt="" src="${bilder.marke}" style="width:560px;display:block">` : `<div class="tit leise" style="font-size:56px;border:3px dashed;padding:30px 48px">Hier steht die Wortmarke</div>`}${p.claim ? `<div class="tit" style="font-size:64px;line-height:1.2">${maskiere(p.claim)}</div>` : ""}<div class="bez" style="margin-top:12px">Mehr am Schalter</div></div>`],
};

const quellen = {};
function bildadresse(name, bytes, art) {
  if (bilder[name]) URL.revokeObjectURL(bilder[name]);
  bilder[name] = bytes ? URL.createObjectURL(new Blob([bytes], { type: art })) : "";
}

const geladen = {};
/** Setzt die Schriften des Profils unter festen Namen ein, damit die Schriften der Seite nicht aushelfen. */
async function ladeSchriften() {
  for (const [name, datei, dicke] of [["ci-titel", p.schriften.titel.datei, "700"], ["ci-text", p.schriften.text.datei, "400"], ["ci-bezeichnung", p.schriften.bezeichnung.datei, "700"]]) {
    const bytes = d[datei];
    if (geladen[name]?.bytes === bytes) continue;
    if (geladen[name]) document.fonts.delete(geladen[name].schrift);
    delete geladen[name]; delete infos[name];
    if (!bytes) continue;
    try {
      const schrift = await new FontFace(name, bytes, { weight: dicke }).load();
      document.fonts.add(schrift);
      geladen[name] = { bytes, schrift };
      infos[name] = schriftInfo(bytes);
    } catch (e) { infos[name] = { fehler: e.message || "lässt sich nicht lesen" }; }
  }
}

let farbstand = "", markenbytes = null;
function zeichne() {
  const f = p.farben;
  if (farbstand !== alsText(p).split("\n")[3]) {
    farbstand = alsText(p).split("\n")[3];
    for (const k of ["szene", "motiv"]) bildadresse(k, umfaerben(quellen[k], f), "image/svg+xml");
  }
  if (markenbytes !== d[p.wortmarke]) {
    markenbytes = d[p.wortmarke];
    bildadresse("marke", markenbytes, /png$/i.test(p.wortmarke) ? "image/png" : "image/svg+xml");
  }
  const stil = { "--grund": f.grund, "--flaeche": f.flaeche, "--tinte": f.tinte, "--akzent": f.akzent, "--gedaempft": f.gedaempft, "--schatten": `${p.karten.schatten}px`,
    "--radius": `${p.karten.radius}px`, "--sperrung": `${p.schriften.bezeichnung.sperrungEm}em` };
  const fuelle = (rahmen, k) => {
    const bild = el("div", { className: "bild", innerHTML: ANSICHTEN[k][1]() });
    for (const [n, w] of Object.entries(stil)) bild.style.setProperty(n, w);
    rahmen.replaceChildren(bild);
  };
  fuelle($("gross").firstChild, ansicht);
  for (const k of Object.keys(ANSICHTEN)) {
    const knopf = $(`ansicht-${k}`);
    knopf.setAttribute("aria-pressed", String(k === ansicht));
    fuelle(knopf.firstChild, k);
  }
  $("marke").style.background = f.grund;
  $("marke").replaceChildren(bilder.marke ? el("img", { src: bilder.marke, alt: "Wortmarke" }) : el("span", { className: "nz-small", style: `color:${f.tinte}`, textContent: "Noch keine Wortmarke" }));
  for (const feld of document.querySelectorAll("[data-zu]")) feld.value = `${hole(feld.dataset.zu)} px`;
}

/* ── Prüfung ─────────────────────────────────────────────────────────────── */
function zeigePruefung() {
  const fehler = pruefe(p, (n) => n in d), punkte = fehler.map((f) => ["ist-fehler", f.text]);
  for (const [name, rolle] of [["ci-titel", "titel"], ["ci-text", "text"], ["ci-bezeichnung", "bezeichnung"]]) {
    const i = infos[name], [titel] = ROLLEN[rolle];
    if (i?.fehler) punkte.push(["ist-fehler", `Schrift für ${titel}: ${i.fehler}`]);
    if (i?.fehlt?.length) punkte.push(["ist-hinweis", `Der Schrift für ${titel} fehlen Zeichen: ${i.fehlt.join(" ")}`]);
    if (i?.gesperrt) punkte.push(["ist-hinweis", `Die Schrift für ${titel} untersagt laut Datei die Einbettung. Bitte die Lizenz prüfen.`]);
  }
  if (!fehler.length) {
    const k = (a, b) => zahl((Math.floor(kontrastVon(p.farben, a, b) * 10) / 10).toFixed(1));
    punkte.unshift(["", `Farben sind lesbar. Kontrast der Tinte auf Grund ${k("tinte", "grund")}, auf Akzent ${k("tinte", "akzent")}, der leisen Schrift auf Grund ${k("gedaempft", "grund")}.`], ["", "Alle Dateien sind da."]);
  }
  $("befunde").replaceChildren(...punkte.map(([art, text]) => el("li", { className: art, textContent: text })));
  for (const e of document.querySelectorAll(".ist-falsch")) e.classList.remove("ist-falsch");
  for (const { feld } of fehler) {
    const ziel = document.querySelector(`[data-pfad="${feld}"]`) || (feld.startsWith("farben.") ? $(`wert-${feld.slice(7)}`) : feld === "wortmarke" ? $("marke") : feld.startsWith("schriften.") ? $(`schrift-${feld.split(".")[1]}`) : null);
    ziel?.classList.add("ist-falsch");
  }
  return fehler.length || Object.values(infos).some((i) => i.fehler);
}

async function alles() {
  await ladeSchriften();
  zeichne();
  const offen = zeigePruefung();
  if (STUDIO) {
    $("speichern").disabled = Boolean(offen); $("los").disabled = Boolean(offen) || laeuft;
    $("stand").textContent = geaendert || gespeichert?.id !== p.id ? "Noch nicht gespeichert" : "Gespeichert";
  }
  merke();
}
function aendere() {
  geaendert = true;
  if (bestaetigt) { bestaetigt = false; melde(""); }      // „Gespeichert unter …“ stimmt jetzt nicht mehr
  return alles();
}

/* ── Im VideoStudio: speichern und rendern ───────────────────────────────── */
let laeuft = false;
async function rufe(weg, inhalt) {
  let antwort;
  try { antwort = await fetch(weg, inhalt === undefined ? {} : { method: "POST", headers: { "Content-Type": "application/json", "X-VideoStudio": "1" }, body: JSON.stringify(inhalt) }); }
  catch { throw new Error("Das VideoStudio antwortet nicht. Läuft das Fenster mit dem Server noch?"); }
  const x = await antwort.json();
  if (!antwort.ok) throw Object.assign(new Error(x.error), { vorhanden: x.vorhanden });
  return x;
}
const alsB64 = (bytes) => { let t = ""; for (let i = 0; i < bytes.length; i += 32768) t += String.fromCharCode(...bytes.subarray(i, i + 32768)); return btoa(t); };
const ausB64 = (t) => Uint8Array.from(atob(t), (z) => z.charCodeAt(0));

function zeigeProfile(liste) {
  $("vorlage").querySelector("optgroup")?.remove();
  if (!liste.length) return;
  $("vorlage").append(el("optgroup", { label: "Auf diesem Rechner" }, ...liste.map((x) => new Option(x.name, `rechner/${x.id}`))));
}
/** Auch eine frühere Fassung kommt nur in die Seite. Auf dem Rechner ersetzt sie die jetzige erst mit „Profil speichern“. */
async function vomRechner(id, fassung = null) {
  const x = await rufe(`/api/brand/profile?${new URLSearchParams({ id, ...(fassung && { fassung }) })}`), inhalt = Object.fromEntries(Object.entries(x.dateien).map(([n, t]) => [n, ausB64(t)]));
  await uebernimm(JSON.parse(new TextDecoder().decode(inhalt["profil.json"])), (angabe) => inhalt[angabe]);
  gespeichert = { id, stand: x.stand };
  geaendert = fassung !== null;
  $("vorlage").value = `rechner/${id}`;
  zeigeFassungen(x.frueher);
  await alles();
}

const zeitText = (zeit) => new Date(zeit).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" });
function zeigeFassungen(liste = []) {
  $("frueher-feld").hidden = !liste.length;
  $("frueher").replaceChildren(new Option(`${liste.length} vorhanden`, ""), ...liste.map((x) => new Option(`bis ${zeitText(x.zeit)}`, x.id)));
}
/** Nach dem Neuladen und nach „Zurückholen“: Die Seite kennt das Profil schon, nur seine Fassungen nicht. */
async function zeigeFrueher() {
  zeigeFassungen(gespeichert ? (await rufe(`/api/brand/profile?${new URLSearchParams({ id: gespeichert.id })}`).catch(() => ({}))).frueher : []);
}

let ersetzen = null, bestaetigt = false;
async function speichere() {
  const stand = gespeichert?.id === p.id ? gespeichert.stand : ersetzen?.id === p.id ? ersetzen.stand : null;
  try {
    const x = await rufe("/api/brand/profile", { id: p.id, stand, dateien: Object.fromEntries(Object.entries(paket()).map(([n, b]) => [n, alsB64(b)])) });
    gespeichert = { id: x.id, stand: x.stand };
    geaendert = false; ersetzen = null;
    $("speichern").textContent = "Profil speichern";
    zeigeProfile(x.profile);
    $("vorlage").value = zuletztGewaehlt = `rechner/${x.id}`;
    zeigeFassungen(x.frueher);
    await alles();
    melde(`Gespeichert unter ${x.ordner}.`);
    bestaetigt = true;
    return true;
  } catch (e) {
    if (!e.vorhanden) throw e;
    ersetzen = { id: p.id, stand: e.vorhanden };         // der nächste Druck ersetzt genau diesen Stand
    $("speichern").textContent = "Vorhandenes ersetzen";
    melde(e.message, true);
    return false;
  }
}

/** Folgt einem Auftrag des Studios. Fortschritt und Abbrechen zeigt das Studio unter dieser Seite. */
async function verfolge(auftrag) {
  laeuft = true;
  $("los").disabled = true; $("ergebnis").hidden = true; $("schritt").hidden = false;
  $("schritt").textContent = "Wird gerendert. Den Fortschritt zeigt die Zeile am unteren Rand.";
  parent.postMessage({ auftrag: auftrag.id }, location.origin);
  try {
    while (auftrag.status === "laeuft") {
      await new Promise((r) => setTimeout(r, 1000));
      auftrag = (await rufe(`/api/jobs/${auftrag.id}`)).job;
    }
    if (auftrag.status === "fertig") zeigeErgebnis(auftrag.result);
    if (auftrag.status === "fehler") throw new Error(auftrag.error);
  } finally { laeuft = false; $("schritt").hidden = true; alles(); }
}
function zeigeErgebnis({ file, check, checkProblem }) {
  $("film").src = `/api/library/film/${file.split("/").slice(1).map(encodeURIComponent).join("/")}`;
  $("ablage").textContent = `Gespeichert unter ${file}`;
  const n = check?.fehler.length;
  $("urteil").textContent = checkProblem ? `Der Film ist fertig, ließ sich aber nicht prüfen: ${checkProblem}`
    : check ? (n ? `Die Prüfung hat ${n} Fehler gefunden.` : "Die Prüfung hat keinen Fehler gefunden.") : "";
  $("funde").replaceChildren(...(check?.fehler ?? []).map((f) => el("li", { textContent: [f.zeit, f.text].filter(Boolean).join(" · ") })));
  $("ergebnis").hidden = false;
}

async function starteImStudio() {
  document.body.classList.add("im-studio");
  $("portal").hidden = $("nur-online").hidden = true; $("nur-lokal").hidden = false;
  $("laden").classList.replace("nz-btn--primary", "nz-btn--secondary");      // hier ist Speichern der nächste Schritt
  $("laden").after($("speichern"));
  $("stand").hidden = false;
  $("frueher").addEventListener("change", versuche(async () => {
    const wahl = $("frueher").selectedOptions[0];
    if (!wahl.value) return;
    await wechsle(() => vomRechner(gespeichert.id, wahl.value), () => [`Das ist die Fassung ${wahl.text}. Gespeichert wird sie erst mit „Profil speichern“.`]);
  }));
  const x = await rufe("/api/brand");
  zeigeProfile(x.profile);
  const reihen = {};
  for (const f of x.folgen) (reihen[f.serie] ??= []).push(new Option(f.name, f.ordner));
  for (const [serie, eintraege] of Object.entries(reihen)) $("folge").append(el("optgroup", { label: serie }, ...eintraege));
  $("speichern").addEventListener("click", versuche(speichere));
  $("los").addEventListener("click", versuche(async () => {
    if ((geaendert || gespeichert?.id !== p.id) && !(await speichere())) return;
    await verfolge((await rufe("/api/brand/film", { profile: p.id, episode: $("folge").value || null, draft: $("fassung").value === "entwurf" })).job);
  }));
  if (x.auftrag) versuche(verfolge)(x.auftrag);
}

/* ── Start ───────────────────────────────────────────────────────────────── */
baueFelder();
new ResizeObserver((eintraege) => { for (const e of eintraege) e.target.style.setProperty("--m", e.contentRect.width / 1920); }).observe($("gross").firstChild);
const klein = new ResizeObserver((eintraege) => { for (const e of eintraege) e.target.style.setProperty("--m", e.contentRect.width / 1920); });
for (const r of $("streifen").querySelectorAll(".rahmen")) klein.observe(r);
$("vorlage").addEventListener("change", versuche(async () => {
  const wahl = $("vorlage").value;
  await wechsle(() => (wahl.startsWith("rechner/") ? vomRechner(wahl.slice(8)) : vorlage(wahl)));
}));
$("oeffnen").addEventListener("click", () => $("datei").click());
$("datei").addEventListener("change", versuche(async () => { const liste = [...$("datei").files]; $("datei").value = ""; if (liste.length) await hochgeladen(liste); }));
$("laden").addEventListener("click", versuche(herunterladen));
$("markendatei").addEventListener("change", versuche(async () => { const f = $("markendatei").files[0]; $("markendatei").value = ""; if (f) await neueMarke(f.name, new Uint8Array(await f.arrayBuffer())); }));
addEventListener("dragover", (e) => e.preventDefault());
addEventListener("drop", versuche(async (e) => { e.preventDefault(); if (e.dataTransfer.files.length) await hochgeladen([...e.dataTransfer.files]); }));

versuche(async () => {
  for (const k of ["szene", "motiv"]) quellen[k] = new TextDecoder().decode(await bytesVon(`editor/${k}.svg`));
  const alt = await lager("readonly", (s) => s.get("jetzt")).catch(() => null);
  if (STUDIO) await versuche(starteImStudio)();
  if (alt?.p && !form(alt.p).length) {
    ({ p, d, gespeichert, geaendert } = alt);
    idVonHand = p.id !== kennung(p.name);
    $("vorlage").value = gespeichert ? `rechner/${gespeichert.id}` : "";
    schreibeFelder();
    await alles();
    if (STUDIO) await zeigeFrueher();
  } else await vorlage("beispiel").then(() => { $("vorlage").value = "beispiel"; });
  zuletztGewaehlt = $("vorlage").value;
})();
