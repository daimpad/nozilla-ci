/* ============================================================================
   CI-Profil im Browser: prüfen, umfärben, Schriften lesen, ZIP schreiben und
   lesen. Dieselben Regeln wie scripts/profil.py; scripts/pruefe-ci-editor.mjs
   vergleicht beide. Ohne DOM, damit Node die Datei prüfen kann.
============================================================================ */
export const FARBEN = ["grund", "flaeche", "tinte", "akzent", "gedaempft"];
export const KONTRAST = 4.5, HELL_AB = 0.75, DUNKEL_BIS = 0.08, ABSTAND = 60, GRENZE = 24;
const BAUSTEINE = { "#FFFEE5": "grund", "#FFFFFF": "flaeche", "#000000": "tinte", "#00FF9C": "akzent" };

/* ── Farben ──────────────────────────────────────────────────────────────── */
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const deckend = (farbe, grund) => {
  const a = farbe.length === 9 ? parseInt(farbe.slice(7), 16) / 255 : 1, g = rgb(grund);
  return rgb(farbe).map((f, i) => a * f + (1 - a) * g[i]);
};
export const leuchtdichte = (c) => {
  const [r, g, b] = c.map((x) => (x / 255 <= 0.04045 ? x / 255 / 12.92 : ((x / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const kontrast = (a, b) => {
  const [dunkel, hell] = [leuchtdichte(a), leuchtdichte(b)].sort((x, y) => x - y);
  return (hell + 0.05) / (dunkel + 0.05);
};
export const kontrastVon = (f, schrift, flaeche) => kontrast(deckend(f[schrift], f[flaeche]), rgb(f[flaeche]));

/** Ein fertiges Bild in den Farben des Profils, wie umfaerben() in scripts/profil.py: Masken bleiben, Formen ohne Füllung erben die Tinte. */
export function umfaerben(svg, farben) {
  const lang = (f) => {
    if (f.startsWith("rgb(")) return "#" + f.match(/[\d.]+/g).slice(0, 3).map((x) => Math.trunc(x).toString(16).padStart(2, "0")).join("").toUpperCase();
    f = ({ black: "#000000", white: "#FFFFFF" }[f] || f).toUpperCase();
    return f.length === 4 ? "#" + [...f.slice(1)].map((z) => z + z).join("") : f;
  };
  const stueck = (t) => t.replace(/((?<![\w-])(?:fill|stroke|stop-color|flood-color|lighting-color|color)\s*(?:=\s*["']|:)\s*)(#[0-9a-fA-F]{6}(?![0-9a-fA-F])|#[0-9a-fA-F]{3}(?![0-9a-fA-F])|black\b|white\b|rgb\([^)]*\))/g,
    (ganz, davor, farbe) => { const b = BAUSTEINE[lang(farbe)]; return b ? davor + farben[b] : ganz; });
  let aus = "", ab = 0;
  for (const m of svg.matchAll(/<mask\b.*?<\/mask>/gs)) {
    aus += stueck(svg.slice(ab, m.index)) + m[0].replace(/^<mask\b(?![^>]*\sfill=)/, '<mask fill="#000000" color="#000000"');
    ab = m.index + m[0].length;
  }
  return (aus + stueck(svg.slice(ab))).trim()
    .replace(/^(<svg\b[^>]*>)(.*)(<\/svg>)$/s, (_, auf, innen, zu) => `${auf}<g fill="${farben.tinte}" color="${farben.tinte}">${innen}</g>${zu}`);
}

/* ── Prüfung ─────────────────────────────────────────────────────────────── */
const ENDUNG = { schrift: /\.(ttf|otf)$/i, wortmarke: /\.(svg|png)$/i };

/** Dateien eines Profils: [Feld, Angabe], in der Reihenfolge von scripts/profil.py. */
export function dateien(p) {
  const s = p.schriften;
  return [["schriften.titel.datei", s.titel.datei], ["schriften.text.datei", s.text.datei],
    ...(s.text.dateiFett ? [["schriften.text.dateiFett", s.text.dateiFett]] : []),
    ["schriften.bezeichnung.datei", s.bezeichnung.datei], ["wortmarke", p.wortmarke]];
}

/** Fehlende und unbekannte Felder, damit eine fremde JSON-Datei nicht als Profil durchgeht. */
export function form(p) {
  const fehler = [];
  const felder = (d, soll, wo, kann = []) => {
    if (typeof d !== "object" || d === null || Array.isArray(d)) { fehler.push({ feld: wo, text: `${wo} fehlt.` }); return false; }
    for (const k of soll) if (!(k in d)) fehler.push({ feld: `${wo}.${k}`, text: `${wo}: „${k}“ fehlt.` });
    for (const k of Object.keys(d)) if (!soll.includes(k) && !kann.includes(k)) fehler.push({ feld: `${wo}.${k}`, text: `${wo}: „${k}“ ist kein Feld eines Profils.` });
    return soll.every((k) => k in d);
  };
  if (felder(p, ["id", "name", "farben", "schriften", "karten", "wortmarke", "claim"], "Profil")) {
    felder(p.farben, FARBEN, "farben");
    if (felder(p.schriften, ["titel", "text", "bezeichnung"], "schriften"))
      for (const [rolle, kann] of [["titel", []], ["text", ["dateiFett"]], ["bezeichnung", ["sperrungEm"]]]) felder(p.schriften[rolle], ["familie", "datei"], `schriften.${rolle}`, kann);
    felder(p.karten, ["schatten", "radius"], "karten");
  }
  return fehler;
}

/** Alle Fehler eines Profils als {feld, text}. `da` sagt, ob eine Datei des Profils vorliegt. */
export function pruefe(p, da = () => true) {
  const fehler = form(p), neu = (feld, text) => fehler.push({ feld, text });
  if (fehler.length) return fehler;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)) neu("id", "Die Kennung besteht nur aus Kleinbuchstaben, Ziffern und Bindestrichen.");
  if (!String(p.name).trim()) neu("name", "Der Name der Organisation fehlt.");
  const f = p.farben;
  const schlecht = FARBEN.filter((k) => !(k === "gedaempft" ? /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/ : /^#[0-9a-fA-F]{6}$/).test(f[k]));
  for (const k of schlecht) neu(`farben.${k}`, `„${f[k]}“ ist keine Farbe der Form #RRGGBB.`);
  if (!schlecht.length) {
    for (const k of ["grund", "flaeche"]) if (leuchtdichte(rgb(f[k])) < HELL_AB) neu(`farben.${k}`, "Diese Farbe ist zu dunkel. Vorerst gibt es nur helle Gründe.");
    if (leuchtdichte(rgb(f.tinte)) > DUNKEL_BIS) neu("farben.tinte", "Diese Farbe ist zu hell für Linien und große Flächen.");
    const namen = { tinte: "Die Tinte", gedaempft: "Die leise Schrift", akzent: "Akzent", grund: "Grund", flaeche: "Fläche" };
    for (const [schrift, flaeche] of [["tinte", "akzent"], ["gedaempft", "grund"], ["gedaempft", "flaeche"]]) {
      const k = kontrastVon(f, schrift, flaeche);
      if (k < KONTRAST) neu(`farben.${schrift === "tinte" ? "akzent" : "gedaempft"}`, `${namen[schrift]} hat auf „${namen[flaeche]}“ nur den Kontrast ${zahl(Math.floor(k * 10) / 10)}, nötig sind ${zahl(KONTRAST)}.`);
    }
    for (const k of ["grund", "flaeche", "tinte"])
      if (Math.hypot(...rgb(f.akzent).map((x, i) => x - rgb(f[k])[i])) < ABSTAND) neu("farben.akzent", `Der Akzent ist von „${{ grund: "Grund", flaeche: "Fläche", tinte: "Tinte" }[k]}“ kaum zu unterscheiden.`);
  }
  for (const rolle of ["titel", "text", "bezeichnung"]) {
    const name = String(p.schriften[rolle].familie);
    if (!name.trim()) neu(`schriften.${rolle}.familie`, "Der Name der Schrift fehlt.");
    if (/["'<>;,&]/.test(name)) neu(`schriften.${rolle}.familie`, `Der Name „${name}“ enthält Satzzeichen.`);
  }
  const sperrung = p.schriften.bezeichnung.sperrungEm ?? 0.12;
  if (!(sperrung >= 0 && sperrung <= 0.3)) neu("schriften.bezeichnung.sperrungEm", "Die Sperrung liegt nicht zwischen 0 und 0,3.");
  for (const k of ["schatten", "radius"]) if (!Number.isInteger(p.karten[k]) || p.karten[k] < 0 || p.karten[k] > GRENZE) neu(`karten.${k}`, `Hier steht keine ganze Zahl zwischen 0 und ${GRENZE}.`);
  for (const [feld, datei] of dateien(p)) {
    const art = feld === "wortmarke" ? "wortmarke" : "schrift";
    if (!ENDUNG[art].test(datei)) neu(feld, `„${datei}“ ist keine Datei mit der Endung ${art === "wortmarke" ? ".svg oder .png" : ".ttf oder .otf"}.`);
    else if (!da(datei)) neu(feld, `Die Datei ${datei} fehlt.`);
  }
  if (typeof p.claim !== "string") neu("claim", "Der Claim ist kein Text.");
  return fehler;
}

export const zahl = (x) => String(x).replace(".", ",");

/** Kennung aus dem Namen: „Bücherei Süd“ wird buecherei-sued. */
export const kennung = (name) => name.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Ein Schriftname wie „Source Sans 3“ gilt in CSS nur in Anführungszeichen; mit Anführungszeichen gilt jeder. */
export const cssName = (name) => `"${name.replace(/["\\]/g, "")}"`;

/* ── Schriftdatei lesen (TTF, OTF) ───────────────────────────────────────── */
/** {familie, fehlt, gesperrt}: Name in der Datei, fehlende deutsche Zeichen, Einbettung laut OS/2 untersagt. Wirft bei anderen Formaten. */
export function schriftInfo(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), kopf = d.byteLength > 12 ? d.getUint32(0) : 0;
  if (![0x00010000, 0x4f54544f, 0x74727565].includes(kopf)) {
    const web = [0x774f4646, 0x774f4632].includes(kopf);
    throw new Error(web ? "Das ist eine Webschrift (WOFF). Gebraucht wird die Schrift als TTF oder OTF." : "Diese Datei ist keine Schrift im Format TTF oder OTF.");
  }
  const tafel = {};
  for (let i = 0; i < d.getUint16(4); i++) {
    const o = 12 + 16 * i;
    tafel[String.fromCharCode(...bytes.subarray(o, o + 4))] = d.getUint32(o + 8);
  }
  if (!tafel.name || !tafel.cmap) throw new Error("Dieser Schrift fehlen Name oder Zeichentabelle.");
  const namen = {};
  const n = tafel.name, texte = n + d.getUint16(n + 4);
  for (let i = 0; i < d.getUint16(n + 2); i++) {
    const o = n + 6 + 12 * i, plattform = d.getUint16(o), sprache = d.getUint16(o + 4), art = d.getUint16(o + 6);
    if (art !== 1 && art !== 16) continue;
    const roh = bytes.subarray(texte + d.getUint16(o + 10), texte + d.getUint16(o + 10) + d.getUint16(o + 8));
    const text = new TextDecoder(plattform === 1 ? "macintosh" : "utf-16be").decode(roh);
    if (!namen[art] || (plattform === 3 && sprache === 0x409)) namen[art] = text;
  }
  const c = tafel.cmap;
  let beste = null;
  for (let i = 0; i < d.getUint16(c + 2); i++) {
    const o = c + d.getUint32(c + 4 + 8 * i + 4), format = d.getUint16(o);
    if (format === 12 || (format === 4 && beste?.format !== 12)) beste = { o, format };
  }
  const hat = (z) => {
    const { o, format } = beste;
    if (format === 12) {
      for (let i = 0; i < d.getUint32(o + 12); i++) if (z >= d.getUint32(o + 16 + 12 * i) && z <= d.getUint32(o + 20 + 12 * i)) return true;
      return false;
    }
    const s = d.getUint16(o + 6);                                   // doppelte Zahl der Abschnitte
    for (let i = 0; i < s; i += 2) {
      if (z > d.getUint16(o + 14 + i)) continue;
      const start = d.getUint16(o + 16 + s + i);
      if (z < start) return false;
      const versatz = o + 16 + 3 * s + i, ab = d.getUint16(versatz), delta = d.getUint16(o + 16 + 2 * s + i);
      const g = ab ? d.getUint16(versatz + ab + 2 * (z - start)) : z;
      return g !== 0 && ((g + delta) & 0xffff) !== 0;
    }
    return false;
  };
  if (!beste) throw new Error("Diese Schrift hat keine lesbare Zeichentabelle.");
  const zeichen = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789ÄÖÜäöüß„“–·…€"];
  return { familie: (namen[16] || namen[1] || "").trim(), fehlt: zeichen.filter((z) => !hat(z.codePointAt(0))),
    gesperrt: tafel["OS/2"] ? (d.getUint16(tafel["OS/2"] + 8) & 0xf) === 2 : false };
}

/* ── ZIP ─────────────────────────────────────────────────────────────────── */
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** ZIP ohne Kompression aus {name: Bytes}: Schriften und PNG sind schon dicht, und es braucht keine Bibliothek. */
export function zip(inhalt) {
  const teile = [], verzeichnis = [];
  let ort = 0, laenge = 0;
  for (const [name, bytes] of Object.entries(inhalt)) {
    const n = new TextEncoder().encode(name), kopf = new DataView(new ArrayBuffer(30)), eintrag = new DataView(new ArrayBuffer(46));
    // Fassung 2.0, Namen in UTF-8, unkomprimiert, fester Tag (1. 1. 1980): dieselben Angaben ergeben dieselbe Datei
    const felder = (d, o) => { d.setUint16(o, 20, true); d.setUint16(o + 2, 0x800, true); d.setUint16(o + 8, 0x21, true); d.setUint32(o + 10, crc32(bytes), true);
      d.setUint32(o + 14, bytes.length, true); d.setUint32(o + 18, bytes.length, true); d.setUint16(o + 22, n.length, true); };
    kopf.setUint32(0, 0x04034b50, true); felder(kopf, 4);
    eintrag.setUint32(0, 0x02014b50, true); eintrag.setUint16(4, 20, true); felder(eintrag, 6); eintrag.setUint32(42, ort, true);
    teile.push(new Uint8Array(kopf.buffer), n, bytes);
    verzeichnis.push(new Uint8Array(eintrag.buffer), n);
    ort += 30 + n.length + bytes.length;
    laenge += 46 + n.length;
  }
  const ende = new DataView(new ArrayBuffer(22)), zahlen = Object.keys(inhalt).length;
  ende.setUint32(0, 0x06054b50, true); ende.setUint16(8, zahlen, true); ende.setUint16(10, zahlen, true); ende.setUint32(12, laenge, true); ende.setUint32(16, ort, true);
  const alle = [...teile, ...verzeichnis, new Uint8Array(ende.buffer)], aus = new Uint8Array(ort + laenge + 22);
  let o = 0;
  for (const t of alle) { aus.set(t, o); o += t.length; }
  return aus;
}

/** {name: Bytes} aus einem ZIP, auch aus einem gepackten. Ordner und Begleitdateien von macOS fallen weg. */
export async function entpacke(bytes, hoechstens = 60e6) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let e = bytes.length - 22;
  while (e >= 0 && d.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("Dieses ZIP lässt sich nicht lesen.");
  const aus = {};
  let o = d.getUint32(e + 16, true), summe = 0;
  for (let i = d.getUint16(e + 10, true); i > 0; i--) {
    const art = d.getUint16(o + 10, true), gepackt = d.getUint32(o + 20, true), n = d.getUint16(o + 28, true), kopf = d.getUint32(o + 42, true);
    const name = new TextDecoder().decode(bytes.subarray(o + 46, o + 46 + n)).replace(/\\/g, "/");
    o += 46 + n + d.getUint16(o + 30, true) + d.getUint16(o + 32, true);
    if (name.endsWith("/") || name.startsWith("__MACOSX/") || /(^|\/)\._|\.DS_Store$/.test(name)) continue;
    const ab = kopf + 30 + d.getUint16(kopf + 26, true) + d.getUint16(kopf + 28, true), roh = bytes.subarray(ab, ab + gepackt);
    if (art !== 0 && art !== 8) throw new Error("Dieses ZIP ist mit einem unbekannten Verfahren gepackt oder verschlüsselt.");
    const stuecke = [];
    if (art === 0) stuecke.push(roh.slice()), summe += roh.length;
    else {
      const leser = new Blob([roh]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
      for (let t = await leser.read(); !t.done; t = await leser.read()) { stuecke.push(t.value); summe += t.value.length; if (summe > hoechstens) break; }
    }
    if (summe > hoechstens) throw new Error("Dieses ZIP ist größer als 60 MB.");
    aus[name] = new Uint8Array(await new Blob(stuecke).arrayBuffer());
  }
  return aus;
}

/** profil.json als Text, in der Ordnung der Vorlage. */
export function alsText(p) {
  const s = p.schriften, j = JSON.stringify;
  const zeile = (o) => "{" + Object.entries(o).filter(([, v]) => v !== undefined).map(([k, v]) => `${j(k)}: ${j(v)}`).join(", ") + "}";
  return `{
  "id": ${j(p.id)},
  "name": ${j(p.name)},
  "farben": ${zeile(Object.fromEntries(FARBEN.map((k) => [k, p.farben[k]])))},
  "schriften": {
    "titel": ${zeile({ familie: s.titel.familie, datei: s.titel.datei })},
    "text": ${zeile({ familie: s.text.familie, datei: s.text.datei, dateiFett: s.text.dateiFett || undefined })},
    "bezeichnung": ${zeile({ familie: s.bezeichnung.familie, datei: s.bezeichnung.datei, sperrungEm: s.bezeichnung.sperrungEm ?? 0.12 })}
  },
  "karten": ${zeile({ schatten: p.karten.schatten, radius: p.karten.radius })},
  "wortmarke": ${j(p.wortmarke)},
  "claim": ${j(p.claim)}
}
`;
}
