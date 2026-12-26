#!/usr/bin/env node
/* Prüft den Video-Player im echten Safari, nur auf einem Mac (GitHub: .github/workflows/player.yml).
 *
 *   sudo safaridriver --enable
 *   node scripts/pruefe-player-safari.mjs [--iphone] [--bilder <ordner>]
 *
 * --iphone nimmt Safari im iPhone-Simulator von Xcode. Das ist das Safari von iOS, aber kein Gerät: Ton, Sperrbildschirm
 * und die Untertitel-Einstellungen eines Menschen prüft es nicht, ebenso wenig echte Tipps. Die Fälle im Einzelnen stehen in pruefe-player.mjs;
 * hier steht nur, was am Browser selbst hängt: Untertitel, Umbruch, Klick, Tasten, Vollbild.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { probeServer } from "./probe-server.mjs";

const iphone = process.argv.includes("--iphone");
const bilder = process.argv.includes("--bilder") ? process.argv[process.argv.indexOf("--bilder") + 1] : null;
if (bilder) mkdirSync(bilder, { recursive: true });
const warte = (ms) => new Promise((f) => setTimeout(f, ms));
const PORT = 4445;
const ELEMENT = "element-6066-11e4-a52e-4f735466cecf";

const server = await probeServer(dirname(dirname(fileURLToPath(import.meta.url))));
const treiber = spawn("safaridriver", ["-p", String(PORT)], { stdio: "inherit" });
treiber.on("exit", (code, signal) => console.log(`safaridriver beendet (Code ${code}, Signal ${signal})`));
let sitzung = "";
async function ruf(art, weg, daten) {
  const a = await fetch(`http://127.0.0.1:${PORT}${weg}`, { method: art, signal: AbortSignal.timeout(weg === "/session" ? 420000 : 120000),
    ...(daten ? { body: JSON.stringify(daten), headers: { "Content-Type": "application/json" } } : {}) });
  const { value } = await a.json();
  if (!a.ok) throw new Error(`${art} ${weg}: ${value?.error} ${value?.message}`);
  return value;
}
const js = (code) => ruf("POST", `${sitzung}/execute/sync`, { script: `const v = document.querySelector(".nz-player video"); ${code}`, args: [] });
const bis = async (code, ms = iphone ? 60000 : 10000) => {
  for (const ende = Date.now() + ms; Date.now() < ende; await warte(150)) if (await js(`return !!(${code})`)) return true;
  return false;
};
// Tipps des Treibers kommen im Simulator auf der Seite nicht an (gemessen: kein pointerdown, weder über element/click noch über
// actions). Dort klickt deshalb die Seite selbst. Ob ein Finger die Knöpfe trifft, prüft das nicht.
const klick = async (wahl) => {
  if (iphone) return js(`document.querySelector(${JSON.stringify(wahl)}).click()`);
  const e = await ruf("POST", `${sitzung}/element`, { using: "css selector", value: wahl });
  await ruf("POST", `${sitzung}/element/${e[ELEMENT]}/click`, {});
};
const tasten = async (text) => {
  const e = await ruf("POST", `${sitzung}/element`, { using: "css selector", value: ".nz-player__bar .nz-player__btn" });
  await ruf("POST", `${sitzung}/element/${e[ELEMENT]}/value`, { text });
};
const foto = async (name) => {
  if (bilder) writeFileSync(join(bilder, `${iphone ? "iphone" : "safari"}-${name}.png`), Buffer.from(await ruf("GET", `${sitzung}/screenshot`), "base64"));
};
const fehler = [];
const pruefe = (name, gut, ist = "") => {
  console.log(`${gut ? "✓" : "✗"} ${name}${gut ? "" : `  (${JSON.stringify(ist)})`}`);
  if (!gut) fehler.push(name);
};
const text = () => js(`return document.querySelector(".nz-player__caption p").textContent`);
const modi = () => js("return [...v.textTracks].map((t) => t.mode).join()");

try {
  // Der Treiber braucht unterschiedlich lange, bis er antwortet.
  // Neben einem frisch gestarteten Simulator sind es mehr als 30 Sekunden.
  const beginn = Date.now();
  while (Date.now() < beginn + 240000 && !(await ruf("GET", "/status").then(() => true, () => false))) await warte(500);
  console.log(`safaridriver antwortet nach ${Math.round((Date.now() - beginn) / 1000)} s`);
  // Der erste Start von Safari im Simulator dauert oft länger, als der Treiber wartet; danach liegt es im Speicher.
  const wunsch = { capabilities: { alwaysMatch: iphone
    ? { browserName: "safari", platformName: "iOS", "safari:useSimulator": true, "safari:deviceType": "iPhone" }
    : { browserName: "safari" } } };
  let neu;
  for (let versuch = 1; !neu; versuch++) {
    neu = await ruf("POST", "/session", wunsch).catch((e) => {
      if (!iphone || versuch === 5) throw e;
      console.log(`Safari startet noch nicht (Versuch ${versuch}): ${e.message.slice(0, 120)}`);
    });
    if (!neu) await warte(10000);
  }
  sitzung = `/session/${neu.sessionId}`;
  console.log(`Safari ${neu.capabilities.browserVersion} auf ${neu.capabilities.platformName}`);
  await ruf("POST", `${sitzung}/url`, { url: `http://127.0.0.1:${server.address().port}/components.html` });
  pruefe("Player ist gebaut", await bis(`document.querySelector(".nz-player__bar")`));
  await js(`document.querySelector(".nz-player").scrollIntoView({ block: "center", behavior: "instant" })`);
  pruefe("Untertitel sind anfangs an", await js(`return document.querySelector(".nz-player__btn--cc").getAttribute("aria-pressed")`) === "true");
  await foto("1-start");

  // Ohne echten Finger spielt iOS nur stumme Filme ab.
  if (iphone) await js("v.muted = true");
  await klick(".nz-player__stage");
  pruefe("Klick auf das Bild spielt ab", await bis("!v.paused && v.currentTime > 1"), await js("return [v.paused, v.currentTime, v.readyState, v.error && v.error.message]"));
  pruefe("Startzeichen ist weg", await js(`return !document.querySelector(".nz-player__cover")`));
  // Zwischen zwei Untertiteln ist das Feld kurz leer, und der Simulator antwortet manchmal erst nach Sekunden:
  // Gewartet wird, bis der Satz dasteht, der an der laufenden Stelle gesprochen wird.
  pruefe("Untertitel laufen mit", await bis(`(() => {
    const satz = { "Die Beraterin": [0.6, 2.8], "Sie erklärt": [3, 5.6], "Ihr Gegenüber": [5.7, 9] };
    const da = document.querySelector(".nz-player__caption").textContent.trim();
    return Object.entries(satz).some(([an, [von, bis]]) => da.startsWith(an) && v.currentTime >= von && v.currentTime <= bis);
  })()`), await text());
  await klick(".nz-player__stage");
  pruefe("Zweiter Klick hält an", await bis("v.paused"));

  await js("v.currentTime = 7");
  pruefe("Untertitel stehen nach einem Sprung", await bis(`document.querySelector(".nz-player__caption p").textContent.startsWith("Ihr Gegenüber")`), await text());
  const m = await js(`const p = document.querySelector(".nz-player__caption p"), s = getComputedStyle(p), r = document.querySelector(".nz-player");
    return { hoch: p.getBoundingClientRect().height, px: parseFloat(s.fontSize), ueber: r.scrollWidth - r.clientWidth }`);
  pruefe("Zwei Zeilen bleiben zwei Zeilen, mindestens 16 px", m.hoch < m.px * 3.8 && m.px >= 16, m);
  pruefe("Nichts läuft aus dem Player", m.ueber <= 0, m);
  pruefe("Der Browser zeichnet nicht selbst (sonst stünde alles doppelt)", !(await modi()).includes("showing"), await modi());
  await foto("2-untertitel");

  await klick(".nz-player__btn--cc");
  pruefe("Schalter blendet die Untertitel aus", (await modi()) === "disabled,disabled" && (await js(`return document.querySelector(".nz-player__caption").hidden`)));
  await klick(".nz-player__btn--cc");
  pruefe("und wieder ein", await bis(`document.querySelector(".nz-player__caption p").textContent !== ""`));

  if (!iphone) {
    await tasten("u");
    pruefe("Taste U schaltet die Untertitel", (await modi()) === "disabled,disabled", await modi());
    await tasten("u");
  }
  const VOLL = ".nz-player__bar .nz-player__btn:last-child";
  await klick(VOLL);
  if (iphone) {
    // Das Vollbild des Systems verlangt einen echten Finger. Gibt Safari es ohne ihn nicht frei, bleibt es ungeprüft, und das steht da.
    if (await bis("v.webkitDisplayingFullscreen", 15000)) {
      pruefe("iPhone: dort zeigt das System die Untertitel", (await modi()).startsWith("showing"), await modi());
      await foto("3-vollbild");
      await js("v.webkitExitFullscreen()");
      pruefe("iPhone: danach zeichnet wieder der Player", await bis(`!v.webkitDisplayingFullscreen && v.textTracks[0].mode === "hidden"`), await modi());
    } else console.log("○ iPhone: Vollbild des Systems nicht geprüft, Safari gibt es ohne echten Finger nicht frei");
  } else {
    pruefe("Vollbild umfasst den Player samt Untertiteln", await bis(`document.fullscreenElement && document.fullscreenElement.classList.contains("nz-player")`));
    await warte(1200);
    await foto("3-vollbild");
    await klick(VOLL);
    pruefe("Knopf beendet das Vollbild", await bis("!document.fullscreenElement"));
  }
} catch (e) {
  pruefe("Ablauf ohne Abbruch", false, [e.message, e.cause?.message]);
} finally {
  if (sitzung) await ruf("DELETE", sitzung).catch(() => {});
  treiber.kill();
  server.close();
}
if (fehler.length) { console.error(`\n✗ ${fehler.length} Fehler`); process.exit(1); }
console.log("\n✓ Player in Safari in Ordnung");
process.exit(0);
