/* Kleiner Server für die Proben des Video-Players, mit Teilabruf (Range): Ohne ihn springt der Browser nicht im Film. */
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const ART = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".vtt": "text/vtt",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ttf": "font/ttf" };

export async function probeServer(wurzel) {
  const server = createServer((anfrage, antwort) => {
    const datei = join(wurzel, normalize(decodeURIComponent(anfrage.url.split("?")[0])));
    if (!datei.startsWith(wurzel) || !existsSync(datei) || !statSync(datei).isFile()) { antwort.writeHead(404).end(); return; }
    const gross = statSync(datei).size;
    const kopf = { "Content-Type": ART[extname(datei)] ?? "application/octet-stream", "Accept-Ranges": "bytes" };
    const teil = /bytes=(\d+)-(\d*)/.exec(anfrage.headers.range ?? "");
    if (!teil) { antwort.writeHead(200, { ...kopf, "Content-Length": gross }); createReadStream(datei).pipe(antwort); return; }
    const von = Number(teil[1]), bis = teil[2] ? Number(teil[2]) : gross - 1;
    antwort.writeHead(206, { ...kopf, "Content-Length": bis - von + 1, "Content-Range": `bytes ${von}-${bis}/${gross}` });
    createReadStream(datei, { start: von, end: bis }).pipe(antwort);
  });
  await new Promise((fertig) => server.listen(0, "127.0.0.1", fertig));
  return server;
}
