/* ============================================================================
   Spezialeffekte: jeder Effekt spielt, solange er zu sehen ist (Vanilla)
   Die Daten schreibt scripts/build-effekte.py --seite. Gezeichnet wird mit denselben
   Dateien wie im Film (project/effekte/); Regeln: EFFEKTE.md.
============================================================================ */
{
const DATEN = JSON.parse(document.getElementById("effekteDaten").textContent), ORT = "../project/effekte/";
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches, spieler = [];
const esc = t => String(t).replace(/[&<>"]/g, c => "&#" + c.charCodeAt() + ";");
const zahl = n => (n / 30).toFixed(1).replace(".", ",") + " s";
const skript = src => new Promise((ja, nein) => {
  const s = document.createElement("script");
  s.src = ORT + src; s.onload = ja; s.onerror = () => nein(new Error(src));
  document.head.append(s);
});
/* Kern und Paket (Szenen und Zeichnung) laden erst, wenn ein Effekt in die Nähe kommt */
let kern;
const geladen = {};
const lade = p => geladen[p] ||= (kern ||= [...DATEN.kern, "szenen.js"].reduce((p, d) => p.then(() => skript("kern/" + d)), skript("kern/kern.js")))
  .then(() => DATEN.szenen.includes(p) && skript(`pakete/${p}/szenen.js`)).then(() => skript(`pakete/${p}/effekte.js`));
/* Schnipsel der Collagefiguren (COLLAGE.md) laden erst, wenn jemand die Fassung sehen will: zusammen rund 12 MB */
const STUFEN = ["gross", "mittel", "klein"];
let schnipsel;
const ladeCollage = () => schnipsel ||= Promise.all(STUFEN.map(async s => COLLAGE.lade(s, await (await fetch(`${ORT}collage/teile-${s}.json`)).json()))).catch(x => { schnipsel = null; throw x; });
const sicht = new IntersectionObserver(l => l.forEach(x => { const p = x.target.spieler; p.sichtbar = x.isIntersecting; if (p.sichtbar) p.auf(); else p.zu(); }), { rootMargin: "400px" });

/* Angaben für die Szene: worauf der Effekt liegt, wie lange er dauert, was sie nennen muss */
function angaben(e) {
  const v = e.vorlage, a = [v ? "liegt auf der Szene" : "eigene Bühne"];
  if (e.lauf === "schleife") a.push("Schleife");
  else if (e.enden) a.push("Schluss: " + Object.entries(e.enden).map(([n, [b]]) => `${n} ${zahl(b)}`).join(", "));
  else a.push(zahl(e.ende) + (e.danach === "szene" ? ", dann geht die Szene weiter" : ", dann steht das Bild"));
  if (v && v.motiv !== undefined) a.push("Motiv: " + { figur: "eine Figur", ding: "ein Ding", beides: "ein Ding oder eine Figur" }[e.motiv]);
  if (v && v.motive) a.push(v.motive.length + " Motive");
  if (v && v.zu) a.push("führt in die nächste Szene");
  if (e.gruen) a.push("trägt das Grün");
  if (e.collage) a.push("auch mit Collagefiguren");
  return a.join(" · ");
}

for (const kat of document.querySelectorAll("[data-kategorie]")) for (const [k, e] of Object.entries(DATEN.effekte)) {
  if (e.kategorie !== kat.dataset.kategorie) continue;
  const s = document.createElement("article");
  s.className = "se-karte"; s.id = k;
  s.innerHTML = `<div class="se-bild"></div><div class="se-leiste"><button type="button"></button><input type="range" min="0" max="${e.bilder - 1}" value="0" aria-label="Bild in ${esc(e.name)}"></div>` +
    `<div class="se-text"><b>${e.nr} ${esc(e.name)}</b> <code>${esc(k)}</code><p>${esc(e.text)}</p><p class="nz-muted"><strong>${esc(e.zweck)}</strong><br>${esc(angaben(e))}</p></div>`;
  s.dataset.suche = [e.nr, k, e.name, e.text, e.zweck].join(" ").toLowerCase();
  kat.append(s);
  const b = s.querySelector(".se-bild"), knopf = s.querySelector("button"), regler = s.querySelector("input");
  const p = { e: null, f: 0, v: Object.keys(e.varianten || {})[0] || "", an: !ruhig, collage: false, sichtbar: false, fertig: false, regler, gang: 0 };
  const schrift = () => { knopf.textContent = p.an ? "Anhalten" : "Abspielen"; };
  const baue = async () => {
    const gang = ++p.gang;
    p.fertig = false;
    const el = p.e.leinwand ? Object.assign(document.createElement("canvas"), { width: W, height: H }) : document.createElementNS(NS, "svg");
    if (!p.e.leinwand) el.setAttribute("viewBox", `0 0 ${W} ${H}`);
    el.setAttribute("role", "img"); el.setAttribute("aria-label", e.name);
    if (e.collage) TAUSCH.besetze(p.e, p.collage ? e.collage : null);
    b.replaceChildren(el);
    if (p.collage) {
      const d = document.createElementNS(NS, "svg");
      d.style.cssText = "position:absolute;width:0;height:0"; d.setAttribute("aria-hidden", "true");
      d.innerHTML = `<defs>${COLLAGE.defs(Object.values(e.collage).flatMap(w => STUFEN.map(s => [w, s])))}</defs>`;
      b.append(d);
    }
    /* jeder Bau auf einer eigenen Kopie: Ein Effekt merkt sich in sich selbst, was er gebaut hat */
    await p.e.baue(el, p.v, { ...p.e.vorlage });
    if (gang !== p.gang) return;
    p.e.zeige(Math.floor(p.f), 1); p.fertig = true;
  };
  p.auf = async () => {
    try { await lade(e.paket); } catch { b.textContent = "Der Effekt ließ sich nicht laden. Bitte die Seite neu laden."; return; }
    p.e ||= Object.create(EFFEKTE[e.js]);
    if (p.sichtbar && !b.children.length) baue();
  };
  /* außer Sicht gibt der Effekt seine Zeichnung frei, sonst wird die Seite schwer */
  p.zu = () => { p.gang++; p.fertig = false; b.replaceChildren(); };
  Object.entries(e.varianten || {}).forEach(([v, name], i) => {
    const q = Object.assign(document.createElement("button"), { type: "button", textContent: name });
    q.dataset.v = v; q.setAttribute("aria-pressed", !i);
    q.addEventListener("click", () => { s.querySelectorAll("[data-v]").forEach(r => r.setAttribute("aria-pressed", r === q)); p.v = v; if (p.e) baue(); });
    s.querySelector(".se-leiste").append(q);
  });
  if (e.collage) {
    const q = Object.assign(document.createElement("button"), { type: "button", textContent: "Collage" });
    q.setAttribute("aria-pressed", false); q.dataset.collage = "";
    q.addEventListener("click", async () => {
      q.disabled = true;
      try { if (!p.e) await p.auf(); await ladeCollage(); p.collage = !p.collage; q.setAttribute("aria-pressed", p.collage); baue(); } catch { q.textContent = "Collage lädt nicht"; }
      q.disabled = false;
    });
    s.querySelector(".se-leiste").append(q);
  }
  knopf.addEventListener("click", () => { p.an = !p.an; schrift(); });
  regler.addEventListener("input", () => { p.an = false; schrift(); p.f = +regler.value; if (p.fertig) p.e.zeige(p.f, 1); });
  schrift();
  s.spieler = p; spieler.push(p); sicht.observe(s);
}

const feld = document.getElementById("effekteSuche"), stand = document.getElementById("effekteZahl"), karten = [...document.querySelectorAll(".se-karte")];
feld.addEventListener("input", () => {
  const worte = feld.value.toLowerCase().split(/\s+/).filter(Boolean);
  let n = 0;
  for (const k of karten) { k.hidden = !worte.every(w => k.dataset.suche.includes(w)); n += !k.hidden; }
  for (const a of document.querySelectorAll(".se-abschnitt")) a.hidden = !a.querySelector(".se-karte:not([hidden])");
  stand.textContent = n + (n === 1 ? " Effekt" : " Effekte");
});
if (location.hash) {
  const ziel = document.getElementById(location.hash.slice(1));
  ziel?.scrollIntoView();
  if (location.search === "?collage") ziel?.querySelector("[data-collage]")?.click();      // so verweist die Bibliothek auf die Collagefassung
}

let zuletzt = 0;
(function takt(t) {
  const d = Math.min(t - zuletzt, 100);
  zuletzt = t;
  for (const p of spieler) {
    if (!p.an || !p.sichtbar || !p.fertig) continue;
    const alt = Math.floor(p.f);
    p.f = (p.f + d * 0.03) % p.e.n;
    const f = Math.floor(p.f);
    if (f !== alt) { p.e.zeige(f, 1); p.regler.value = f; }
  }
  requestAnimationFrame(takt);
})(0);
}
