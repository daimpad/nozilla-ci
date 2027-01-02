/* Schnipsel der Dinge und Tiere aus Fotos (COLLAGE.md): dinge-<stufe>.json und je Paket dinge-<paket>-<stufe>.json.
     dingteile(stufe)         alle
     dingteile(stufe, namen)  nur die genannten; Pakete, in denen keiner davon steht, werden nicht eingelesen */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ORT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "project", "effekte", "collage"), texte = {}, gelesen = {};
export const STUFEN = ["gross", "mittel", "klein"];
export const dingdateien = stufe => fs.readdirSync(ORT).filter(d => d === `dinge-${stufe}.json` || d.startsWith("dinge-") && d.endsWith(`-${stufe}.json`)).sort();
const text = d => texte[d] ??= fs.readFileSync(path.join(ORT, d), "utf8"), teile = d => gelesen[d] ??= JSON.parse(text(d));
export function dingteile(stufe, namen) {
  const dateien = dingdateien(stufe);
  if (!namen) return Object.assign({}, ...dateien.map(teile));
  return Object.fromEntries(dateien.flatMap(d => { const hier = namen.filter(n => text(d).includes(`\n"${n}":{`)); return hier.length ? hier.map(n => [n, teile(d)[n]]) : []; }));
}
