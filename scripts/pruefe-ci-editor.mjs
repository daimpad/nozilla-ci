#!/usr/bin/env node
/* CI-Editor (ci/editor/profil.mjs): prüft und färbt er wie scripts/profil.py? Dazu ZIP, Schriftname und Zeichen.
   Python: PYTHON oder python3, mit fonttools (scripts/requirements.txt).

       node scripts/pruefe-ci-editor.mjs */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { deflateRawSync } from "node:zlib";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as P from "../ci/editor/profil.mjs";

const CI = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const lies = (...t) => fs.readFileSync(path.join(CI, ...t));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ci-editor-"));
try {
  const beispiel = JSON.parse(lies("profil", "beispiel", "profil.json")), dateien = new Set(P.dateien(beispiel).map(([, n]) => n));
  const da = (n) => dateien.has(n) || fs.existsSync(path.join(CI, "profil", "beispiel", n));
  // Jeder Fall geht durch beide Prüfungen: gleich viele Fehler, an denselben Feldern
  const faelle = [() => {}, (d) => { d.farben.grund = "#203040"; }, (d) => { d.farben.tinte = "#8899AA"; }, (d) => { d.farben.akzent = "#0A2A5A"; }, (d) => { d.farben.akzent = "#FFFFF0"; },
    (d) => { d.farben.gedaempft = "#14284B60"; }, (d) => { d.farben.grund = "blau"; }, (d) => { d.karten.radius = 80; }, (d) => { d.karten.schatten = 1.5; }, (d) => { d.intro = "x.mp4"; },
    (d) => { d.schriften.titel.datei = "fehlt.ttf"; }, (d) => { d.schriften.text.datei = "schrift.woff2"; }, (d) => { d.schriften.titel.familie = 'So"ra'; }, (d) => { d.schriften.bezeichnung.sperrungEm = 1; },
    (d) => { delete d.claim; }, (d) => { d.id = "Mit Leerzeichen"; }, (d) => { delete d.schriften.text.dateiFett; delete d.schriften.bezeichnung.sperrungEm; }];
  const eingabe = faelle.map((aendere) => { const d = structuredClone(beispiel); aendere(d); return d; });
  const bilder = ["szene", "motiv"].map((n) => lies("ci", "editor", `${n}.svg`).toString().trim());
  bilder.push('<svg xmlns="x"><mask id="m"><rect fill="#fff"/><path d=""/></mask><path fill="#000" stroke="#FFFEE5" mask="url(#fff)"/><g style="fill:#00ff9c;stroke: rgb(0, 0, 0)" id="fill"/><path fill="#BEB"/><path fill="none"/></svg>');
  fs.writeFileSync(path.join(tmp, "ein.json"), JSON.stringify({ faelle: eingabe, bilder }));
  fs.writeFileSync(path.join(tmp, "pruefe.py"), `
import json, os, sys
ci, tmp = sys.argv[1:]
sys.path.insert(0, os.path.join(ci, "scripts"))
import profil
ein, ordner, fehler = json.load(open(os.path.join(tmp, "ein.json"), encoding="utf-8")), os.path.join(ci, "profil", "beispiel"), []
for d in ein["faelle"]:
    for x in d["schriften"].values():
        x.update({k: os.path.join(ordner, v) for k, v in x.items() if k.startswith("datei")})
    d["wortmarke"] = os.path.join(ordner, d["wortmarke"])
    pfad = os.path.join(tmp, "profil.json")
    json.dump(d, open(pfad, "w", encoding="utf-8"))
    try:
        profil.lade(pfad)
        fehler.append([])
    except profil.Fehler as e:
        fehler.append([z.strip() for z in str(e).split("\\n")[1:]])
p = profil.lade(os.path.join(ordner, "profil.json"))
farbig = [profil.umfaerben(b, p) for b in ein["bilder"]]
json.dump({"fehler": fehler, "bilder": farbig}, open(os.path.join(tmp, "aus.json"), "w", encoding="utf-8"))
`);
  execFileSync(process.env.PYTHON || "python3", [path.join(tmp, "pruefe.py"), CI, tmp], { stdio: "inherit" });
  const aus = JSON.parse(fs.readFileSync(path.join(tmp, "aus.json"), "utf8"));
  eingabe.forEach((d, i) => {
    const hier = P.pruefe(d, da), dort = aus.fehler[i];
    assert.equal(hier.length, dort.length, `Fall ${i}: Editor ${JSON.stringify(hier)}, profil.py ${JSON.stringify(dort)}`);
  });
  assert.ok(aus.fehler.filter((f) => f.length).length === faelle.length - 2, "Jeder Fall bis auf zwei soll einen Fehler ergeben");
  bilder.forEach((b, i) => assert.equal(P.umfaerben(b, beispiel.farben), aus.bilder[i], `Bild ${i} ist anders gefärbt als in profil.py`));

  // profil.json bleibt dieselbe, der Weg durch das ZIP auch
  assert.deepEqual(JSON.parse(P.alsText(beispiel)), beispiel);
  assert.equal(P.alsText(beispiel), lies("profil", "beispiel", "profil.json").toString());
  const inhalt = { "profil.json": new TextEncoder().encode(P.alsText(beispiel)), "schriften/Größe.ttf": new Uint8Array(lies("profil", "beispiel", "schriften", "Sora-Bold.ttf")) };
  const gepackt = P.zip(inhalt);
  assert.deepEqual(await P.entpacke(gepackt), inhalt);
  fs.writeFileSync(path.join(tmp, "p.zip"), gepackt);
  const namen = execFileSync(process.env.PYTHON || "python3", ["-c", "import sys,zipfile; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; sys.stdout.buffer.write('|'.join(z.namelist()).encode())", path.join(tmp, "p.zip")]).toString();
  assert.equal(namen, "profil.json|schriften/Größe.ttf");
  // Ein gepacktes ZIP, wie Windows und macOS es schreiben: dieselben Bytes, nur mit Verfahren 8
  const text = Buffer.from("Grund ".repeat(99)), dicht = deflateRawSync(text), z = Buffer.from(P.zip({ "a/b.txt": dicht }));
  for (const [marke, versatz] of [[0x04034b50, 8], [0x02014b50, 10]]) for (let i = 0; i < z.length - 4; i++) if (z.readUInt32LE(i) === marke) z.writeUInt16LE(8, i + versatz);
  assert.equal(new TextDecoder().decode((await P.entpacke(new Uint8Array(z)))["a/b.txt"]), text.toString());
  await assert.rejects(P.entpacke(new Uint8Array(40)));

  // Schriften: Name und Zeichen
  const info = (...t) => P.schriftInfo(new Uint8Array(lies(...t)));
  assert.deepEqual(info("project", "fonts", "ZillaSlab-Bold.ttf"), { familie: "Zilla Slab", fehlt: [], gesperrt: false });
  assert.equal(info("profil", "beispiel", "schriften", "SourceSans3-Regular.ttf").familie, "Source Sans 3");
  assert.throws(() => P.schriftInfo(new TextEncoder().encode("wOF2 und noch etwas mehr")), /WOFF/);
  assert.throws(() => P.schriftInfo(new Uint8Array(50)), /TTF oder OTF/);
  assert.equal(P.kennung("  Bücherei Süd & Größe e. V. "), "buecherei-sued-groesse-e-v");
  console.log(`✓ CI-Editor: ${faelle.length} Prüffälle und ${bilder.length} Bilder wie profil.py, ZIP und Schriften`);
} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
