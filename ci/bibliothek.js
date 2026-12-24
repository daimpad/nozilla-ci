/* ============================================================================
   Bibliothek: Fassungen wählen, Bildfolgen abspielen, filtern (Vanilla)
   Die Daten schreibt scripts/build-bibliothek.py. Einblendungen, Karten und
   Übergänge zeichnet diese Datei mit den Maßen des VideoStudios
   (Erklaerfilm.tsx, explainerTransition.ts); Regeln: VIDEO.md, Abschnitte 5 und 6.
============================================================================ */
(function () {
  "use strict";

  var W = 1920, H = 1080;
  var INK = "#000", PAPIER = "#FFFEE5", WEISS = "#FFF", GRUEN = "#00FF9C";
  var MONO = "'Space Mono',monospace", ZILLA = "'Zilla Slab',serif", INTER = "Inter,sans-serif";
  var ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ── Hauskurve cubic-bezier(.2, 0, 0, 1) ───────────────────────────────── */
  function haus(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    var lo = 0, hi = 1, u = 0;
    for (var i = 0; i < 24; i++) {
      u = (lo + hi) / 2;
      if (3 * (1 - u) * (1 - u) * u * 0.2 + u * u * u < t) lo = u; else hi = u;
    }
    return 3 * (1 - u) * u * u + u * u * u;
  }
  function weg(i, ab, n) { return haus((i - ab) / (n || 15)); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }

  /* ── Bausteine der Einblendungen als HTML ──────────────────────────────── */
  var LABEL = "font:700 24px/1.5 " + MONO + ";letter-spacing:.12em;text-transform:uppercase;white-space:nowrap;";
  var BLATT = "background:" + WEISS + ";border:3px solid " + INK + ";box-shadow:12px 12px 0 " + INK + ";";
  function div(stil, inhalt) { return '<div style="' + stil + '">' + (inhalt || "") + "</div>"; }
  function marker(text, m) {
    return esc(text).replace(/\*([^*]+)\*/g, function (_, wort) {
      return '<span style="position:relative;display:inline-block"><span style="position:absolute;left:-6px;right:-6px;top:16%;bottom:6%;background:' +
        GRUEN + ";transform-origin:left;transform:scaleX(" + m + ')"></span><span style="position:relative">' + wort + "</span></span>";
    });
  }
  function oeffnet(p, schatten) {
    var s = schatten || 0;
    return "clip-path:inset(0 " + -s + "px " + (p >= 1 ? -s + "px" : "calc(" + (1 - p) * 100 + "% - " + p * s + "px)") + " 0);";
  }
  function steigt(p, inhalt) {
    return div("overflow:hidden;padding-right:12px", div("transform:translateY(" + (1 - p) * 100 + "%)", inhalt));
  }
  function zahl(n, g, p) {
    return div("width:" + g + "px;height:" + g + "px;flex:none;display:flex;align-items:center;justify-content:center;background:" + INK +
      ";color:" + WEISS + ";font:700 " + g / 2 + "px/1 " + MONO + ";" + oeffnet(p), esc(n));
  }
  var svg = function (w, h, inhalt, stil) {
    return '<svg width="' + w + '" height="' + h + '" style="display:block;' + (stil || "") + '">' + inhalt + "</svg>";
  };

  function tabelle(x, i, m) {
    var t = x.tabelle;
    var hoch = function (ab) { return ab <= x.ab ? 1 : weg(i, ab); };
    function feld(ab, h, w, mitte, inhalt) {
      return div("position:relative;overflow:hidden;width:" + w + "px;height:" + h + "px", i < ab ? "" :
        div("position:absolute;inset:0;display:flex;align-items:center;padding:0 24px;justify-content:" + (mitte ? "center" : "flex-start") +
          ";transform:translateY(" + (1 - hoch(ab)) * 100 + "%)", inhalt));
    }
    var s = div("display:flex;border-bottom:3px solid " + INK, t.spalten.map(function (text, c) {
      return feld(t.kopf_ab[c], 72, t.breiten[c], false, div(LABEL, marker(text, m)));
    }).join(""));
    t.zeilen.forEach(function (zeile, r) {
      s += div("display:flex;" + (r ? "border-top:2px solid " + INK : ""), zeile.map(function (text, c) {
        var ab = t.zellen_ab[r][c], w = t.breiten[c];
        var inhalt = text === "✓" ? svg(40, 40, '<path d="M7 21L16 30L33 10" fill="none" stroke="#000" stroke-width="3" stroke-linecap="square"/>')
          : div("font:32px/1.4 " + INTER + ";white-space:nowrap", marker(text, m));
        var luecke = t.luecken.some(function (l) { return l[0] === r && l[1] === c; }) && i >= ab;
        return div("position:relative", feld(ab, 80, w, text === "✓" || text === "–", inhalt) + (luecke ?
          div("position:absolute;inset:0;overflow:hidden", svg(w, 80, '<rect x="8" y="8" width="' + (w - 16) +
            '" height="64" fill="none" stroke="#000" stroke-width="2" stroke-dasharray="8 8"/>', "transform:translateY(" + (1 - hoch(ab)) * 100 + "%)")) : ""));
      }).join(""));
    });
    return div(BLATT + "width:max-content", s);
  }

  function balken(x, i, m) {
    return div(BLATT + "padding:32px 40px 36px;display:flex;flex-direction:column;gap:40px;width:max-content", x.balken.map(function (b, n) {
      var steht = i >= b.ab + 15;
      return div("", div(LABEL + "height:36px", esc(b.text)) + div("display:flex;align-items:center;gap:24px;margin-top:4px;height:48px",
        div("flex:none;height:48px;width:" + b.laenge + "px", i < b.ab ? "" :
          div("box-sizing:border-box;height:48px;border:3px solid #000;width:" + b.laenge * weg(i, b.ab) + "px")) +
        div("font:32px/1.4 " + INTER + ";white-space:nowrap;visibility:" + (steht ? "visible" : "hidden"),
          marker(x.marker === n ? "*" + b.zahl + "*" : b.zahl, m))));
    }).join(""));
  }

  function stapel(x, i, m) {
    var st = x.stapelbalken, stand = st.wechsel_ab.filter(function (ab) { return i >= ab; }).length;
    var g = stand ? weg(i, st.wechsel_ab[stand - 1]) : 1;
    var zw = function (v) { return stand ? v[stand - 1] + (v[stand] - v[stand - 1]) * g : v[0]; };
    var mitZahl = st.abschnitte.some(function (a) { return a.zahlen && a.zahlen.some(function (z) { return z !== null; }); });
    var links = 43, formen = "", linien = "", texte = "", oben = 35, unten = 83;
    st.abschnitte.forEach(function (a, n) {
      var w = i < a.ab ? 0 : weg(i, a.ab), breite = zw(a.breiten) * w, x0 = links;
      links += breite;
      if (breite > 0.5) formen += '<rect x="' + (x0 + 0.5) + '" y="' + (oben + 0.5) + '" width="' + breite + '" height="48" fill="#FFF" stroke="#000" stroke-width="3"' +
        (a.gestrichelt ? ' stroke-dasharray="10 8"' : "") + "/>";
      if (!w || a.breiten[stand] === 0) return;
      var y = unten + 16 + zw(a.reihen.map(function (r) { return r || 0; })) * (st.zeile + 8);
      linien += '<path d="M' + (x0 + 12) + " " + unten + "V" + (unten + (y + st.zeile / 2 - unten) * w) + '" stroke="#000" stroke-width="2"/>';
      var z = a.zahlen ? a.zahlen[stand] : null, gleitet = stand && g < 1 && z !== a.zahlen[stand - 1];
      var mark = function (t) { return x.marker === n ? "*" + t + "*" : t; };
      texte += div("position:absolute;overflow:hidden;padding-right:12px;left:" + (x0 + 24) + "px;top:" + y + "px;height:" + st.zeile + "px",
        div("display:flex;align-items:center;gap:16px;height:" + st.zeile + "px;transform:translateY(" + (1 - w) * 100 + "%)",
          div(LABEL, marker(mitZahl ? a.text : mark(a.text), m)) + (mitZahl && z ? div("font:32px/1.4 " + INTER + ";white-space:nowrap;visibility:" +
            (!gleitet && i >= a.ab + 15 ? "visible" : "hidden"), marker(mark(z), m)) : "")));
    });
    return div(BLATT + "position:relative;box-sizing:border-box;width:" + st.breite + "px;height:" + st.hoehe + "px",
      div("position:absolute;left:-3px;top:-3px", svg(st.breite, st.hoehe, formen + linien) + texte));
  }

  function linien(x, i, m) {
    var d = x.liniendiagramm, fx = d.feld[0], fy = d.feld[1], unten = fy + d.feld[3], s, texte = "";
    s = '<path d="M' + fx + " " + fy + "V" + unten + "H" + (fx + d.feld[2]) + '" fill="none" stroke="#000" stroke-width="2"/>';
    d.achse.forEach(function (a) {
      s += '<path d="M' + a.x + " " + unten + 'v12" stroke="#000" stroke-width="2"/>';
      texte += div(LABEL + "position:absolute;left:" + a.links + "px;top:" + (unten + 16) + "px", esc(a.text));
    });
    if (d.einheit) texte += div(LABEL + "position:absolute;left:" + fx + "px;top:" + (fy - 52) + "px", esc(d.einheit));
    d.linien.forEach(function (l) {
      var bis = [0];
      for (var p = 1; p < l.punkte.length; p++) bis.push(bis[p - 1] + Math.hypot(l.punkte[p][0] - l.punkte[p - 1][0], l.punkte[p][1] - l.punkte[p - 1][1]));
      var lang = 0, war = 0;
      l.schritte.forEach(function (c) {
        if (i < c.ab) return;
        lang = bis[war] + (bis[c.bis] - bis[war]) * weg(i, c.ab);
        war = c.bis;
      });
      var ganz = bis[bis.length - 1], ende = l.punkte[l.punkte.length - 1], letzter = l.schritte[l.schritte.length - 1].ab;
      if (lang > 0) s += '<path d="M' + l.punkte.map(function (q) { return q.join(" "); }).join("L") + '" fill="none" stroke="#000" stroke-width="3" stroke-dasharray="' +
        ganz + " " + ganz + '" stroke-dashoffset="' + (ganz - lang) + '"/>';
      if (i >= letzter) texte += div("position:absolute;left:" + (ende[0] + 16) + "px;top:" + (l.ende_y - 18) + "px", steigt(weg(i, letzter), div(LABEL, esc(l.text))));
    });
    var w = x.marker;
    if (w && i >= w.ab) {
      var q = d.linien[w.linie].punkte[w.punkt], text = w.text || w.zahl || w.wert;
      s += '<rect x="' + (q[0] - 7) + '" y="' + (q[1] - 7) + '" width="14" height="14"/>';
      texte += div("position:absolute;transform:translateX(-50%);white-space:nowrap;font:32px/1.4 " + INTER + ";left:" + w.x + "px;top:" + w.y + "px",
        marker("*" + text + "*", m));
    }
    return div(BLATT + "position:relative;box-sizing:border-box;width:" + d.breite + "px;height:" + d.hoehe + "px",
      div("position:absolute;left:-3px;top:-3px", svg(d.breite, d.hoehe, s) + texte));
  }

  /* ── Blatt mit Formen: zeitstrahl, matrix, gegenueber, pruefliste, treppe, netz, fenster ──
     scripts/formen.py rechnet Blätter und Gruppen aus Linie, Feld und Text, jede Gruppe mit
     ihrer Art zu kommen und ihrem Bild; hier wird nur gezeichnet. Gruppen liegen in ihrer
     Reihenfolge übereinander, in einer Gruppe liegt Text über Linien und Feldern. */
  var FARBE = { weiss: WEISS, tinte: INK, gruen: GRUEN };
  function teilweg(pk, p) {
    if (p >= 1) return pk;
    var l = [], summe = 0, n;
    for (n = 1; n < pk.length; n++) { l.push(Math.hypot(pk[n][0] - pk[n - 1][0], pk[n][1] - pk[n - 1][1])); summe += l[n - 1]; }
    var rest = summe * p, aus = [pk[0]];
    for (n = 1; n < pk.length; n++) {
      if (rest >= l[n - 1]) { aus.push(pk[n]); rest -= l[n - 1]; continue; }
      var t = l[n - 1] ? rest / l[n - 1] : 0;
      aus.push([pk[n - 1][0] + (pk[n][0] - pk[n - 1][0]) * t, pk[n - 1][1] + (pk[n][1] - pk[n - 1][1]) * t]);
      break;
    }
    return aus;
  }
  function form(f, p, g) {
    if (f.form === "linie") {
      if (g.kommt === "zieht" && p <= 0) return "";
      return '<path d="' + teilweg(f.punkte, g.kommt === "zieht" ? p : 1).map(function (q, n) { return (n ? "L" : "M") + q[0] + " " + q[1]; }).join("") +
        '" fill="none" stroke="#000" stroke-width="' + f.breite + '"' + (f.kappe ? ' stroke-linecap="square"' : "") +
        (f.strich ? ' stroke-dasharray="' + f.strich.join(" ") + '"' : "") + "/>";
    }
    var x = f.x, y = f.y, b = f.b, h = f.h, k = f.kante || 0;
    if (g.kommt === "waechst") {
      if (g.von === "unten") { y += h * (1 - p); h *= p; } else b *= p;
    }
    if (b <= 0 || h <= 0) return "";
    if (b <= k || h <= k) return '<rect x="' + x + '" y="' + y + '" width="' + b + '" height="' + h + '" fill="#000"/>';
    return '<rect x="' + (x + k / 2) + '" y="' + (y + k / 2) + '" width="' + (b - k) + '" height="' + (h - k) + '" fill="' + (FARBE[f.fuellung] || "none") + '"' +
      (k ? ' stroke="#000" stroke-width="' + k + '"' + (f.strich ? ' stroke-dasharray="' + f.strich.join(" ") + '"' : "") : "") + "/>";
  }
  var SATZ = { links: "flex-start", mitte: "center", rechts: "flex-end" };
  function formtext(f, m) {
    var schrift = f.schrift === "bezeichnung" ? "font:700 " + f.groesse + "px/1 " + MONO + ";letter-spacing:.12em;text-transform:uppercase;" :
      f.schrift === "titel" ? "font:700 " + f.groesse + "px/1 " + ZILLA + ";" : "font:" + f.groesse + "px/1.4 " + INTER + ";";
    return div("position:absolute;left:" + f.x + "px;top:" + f.y + "px;width:" + f.b + "px;height:" + f.h + "px;display:flex;align-items:center;justify-content:" +
      SATZ[f.anker] + ";white-space:nowrap;" + schrift + (f.farbe ? "color:" + FARBE[f.farbe] + ";" : ""), div("", marker(f.text, m)));
  }
  function formen(x, i, geht, m) {
    var z = x.formen, B = z.breite, H = z.hoehe, ganz = "position:absolute;left:0;top:0;width:" + B + "px;height:" + H + "px;";
    return div("position:absolute;left:" + x.x + "px;top:" + x.y + "px;width:" + B + "px;height:" + H + "px", z.blaetter.map(function (b, n) {
      if (i < b.ab) return "";
      /* Eine Karte ohne Fläche steht auf dem Papier: nichts öffnet sich, jede Zeile kommt in ihrer Bewegung */
      var p = (b.ohne_flaeche ? 1 : weg(i, b.ab)) * (1 - geht), s = 12;
      var innen = b.ohne_flaeche ? "" : div("position:absolute;box-sizing:border-box;left:" + b.x + "px;top:" + b.y + "px;width:" + b.b + "px;height:" + b.h + "px;" + BLATT);
      z.gruppen.forEach(function (g) {
        if (g.blatt !== n || (g.kommt !== "steht" && i < g.ab)) return;
        var q = g.kommt === "steht" || g.kommt === "hart" ? 1 : weg(i, g.ab), linien = "", texte = "";
        g.formen.forEach(function (f) { if (f.form === "text") texte += formtext(f, m); else linien += form(f, q, g); });
        var lage = svg(B, H, linien, "position:absolute;left:0;top:0;overflow:visible") + texte, k = g.kasten;
        innen += g.kommt !== "steigt" ? div(ganz, lage) :
          div(ganz + "clip-path:inset(" + k[1] + "px -24px " + (H - k[1] - k[3]) + "px -24px)", div(ganz + "transform:translateY(" + (1 - q) * k[3] + "px)", lage));
      });
      return div(ganz + "clip-path:inset(" + b.y + "px " + (B - b.x - b.b - s) + "px " + (H - b.y - p * (b.h + s)) + "px " + b.x + "px)", innen);
    }).join(""));
  }

  var ANKER = { "oben-links": "", "oben-mitte": "transform:translateX(-50%);", "unten-mitte": "transform:translate(-50%,-100%);" };
  function einblendung(x, i) {
    if (i < x.ab) return "";
    var geht = x.geht_ab === undefined ? 0 : weg(i, x.geht_ab);
    if (geht >= 1) return "";
    var p = weg(i, x.ab) * (1 - geht);
    var mab = x.marker_ab !== undefined ? x.marker_ab : x.gruen_ab !== undefined ? x.gruen_ab : x.ab + 24;
    var m = weg(i, mab), innen = "", schatten = 0;
    var ort = "position:absolute;left:" + x.x + "px;top:" + x.y + "px;" + ANKER[x.anker];
    if (x.formen) return formen(x, i, geht, m);
    switch (x.art) {
      case "linie":
        return svg(W, H, '<path d="M' + x.x + " " + x.y + "L" + (x.x + (x.bis[0] - x.x) * p) + " " + (x.y + (x.bis[1] - x.y) * p) +
          '" stroke="#000" stroke-width="2"' + (x.gestrichelt ? ' stroke-dasharray="8 8"' : "") + "/>", "position:absolute;left:0;top:0");
      case "bezeichnung":
        return div(ort, steigt(p, div(LABEL + "font-size:32px;background:#FFF;border:2px solid #000;padding:6px 14px", marker(x.text, m))));
      case "zeile":
        return div(ort + "display:flex;align-items:center;gap:24px", (x.nummer !== undefined ? zahl(x.nummer, 64, p) : "") +
          steigt(p, div("font:700 64px/1.2 " + ZILLA + ";white-space:nowrap", marker(x.text, m))));
      case "schritt":
        return div(ort + "display:flex;flex-direction:column;align-items:center;gap:16px", zahl(x.nummer, 96, p) +
          (x.text ? steigt(p, div(LABEL, marker(x.text, m))) : ""));
      case "zeichen":
        var e = x.groesse / 64, signatur = '<rect x="54" y="54" width="6" height="6" fill="#00FF9C" stroke="none"/>';
        return div(ort + "line-height:0;width:" + x.groesse + "px;height:" + x.groesse + "px;" + oeffnet(p), x.svg.replace(signatur, "") + (x.gruen ?
          div("position:absolute;background:" + GRUEN + ";transform-origin:left;transform:scaleX(" + m + ");left:" + 54 * e + "px;top:" + 54 * e +
            "px;width:" + 6 * e + "px;height:" + 6 * e + "px") : ""));
      case "karte":
        schatten = 12;
        innen = div(BLATT + "padding:28px 36px 32px;max-width:760px;display:flex;flex-direction:column;gap:12px",
          (x.bezeichnung ? div(LABEL + "font-size:28px", marker(x.bezeichnung, m)) : "") + div("font:700 64px/1.1 " + ZILLA, marker(x.titel, m)) +
          (x.zeilen || []).map(function (z) { return div("font:40px/1.4 " + INTER, marker(z, m)); }).join(""));
        break;
      case "tabelle": schatten = 12; innen = tabelle(x, i, m); break;
      case "balken": schatten = 12; innen = balken(x, i, m); break;
      case "stapelbalken": schatten = 12; innen = stapel(x, i, m); break;
      case "liniendiagramm": schatten = 12; innen = linien(x, i, m); break;
    }
    return div(ort + oeffnet(p, schatten), innen);
  }

  /* ── Rahmenkarten und Kapitelkarte ─────────────────────────────────────── */
  function karte(k, i) {
    var m = k.marker_ab === undefined ? 0 : weg(i, k.marker_ab);
    var z = function (n, stil) { return steigt(weg(i, k.ab[n]), div(stil, marker(k.zeilen[n], m))); };
    var alle = function (stil, von) { return k.zeilen.map(function (_, n) { return n < (von || 0) ? "" : z(n, stil); }).join(""); };
    var mitte = "position:absolute;left:120px;right:120px;top:480px;transform:translateY(-50%);display:flex;flex-direction:column;";
    if (k.art === "titel") return div(mitte + "gap:28px", z(0, LABEL) + div("", alle("font:700 128px/1.08 " + ZILLA, 1)));
    if (k.art === "leitfrage") return div(mitte, alle("font:700 96px/1.12 " + ZILLA));
    if (k.art === "kapitel") return div("position:absolute;left:120px;top:432px;height:96px;display:flex;align-items:center;gap:40px",
      zahl(k.nummer, 96, weg(i, 0)) + z(0, "font:700 64px/1.2 " + ZILLA + ";white-space:nowrap"));
    if (k.art === "zusammenfassung") return div("position:absolute;left:120px;top:480px;transform:translateY(-50%);box-sizing:border-box;padding:48px 64px 48px 48px;" +
      "display:flex;flex-direction:column;gap:40px;" + BLATT + oeffnet(weg(i, k.blatt_ab), 12), k.zeilen.map(function (t, n) {
        return steigt(weg(i, k.ab[n]), div("display:flex;align-items:center;gap:32px", zahl(n + 1, 80, 1) + div("font:52px/1.4 " + INTER + ";white-space:nowrap", marker(t, m))));
      }).join(""));
    return div(mitte + "align-items:center;gap:36px", '<img alt="" src="' + esc(k.wortmarke) + '" style="width:560px;display:block;' + oeffnet(weg(i, 0)) + '"/>' +
      steigt(weg(i, k.claim_ab), div("font:700 64px/1.2 " + ZILLA, esc(k.claim))) + div("margin-top:12px", alle(LABEL)));
  }

  /* ── Übergänge (VIDEO.md, Abschnitt 6) ─────────────────────────────────── */
  var FREI = 864, SPALT = 240, FAHRT = 30, STAND = 9;
  var misch = function (a, b, t) { return a + (b - a) * t; };
  function zustand(u, i) {
    var GANZ = [0, 0, W, H], t = function (ab, n) { return haus((i - ab) / n); };
    var sicht = function (a, b, p) { return a.map(function (v, n) { return misch(v, b[n], p); }); };
    var nah = function (z) { return [z[0] - W / u.zoom / 2, z[1] - H / u.zoom / 2, W / u.zoom, H / u.zoom]; };
    var x2, r, offen = Math.hypot(W, H), halb = u.fenster / 2;
    switch (u.art) {
      case "zoom-durch":
        return i < FAHRT + STAND ? { sicht: sicht(GANZ, nah(u.ziel_a), t(0, FAHRT)), a: 0 } : { sicht: sicht(nah(u.ziel_b), GANZ, t(FAHRT + STAND, FAHRT)), b: 0 };
      case "uebersicht":
        var w = 2 * W + 3 * SPALT, h = H * w / W, weit = [-SPALT, -(h - H) / 2, w, h];
        x2 = W + SPALT;
        return { rahmen: true, a: 0, b: x2, sicht: i < FAHRT + STAND ? sicht(GANZ, weit, t(0, FAHRT)) : sicht(weit, [x2, 0, W, H], t(FAHRT + STAND, FAHRT)) };
      case "schieben":
        x2 = W + u.steg;
        return { a: 0, b: x2, steg: [W, u.steg], sicht: [misch(0, x2, t(0, u.bilder)), 0, W, H] };
      case "wischen": return { flach: "a", band: misch(-u.band, W, t(0, u.bilder)) };
      // Rückblende: das Frühere als Blatt mit Kante und hartem Schatten an seiner rechten Seite, auf ganzen Bildpunkten
      case "blatt-zurueck": return { flach: "a", blatt: "b", lage: Math.round(misch(-(W + u.kante + u.schatten), 0, t(0, u.bilder))) };
      case "blatt-vor": return { flach: "b", blatt: "a", lage: Math.round(misch(0, -(W + u.kante + u.schatten), t(0, u.bilder))) };
      case "vorhang": return i < 15 ? { flach: "a", vorhang: t(0, 15) } : i < 24 ? { flach: "b", vorhang: 1 } : { flach: "b", vorhang: 1 - t(24, 15) };
      default:
        r = i < 15 ? misch(offen, halb, t(0, 15)) : i < 27 ? halb : i < 36 ? misch(halb, 0, t(27, 9)) : i < 42 ? 0 : misch(0, offen, t(42, 15));
        return { flach: i < 36 ? "a" : "b", loch: r, ort: i < 36 ? u.ziel_a : u.ziel_b, rund: u.art === "blende-rund" };
    }
  }
  var laufend = 0;
  function eigene(text, vor) {
    return text.replace(/\bid="([^"]+)"/g, 'id="' + vor + '$1"').replace(/url\(#([^)]+)\)/g, "url(#" + vor + "$1)").replace(/href="#([^"]+)"/g, 'href="#' + vor + '$1"');
  }
  function innen(text) { return text.replace(/^[^<]*<svg[^>]*>/, "").replace(/<\/svg>\s*$/, ""); }

  function uebergang(feld, u, a, b) {
    var k = "u" + ++laufend + "-", n = function (x) { return feld.querySelector("." + x); };
    // In voller Filmgröße gezeichnet und als Ganzes verkleinert, sonst blieben die Striche für die kleine Karte zu dick
    feld.innerHTML = '<svg class="bib-film" width="1920" height="1080" viewBox="0 0 1920 1080"><style>.' + k + 'welt *{vector-effect:non-scaling-stroke}</style><defs><clipPath id="' + k + 'frei"><rect width="1920" height="' + FREI +
      '"/></clipPath><clipPath id="' + k + 'wisch"><rect class="wisch" height="1080"/></clipPath><mask id="' + k + 'loch"><rect width="1920" height="1080" fill="#FFF"/>' +
      '<rect class="eckig"/><circle class="rund"/></mask></defs><g class="rand"><svg class="sicht ' + k + 'welt" width="1920" height="1080">' +
      '<g class="blatt-a"><rect class="sa" width="1920" height="1080"/><svg class="a" width="1920" height="1080" viewBox="0 0 1920 1080">' + eigene(innen(a), k + "a") + '</svg><rect class="ra" width="1920" height="1080" fill="none" stroke="#000" stroke-width="3"/></g>' +
      '<g class="blatt-b"><rect class="sb" width="1920" height="1080"/><svg class="b" width="1920" height="1080" viewBox="0 0 1920 1080">' + eigene(innen(b), k + "b") + '</svg><rect class="rb" width="1920" height="1080" fill="none" stroke="#000" stroke-width="3"/></g>' +
      '<rect class="steg" y="-1080" height="3240"/><rect class="lasche" height="1080"/></svg></g><rect class="v1" height="1080"/><rect class="v2" height="1080"/>' +
      '<rect class="decke" width="1920" height="1080" mask="url(#' + k + 'loch)"/></svg>';
    var set = function (el, w) { for (var s in w) el.setAttribute(s, w[s]); };
    var da = function (el, ja) { el.style.display = ja ? "" : "none"; };
    return function (i) {
      var f = i - u.vor, z = f < 0 ? { flach: "a" } : f >= u.bilder ? { flach: "b" } : zustand(u, f), s = z.sicht || [0, 0, W, H], px = s[2] / W;
      n("sicht").setAttribute("viewBox", s.join(" "));
      if (z.sicht) n("rand").setAttribute("clip-path", "url(#" + k + "frei)"); else n("rand").removeAttribute("clip-path");
      n("sicht").classList.toggle(k + "welt", !!z.sicht);
      ["a", "b"].forEach(function (q) {
        var x = z.flach ? 0 : z[q], ja = z.flach ? z.flach === q || (q === "b" && z.band !== undefined) || z.blatt === q : x !== undefined;
        da(n("blatt-" + q), ja);
        if (!ja) return;
        if (z.blatt === q) x = z.lage;
        n("blatt-" + q).setAttribute("transform", "translate(" + x + " 0)");
        set(n("s" + q), { x: 6 * px, y: 6 * px });
        da(n("s" + q), z.rahmen); da(n("r" + q), z.rahmen);
      });
      if (z.band !== undefined) n("blatt-b").setAttribute("clip-path", "url(#" + k + "wisch)"); else n("blatt-b").removeAttribute("clip-path");
      n("wisch").setAttribute("width", Math.max(0, z.band || 0));
      // Das Blatt der Rückblende liegt über dem Bild darunter, seine Kante und sein Schatten hängen rechts daran
      var oben = n("blatt-" + (z.blatt || "b")), lasche = n("lasche");
      if (oben.nextElementSibling !== n("steg")) oben.parentNode.insertBefore(oben, n("steg"));
      da(lasche, !!z.blatt);
      if (z.blatt) set(lasche, { x: z.lage + W, width: u.kante + u.schatten });
      da(n("steg"), !!z.steg);
      if (z.steg) set(n("steg"), { x: z.steg[0], width: z.steg[1] });
      var v = z.vorhang === undefined ? 0 : z.vorhang * W / 2;
      set(n("v1"), z.band !== undefined ? { x: z.band, width: u.band } : { x: 0, width: v });
      set(n("v2"), { x: W - v, width: v });
      da(n("decke"), z.loch !== undefined);
      if (z.loch !== undefined) {
        da(n("eckig"), !z.rund); da(n("rund"), z.rund);
        set(n("eckig"), { x: z.ort[0] - z.loch, y: z.ort[1] - z.loch, width: 2 * z.loch, height: 2 * z.loch });
        set(n("rund"), { cx: z.ort[0], cy: z.ort[1], r: z.loch });
      }
    };
  }

  /* ── Bildfolge entpacken ───────────────────────────────────────────────── */
  function entpacke(d) {
    var vor = "l" + ++laufend + "-", woerter = d.woerter.map(function (s) { return s.indexOf("#") < 0 && s.indexOf("id=") < 0 ? s : eigene(s, vor); });
    var folge = [], alt = [];
    d.bilder.forEach(function (b) { alt = alt.slice(0, b[0]).concat(b[2], b[1] ? alt.slice(-b[1]) : []); folge.push(alt); });
    return function (i) { return folge[i].map(function (n) { return woerter[n]; }).join(""); };
  }
  function hole(url, art) {
    return fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status + " " + url); return r[art](); });
  }

  /* ── Karte mit Fassungen ───────────────────────────────────────────────── */
  var PLAY = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 1L14 8L3 15Z"/></svg>';
  var HALT = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2H6V14H2ZM10 2H14V14H10Z"/></svg>';
  var GROSS = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2H6M10 2H14V6M14 10V14H10M6 14H2V10" fill="none" stroke="#000" stroke-width="2"/></svg>';

  function Karte(el) {
    var ich = this;
    this.el = el;
    this.v = JSON.parse(el.getAttribute("data-v"));
    this.bild = el.querySelector(".bib-bild");
    this.img = this.bild.querySelector("img");
    this.w = 0;
    this.gang = 0;
    this.laeuft = false;
    this.i = 0;
    var kn = document.createElement("div");
    kn.className = "bib-knoepfe";
    kn.innerHTML = '<button type="button" class="play"></button><button type="button" class="gross" aria-label="Größer zeigen" aria-pressed="false">' + GROSS + "</button>";
    this.bild.appendChild(kn);
    this.play = kn.firstChild;
    kn.lastChild.addEventListener("click", function (e) {
      e.stopPropagation();
      this.setAttribute("aria-pressed", el.classList.toggle("bib-karte--gross"));
      el.scrollIntoView({ block: "nearest" });
    });
    this.play.addEventListener("click", function (e) { e.stopPropagation(); ich.schalte(); });
    this.bild.addEventListener("click", function () { ich.schalte(); });
    var text = el.querySelector(".bib-text");
    if (this.v.length > 1) {
      var wahl = document.createElement("div");
      wahl.className = "bib-wahl";
      this.v.forEach(function (v, n) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = (v.j ? "▸ " : "") + v.l;
        b.addEventListener("click", function () { ich.waehle(n, true); });
        wahl.appendChild(b);
      });
      text.appendChild(wahl);
      this.wahl = wahl.children;
    }
    this.mehr = document.createElement("p");
    this.mehr.className = "bib-mehr";
    text.appendChild(this.mehr);
    this.waehle(0, false);
  }
  Karte.prototype.waehle = function (n, spiele) {
    this.halt(true);
    this.w = n;
    var v = this.v[n], el = this.wahl;
    if (this.img.getAttribute("src") !== v.b) this.img.src = v.b;
    if (el) for (var i = 0; i < el.length; i++) el[i].setAttribute("aria-pressed", i === n);
    this.mehr.textContent = v.n || "";
    this.play.style.display = this.v.some(function (x) { return x.j; }) ? "" : "none";
    this.knopf();
    this.daten = null;
    this.ueber(v.u || v.k ? { einblendungen: v.u, karte: v.k } : null, v.s);
    if (spiele && v.j) this.start();
  };
  Karte.prototype.knopf = function () {
    this.play.innerHTML = this.laeuft ? HALT : PLAY;
    this.play.setAttribute("aria-label", (this.laeuft ? "Anhalten: " : "Abspielen: ") + this.v[this.w].l);
  };
  /* Lage über dem Bild in Bildpunkten 1920 × 1080, auf die Karte verkleinert. */
  Karte.prototype.ueber = function (d, i) {
    if (!d || !(d.karte || (d.einblendungen && d.einblendungen.length))) {
      if (this.lage) { this.lage.remove(); this.lage = null; }
      return;
    }
    if (!this.lage) {
      this.lage = document.createElement("div");
      this.lage.className = "bib-ueber";
      this.bild.insertBefore(this.lage, this.bild.querySelector(".bib-knoepfe"));
      passen.observe(this.bild);
    }
    this.lage.innerHTML = d.karte ? karte(d.karte, i) : d.einblendungen.map(function (x) { return einblendung(x, i); }).join("");
  };
  Karte.prototype.schalte = function () {
    if (this.laeuft) return this.halt(false);
    if (this.v[this.w].j) return this.start();
    // Ein Klick auf ein Standbild spielt die erste Bewegung der Karte
    for (var n = 0; n < this.v.length; n++) if (this.v[n].j) return this.waehle(n, true);
  };
  Karte.prototype.start = function () {
    var ich = this, v = this.v[this.w], gang = ++this.gang;
    this.laeuft = true;
    this.knopf();
    var bereit = this.daten ? Promise.resolve() : hole(v.j, "json").then(function (d) {
      if (!d.uebergang) return d;
      return Promise.all([hole(d.uebergang.a, "text"), hole(d.uebergang.b, "text")]).then(function (t) { d.t = t; return d; });
    }).then(function (d) {
      if (gang !== ich.gang) return;
      var feld = document.createElement("div");
      feld.className = "bib-lauf";
      ich.bild.insertBefore(feld, ich.img.nextSibling);
      ich.feld = feld;
      ich.daten = d;
      ich.i = 0;
      if (d.uebergang) {
        ich.male = uebergang(feld, d.uebergang, d.t[0], d.t[1]);
        passen.unobserve(ich.bild);
        passen.observe(ich.bild);        // misst neu und setzt den Maßstab
      }
      else {
        feld.innerHTML = '<svg viewBox="' + d.kasten.join(" ") + '"></svg>';
        var s = feld.firstChild, text = entpacke(d), alt = -1;
        ich.male = function (i) {
          if (i !== alt) s.innerHTML = text(i);
          alt = i;
          ich.ueber(d, i);
        };
      }
      ich.bild.classList.add("bib-laeuft");
    });
    bereit.then(function () {
      if (gang !== ich.gang || !ich.daten) return;
      var beginn = performance.now() - ich.i / ich.daten.fps * 1000, letztes = -1;
      (function schritt(jetzt) {
        if (gang !== ich.gang) return;
        var i = Math.floor(Math.max(0, jetzt - beginn) / 1000 * ich.daten.fps) % ich.daten.n;
        if (i !== letztes) { ich.male(i); ich.i = letztes = i; }
        requestAnimationFrame(schritt);
      })(performance.now());
    }).catch(function (x) {
      if (gang !== ich.gang) return;
      ich.halt(true);
      ich.mehr.textContent = "Die Bewegung ließ sich nicht laden (" + x.message + "). Bitte die Seite neu laden.";
    });
  };
  Karte.prototype.halt = function (zurueck) {
    this.gang++;
    this.laeuft = false;
    if (zurueck) {
      if (this.feld) { this.feld.remove(); this.feld = null; }
      this.daten = null;
      this.bild.classList.remove("bib-laeuft");
    }
    this.knopf();
  };

  var passen = new ResizeObserver(function (e) {
    e.forEach(function (x) {
      x.target.querySelectorAll(".bib-ueber, .bib-film").forEach(function (l) {
        // Das Bild steht mittig in seiner Fläche, die Lage mit ihm
        var k = Math.min(x.contentRect.width / W, x.contentRect.height / H);
        l.style.transform = "translate(" + (x.contentRect.width - W * k) / 2 + "px," + (x.contentRect.height - H * k) / 2 + "px) scale(" + k + ")";
      });
    });
  });

  /* ── Karten erst aufbauen, wenn sie in die Nähe kommen ─────────────────── */
  var karten = [].slice.call(document.querySelectorAll(".bib-karte")), alle = document.getElementById("bibAlle"), im = new Set();
  var spielAlle = function () { return alle.getAttribute("aria-pressed") === "true"; };
  function belebe(k) {
    if (k.laeuft) return;
    if (k.v[k.w].j) return k.start();
    for (var n = 0; n < k.v.length; n++) if (k.v[n].j && k.v[n].l !== "acht Richtungen") return k.waehle(n, true);
  }
  var nah = new IntersectionObserver(function (e) {
    e.forEach(function (x) { if (x.isIntersecting && !x.target.bib) { x.target.bib = new Karte(x.target); nah.unobserve(x.target); } });
  }, { rootMargin: "600px" });
  var sicht = new IntersectionObserver(function (e) {
    e.forEach(function (x) {
      var k = x.target.bib;
      if (x.isIntersecting) { im.add(x.target); if (k && spielAlle()) belebe(k); }
      else { im.delete(x.target); if (k && k.laeuft) k.halt(true); }
    });
  }, { threshold: 0.2 });
  karten.forEach(function (el) { if (el.hasAttribute("data-v")) { nah.observe(el); sicht.observe(el); } });
  alle.addEventListener("click", function () {
    var an = !spielAlle();
    alle.setAttribute("aria-pressed", an);
    im.forEach(function (el) { if (el.bib) { if (an) belebe(el.bib); else el.bib.halt(false); } });
  });
  if (ruhig) alle.title = "Auf diesem Gerät ist weniger Bewegung eingestellt; abgespielt wird nur auf Klick.";

  /* ── Filter ────────────────────────────────────────────────────────────── */
  var suche = document.getElementById("bibSuche"), zahlFeld = document.getElementById("bibZahl");
  suche.addEventListener("input", function () {
    var w = suche.value.toLowerCase().trim().split(/\s+/).filter(Boolean), n = 0;
    karten.forEach(function (el) {
      var t = el.getAttribute("data-such");
      el.hidden = !w.every(function (x) { return t.indexOf(x) >= 0; });
      if (!el.hidden) n++;
    });
    document.querySelectorAll(".bib-abschnitt").forEach(function (s) { s.hidden = !s.querySelector(".bib-karte:not([hidden])"); });
    // Mitten auf der Seite gefiltert: zum ersten Treffer, nicht ins Leere
    var erster = document.querySelector(".bib-abschnitt:not([hidden])");
    if (erster && erster.getBoundingClientRect().top < 0) erster.scrollIntoView();
    zahlFeld.textContent = n ? n + (n === 1 ? " Eintrag" : " Einträge") : "Kein Eintrag passt. Kürzer suchen hilft oft.";
  });
})();
