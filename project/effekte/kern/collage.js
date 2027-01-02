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
            schuhMass, handMass, kopfMass, rockMass, hutMass, hutLage [quer, tief, Drehung], hals mit halsLang und halsDick, kragen. Ohne Angabe gilt 1
   mass     Maßstab im Bild (1080 hoch), 1 = rund 640 hoch. Daraus folgt die Rasterstufe: Je kleiner die Figur, desto gröber das Raster und
            desto härter der Kontrast, damit das Gesicht auch auf dem Handy lesbar bleibt
   arme     [nah, fern] je { winkel: [Oberarm, Beugung] } oder { zu: [x, y] }; hand: locker, offen, greift
   beine    [nah, fern] je { fuss: [x, y], winkel }; sitz: [x, y] setzt die Hüfte dorthin
============================================================================ */
"use strict";
const COLLAGE = (() => {
  const T_ = { gross: {}, mittel: {}, klein: {} }, RAD = Math.PI / 180, z = v => Math.round(v * 100) / 100, HOCH = 640, STRICH = { gross: 2.7, mittel: 3.3, klein: 4.4 };
  const HAENDE = ["greift", "locker", "offen", "zeigt", "daumen"], klemm = (v, a, b) => Math.min(Math.max(v, a), b);
  const lade = (stufe, teile) => { Object.assign(T_[stufe], teile); mk.clear(); }, mk = new Map();
  /* Mimik (FIGUR.md nennt die Namen): eigene Schnipsel für Lippen, Lider und Brauen. „laecheln“ ist die Grundmiene, da behält jeder seinen Mund */
  const LIPPEN = { ruhig: "ruhig", klein: "ruhig", gerade: "ruhig", gepresst: "ernst", welle: "ernst", schief: "ernst", runter: "ernst", schmunzeln: "laechelt", froh: "lacht", lachen: "lacht", sprechen: "spricht", o: "o", staunen: "o", warnen: "o" };
  const EIGEN = { "lippen-laechelt": "laechelt", "lippen-ruhig": "ruhig", "lippen-rot": "ruhig", "lippen-ernst": "ernst", "lippen-spricht": "spricht", "lippen-o": "o", "a-mund": "ruhig", "b-mund": "ruhig", "d-mund": "ruhig" };
  /* je Seite (links, rechts im Bild) Schräge in Grad und Hub in Augenabständen; positive Schräge: inneres Ende hoch */
  const BRAUEN = { hoch: [[4, 0.15], [4, 0.15]], weit: [[6, 0.24], [6, 0.24]], sorge: [[17, 0.09], [17, 0.09]], tief: [[-7, -0.05], [-7, -0.05]], aerger: [[-17, -0.05], [-17, -0.05]], skeptisch: [[8, 0.2], [-13, -0.05]] };
  const MIMIK = ["zu-l", "zu-d", "kneift", "braue", ...new Set(Object.values(LIPPEN))].map(n => /^(zu|kn|br)/.test(n) ? n : "lippen-" + n);
  const ENG = 0.62;
  /* Sitz der Arme: Das Gelenk liegt etwas unter und innerhalb der Schulterkante, sonst steht der Ärmel als Buckel darüber */
  const SCHMAL = 0.1, TIEF = 11, SCHLANK = 0.88, VOR = 0.07, HAUT = "arm-schlank-o";
  const paar = v => Array.isArray(v) ? v : [v + "-o", v + "-u"], stil = w => { const c = typeof w === "string" ? COLLAGE_STIL[w] : { ...(w.wie ? COLLAGE_STIL[w.wie] : {}), ...w }; return { ...c, ...COLLAGE_KOPF[c.kopf], eigen: EIGEN[c.mund] || "lacht" }; };
  const stufe = mass => { const h = HOCH * mass; return h > 620 ? "gross" : h > 320 ? "mittel" : "klein"; };
  /* Regel: In einem dunklen Gesicht sind auch die Lippen dunkel. Helle, große Lippen dort läsen sich als rassistische Karikatur */
  const ZWEITON = ["lippen-ruhig", "lippen-ernst", "lippen-laechelt", "lippen-spricht", "lippen-rot", "augen-hell", "augen-alt", "augen-zorn", "augen-wimpern"], ton = (c, n) => c.ton === "d" && ZWEITON.includes(n) ? n + "-d" : n;
  const teile = w => { const s = stil(w); return [s.kopf, s.mund, s.augen, s.brille, s.hut, s.hals, s.kragen, s.rumpf, s.rock, s.hosentraeger && "traeger", ...paar(s.aermel), ...paar(s.hose), s.schuh, ...HAENDE.map(h => (s.hand || "l") + "-" + h), s.kinn, HAUT, rueck(s.kopf), rueck(s.rumpf), HUTRUECK[s.hut], ...(s.augen ? [ton(s, s.augen) + "-li", ton(s, s.augen) + "-re"] : []), ...MIMIK.filter(n => !/^zu-/.test(n) || n === "zu-" + (s.ton || "l"))].filter(Boolean).map(n => ton(s, n)); };
  /* Ansicht von hinten: dieselbe Form mit Haaren und Rücken. Köpfe im Profil und ohne Kinn leihen sich einen anderen */
  const RUECK = { "a-kopf": "kopf-locken-h", "b-kopf": "kopf-scheitel-h", "c-kopf": "kopf-oma-h", "d-kopf": "kopf-kurz-h", "kopf-glatze": "kopf-ei-h", "kopf-stoppel": "kopf-oma-h", "kopf-lacht": "kopf-scheitel-h", "kopf-lang": "kopf-blume-h", "kopf-kaiser": "kopf-blume-h", "kopf-spiegel": "kopf-maehne-h", "kopf-kuss": "kopf-krause-h" }, rueck = n => RUECK[n] || n + "-h", RUECKMASS = { "kopf-glatze": 1.55, "kopf-stoppel": 1.45, "c-kopf": 1.4, "a-kopf": 1.45 }, HUTRUECK = { "hut-kapuze": "hut-kapuze-h" };
  const teil = (st, n) => { const t = T_[st][n]; if (!t) throw Error(`Collage: Teil „${n}“ fehlt in der Stufe ${st}`); return t; };
  const defs = L => [...new Set(L.flatMap(([w, st]) => teile(w).map(n => st + "|" + n)))].map(k => {
    const [st, n] = k.split("|"), t = teil(st, n), fein = /^(augen|mund|lippen|zu)-|-(mund|streif|streif-..)$|^(kneift|braue)$/.test(n) ? 0.5 : 1;
    const id = `cf-${st[0]}-${n}`, P = L => L.map(p => p[0] / 2 + "," + p[1] / 2).join(" "), v = t.s.length ? [`<polygon id="${id}-r" points="${P(t.s)}" fill="${WEISS}" stroke="${INK}" stroke-width="${z(STRICH[st] * fein * 1.5)}" stroke-linejoin="round"/>`, `<polygon id="${id}-w" points="${P(t.s)}" fill="${WEISS}"/>`] : ["", ""];
    return v[1] + `<g id="${id}-b">${t.k ? `<polygon points="${P(t.k)}" fill="${WEISS}"/>` : ""}<image width="${t.b / 2}" height="${t.h / 2}" href="data:image/png;base64,${t.png}"/></g>${/^([abcd]-)?kopf/.test(n) ? `<clipPath id="${id}-k"><polygon points="${P(t.k)}"/></clipPath>` : ""}<g id="${id}">${v[0]}${v[1] && `<use href="#${id}-w"/>`}<use href="#${id}-b"/></g>`;
  }).join("");

  const w = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, weit = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mitte = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const dreh = (p, a) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  /* Gelenk zwischen S und Z; seite −1: der Ellbogen liegt hinten, 1: das Knie liegt vorn */
  const knie = (S, Z, l1, l2, seite) => {
    const dx = Z[0] - S[0], dy = Z[1] - S[1], D = Math.hypot(dx, dy) || 1, d = klemm(D, Math.abs(l1 - l2) + 4, (l1 + l2) * 0.9995), a = (l1 * l1 - l2 * l2 + d * d) / 2 / d, h = Math.sqrt(Math.max(l1 * l1 - a * a, 0)) * seite, u = [dx / D, dy / D];
    return { E: [S[0] + u[0] * a - u[1] * h, S[1] + u[1] * a + u[0] * h], Z: [S[0] + u[0] * d, S[1] + u[1] * d] };
  };

  /* Regel: Hängt der Arm, reichen die Fingerspitzen bis auf den Oberentlang, nie bis zum Knie und nie nur bis zur Hüfte. armMass gilt innerhalb dieser Grenzen */
  const FINGER = 76, armlang = (c, T) => {
    const l = n => weit(T(n).g[0], T(n).g[1]), R = T(c.rumpf).g, [AL, AD] = c.armMass || [1, 1], RH = (c.rumpfMass || [1, 1])[1], arm = paar(c.aermel).reduce((s, n) => s + l(n), 0), bein = paar(c.hose).reduce((s, n) => s + l(n), 0) * (c.beinMass || [1])[0];
    const rumpf = (R[0][1] - (R[1][1] + R[2][1]) / 2 - TIEF) * RH, hand = FINGER * (c.handMass || 1) * klemm(AD, 0.84, 1.1); return klemm(AL * arm, rumpf + 0.12 * bein - hand, rumpf + 0.42 * bein - hand) / arm;
  };
  /* Größe der ganzen Figur: Innen rechnet sie in ihren eigenen Maßen, außen bleiben es Bildpunkte der Szene */
  function stelle(wer, p) {
    const G = stil(wer).gesamt || 1, t = v => v && [v[0] / G, v[1] / G], a = v => [v[0] * G, v[1] * G];
    const r = baue(wer, { ...p, mass: (p.mass || 1) * G, x: p.x / G, tief: (p.tief || 0) / G, sitz: t(p.sitz), beine: p.beine.map(b => ({ ...b, fuss: t(b.fuss) })), arme: p.arme.map(q => q.zu ? { ...q, zu: t(q.zu) } : q) });
    const g = s => !s || G === 1 ? s : `<g transform="scale(${G})">${s}</g>`;
    return { svg: g((r.tief || "") + r.hinten + r.vorn), tief: g(r.tief || ""), hinten: g(r.hinten), vorn: g(r.vorn), haende: r.haende.map(a), hand: r.hand.map(g), H: a(r.H), kopf: a(r.kopf), schulter: r.schulter.map(a) };
  }
  function baue(wer, p) {
    const c = stil(wer), st = p.stufe || stufe(p.mass || 1), T = n => teil(st, n), N = n => `#cf-${st[0]}-${n}`, wk = p.zittern || (() => 0), [RB, RH] = c.rumpfMass || [1, 1], [BL, BD] = c.beinMass || [1, 1], [, AD0] = c.armMass || [1, 1], AD = AD0 * SCHLANK, SM = c.schuhMass || 1, HM = (c.handMass || 1) * klemm(AD0, 0.84, 1.1), NAH = [15 * Math.max(RB, BD), 0], FERN = [-13 * Math.max(RB, BD), -2];
    /* lang, dick: Maß entlang und quer zur Achse der beiden Gelenke */
    const lage = (n, J, winkel, spiegel, lang = 1, dick = 1) => { const g = T(n).g; return `translate(${z(J[0])} ${z(J[1])}) rotate(${z(winkel)})${spiegel || lang !== 1 || dick !== 1 ? ` scale(${z(lang)} ${z(spiegel ? -dick : dick)})` : ""} rotate(${z(-w(g[0], g[1]))}) translate(${z(-g[0][0])} ${z(-g[0][1])})`; };
    const lege = (n, ...L) => `<use href="${N(n)}" transform="${lage(n, ...L)}"/>`;
    /* Arm und Bein: zwei Schnipsel, ein Umriss. Am Ellbogen und am Knie läuft nur das Raster weiter, keine Linie quer durch das Glied */
    const glied = (...L) => { const t = L.map(([n, ...r]) => [n, lage(n, ...r)]), alle = x => t.map(([n, l]) => `<use href="${N(n)}-${x}" transform="${l}"/>`).join(""); return alle("r") + alle("w") + alle("b"); };
    /* kurzer Ärmel, kurze Hose: Der Saum bleibt sichtbar */
    const kurz = (o, u) => /nackt|glatt|socke|tattoo/.test(u) && !/nackt|glatt|schlank/.test(o);
    /* zwei Punkte des Teils auf zwei Punkte des Ziels: Lage, Drehung und Größe in einem */
    const pass = (n, von, nach, m = 1, dx = 0, dy = 0, dr = 0, my = 1) => { const a = mitte(...von), b = mitte(...nach), s = weit(...nach) / weit(...von) * m; return `<g transform="translate(${z(b[0] + dx)} ${z(b[1] + dy)}) rotate(${z(w(...nach) - w(...von) + dr)}) scale(${z(s)} ${z(s * my)}) translate(${z(-a[0])} ${z(-a[1])})"><use href="${N(n)}"/></g>`; };
    const l = n => weit(T(n).g[0], T(n).g[1]), [nO, nU] = paar(c.aermel), [nS, nW] = paar(c.hose), S1 = l(nS) * BL, W1 = l(nW) * BL;
    const KOPF = p.hinten ? rueck(c.kopf) : c.kopf, HUT = p.hinten && HUTRUECK[c.hut] || c.hut, RUMPF = p.hinten ? rueck(c.rumpf) : c.rumpf, AL = armlang(c, T), O = l(nO) * AL, U = l(nU) * AL, sch = T(c.schuh), sa = w(sch.g[0], sch.g[1]), so = dreh([sch.sohle[0] - sch.g[0][0], sch.sohle[1] - sch.g[0][1]], 180 - sa), KN = so[1] * SM, BALLEN = [-46 * SM, KN], FERSE = [12 * SM, KN - 3];
    const knoechel = b => { const a = -(b.winkel || 0), um = (b.winkel || 0) > 0 ? BALLEN : FERSE, F = plus(b.fuss, [um[0], um[1] - KN]); return { K: plus(F, dreh([-um[0], -um[1]], a)), a }; };
    /* Die Hüfte steht so hoch, wie das kürzer reichende Bein es erlaubt; beim Sitzen liegt sie fest */
    const BEIN = S1 + W1, y = p.beine.map((b, i) => { const { K } = knoechel(b), v = i ? FERN : NAH, d = K[0] - p.x - v[0]; return K[1] - Math.sqrt(Math.max((BEIN * 0.998) ** 2 - d * d, 2500)) - v[1]; });
    /* Kniende Beine stehen als Winkel da (fk): Die Hüfte ist so hoch, dass Knie oder Ballen den Boden berühren */
    const KNIE = 34 * BD, kniend = (b, i) => b.fk && Math.min(-S1 * Math.cos(b.fk[0] * RAD) - KNIE, -S1 * Math.cos(b.fk[0] * RAD) - W1 * Math.cos((b.fk[0] - b.fk[1]) * RAD) - KN * Math.cos(b.fk[2] * RAD) - 62 * SM * Math.sin(b.fk[2] * RAD)) - (i ? FERN : NAH)[1], kn = p.beine.map(kniend).filter(v => v !== undefined);
    const H = p.sitz ? [p.sitz[0], p.sitz[1] - 26 * BD] : kn.length ? [p.x, Math.min(...kn)] : [p.x, (p.tief || 0) + Math.log(1 + Math.exp(klemm((y[1] - y[0]) / 5, -300, 300))) * 5 + y[0]], lehne = -(p.lehne || 0), R = T(RUMPF), RV = RH * (1 - 0.45 * (p.vor || 0)), amR = P => plus(H, dreh([(P[0] - R.g[0][0]) * RB, (P[1] - R.g[0][1]) * RV], lehne));
    /* Wer von vorn sitzt, streckt die Oberentlang zur Kamera: Sie stehen verkürzt da, die Unterentlang fast senkrecht, die Knie kaum breiter als die Schuhe */
    const voran = (S, K) => { const x = K[0] + Math.sign(K[0] - H[0]) * 0.08 * W1, E = [x, K[1] - Math.sqrt(W1 * W1 - (x - K[0]) ** 2)], q = weit(S, E) / S1; return q > 0.98 ? null : { E, Z: K, kurz: Math.max(q, 0.3) }; };
    /* Von vorn zeigt beim Sitzen und Hocken das nahe Knie nach außen, mit ihm der Schuh: Sonst kreuzen sich die Beine unter dem Rumpf */
    const bein = i => { const S = plus(H, i ? FERN : NAH), fk = p.beine[i].fk, vr = (w, l) => [-Math.sin(w * RAD) * l, Math.cos(w * RAD) * l], { K, a } = fk ? { K: plus(plus(S, vr(fk[0], S1)), vr(fk[0] - fk[1], W1)), a: -fk[2] } : knoechel(p.beine[i]), auf = p.vonVorn && !i && weit(S, K) < 0.74 * BEIN, k = fk ? { E: plus(S, vr(fk[0], S1)), Z: K } : p.sitz && p.vonVorn && voran(S, K) || knie(S, K, S1, W1, auf ? -1 : 1), s = lege(c.schuh, k.Z, (auf ? 0 : 180) + a + wk(i) * 0.5, auf, SM, SM), wa = [nW, k.E, w(k.E, k.Z) + wk(i + 2), false, BL, BD], ob = [nS, S, w(S, k.E) + wk(i + 4), false, BL * (k.kurz || 1), BD], b = kurz(nS, nW) ? lege(...wa) + lege(...ob) : glied(wa, ob); return /sandale|gummi/.test(c.schuh) ? b + s : s + b; };
    const haende = [], schulter = [], arm = i => {
      const bloss = /nackt|schlank|tattoo/.test(nU), vor_ = bloss ? 0 : 11 * HM, GR = 31 * HM + vor_, UG = U + GR, a = p.arme[i], S = schulter[i] = plus(amR([0, 1].map(j => R.g[i ? 2 : 1][j] + (R.g[3][j] - R.g[i ? 2 : 1][j]) * (j ? 0 : SCHMAL))), dreh([0, TIEF * RH], lehne)), r = v => [-Math.sin(v * RAD), Math.cos(v * RAD)]; let E, Z, h = a.hand || "locker", dehnt = 1, ziel = a.zu;
      /* rel: Richtung und Weite im Anteil der Armlänge; fest: wie sehr stattdessen der Punkt zu gilt (0 bis 1) */
      if (a.rel) { const R_ = plus(S, a.rel.map(v => v * (O + UG))), u = Math.max(a.fest || 0, a.bei || 0); ziel = a.zu ? [0, 1].map(j => R_[j] + (a.zu[j] - R_[j]) * u) : R_; }
      if (ziel) {
        /* Regel: Eine offene Hand steht nie am gestreckten, erhobenen Arm (Hitlergruß) */
        const D = weit(S, ziel), hoch = S[1] - ziel[1] > -0.45 * D, q = D / (O + UG);
        if (h === "offen" && hoch && q > 0.76) { if (a.fest > 0.5) h = "greift"; else ziel = plus(S, [0, 1].map(j => (ziel[j] - S[j]) * 0.76 / q)); }
        /* Liegt die Hand nah an der Schulter, wird der Arm in der Verkürzung kürzer, sonst steht der Ellbogen weit vom Körper ab */
        { const d = weit(S, ziel), q = d / (O + UG); dehnt = q < ENG ? Math.max(0.76, q / ENG) : klemm((d - GR) / (O + U) / 0.99, 1, 1.35); } const k = knie(S, ziel, O * dehnt, U * dehnt + GR, a.ellbogen ?? -1); E = k.E; { const n = U * dehnt / (U * dehnt + GR); Z = [0, 1].map(j => E[j] + (k.Z[j] - E[j]) * n); }
      } else { E = plus(S, r(a.winkel[0]).map(v => v * O)); Z = plus(E, r(a.winkel[0] + a.winkel[1]).map(v => v * U)); }
      const u = w(E, Z); haende[i] = [Z[0] + Math.cos(u * RAD) * GR, Z[1] + Math.sin(u * RAD) * GR]; const ha = [(c.hand || "l") + "-" + h, [Z[0] + Math.cos(u * RAD) * vor_, Z[1] + Math.sin(u * RAD) * vor_], (a.absolut ?? u + (a.handwinkel || 0)) + wk(i + 6), h !== "locker" && !!a.kippen, HM, HM], hand = lege(...ha), ob = [nO, S, w(S, E) + wk(i + 8), false, AL * dehnt, AD], un = [nU, E, u + wk(i + 10), false, AL * dehnt, AD];
      const kz = kurz(nO, nU), saum = kz ? lege(...ob.slice(0, 4), 0.68 * ob[4], ob[5]) : "", arm_ = (...m) => (kz ? glied([HAUT, ...ob.slice(1)], un, ...m) : glied(ob, un, ...m)) + saum;
      /* Die Hand steckt im Ärmel. Am nackten Arm läuft sie ohne Kante weiter, sonst sieht sie aus wie ein Handschuh */
      return { hand, aermel: arm_(), ganz: bloss ? arm_(ha) : hand + arm_(), E };
    };
    const A = [arm(0), arm(1)], K = T(KOPF), q = K.p, ansatz = amR(R.g[3]), HL = c.hals ? p.halsLang ?? c.halsLang ?? 60 : 0, neig = p.kopf?.neig || 0, hw = lehne * 0.6 - neig * 0.6 + wk(14) * 0.5, sp_ = c.spiegel ? -1 : 1, kd = lehne * 0.5 - neig + wk(12) * 0.6, ki = p.kiefer || 0, sp = p.sprung || {}, km = (c.kopfMass || 1) * (p.hinten && RUECKMASS[c.kopf] || 1) * (st === "klein" ? 1.12 : 1);
    /* Regel: Der Kopf sitzt über den Schultern. Schaut er nach vorn, steht seine Mitte höchstens VOR Kopfbreiten vor deren Mitte, sonst hängt er vor der Brust */
    const kx = K.s.map(e => e[0] / 2), k0 = Math.min(...kx), k1 = Math.max(...kx), kb = (k1 - k0) * km, vorn_ = ((k0 + k1) / 2 - q.hals[0]) * km * sp_ + (R.g[3][0] - (R.g[1][0] + R.g[2][0]) / 2) * RB * (p.hinten ? 0 : 1), kl = c.kopfLage || [0, 0];
    const setz = plus(ansatz, dreh([klemm(vorn_, -VOR * kb, VOR * kb * 1.6) - vorn_ + kl[0], kl[1]], lehne)), hals = HL ? plus(setz, dreh([0, -HL], hw)) : setz;
    /* ohne eigene Hutkante: aus der Lage der Augen */
    const au0 = q.auge, ad0 = weit(...au0), aw0 = w(...au0), [ax, ay, am] = c.auge || [0, 0, 1], am_ = plus(mitte(...au0), dreh([ax * ad0, ay * ad0], aw0)), au = c.auge ? [-0.5, 0.5].map(v => plus(am_, dreh([v * ad0 * am, 0], aw0))) : au0, ad = weit(...au), hutK = q.hut || [[mitte(...au)[0] - ad * 1.1, mitte(...au)[1] - ad * 0.75], [mitte(...au)[0] + ad * 1.6, mitte(...au)[1] - ad * 0.75]];
    /* Regel: Der Mund dehnt sich beim Öffnen nach unten. Nie eine schwarze Fläche zwischen Nase und Mund, sie liest sich als Hitlerbart */
    const mw0 = w(...q.mund), kl_ = c.kinnLage || [0, 0], mu = q.mund.map(P => plus(P, dreh([kl_[0] * ad, kl_[1] * ad], mw0))), kf = Math.min(ki, weit(...mu) * (c.mundMass || 1) * 0.45), sk = 1 + (p.staunen || 0) * 0.13, amK = P => plus([hals[0], hals[1] + (p.kopf?.dy || 0)], dreh([(P[0] - q.hals[0]) * km * sp_, (P[1] - q.hals[1]) * km], kd));
    const tausch = n => ton(c, c.tausch?.[n] || n), mi = p.miene || {}, br = BRAUEN[mi.brauen], blind = c.brille || c.blind, lid = !blind && mi.lid, aw = w(...au), um = (P, dr, hub) => `translate(${z(P[0] + Math.sin(aw * RAD) * hub * ad)} ${z(P[1] - Math.cos(aw * RAD) * hub * ad)}) rotate(${z(dr)}) translate(${z(-P[0])} ${z(-P[1])})`;
    const streif = lid ? tausch(lid === "kneift" ? "kneift" : "zu-" + (c.ton || "l")) : c.augen && ton(c, c.augen);
    const augen = !streif ? "" : br && !lid ? ["-li", "-re"].map((x, i) => `<g transform="${um(au[i], (i ? 1 : -1) * br[i][0], br[i][1])}">${pass(streif + x, T(streif + x).p.auge, au, sk)}</g>`).join("") : pass(streif, T(streif).p.auge, au, (lid ? 1.04 : sk), 0, 0, 0, sk > 1 ? 1.1 : 1);
    /* Brauen als eigene Streifen, wo kein Augenstreifen kippt: über der Brille, über geschlossenen Lidern */
    const bg = T("braue").g, brauen = br && (lid || !c.augen) ? br.map(([dr, hub], i) => { const P = au[i], m = ad * 0.62 / weit(...bg), q_ = mitte(...bg); return `<g transform="${um(P, (i ? 1 : -1) * dr, hub + (c.braue ?? (c.brille ? 0.5 : 0.36)))}"><g transform="translate(${z(P[0])} ${z(P[1])}) rotate(${z(aw)}) scale(${z(i ? m : -m)} ${z(m)}) rotate(${z(-w(...bg))}) translate(${z(-q_[0])} ${z(-q_[1])})"><use href="${N("braue")}"/></g></g>`; }).join("") : "";
    const hu = c.hutLage || [0, 0], [lx, ly, lm] = c.lippe || [0, 0, 1], art = mi.mund && mi.mund !== c.eigen ? tausch("lippen-" + mi.mund) : /^lippen/.test(c.mund) ? tausch(c.mund) : "", mw = w(...mu) * RAD, mm = plus(mitte(...mu), [(lx * Math.cos(mw) - ly * Math.sin(mw)) * ad, (lx * Math.sin(mw) + ly * Math.cos(mw)) * ad]), lb = ad * 0.4 * lm * ({ "lippen-o": 0.7, "lippen-ruhig": 0.85, "lippen-ruhig-d": 0.85 }[art] || 1), ecke = v => [mm[0] + v * lb * Math.cos(mw), mm[1] + v * lb * Math.sin(mw)];
    const mund = art && !c.stumm ? (c.kinn ? pass(c.kinn, T(c.kinn).p.mund, mu, c.mundMass) : "") + pass(art, T(art).p.mund, [ecke(-1), ecke(1)], 1, 0, kf * 0.4, 0, (/^lippen-ruhig/.test(art) ? 0.72 : 1) + kf * 0.02) : c.mund ? pass(c.mund, T(c.mund).p.mund, mu, c.mundMass, 0, kf * 0.5, 0, 1 + kf * 0.022) : "";
    /* Augenstreifen und Lippen enden an der Kante des Gesichts */
    const inn = s => s && `<g clip-path="url(${N(KOPF)}-k)">${s}</g>`;
    const kopf = `<g transform="translate(${z(hals[0])} ${z(hals[1] + (p.kopf?.dy || 0))}) rotate(${z(kd)}) scale(${z(km * sp_)} ${z(km)}) translate(${z(-q.hals[0])} ${z(-q.hals[1])})"><use href="${N(KOPF)}"/>`
      + (p.hinten ? "" : inn(augen) + (c.kinn ? mund : inn(mund)))
      + (c.brille && !p.hinten ? pass(c.brille, T(c.brille).p.auge, au, (c.brilleMass || 1) * (c.augen ? 1 : sk ** 0.5), sp.x && !c.hut ? sp.x : 0, c.hut ? 0 : -(sp.hoch || 0), c.hut ? 0 : sp.dreh || 0) : "")
      + (HUT ? pass(HUT, T(HUT).p.auge || T(HUT).p.hut, T(HUT).p.auge ? au : hutK, c.hutMass || 1, (sp.x || 0) + hu[0] * ad, hu[1] * ad - (sp.hoch || 0), (sp.dreh || 0) + (hu[2] || 0)) : "") + (p.hinten ? "" : brauen) + "</g>";
    const tr = c.hosentraeger && R.p?.tr1 ? pass("traeger", T("traeger").p.tr, R.p.tr1) + pass("traeger", T("traeger").p.tr, R.p.tr2) : "";
    const rumpf = `<g transform="translate(${z(H[0])} ${z(H[1])}) rotate(${z(lehne + wk(13) * 0.4)})${RB !== 1 || RV !== 1 ? ` scale(${RB} ${z(RV)})` : ""} translate(${z(-R.g[0][0])} ${z(-R.g[0][1])})"><use href="${N(RUMPF)}"/>${tr}</g>`;
    /* Im Liegen folgt der Rock dem nahen Bein */
    const entlang = () => { const S = plus(H, NAH), { K } = knoechel(p.beine[0]), v = w(S, K); return v < 0 ? v + 360 : v; };
    const rock = c.rock ? lege(c.rock, plus(H, dreh([0, -14], lehne)), 90 + lehne * 0.3 + (p.sitz && !p.vonVorn ? 38 + ((entlang() - 90) * 0.85 - 38) * Math.min(1, (p.liegt || 0) * 1.6) : 0), false, ...[...(c.rockMass || [1, 1])].reverse().map((v, j) => p.sitz && p.vonVorn ? v * (j ? 1.15 : 0.7) : v)) : "";
    /* Beim Sitzen und Knien endet ein langer Mantel oder Rock am Boden: Was darüber hinausreicht, ist weggeknickt */
    const boden = s => { if (!p.sitz && !kn.length || !s) return s; const u = kn.length ? 0 : Math.max(...p.beine.map(b => b.fuss[1])); return `<svg x="${z(H[0] - 2000)}" y="${z(u - 4000)}" width="4000" height="4000">${`<g transform="translate(${z(2000 - H[0])} ${z(4000 - u)})">${s}</g>`}</svg>`; };
    const halsteil = HL ? lege(c.hals, plus(setz, dreh([0, 14], hw)), hw - 90, false, (HL + 34) / l(c.hals), c.halsDick || 1) : "", kragen = c.kragen ? pass(c.kragen, T(c.kragen).p.tr, [amR(R.g[2]), amR(R.g[1])], c.kragenMass) : "";
    /* von hinten: Ein Arm, der nach vorn greift, liegt hinter dem Körper */
    if (p.hinten) { const weg = i => p.arme[i].rel && (p.arme[i].fest || 0) > 0.4, a = i => A[i].ganz; return { tief: [1, 0].filter(weg).map(a).join(""), hinten: (weg(1) ? "" : a(1)) + bein(1) + bein(0) + boden(rock) + (p.vor > 0.3 ? kopf : "") + (c.halsHinten ? halsteil : "") + boden(rumpf) + (c.halsHinten ? "" : halsteil) + kragen + (p.vor > 0.3 ? "" : kopf), vorn: weg(0) ? "" : a(0), haende, hand: A.map(a => a.hand), H, schulter, kopf: amK([mitte(...au)[0] + ad * 0.35, mitte(...au)[1]]) }; }
    /* Von vorn liegen beide Arme vor dem Körper, sobald die Hand vor Brust, Bauch oder Wange ist: verschränkt, im Schoß, am Telefon */
    const mitteG = amK(mitte(mitte(...au), mitte(...mu))), breit = kb * 0.5, h1 = haende[1], davor = p.vonVorn && (h1[1] > mitteG[1] + breit * 0.5 ? h1[1] < H[1] + 20 && h1[0] < Math.max(schulter[0][0], schulter[1][0]) + 26 && h1[0] > Math.min(schulter[0][0], schulter[1][0]) - 26 : weit(h1, mitteG) < breit * 1.35 && h1[1] > mitteG[1] - breit * 0.3);
    /* Regel: Kein Arm quer über dem Gesicht. Greift die nahe Hand am Kopf vorbei, geht der Arm hinter dem Kopf entlang, die Hand bleibt vorn */
    const nah_ = (P, Q) => { const d = [Q[0] - P[0], Q[1] - P[1]], t = klemm(((mitteG[0] - P[0]) * d[0] + (mitteG[1] - P[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1), 0, 1); return weit([P[0] + d[0] * t, P[1] + d[1] * t], mitteG); };
    const quer = !p.fernVorn && weit(haende[0], mitteG) > breit * 1.15 && Math.min(nah_(schulter[0], A[0].E), nah_(A[0].E, haende[0])) < breit * 0.85;
    return { hinten: (davor ? "" : p.fernVorn ? A[1].aermel : A[1].ganz) + bein(1) + bein(0) + boden(rock) + (c.halsHinten ? halsteil : "") + boden(rumpf) + (quer ? A[0].ganz : "") + (c.halsHinten ? "" : halsteil) + kragen + kopf, vorn: (davor ? A[1].ganz : p.fernVorn ? A[1].hand : "") + (quer ? A[0].hand : A[0].ganz), haende, hand: A.map(a => a.hand), H, schulter, kopf: amK([mitte(...au)[0] + ad * 0.35, mitte(...au)[1]]) };
  }

  /* Die große Hand für Nahaufnahmen (HAND.md) aus Papier. art: offen, zeigt, greift, legt; zu: [x, y] der Fingerspitze oder des Griffs; dreh: Richtung des Unterarms in Grad,
     0 kommt von rechts, 90 von unten; g: Größe, 1 = Hand rund 400 breit; aermel: anzug, jeans, pulli oder null; seite 1 spiegelt sie. Bilder: handDefs(art, aermel) */
  const HAND_ARM = { offen: 38, zeigt: 38, greift: 22, legt: 42 };
  const handTeile = (art, aermel) => ["hand-" + art, aermel && "hand-aermel-" + aermel].filter(Boolean);
  const handDefs = (art, aermel = "anzug") => handTeile(art, aermel).map(n => { const t = teil("gross", n), P = L => L.map(p => p[0] / 2 + "," + p[1] / 2).join(" "); return `<g id="cf-${n}"><polygon points="${P(t.s)}" fill="${WEISS}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><image width="${t.b / 2}" height="${t.h / 2}" href="data:image/png;base64,${t.png}"/></g>`; }).join("");
  /* Regel: Die offene große Hand steht aufrecht (60 bis 120 Grad) oder greift von oben, nie am schräg gestreckten Arm (Hitlergruß) */
  function hand({ art = "zeigt", zu, dreh = 25, g = 1, aermel = "anzug", seite = -1 }) {
    if (art === "offen") dreh = dreh < 0 ? klemm(dreh, -120, -60) : klemm(dreh, 60, 120);
    const n = "hand-" + art, [G_, Z] = teil("gross", n).g, w0 = HAND_ARM[art], a = aermel && teil("gross", "hand-aermel-" + aermel).g;
    const arm = a ? `<g transform="translate(${z(G_[0])} ${z(G_[1])}) rotate(${z(w0)}) scale(1.25 0.85) rotate(${z(-w(a[0], a[1]))}) translate(${z(-a[0][0])} ${z(-a[0][1])})"><use href="#cf-hand-aermel-${aermel}"/></g>` : "";
    return `<g transform="translate(${z(zu[0])} ${z(zu[1])}) scale(${z(-seite * g)} ${z(g)}) rotate(${z(dreh - w0)}) translate(${z(-Z[0])} ${z(-Z[1])})"><use href="#cf-${n}"/>${arm}</g>`;
  }

  /* Maße bei Maßstab 1: hoch (samt Hut), schulter, bein (Länge), arm, bauch (Hüfte bis Vorderkante), kopf [vor, hoch] */
  function masse(wer) {
    const k = JSON.stringify(wer); if (mk.has(k)) return mk.get(k);
    const c = stil(wer), G = c.gesamt || 1, st = ["mittel", "gross", "klein"].find(s => T_[s][c.rumpf]) || "mittel", T = n => teil(st, n), l = n => weit(T(n).g[0], T(n).g[1]), r = stelle(wer, { x: 0, stufe: st, beine: [{ fuss: [40, 0] }, { fuss: [-44, 0] }], arme: [{ winkel: [0, 8] }, { winkel: [0, 8] }] }), K = T(c.kopf), km = c.kopfMass || 1, au = K.p.auge;
    let oben = mitte(...au)[1]; if (c.hut) { const h = T(c.hut), an = h.p.auge || h.p.hut, ziel = h.p.auge ? au : K.p.hut || [[0, mitte(...au)[1] - weit(...au) * 0.75], [weit(...au) * 2.7, mitte(...au)[1] - weit(...au) * 0.75]]; oben = Math.max(oben, oben - mitte(...ziel)[1] + mitte(...an)[1] * weit(...ziel) / weit(...an) * (c.hutMass || 1)); }
    const R = T(c.rumpf), aus = { hoch: -r.kopf[1] + oben * km * G, schulter: -(r.schulter[0][1] + r.schulter[1][1]) / 2, bein: paar(c.hose).reduce((s, n) => s + l(n), 0) * (c.beinMass || [1])[0] * G, arm: armlang(c, T) * paar(c.aermel).reduce((s, n) => s + l(n), 0) * G, bauch: R.g[0][0] * (c.rumpfMass || [1])[0] * G, ruecken: (R.b / 2 - R.g[0][0]) * (c.rumpfMass || [1])[0] * G, kopf: [-r.kopf[0], -r.kopf[1]], ohr: weit(...au) * 1.5 * km * G };
    mk.set(k, aus); return aus;
  }

  /* Haltung der Hausfigur auf die Collage übertragen. P: Haltung, wie MENSCH.stelle sie nimmt; S: deren Ergebnis; m: Maßstab; seite: −1 blickt nach links,
     1 nach rechts; schmal: Breite beim Umdrehen des Papiers; redet: der Mund klappt; haelt: hat etwas in der Hand; hebt: Bildpunkte, damit hinter einem Tresen keine Schuhe vorstehen; f: Bild der Lage */
  const HANDFORM = { locker: "locker", offen: "offen", zeigen: "zeigt", faust: "greift", daumen: "daumen", greift: "greift" }, KLAPPT = [0, 12, 5, 14, 2, 9, 13, 4];
  const festheit = a => !a ? 0 : a.zu ? 1 : a.von || a.nach ? festheit(a.von) + (festheit(a.nach) - festheit(a.von)) * klemm(a.t ?? 1, 0, 1) : 0;
  function figur({ P, S, wer, m, seite, f = 0, schmal = 1, redet = false, haelt = false, saat = 0, hebt = 0, ding = "", fernVorn = false }) {
    const g = P.g, v = -seite, M = masse(wer), hinten = Math.cos((P.blick || 0) * RAD) < -0.5, nah = (seite < 0) !== hinten ? 1 : 0, reihe = [nah, 1 - nah], lok = q => [(q[0] - P.x) * v / m, (q[1] - P.y) / m], quer = Math.abs(Math.sin((P.blick || 0) * RAD)), L = 33.6 * g;
    const beine = reihe.map(i => ({ fk: Array.isArray(P.beine?.[i]?.winkel) && (P.kniet || P.fk) ? [...P.beine[i].winkel, P.beine[i].fusswinkel ?? P.beine[i].winkel[1] - P.beine[i].winkel[0]] : undefined, fuss: lok(P.beine?.[i]?.fuss || S.fuesse[i]), winkel: (typeof P.beine?.[i]?.winkel === "number" ? P.beine[i].winkel : 0) * 0.8 }));
    const arme = reihe.map((i, k) => {
      const a = P.arme?.[i] || {}, s = S.schulter[i], h = S.haende[i], e = S.ellbogen[i], rel = [(h[0] - s[0]) * v / L, (h[1] - s[1]) / L], knick = v * ((h[0] - s[0]) * (e[1] - s[1]) - (h[1] - s[1]) * (e[0] - s[0])) / L / L;
      const fest = festheit(a), form = HANDFORM[a.hand || a.nach?.hand || (a.t < 0.5 ? a.von?.hand : "") || "locker"] || "locker";
      if (hinten && !haelt && fest < 0.5 && rel[1] > 0.5) return { winkel: k ? [-7, 14] : [5, 12], hand: form };        // von hinten hängen die Arme neben dem Körper (FIGUR.md, Bewegung)
      /* Wer ruhig sitzt, legt die Hände auf die Oberentlang, statt sie neben dem Stuhl hängen zu lassen */
      if (P.sitz && !haelt && fest < 0.5 && rel[1] > 0.6) { if (quer < 0.3 && !hinten) { const s_ = lok(P.sitz), F = beine[k].fuss; return { rel, fest: 1, zu: [s_[0] + (F[0] - s_[0]) * 0.85, s_[1] - 30], ellbogen: k ? 1 : -1, hand: "locker" }; } const s_ = lok(P.sitz), F = beine[k].fuss; return { rel, fest: 1, zu: [s_[0] + (F[0] - s_[0]) * (k ? 0.72 : 0.6), s_[1] - (k ? 34 : 24)], ellbogen: -1, hand: "locker" }; }
      return { rel, fest, bei: klemm((0.98 - Math.hypot(...rel)) / 0.08, 0, 1), zu: lok(a.zu || h), ellbogen: Math.abs(knick) < 0.03 ? -1 : Math.sign(knick), hand: haelt && fest > 0.5 && form === "locker" ? "greift" : form };
    });
    const vor = P.vor || 0, mund = P.mund, weitauf = /staunen|^o$/.test(mund) ? 15 : /lachen|sprechen/.test(mund) ? 8 : 0, F = Math.floor(f / 3);
    const r = stelle(wer, { mass: m, hinten, x: ((P.huefte?.[0] || 0) * g * v) / m - 12, tief: (P.huefte?.[1] || 0) * g / m * (P.hockt ? M.bein * m / (24.1 * g) : 1), sitz: P.sitz && lok(P.sitz), liegt: P.kipp ? Math.min(Math.abs(P.kipp[0]) / 80, 1) : 0, beine, arme, lehne: (P.lehne || 0) + (P.kruemme || 0) * 0.55 + (quer > 0.3 ? vor * 34 : 0), vor: quer > 0.3 ? 0 : vor, vonVorn: quer < 0.3 && !hinten, fernVorn,
      kopf: { neig: (P.kopf?.neig || 0) + 9 * (P.seh?.[1] || 0) + 5 * (P.seh?.[0] || 0) * (quer > 0.5 ? seite : 1), dy: (P.kopf?.dy || 0) * g / m + (quer > 0.3 ? 0 : vor * 66) }, kiefer: redet ? KLAPPT[(F + saat) % 8] : weitauf, staunen: P.augen === "gross" ? 1 : 0,
      miene: { mund: redet && !/lacht|spricht/.test(stil(wer).eigen) ? "spricht" : LIPPEN[mund], brauen: P.brauen, lid: (P.lid || 0) > 0.6 || P.augen === "zu" || P.augen === "sanft" ? "zu" : P.augen === "kneifen" ? "kneift" : 0 },
      zittern: i => (zufall(Math.floor(f / 6) * 13 + i * 7.7 + saat * 3.1) - 0.5) * 1.1 });
    const welt = q => [P.x + q[0] * m * v, P.y + q[1] * m], lage = s => s && `<g transform="translate(${z(P.x)} ${z(P.y - hebt)}) scale(${Math.round(m * v * schmal * 1e4) / 1e4} ${Math.round(m * 1e4) / 1e4})">${s}</g>`, haende = [], hand = []; reihe.forEach((i, k) => { haende[i] = welt(r.haende[k]); hand[i] = lage(r.hand[k]); });
    return { svg: (r.tief ? lage(r.tief) + ding + lage(r.hinten) : lage(r.hinten) + ding) + lage(r.vorn), haende, hand, kopf: welt(r.kopf), rand: M.ohr * m * 0.95 };
  }
  return { stelle, figur, festheit, hand, handDefs, defs, masse, lade, stufe, stil, teile, TEILE: T_ };
})();
