/* Metaphern, Paket 72: ein gezeichneter Grundriss, in den echte Kartons ziehen (771).
   Der Grundriss ist das Requisit `grundriss` (kern/requisiten-b2.js); hier kommt die Hand dazu, deren Stift dem Strich folgt. */
"use strict";
{
const klemm = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b), lin = (f, ab, n) => klemm((f - ab) / n), weich = t => { t = klemm(t); return t * t * (3 - 2 * t); };
const RAD = Math.PI / 180, K = 2.85, FUSS = [960, 900], HG = 0.66;
/* Zeiten: Hand kommt, zeichnet, hängt das Schloss an, geht; danach ziehen fünf Kartons ein */
const KOMMT = 14, STRICH = 112, HEBT = 7, SCHLOSS = 134, GEHT = 146, EINZUG = 176, JE = 27;
/* Zwischen zwei Strichen hebt der Stift ab: { u: gezeichneter Anteil, ort, hoch } zum Bild f */
function fahrplan(R) {
  const L = R.striche.map(p => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0)), alle = L.reduce((a, b) => a + b, 0), zeit = STRICH - KOMMT - HEBT * (L.length - 1);
  return f => {
    let t = klemm(f - KOMMT, 0, STRICH - KOMMT), fertig = 0;
    for (let i = 0; i < L.length; i++) {
      const n = zeit * L[i] / alle; if (t <= n || i === L.length - 1) { const u = (fertig + L[i] * klemm(t / n)) / alle; return { u, ort: t <= 0 ? R.striche[i][0] : R.spitze(u).ort, hoch: 0 }; }
      t -= n; fertig += L[i]; const a = R.striche[i][R.striche[i].length - 1], b = R.striche[i + 1][0];
      if (t < HEBT) { const v = weich(t / HEBT); return { u: fertig / alle, ort: [mische(a[0], b[0], v), mische(a[1], b[1], v)], hoch: Math.sin(Math.PI * v) }; }
      t -= HEBT;
    }
  };
}
EFFEKTE.p72grundriss = {
  n: 330,
  baue(svg) {
    svg.innerHTML = `<defs>${requisitStift.defs}</defs><rect width="${W}" height="${H}" fill="${PAPIER}"/><g data-plan></g><g data-hand></g>`;
    this.plan = svg.querySelector("[data-plan]"); this.hand = svg.querySelector("[data-hand]");
    /* Der Stift liegt so in der Hand, dass seine Spitze im Ursprung steht; danach wird die Hand nur noch verschoben */
    const q = { g: HG, dreh: -62, haltung: "stift", ansicht: "seite", an: "zeigefinger", vor: ["daumen"], strich: 7, arm: 2600, x: 0, y: 0 };
    const probe = handZeichnen(q).stift, w = probe.winkel * RAD, vor = 128 * HG / 0.62, dx = probe.x - vor * Math.cos(w), dy = probe.y - vor * Math.sin(w), Z = handZeichnen({ ...q, x: -dx, y: -dy });
    const stift = `<g transform="rotate(${r1(probe.winkel)})"><polygon points="0,0 58,-25 372,-25 372,25 58,25" fill="${WEISS}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><polygon points="0,0 24,-10 24,10"/><path d="M58,-25V25" stroke="${INK}" stroke-width="5"/><rect x="336" y="-25" width="42" height="50" stroke="${INK}" stroke-width="6"/></g>`;
    this.hand.innerHTML = Z.ganz + stift + Z.vorn; this.stift = requisitStift(K, { nah: true, gruen: true, name: "grundriss" }); this.plan_ = fahrplan(REQUISIT.grundriss);
  },
  zeige(f) {
    const R = REQUISIT.grundriss, { u, ort, hoch } = this.plan_(f), kartons = klemm((f - EINZUG) / JE, 0, 5), rein = weich(lin(f, 0, KOMMT)), raus = Math.pow(lin(f, GEHT, 14), 2);
    this.plan.innerHTML = `<g transform="translate(${FUSS})">${R.zeichne(this.stift, { gezeichnet: u, schloss: lin(f, SCHLOSS, 8), kartons })}</g>`;
    const [x, y] = ort, t = weich(lin(f, STRICH, 16)), zx = x + (214 - x) * t, zy = y + (-146 - y) * t, fort = 1 - rein + raus;
    this.hand.setAttribute("transform", `translate(${r1(FUSS[0] + zx * K + 1100 * fort)} ${r1(FUSS[1] + zy * K + 700 * fort - 26 * Math.sin(Math.PI * t) - 22 * hoch)})`);
    this.hand.setAttribute("visibility", fort >= 1 && f > KOMMT ? "hidden" : "visible");
  }
};
}
