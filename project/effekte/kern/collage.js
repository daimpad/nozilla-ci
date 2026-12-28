/* ============================================================================
   Collagefiguren (COLLAGE.md): Menschen aus gerasterten Fotoschnipseln, Bewohner der Fantasiewelt neben der gezeichneten Hausfigur.
   Ein Stil ist eine Liste von Teilen (collage-stile.js). Jedes Teil trägt seine Ankerpunkte selbst, darum passt jeder Kopf auf jeden Rumpf,
   jeder Mund, jede Brille und jeder Hut auf jeden Kopf und jeder Ärmel an jede Schulter. Gezeichnet mit Blick nach links, sonst gespiegelt.

     COLLAGE.stelle(wer, { x, beine, arme, lehne, kopf, kiefer, staunen, mass, … })   { svg, hinten, vorn, haende, H, kopf }
     COLLAGE.figur({ P, S, wer, m, seite, f, … })        dasselbe aus einer Haltung von MENSCH: So handelt sie wie die Hausfigur (handlung.js)
     COLLAGE.defs([[wer, Stufe], …])                     die Bilder dazu, einmal je Zeichnung in <defs>
     COLLAGE.masse(wer)                                  Höhe, Schulter, Beinlänge, Bauch bei Maßstab 1
     COLLAGE.lade(Stufe, Teile)                          Teile anmelden (project/effekte/collage/teile-*.json)

   wer      Name oder { wie: "bob", hut: "hut-helm", … }; Körperbau: gesamt (ganze Figur), rumpfMass [breit, hoch], beinMass, armMass [lang, dick],
            schuhMass, handMass, kopfMass, rockMass, hutMass, hals mit halsLang und halsDick, kragen. Ohne Angabe gilt 1
   mass     Maßstab im Bild (1080 hoch), 1 = rund 640 hoch. Daraus folgt die Rasterstufe: Je kleiner die Figur, desto gröber das Raster und
            desto härter der Kontrast, damit das Gesicht auch auf dem Handy lesbar bleibt
   arme     [nah, fern] je { winkel: [Oberarm, Beugung] } oder { zu: [x, y] }; hand: locker, offen, greift
   beine    [nah, fern] je { fuss: [x, y], winkel }; sitz: [x, y] setzt die Hüfte dorthin
============================================================================ */
"use strict";
const COLLAGE = (() => {
  const T_ = { gross: {}, mittel: {}, klein: {} }, RAD = Math.PI / 180, z = v => Math.round(v * 100) / 100, HOCH = 640, STRICH = { gross: 2.7, mittel: 3.3, klein: 4.4 };
  const klemm = (v, a, b) => Math.min(Math.max(v, a), b);
  const lade = (stufe, teile) => { Object.assign(T_[stufe], teile); mk.clear(); }, mk = new Map();
  const paar = v => Array.isArray(v) ? v : [v + "-o", v + "-u"], stil = w => typeof w === "string" ? COLLAGE_STIL[w] : { ...(w.wie ? COLLAGE_STIL[w.wie] : {}), ...w };
  const stufe = mass => { const h = HOCH * mass; return h > 620 ? "gross" : h > 320 ? "mittel" : "klein"; };
  const teile = w => { const s = stil(w); return [s.kopf, s.mund, s.augen, s.brille, s.hut, s.hals, s.kragen, s.rumpf, s.rock, s.hosentraeger && "traeger", ...paar(s.aermel), ...paar(s.hose), s.schuh, ...["greift", "locker", "offen"].map(h => (s.hand || "l") + "-" + h)].filter(Boolean); };
  const teil = (st, n) => { const t = T_[st][n]; if (!t) throw Error(`Collage: Teil „${n}“ fehlt in der Stufe ${st}`); return t; };
  const defs = L => [...new Set(L.flatMap(([w, st]) => teile(w).map(n => st + "|" + n)))].map(k => {
    const [st, n] = k.split("|"), t = teil(st, n), fein = /^(augen|mund)-|-(mund|streif)$/.test(n) ? 0.5 : 1;
    return `<g id="cf-${st[0]}-${n}">${t.s.length ? `<polygon points="${t.s.map(p => p[0] / 2 + "," + p[1] / 2).join(" ")}" fill="${WEISS}" stroke="${INK}" stroke-width="${z(STRICH[st] * fein)}" stroke-linejoin="round"/>` : ""}<image width="${t.b / 2}" height="${t.h / 2}" href="data:image/png;base64,${t.png}"/></g>`;
  }).join("");

  const w = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, weit = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const dreh = (p, a) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* Gelenk zwischen S und Z; seite −1: der Ellbogen liegt hinten, 1: das Knie liegt vorn */
  const knie = (S, Z, l1, l2, seite) => {
    const dx = Z[0] - S[0], dy = Z[1] - S[1], D = Math.hypot(dx, dy) || 1, d = klemm(D, Math.abs(l1 - l2) + 4, (l1 + l2) * 0.9995), a = (l1 * l1 - l2 * l2 + d * d) / 2 / d, h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)) * seite, u = [dx / D, dy / D];
    return { E: [S[0] + u[0] * a - u[1] * h, S[1] + u[1] * a + u[0] * h], Z: [S[0] + u[0] * d, S[1] + u[1] * d] };
  };

  /* Größe der ganzen Figur: Innen rechnet sie in ihren eigenen Maßen, außen bleiben es Bildpunkte der Szene */
  function stelle(wer, p) {
    const G = stil(wer).gesamt || 1, t = v => v && [v[0] / G, v[1] / G], a = v => [v[0] * G, v[1] * G];
    const r = baue(wer, { ...p, mass: (p.mass || 1) * G, x: p.x / G, tief: (p.tief || 0) / G, sitz: t(p.sitz), beine: p.beine.map(b => ({ ...b, fuss: t(b.fuss) })), arme: p.arme.map(q => q.zu ? { ...q, zu: t(q.zu) } : q) });
    const g = s => G === 1 ? s : `<g transform="scale(${G})">${s}</g>`;
    return { svg: g(r.hinten + r.vorn), hinten: g(r.hinten), vorn: g(r.vorn), haende: r.haende.map(a), H: a(r.H), kopf: a(r.kopf), schulter: r.schulter.map(a) };
  }
  function baue(wer, p) {
    const c = stil(wer), st = p.stufe || stufe(p.mass || 1), T = n => teil(st, n), N = n => `#cf-${st[0]}-${n}`, wk = p.zittern || (() => 0), [RB, RH] = c.rumpfMass || [1, 1], [BL, BD] = c.beinMass || [1, 1], [AL, AD] = c.armMass || [1, 1], SM = c.schuhMass || 1, HM = c.handMass || 1, NAH = [15 * Math.max(RB, BD), 0], FERN = [-13 * Math.max(RB, BD), -2];
    /* lang, dick: Maß entlang und quer zur Achse der beiden Gelenke */
    const lege = (n, J, winkel, spiegel, lang = 1, dick = 1) => { const g = T(n).g; return `<g transform="translate(${z(J[0])} ${z(J[1])}) rotate(${z(winkel)})${spiegel || lang !== 1 || dick !== 1 ? ` scale(${z(lang)} ${z(spiegel ? -dick : dick)})` : ""} rotate(${z(-w(g[0], g[1]))}) translate(${z(-g[0][0])} ${z(-g[0][1])})"><use href="${N(n)}"/></g>`; };
    /* zwei Punkte des Teils auf zwei Punkte des Ziels: Lage, Drehung und Größe in einem */
    const pass = (n, von, nach, m = 1, dx = 0, dy = 0, dr = 0, my = 1) => { const a = mitte(...von), b = mitte(...nach), s = weit(...nach) / weit(...von) * m; return `<g transform="translate(${z(b[0] + dx)} ${z(b[1] + dy)}) rotate(${z(w(...nach) - w(...von) + dr)}) scale(${z(s)} ${z(s * my)}) translate(${z(-a[0])} ${z(-a[1])})"><use href="${N(n)}"/></g>`; };
    const l = n => weit(T(n).g[0], T(n).g[1]), [nO, nU] = paar(c.aermel), [nS, nW] = paar(c.hose), O = l(nO) * AL, U = l(nU) * AL, S1 = l(nS) * BL, W1 = l(nW) * BL;
    const sch = T(c.schuh), sa = w(sch.g[0], sch.g[1]), so = dreh([sch.sohle[0] - sch.g[0][0], sch.sohle[1] - sch.g[0][1]], 180 - sa), KN = so[1] * SM, BALLEN = [-46 * SM, KN], FERSE = [12 * SM, KN - 3];
    const knoechel = b => { const a = -(b.winkel || 0), um = (b.winkel || 0) > 0 ? BALLEN : FERSE, F = plus(b.fuss, [um[0], um[1] - KN]); return { K: plus(F, dreh([-um[0], -um[1]], a)), a }; };
    /* Die Hüfte steht so hoch, wie das kürzer reichende Bein es erlaubt; beim Sitzen liegt sie fest */
    const BEIN = S1 + W1, y = p.beine.map((b, i) => { const { K } = knoechel(b), v = i ? FERN : NAH, d = K[0] - p.x - v[0]; return K[1] - Math.sqrt(Math.max((BEIN * 0.998) ** 2 - d * d, 2500)) - v[1]; });
    const H = p.sitz ? [p.sitz[0], p.sitz[1] - 26 * BD] : [p.x, (p.tief || 0) + Math.log(1 + Math.exp(klemm((y[1] - y[0]) / 5, -300, 300))) * 5 + y[0]], lehne = -(p.lehne || 0), R = T(c.rumpf), amR = P => plus(H, dreh([(P[0] - R.g[0][0]) * RB, (P[1] - R.g[0][1]) * RH], lehne));
    const bein = i => { const { K, a } = knoechel(p.beine[i]), S = plus(H, i ? FERN : NAH), k = knie(S, K, S1, W1, 1), s = lege(c.schuh, k.Z, 180 + a + wk(i) * 0.5, false, SM, SM), wa = lege(nW, k.E, w(k.E, k.Z) + wk(i + 2), false, BL, BD); return (/sandale/.test(c.schuh) ? wa + s : s + wa) + lege(nS, S, w(S, k.E) + wk(i + 4), false, BL, BD); };
    const haende = [], schulter = [], arm = i => {
      const a = p.arme[i], S = schulter[i] = amR(R.g[i ? 2 : 1]), r = v => [-Math.sin(v * RAD), Math.cos(v * RAD)]; let E, Z, h = a.hand || "locker", dehnt = 1, ziel = a.zu;
      /* rel: Richtung und Weite im Anteil der Armlänge; fest: wie sehr stattdessen der Punkt zu gilt (0 bis 1) */
      if (a.rel) { const R_ = plus(S, a.rel.map(v => v * (O + U))), u = a.fest || 0; ziel = a.zu ? [0, 1].map(j => R_[j] + (a.zu[j] - R_[j]) * u) : R_; }
      if (ziel) {
        /* Regel: Eine offene Hand steht nie am gestreckten, erhobenen Arm (Hitlergruß) */
        const D = weit(S, ziel), hoch = S[1] - ziel[1] > -0.12 * D, q = D / (O + U);
        if (h === "offen" && hoch && q > 0.76) { if (a.fest > 0.5) h = "greift"; else ziel = plus(S, [0, 1].map(j => (ziel[j] - S[j]) * 0.76 / q)); }
        dehnt = klemm(weit(S, ziel) / (O + U) / 0.99, 1, 1.35); const k = knie(S, ziel, O * dehnt, U * dehnt, a.ellbogen ?? -1); E = k.E; Z = k.Z;
      } else { E = plus(S, r(a.winkel[0]).map(v => v * O)); Z = plus(E, r(a.winkel[0] + a.winkel[1]).map(v => v * U)); }
      haende[i] = Z; const u = w(E, Z), hand = lege((c.hand || "l") + "-" + h, Z, (a.absolut ?? u + (a.handwinkel || 0)) + wk(i + 6), h !== "locker" && !!a.kippen, HM, HM), ob = lege(nO, S, w(S, E) + wk(i + 8), false, AL * dehnt, AD), un = lege(nU, E, u + wk(i + 10), false, AL * dehnt, AD);
      return { hand, aermel: c.unten || /nackt/.test(nU) ? un + ob : ob + un };
    };
    const A = [arm(0), arm(1)], K = T(c.kopf), q = K.p, ansatz = amR(R.g[3]), HL = c.hals ? p.halsLang ?? c.halsLang ?? 60 : 0, neig = p.kopf?.neig || 0, hw = lehne * 0.6 - neig * 0.6 + wk(14) * 0.5, hals = HL ? plus(ansatz, dreh([0, -HL], hw)) : ansatz, kd = lehne * 0.5 - neig + wk(12) * 0.6, ki = p.kiefer || 0, sp = p.sprung || {}, km = (c.kopfMass || 1) * (st === "klein" ? 1.12 : 1);
    /* ohne eigene Hutkante: aus der Lage der Augen */
    const au = q.auge, ad = weit(...au), hutK = q.hut || [[mitte(...au)[0] - ad * 1.1, mitte(...au)[1] - ad * 0.75], [mitte(...au)[0] + ad * 1.6, mitte(...au)[1] - ad * 0.75]];
    /* Regel: Der Mund dehnt sich beim Öffnen nach unten. Nie eine schwarze Fläche zwischen Nase und Mund, sie liest sich als Hitlerbart */
    const mu = q.mund, kf = Math.min(ki, weit(...mu) * (c.mundMass || 1) * 0.45), sk = 1 + (p.staunen || 0) * 0.55, amK = P => plus([hals[0], hals[1] + (p.kopf?.dy || 0)], dreh([(P[0] - q.hals[0]) * km, (P[1] - q.hals[1]) * km], kd));
    const kopf = `<g transform="translate(${z(hals[0])} ${z(hals[1] + (p.kopf?.dy || 0))}) rotate(${z(kd)}) scale(${z(km)}) translate(${z(-q.hals[0])} ${z(-q.hals[1])})"><use href="${N(c.kopf)}"/>`
      + (c.augen ? pass(c.augen, T(c.augen).p.auge, au, sk, 0, 0, 0, sk > 1 ? 1.12 : 1) : "")
      + (c.mund ? pass(c.mund, T(c.mund).p.mund, mu, c.mundMass, 0, kf * 0.5, 0, 1 + kf * 0.022) : "")
      + (c.brille ? pass(c.brille, T(c.brille).p.auge, au, (c.brilleMass || 1) * (c.augen ? 1 : sk ** 0.5), sp.x && !c.hut ? sp.x : 0, c.hut ? 0 : -(sp.hoch || 0), c.hut ? 0 : sp.dreh || 0) : "")
      + (c.hut ? (T(c.hut).p.auge ? pass(c.hut, T(c.hut).p.auge, au, c.hutMass || 1, sp.x || 0, -(sp.hoch || 0), sp.dreh || 0) : pass(c.hut, T(c.hut).p.hut, hutK, c.hutMass || 1, sp.x || 0, -(sp.hoch || 0), sp.dreh || 0)) : "") + "</g>";
    const tr = c.hosentraeger && R.p?.tr1 ? pass("traeger", T("traeger").p.tr, R.p.tr1) + pass("traeger", T("traeger").p.tr, R.p.tr2) : "";
    const rumpf = `<g transform="translate(${z(H[0])} ${z(H[1])}) rotate(${z(lehne + wk(13) * 0.4)})${RB !== 1 || RH !== 1 ? ` scale(${RB} ${RH})` : ""} translate(${z(-R.g[0][0])} ${z(-R.g[0][1])})"><use href="${N(c.rumpf)}"/>${tr}</g>`;
    const rock = c.rock ? lege(c.rock, plus(H, dreh([0, -14], lehne)), 90 + lehne * 0.3 + (p.sitz ? 38 : 0), false, ...[...(c.rockMass || [1, 1])].reverse()) : "";
    const halsteil = HL ? lege(c.hals, plus(ansatz, dreh([0, 14], hw)), hw - 90, false, (HL + 34) / l(c.hals), c.halsDick || 1) : "", kragen = c.kragen ? pass(c.kragen, T(c.kragen).p.tr, [amR(R.g[2]), amR(R.g[1])], c.kragenMass) : "";
    return { hinten: A[1].aermel + (p.fernVorn ? "" : A[1].hand) + bein(1) + bein(0) + rock + (c.halsHinten ? halsteil : "") + rumpf + (c.halsHinten ? "" : halsteil) + kragen + kopf, vorn: (p.fernVorn ? A[1].hand : "") + A[0].aermel + A[0].hand, haende, H, schulter, kopf: amK([mitte(...au)[0] + ad * 0.35, mitte(...au)[1]]) };
  }

  /* Maße bei Maßstab 1: hoch (samt Hut), schulter, bein (Länge), arm, bauch (Hüfte bis Vorderkante), kopf [vor, hoch] */
  function masse(wer) {
    const k = JSON.stringify(wer); if (mk.has(k)) return mk.get(k);
    const c = stil(wer), G = c.gesamt || 1, st = ["mittel", "gross", "klein"].find(s => T_[s][c.rumpf]) || "mittel", T = n => teil(st, n), l = n => weit(T(n).g[0], T(n).g[1]), r = stelle(wer, { x: 0, stufe: st, beine: [{ fuss: [40, 0] }, { fuss: [-44, 0] }], arme: [{ winkel: [0, 8] }, { winkel: [0, 8] }] }), K = T(c.kopf), km = c.kopfMass || 1, au = K.p.auge;
    let oben = mitte(...au)[1]; if (c.hut) { const h = T(c.hut), an = h.p.auge || h.p.hut, ziel = h.p.auge ? au : K.p.hut || [[0, mitte(...au)[1] - weit(...au) * 0.75], [weit(...au) * 2.7, mitte(...au)[1] - weit(...au) * 0.75]]; oben = Math.max(oben, oben - mitte(...ziel)[1] + mitte(...an)[1] * weit(...ziel) / weit(...an) * (c.hutMass || 1)); }
    const R = T(c.rumpf), aus = { hoch: -r.kopf[1] + oben * km * G, schulter: -(r.schulter[0][1] + r.schulter[1][1]) / 2, bein: paar(c.hose).reduce((s, n) => s + l(n), 0) * (c.beinMass || [1])[0] * G, arm: paar(c.aermel).reduce((s, n) => s + l(n), 0) * (c.armMass || [1])[0] * G, bauch: R.g[0][0] * (c.rumpfMass || [1])[0] * G, kopf: [-r.kopf[0], -r.kopf[1]], ohr: weit(...au) * 1.5 * km * G };
    mk.set(k, aus); return aus;
  }

  /* Haltung der Hausfigur auf die Collage übertragen. P: Haltung, wie MENSCH.stelle sie nimmt; S: deren Ergebnis; m: Maßstab; seite: −1 blickt nach links,
     1 nach rechts; schmal: Breite beim Umdrehen des Papiers; redet: der Mund klappt; haelt: hat etwas in der Hand; hebt: Bildpunkte, damit hinter einem Tresen keine Schuhe vorstehen; f: Bild der Lage */
  const HANDFORM = { locker: "locker", offen: "offen", zeigen: "greift", faust: "greift", daumen: "greift", greift: "greift" }, KLAPPT = [0, 12, 5, 14, 2, 9, 13, 4];
  const festheit = a => !a ? 0 : a.zu ? 1 : a.von || a.nach ? festheit(a.von) + (festheit(a.nach) - festheit(a.von)) * klemm(a.t ?? 1, 0, 1) : 0;
  function figur({ P, S, wer, m, seite, f = 0, schmal = 1, redet = false, haelt = false, saat = 0, hebt = 0, ding = "", fernVorn = false }) {
    const g = P.g, v = -seite, M = masse(wer), nah = seite < 0 ? 1 : 0, reihe = [nah, 1 - nah], lok = q => [(q[0] - P.x) * v / m, (q[1] - P.y) / m], quer = Math.abs(Math.sin((P.blick || 0) * RAD)), L = 33.6 * g;
    const beine = reihe.map(i => ({ fuss: lok(P.beine?.[i]?.fuss || S.fuesse[i]), winkel: (typeof P.beine?.[i]?.winkel === "number" ? P.beine[i].winkel : 0) * 0.8 }));
    const arme = reihe.map(i => {
      const a = P.arme?.[i] || {}, s = S.schulter[i], h = S.haende[i], e = S.ellbogen[i], rel = [(h[0] - s[0]) * v / L, (h[1] - s[1]) / L], knick = v * ((h[0] - s[0]) * (e[1] - s[1]) - (h[1] - s[1]) * (e[0] - s[0])) / L / L;
      const fest = festheit(a), form = HANDFORM[a.hand || a.nach?.hand || (a.t < 0.5 ? a.von?.hand : "") || "locker"] || "locker";
      return { rel, fest, zu: lok(a.zu || h), ellbogen: quer < 0.5 && i !== nah && knick > 0.03 ? 1 : -1, hand: haelt && fest > 0.5 && form === "locker" ? "greift" : form };
    });
    const vor = P.vor || 0, mund = P.mund, weitauf = /staunen|^o$/.test(mund) ? 15 : /lachen|sprechen/.test(mund) ? 8 : 0, F = Math.floor(f / 3);
    const r = stelle(wer, { mass: m, x: ((P.huefte?.[0] || 0) * g * v) / m - 12, tief: (P.huefte?.[1] || 0) * g / m, sitz: P.sitz && lok(P.sitz), beine, arme, lehne: (P.lehne || 0) + (P.kruemme || 0) * 0.55 + vor * 34, fernVorn,
      kopf: { neig: (P.kopf?.neig || 0) + 9 * (P.seh?.[1] || 0) + 5 * (P.seh?.[0] || 0) * (quer > 0.5 ? seite : 1), dy: (P.kopf?.dy || 0) * g / m }, kiefer: redet ? KLAPPT[(F + saat) % 8] : weitauf, staunen: P.augen === "gross" ? 0.8 : 0,
      zittern: i => (zufall(Math.floor(f / 6) * 13 + i * 7.7 + saat * 3.1) - 0.5) * 1.1 });
    const welt = q => [P.x + q[0] * m * v, P.y + q[1] * m], lage = s => s && `<g transform="translate(${z(P.x)} ${z(P.y - hebt)}) scale(${Math.round(m * v * schmal * 1e4) / 1e4} ${Math.round(m * 1e4) / 1e4})">${s}</g>`, haende = []; reihe.forEach((i, k) => { haende[i] = welt(r.haende[k]); });
    return { svg: lage(r.hinten) + ding + lage(r.vorn), haende, kopf: welt(r.kopf), rand: M.ohr * m * 0.95 };
  }
  return { stelle, figur, defs, masse, lade, stufe, stil, teile, TEILE: T_ };
})();
