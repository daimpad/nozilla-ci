#!/usr/bin/env node
/* Prüft den Video-Player (video-player.js/.css) im Browser an der Probe aus components.html.
 *
 *   node scripts/pruefe-player.mjs [--bilder <ordner>]
 *
 * Schalter, Tasten, Sprache, gemerkte Wahl, Lage und Größe der Untertitel, Handy, Vollbild und die
 * Fassung ohne JavaScript. EFFEKTE_BROWSER=chrome nimmt den Chrome des Rechners (wie build-effekte.py).
 */
import { createServer } from "node:http";
import { createReadStream, existsSync, mkdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { dirname, extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const WURZEL = dirname(dirname(fileURLToPath(import.meta.url)));
const bilder = process.argv.includes("--bilder") ? process.argv[process.argv.indexOf("--bilder") + 1] : null;
if (bilder) mkdirSync(bilder, { recursive: true });

function playwright() {
  try { return createRequire(import.meta.url)("playwright"); } catch {
    return createRequire(join(execSync("npm root -g").toString().trim(), "x.js"))("playwright");
  }
}

const ART = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".vtt": "text/vtt",
  ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ttf": "font/ttf" };
// Mit Teilabruf (Range): Ohne ihn kann der Browser im Film nicht springen.
const server = createServer((anfrage, antwort) => {
  const datei = join(WURZEL, normalize(decodeURIComponent(anfrage.url.split("?")[0])));
  if (!datei.startsWith(WURZEL) || !existsSync(datei) || !statSync(datei).isFile()) { antwort.writeHead(404).end(); return; }
  const gross = statSync(datei).size;
  const kopf = { "Content-Type": ART[extname(datei)] ?? "application/octet-stream", "Accept-Ranges": "bytes" };
  const teil = /bytes=(\d+)-(\d*)/.exec(anfrage.headers.range ?? "");
  if (!teil) { antwort.writeHead(200, { ...kopf, "Content-Length": gross }); createReadStream(datei).pipe(antwort); return; }
  const von = Number(teil[1]), bis = teil[2] ? Number(teil[2]) : gross - 1;
  antwort.writeHead(206, { ...kopf, "Content-Length": bis - von + 1, "Content-Range": `bytes ${von}-${bis}/${gross}` });
  createReadStream(datei, { start: von, end: bis }).pipe(antwort);
});
await new Promise((fertig) => server.listen(0, "127.0.0.1", fertig));
const SEITE = `http://127.0.0.1:${server.address().port}/components.html`;

const kanal = process.env.EFFEKTE_BROWSER;
const browser = await playwright().chromium.launch(kanal ? { channel: kanal } : {});
const fehler = [];
const pruefe = (name, gut, ist = "") => {
  console.log(`${gut ? "✓" : "✗"} ${name}${gut ? "" : `  (${JSON.stringify(ist)})`}`);
  if (!gut) fehler.push(name);
};

async function oeffne(optionen = {}, vorher) {
  const kontext = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...optionen });
  const seite = await kontext.newPage();
  seite.on("pageerror", (e) => pruefe("keine Fehler im Skript", false, e.message));
  if (vorher) await vorher(seite);
  await seite.goto(SEITE);
  const p = seite.locator(".nz-player");
  await p.scrollIntoViewIfNeeded();
  if (optionen.javaScriptEnabled !== false) await seite.waitForFunction(() => document.querySelector(".nz-player video").readyState >= 1);
  return { kontext, seite, p, cc: p.locator(".nz-player__btn--cc"), text: p.locator(".nz-player__caption p") };
}
const springe = (seite, sek) => seite.evaluate((s) => new Promise((fertig) => {
  const v = document.querySelector(".nz-player video");
  v.addEventListener("seeked", () => setTimeout(fertig, 50), { once: true });
  v.currentTime = s;
}), sek);
const bild = (seite) => seite.evaluate(() => {
  const v = document.querySelector(".nz-player video");
  return { zeit: v.currentTime, steht: v.paused, stumm: v.muted, modi: [...v.textTracks].map((t) => t.mode) };
});
const masse = (seite) => seite.evaluate(() => {
  const r = (n) => { const b = document.querySelector(n).getBoundingClientRect(); return { l: b.left, o: b.top, b: b.width, h: b.height, u: b.bottom, r: b.right }; };
  const s = getComputedStyle(document.querySelector(".nz-player__caption p"));
  return { video: r(".nz-player video"), text: r(".nz-player__caption p"), leiste: r(".nz-player__bar"), px: parseFloat(s.fontSize),
    schrift: s.fontFamily, farbe: s.color, grund: s.backgroundColor, breit: document.documentElement.scrollWidth - innerWidth };
});
const foto = async (ziel, name) => { if (bilder) await ziel.screenshot({ path: join(bilder, `${name}.png`) }); };

try {
  // ── Schalter, Sprache, gemerkte Wahl ──────────────────────────────────
  {
    const { kontext, seite, p, cc, text } = await oeffne();
    await foto(p, "1-start");
    pruefe("Untertitel sind anfangs an (default)", (await cc.getAttribute("aria-pressed")) === "true");
    pruefe("vor dem ersten Satz steht nichts", (await text.textContent()) === "");
    await springe(seite, 7);
    const wort = "Ihr Gegenüber hört zu und hebt am Ende den\nDaumen.";
    pruefe("Untertitel stehen nach einem Sprung im angehaltenen Film", (await text.textContent()) === wort, await text.textContent());
    await foto(p, "2-untertitel");
    const m = await masse(seite);
    pruefe("Schrift 40 px auf 1920 px, mindestens 16 px", Math.abs(m.px - Math.max(16, m.video.b * 40 / 1920)) < 0.1, m);
    pruefe("Inter, Weiß auf Schwarz", m.schrift.startsWith("Inter") && m.farbe === "rgb(255, 255, 255)" && m.grund === "rgb(0, 0, 0)", m);
    pruefe("Untertitel im unteren Fünftel", m.text.o >= m.video.u - m.video.h * 0.2 - 0.5 && m.text.u <= m.video.u + 0.5, m);
    pruefe("Untertitel mittig", Math.abs(m.text.l + m.text.r - m.video.l - m.video.r) < 2, m);
    pruefe("Leiste liegt unter dem Bild", m.leiste.o >= m.video.u - 0.5, m);
    await cc.click();
    pruefe("Schalter blendet aus", !(await text.isVisible()) && (await cc.getAttribute("aria-pressed")) === "false");
    pruefe("ausgeschaltet lädt der Browser keine Spur", (await bild(seite)).modi.every((x) => x === "disabled"));
    await foto(p, "3-aus");
    await seite.reload();
    pruefe("„aus“ bleibt nach dem Neuladen", (await cc.getAttribute("aria-pressed")) === "false");
    await seite.waitForFunction(() => document.querySelector(".nz-player video").readyState >= 1);
    await springe(seite, 7);
    await cc.click();
    await seite.waitForFunction(() => document.querySelector(".nz-player__caption p").textContent !== "");
    pruefe("Schalter blendet mitten im Film ein", (await text.textContent()) === wort);
    await p.getByRole("button", { name: /Sprache der Untertitel/ }).click();
    await seite.waitForFunction(() => document.querySelector(".nz-player__caption p").textContent.startsWith("The client"));
    pruefe("Sprachwechsel zeigt Englisch", (await text.getAttribute("lang")) === "en");
    pruefe("Harter Wechsel: Lücke zwischen zwei Sätzen ist leer", await (async () => { await springe(seite, 5.6); return (await text.textContent()) === ""; })());
    await kontext.close();
  }
  // ── Tasten ────────────────────────────────────────────────────────────
  {
    const { kontext, seite, p, cc } = await oeffne();
    await seite.keyboard.press("u");
    pruefe("Taste wirkt nicht außerhalb des Players", (await cc.getAttribute("aria-pressed")) === "true");
    await p.getByRole("button", { name: "Abspielen" }).focus();
    await seite.keyboard.press("Space");
    await seite.waitForFunction(() => document.querySelector(".nz-player video").currentTime > 0.8);
    pruefe("Leertaste spielt ab, einmal", !(await bild(seite)).steht);
    pruefe("Untertitel laufen mit", (await p.locator(".nz-player__caption p").textContent()).startsWith("Die Beraterin"));
    pruefe("Startzeichen ist weg", !(await p.locator(".nz-player__start").isVisible()));
    await seite.keyboard.press("k");
    const vorher = await bild(seite);
    pruefe("K hält an", vorher.steht);
    await seite.keyboard.press("ArrowRight");
    pruefe("Pfeil springt 5 Sekunden", Math.abs((await bild(seite)).zeit - vorher.zeit - 5) < 0.1);
    await seite.keyboard.press("Tab");
    await seite.keyboard.press("ArrowLeft");
    pruefe("Pfeil auf der Zeitleiste springt auch 5 Sekunden", Math.abs((await bild(seite)).zeit - vorher.zeit) < 0.1);
    pruefe("Zeitleiste sagt die Stelle an", /^0:0\d von 0:11$/.test(await p.getByRole("slider").getAttribute("aria-valuetext")), await p.getByRole("slider").getAttribute("aria-valuetext"));
    await seite.keyboard.press("m");
    await seite.waitForTimeout(50);
    pruefe("M schaltet den Ton", (await bild(seite)).stumm && (await p.getByRole("button", { name: "Ton einschalten" }).count()) === 1);
    await seite.keyboard.press("u");
    pruefe("U schaltet die Untertitel", (await cc.getAttribute("aria-pressed")) === "false");
    await seite.keyboard.press("Control+u").catch(() => {});
    pruefe("Kürzel mit Strg bleiben beim Browser", (await cc.getAttribute("aria-pressed")) === "false");
    const folge = [];
    for (let i = 0; i < 4; i++) { folge.push(await seite.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent)); await seite.keyboard.press("Tab"); }
    pruefe("Tab-Folge der Leiste", folge.join("|") === "Stelle im Film|Untertitel|Ton einschalten|Vollbild", folge);
    await p.locator("video").click({ position: { x: 100, y: 100 } });
    pruefe("Klick auf das Bild spielt ab", !(await bild(seite)).steht);
    await seite.keyboard.press("k");
    pruefe("Nach dem Klick gelten die Tasten", (await bild(seite)).steht);
    await kontext.close();
  }
  // ── Vollbild ──────────────────────────────────────────────────────────
  {
    const { kontext, seite, p } = await oeffne({ viewport: { width: 1920, height: 1080 } });
    await springe(seite, 6);
    await p.getByRole("button", { name: "Vollbild" }).click();
    await seite.waitForFunction(() => document.fullscreenElement?.classList.contains("nz-player"));
    await seite.waitForTimeout(200);
    let m = await masse(seite);
    pruefe("Vollbild: Untertitel 40 px, über der Leiste, im unteren Fünftel", Math.abs(m.px - m.video.b * 40 / 1920) < 0.1 && m.text.u <= m.leiste.o + 0.5 && m.text.o >= m.video.u - m.video.h * 0.2 - 0.5, m);
    await foto(seite, "4-vollbild");
    await seite.evaluate(() => { const v = document.querySelector(".nz-player video"); v.playbackRate = 0.25; v.play(); });
    await seite.waitForFunction(() => document.querySelector(".nz-player").classList.contains("is-idle"), null, { timeout: 6000 });
    pruefe("Leiste geht nach 3 Sekunden, Untertitel bleiben", (await masse(seite)).leiste.o >= 1080 && (await p.locator(".nz-player__caption p").isVisible()));
    await foto(seite, "5-vollbild-ruhig");
    await seite.keyboard.press("Tab");
    pruefe("Eine Taste holt die Leiste zurück", (await masse(seite)).leiste.u <= 1080.5);
    pruefe("Hinter dem Vollbild bekommt nichts den Fokus", await seite.evaluate(() => document.activeElement === document.body || document.fullscreenElement.contains(document.activeElement)));
    await seite.keyboard.press("f");
    await seite.waitForFunction(() => !document.fullscreenElement, null, { timeout: 5000 });
    pruefe("F beendet das Vollbild", true);
    await kontext.close();
  }
  // ── Handy ─────────────────────────────────────────────────────────────
  for (const breite of [320, 390]) {
    const { kontext, seite, p, cc } = await oeffne({ viewport: { width: breite, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const leer = await p.boundingBox(), zeichen = await p.locator(".nz-player__start").boundingBox(), film = await p.locator("video").boundingBox();
    pruefe(`${breite} px: Startzeichen steht in der Mitte des Bildes`, Math.abs(zeichen.y + zeichen.height / 2 - film.y - film.height / 2) < 2 && Math.abs(zeichen.x + zeichen.width * 0.42 - film.x - film.width / 2) < 2, [zeichen, film]);
    await foto(p, `6-handy-${breite}-start`);
    await springe(seite, 7);
    const m = await masse(seite), voll = await p.boundingBox();
    pruefe(`${breite} px: Untertitel unter dem Bild, 16 px`, m.text.o >= m.video.u - 0.5 && m.px === 16, m);
    pruefe(`${breite} px: Seite springt nicht`, Math.abs(leer.height - voll.height) < 0.5, [leer.height, voll.height]);
    pruefe(`${breite} px: nichts läuft über den Rand`, m.breit <= 0 && m.leiste.r <= breite, m);
    const klein = await p.locator(".nz-player__btn:visible, .nz-player__seek").evaluateAll((n) => n.map((x) => x.getBoundingClientRect()).filter((b) => b.width < 44 || b.height < 44).length);
    pruefe(`${breite} px: Tippflächen mindestens 44 px`, klein === 0, klein);
    await foto(p, `6-handy-${breite}`);
    if (breite >= 390) pruefe(`${breite} px: alle Knöpfe in einer Reihe`, await p.locator(".nz-player__bar .nz-player__btn:visible").evaluateAll((n) => new Set(n.map((x) => Math.round(x.getBoundingClientRect().top))).size) === 1);
    await cc.tap();
    pruefe(`${breite} px: Schalter nimmt auch die Fläche weg`, (await p.boundingBox()).height < voll.height - 40);
    await kontext.close();
  }
  // ── iPhone: nur das Video selbst geht ins Vollbild, dort zeichnet das System ─
  {
    const { kontext, seite, p, cc } = await oeffne({}, (s) => s.addInitScript(() => {
      Object.defineProperty(document, "fullscreenEnabled", { value: false });
      HTMLVideoElement.prototype.webkitEnterFullscreen = function () { this.dispatchEvent(new Event("webkitbeginfullscreen")); };
    }));
    await p.getByRole("button", { name: "Vollbild" }).click();
    pruefe("iPhone (nachgestellt): System zeigt die Untertitel im Vollbild", (await bild(seite)).modi.join() === "showing,disabled", (await bild(seite)).modi);
    await seite.evaluate(() => { const v = document.querySelector(".nz-player video"); v.textTracks[0].mode = "disabled"; v.dispatchEvent(new Event("webkitendfullscreen")); });
    pruefe("iPhone (nachgestellt): Wahl aus dem Vollbild gilt danach", (await cc.getAttribute("aria-pressed")) === "false");
    await kontext.close();
  }
  // ── Hinweis auf die KI-Stimme ─────────────────────────────────────────
  {
    // Die Probe ist stumm und trägt keinen Hinweis; hier bekommt sie ihn: Intro bis 1 s, Stimme ab 1,5 s.
    const mitStimme = (wert) => async (s) => s.route("**/components.html", async (r) => {
      const a = await r.fetch();
      await r.fulfill({ response: a, body: (await a.text()).replace("data-nz-player ", `data-nz-player data-nz-voice="${wert}" `) });
    });
    const spiele = (seite) => seite.evaluate(() => document.querySelector(".nz-player video").play());
    const halte = (seite) => seite.evaluate(() => document.querySelector(".nz-player video").pause());
    {
      const { kontext, p } = await oeffne();
      pruefe("Ohne Angabe gibt es keinen Hinweis auf die Stimme", (await p.locator(".nz-player__voice").count()) === 0);
      await kontext.close();
    }
    {
      const { kontext, seite, p } = await oeffne({}, mitStimme("1 1.5"));
      const hinweis = p.locator(".nz-player__voice");
      const zeit = async () => (await bild(seite)).zeit;
      pruefe("KI-Stimme: vor dem Abspielen bleibt das Vorschaubild frei", (await hinweis.textContent()) === "");
      await spiele(seite);
      await seite.waitForFunction(() => document.querySelector(".nz-player video").currentTime > 0.4);
      pruefe("KI-Stimme: im Intro steht nichts", (await hinweis.textContent()) === "" || (await zeit()) >= 1, await zeit());
      await seite.waitForFunction(() => document.querySelector(".nz-player__voice").textContent !== "");
      const an = await zeit();
      pruefe("KI-Stimme: Hinweis kommt nach dem Intro", an >= 1 && an < 1.8 && (await hinweis.textContent()).trim() === "Voice Clone Damian Paderta", an);
      const lage = await hinweis.boundingBox(), film = await p.locator("video").boundingBox();
      pruefe("KI-Stimme: oben rechts im Bild", lage.y >= film.y && lage.y + lage.height < film.y + film.height * 0.2 && lage.x > film.x + film.width / 2 && lage.x + lage.width <= film.x + film.width, lage);
      await foto(p, "8-ki-stimme");
      await halte(seite);
      await seite.waitForTimeout(5500);
      pruefe("KI-Stimme: Pause zählt nicht mit", (await hinweis.textContent()) !== "");
      await spiele(seite);
      await seite.waitForFunction(() => document.querySelector(".nz-player__voice").textContent === "", null, { timeout: 8000 });
      const aus = await zeit();
      pruefe("KI-Stimme: Hinweis steht 5 Sekunden", aus - an > 4.5 && aus - an < 6.5, [an, aus]);
      await springe(seite, 2);
      await spiele(seite);
      await seite.waitForTimeout(700);
      pruefe("KI-Stimme: nur einmal", (await hinweis.textContent()) === "");
      await kontext.close();
    }
    {
      const { kontext, seite, p } = await oeffne({ viewport: { width: 320, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, mitStimme("1 1.5"));
      await springe(seite, 6);
      pruefe("KI-Stimme: Sprung im angehaltenen Film zeigt noch nichts", (await p.locator(".nz-player__voice").textContent()) === "");
      await spiele(seite);
      await seite.waitForTimeout(500);
      await halte(seite);
      const lage = await p.locator(".nz-player__voice").boundingBox();
      pruefe("KI-Stimme: Einstieg mitten im Film zeigt den Hinweis, auch auf dem Handy", (await p.locator(".nz-player__voice").textContent()) !== "" && lage.x >= 0 && lage.x + lage.width <= 320 && lage.height < 40, lage);
      await foto(p, "8-ki-stimme-320");
      await kontext.close();
    }
  }
  // ── Vorhang ───────────────────────────────────────────────────────────
  {
    const { kontext, seite, p } = await oeffne();
    const haelfte = () => p.locator(".nz-player__half--l").evaluate((n) => n.getBoundingClientRect().right - n.closest(".nz-player__stage").getBoundingClientRect().left);
    const offen = () => p.evaluate((n) => n.classList.contains("is-open"));
    const zu = await haelfte();
    pruefe("Vorhang: ohne Maus lädt keine Vorschau", (await p.locator(".nz-player__curtain video").count()) === 0);
    await p.locator(".nz-player__stage").hover();
    await seite.waitForFunction(() => document.querySelector(".nz-player").classList.contains("is-open"), null, { timeout: 5000 });
    await seite.waitForTimeout(600);
    const auf = await haelfte();
    const v = await p.locator(".nz-player__curtain video").evaluate((n) => ({ stumm: n.muted, laeuft: !n.paused, zeit: n.currentTime }));
    pruefe("Vorhang: teilt sich unter der Maus, dahinter läuft der Film stumm", auf < zu * 0.5 && v.stumm && v.laeuft && v.zeit > 3, [zu, auf, v]);
    pruefe("Vorhang: der Film selbst steht noch am Anfang", (await bild(seite)).steht && (await bild(seite)).zeit === 0);
    await foto(p, "10-vorhang");
    await seite.mouse.move(2, 2);
    await seite.waitForTimeout(600);
    pruefe("Vorhang: schließt sich, wenn die Maus geht", Math.abs((await haelfte()) - zu) < 1 && !(await offen()));
    await p.locator(".nz-player__stage").click();
    await seite.waitForFunction(() => document.querySelector(".nz-player video").currentTime > 0.9);
    pruefe("Vorhang: beim Abspielen verschwindet er ganz", (await p.locator(".nz-player__curtain").count()) === 0 && (await p.locator("video").count()) === 1);
    await kontext.close();
  }
  {
    const { kontext, seite, p } = await oeffne({ reducedMotion: "reduce" });
    await p.locator(".nz-player__stage").hover();
    await seite.waitForTimeout(500);
    pruefe("Vorhang: bleibt bei verringerter Bewegung zu", (await p.locator(".nz-player__curtain video").count()) === 0);
    await kontext.close();
  }
  // ── Lizenzzeile ───────────────────────────────────────────────────────
  {
    const { kontext, seite, p } = await oeffne({ permissions: ["clipboard-read", "clipboard-write"] });
    const zeile = p.locator(".nz-player__license");
    const knopf = p.getByRole("button", { name: "Lizenzangabe kopieren" });
    pruefe("Lizenz: Zeile nennt Lizenz und Namen, keine KI", /^CC BY 4\.0 Damian Paderta, nozilla Kopieren$/.test((await zeile.innerText()).replace(/\s+/g, " ").trim().replace(/kopieren$/i, "Kopieren")), await zeile.innerText());
    await knopf.click();
    await p.getByRole("button", { name: "Kopiert" }).waitFor({ timeout: 2000 });
    const text = await seite.evaluate(() => navigator.clipboard.readText());
    pruefe("Lizenz: Knopf kopiert die ganze Angabe", text === "„Probe des Video-Players“ von Damian Paderta, nozilla, https://daimpad.github.io/nozilla-ci/components.html, Lizenz: CC BY 4.0, https://creativecommons.org/licenses/by/4.0/deed.de", text);
    await foto(p, "9-lizenz-kopiert");
    await knopf.waitFor({ timeout: 4000 });
    pruefe("Lizenz: Knopf sagt danach wieder „Kopieren“", (await knopf.innerText()).trim().toLowerCase() === "kopieren");
    await p.getByRole("button", { name: "Vollbild" }).click();
    await seite.waitForFunction(() => document.fullscreenElement);
    pruefe("Lizenz: im Vollbild ausgeblendet", !(await zeile.isVisible()));
    await kontext.close();
  }
  {
    const { kontext, seite, p } = await oeffne({}, (s) => s.addInitScript(() => Object.defineProperty(navigator, "clipboard", { value: undefined })));
    await seite.evaluate(() => document.addEventListener("copy", () => { window.kopiert = document.activeElement.value; }));
    await p.getByRole("button", { name: "Lizenzangabe kopieren" }).click();
    pruefe("Lizenz: kopiert auch ohne Zwischenablage-API", await seite.waitForFunction(() => (window.kopiert ?? "").startsWith("„Probe"), null, { timeout: 2000 }).then(() => true, () => false));
    await kontext.close();
  }
  for (const breite of [320, 390]) {
    const { kontext, p } = await oeffne({ viewport: { width: breite, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    const z = await p.locator(".nz-player__license").evaluate((n) => ({ h: n.getBoundingClientRect().height, ueber: n.scrollWidth - n.clientWidth }));
    pruefe(`${breite} px: Lizenzzeile höchstens zwei Zeilen hoch, nichts läuft heraus`, z.h <= 62 && z.ueber <= 0, z);
    await kontext.close();
  }
  // ── Fehlende Dateien, dunkles Thema, ohne JavaScript ──────────────────
  {
    const { kontext, seite, p, cc } = await oeffne({}, (s) => s.route("**/*.vtt", (r) => r.fulfill({ status: 404 })));
    await seite.waitForTimeout(300);
    // Eine Spur wird erst geladen, wenn sie gewählt ist: Nach zwei Fehlschlägen ist keine mehr da.
    pruefe("Ohne Untertiteldatei verschwindet der Schalter", !(await cc.isVisible()) && !(await p.locator(".nz-player__caption").isVisible()));
    await kontext.close();
  }
  {
    const kontext = await browser.newContext();
    const seite = await kontext.newPage();
    await seite.route("**/*.mp4", (r) => r.fulfill({ status: 404 }));
    await seite.goto(SEITE);
    pruefe("Fehlendes Video wird gesagt", await seite.getByText("Das Video lädt nicht.").waitFor({ timeout: 5000 }).then(() => true, () => false));
    await kontext.close();
  }
  {
    const { kontext, seite, p } = await oeffne({ colorScheme: "dark" });
    await springe(seite, 7);
    const m = await masse(seite);
    pruefe("Dunkles Thema: Untertitel bleiben Weiß auf Schwarz", m.farbe === "rgb(255, 255, 255)" && m.grund === "rgb(0, 0, 0)", m);
    await foto(p, "7-dunkel");
    await kontext.close();
  }
  {
    const { kontext, p } = await oeffne({ javaScriptEnabled: false });
    pruefe("Ohne JavaScript bleibt die Leiste des Browsers", (await p.locator("video[controls]").count()) === 1 && (await p.locator(".nz-player__bar").count()) === 0);
    pruefe("Ohne JavaScript steht die Lizenz trotzdem da", (await p.getByRole("link", { name: "CC BY 4.0" }).count()) === 1);
    await kontext.close();
  }
} finally {
  await browser.close();
  server.close();
}
if (fehler.length) { console.error(`\n✗ ${fehler.length} Fehler im Video-Player`); process.exit(1); }
console.log("\n✓ Video-Player in Ordnung");
