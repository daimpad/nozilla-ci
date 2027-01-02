#!/usr/bin/env python3
"""Kamera der Erklärvideos: Bildgrößen und Fahrten über einer Bühne.

Eine Szene ist eine JSON-Datei unter project/kamera/ (Schema unten). Sie nennt
die Bühne, die Dinge, die Figuren mit ihren Bewegungen aus project/bewegung/
und die Kameraspur. Jedes Bild wird in seiner Bildgröße neu gezeichnet: Bühne
und Dinge in der Geometrie vergrößert (build-dinge.py), die Figur im Maß
1,44 · Zoom (build-bewegung.py). Alle Striche der Bühne werden
näher heran gemeinsam kräftiger (strich_nah in regeln.json), das Punktraster
hat in stehenden Bildern 6 px und wächst in Fahrten mit der Fläche
(raster_zoom; VIDEO.md, Abschnitt 4). Ein Bild als Ganzes zu vergrößern würde
jeden Strich mit vergrößern.

Regeln und Grenzen: project/kamera/regeln.json (Stufen, Fahrten nach VIDEO.md
Abschnitt 6, Anschnitt, erlaubte Strichstärken).

Schreibt nach project/assets/kamera/:

    kamera-<szene>.svg       Kontaktbogen: Anfang, Mitte und Ende jeder Einstellung,
                             Fahrt und Figurbewegung

Aufruf:

    python3 scripts/build-kamera.py                  schreibt die Kontaktbögen
    python3 scripts/build-kamera.py --check          prüft Szenen und Vorlagen
    python3 scripts/build-kamera.py --selbsttest     prüft die Prüfung an fehlerhaften Szenen
    python3 scripts/build-kamera.py --bilder <ordner>
        schreibt je Szene <name>.bilder.json mit jedem Bild als SVG (1920 × 1080),
        zum Abspielen in Remotion. Nicht im Repository.

Schema einer Szene:

    id, name, version, status, beschreibung
    bilder      Länge in Bildern (30 fps)
    buehne      {platte: [a, b], hoehe}: Platte a × b Einheiten, Kante hoehe
                Bildpunkte im Szenenmaß; die Deckfläche liegt auf Höhe 0.
                Ohne Bühne ist die Szene eine Fläche nur mit Einblendungen,
                ohne Figuren, Dinge und Kamera
    ort         Kennung eines Orts aus project/orte/orte.json (ORTE.md), optional:
                Bühne mit Boden, Wänden oder Kulisse und festen Dingen,
                gezeichnet von scripts/build-orte.py. Die Platte kommt aus dem
                Ort („buehne“ entfällt oder nennt dieselbe Platte), seine Dinge
                stehen mit ihren Kennungen in der Szene. Ein Eintrag unter
                „dinge“ mit der Kennung eines Dings des Orts und ohne „ding“
                und „ort“ gibt ihm Zustand und Spur; „ohne“: [kennung, …] lässt
                Dinge des Orts weg. Figuren, Dinge und Wesen bleiben auf dem
                Boden des Orts: nicht in einer Wand, nicht im Wasser einer
                Rinne (außer Dingen, die darin stehen, z = −rinne_tiefe); der
                Steg trägt. Entschieden am 21. 12. 2026.
    stimmung    tag (Vorgabe), abend, regen, nacht, schnee, nebel oder (nur in
                Räumen) dunkel, nur mit „ort“: legt sich über den Ort (Glas der
                Fenster, Himmel, Kulisse, Gras und Pfützen; dunkel: Boden, Wände
                und Tür im Raster, Licht der Fenster als Fleck auf dem Boden);
                Regen und Schnee stehen still, sie sind eine Stimmung und keine
                Bewegung
    licht       [{licht: aus | an, ab | wort, klang?}], optional, nur in Räumen und nicht
                mit der Stimmung dunkel: das Licht geht hart aus (Stimmung dunkel)
                und wieder an (die Stimmung der Szene), in 0 Bildern; der erste
                Eintrag schaltet aus, dann wechseln sie sich ab. Ein Wechsel ist
                eine Bewegung (nicht während einer Fahrt, nicht zugleich mit einer
                anderen); die Prüfung fertiger Videos liest ihn als Schnitt, weniger
                als 33 Bilder Stand davor sind ein Hinweis. Mit klang wechselt das
                Licht mit dem Ende des Satzes, und der Klang setzt dort ein
                (entschieden am 21. 12. 2026)
    schalter    true, optional, nur in Räumen: zeigt den Lichtschalter des Orts
                neben der Tür (orte.json, „schalter“); die Wippe steht oben, wenn
                das Licht an ist, und springt mit der Lichtspur
    leben       [{id, lauf} | {wind: "boeen"}], optional, höchstens 2 (der Wind zählt
                als eins): Leben im Hintergrund (DINGE.md und ORTE.md, entschieden
                am 21. 12. 2026), nur auf Wunsch je Szene. Ein Gerät der Szene lebt
                leise in Schlägen (Läufe LAEUFE in build-dinge.py: zeile, cursor,
                sekunde, lampen, trommel), der Wind kommt draußen in Böen (nicht
                bei nacht, nebel, im Raum). Ein Ding, das lebt, hat keine Spur. Ein
                Schlag liegt nur, wo in der Szene nichts anderes läuft (Figur,
                Ding, Wesen, Fahrt, Licht, Einblendung) und keine Kernaussage,
                Abstand 6 Bilder; eine Böe zieht in 60 Bildern von links nach
                rechts. Die Kästen stehen unter „regung“ in der Bilddatei
    kern        [satz | [ab, bis]], optional: Kernaussage, in der nichts im
                Hintergrund lebt; ein Satz der Stimme (Nummer ab 0) oder Bilder
    dinge       [{id, ding, ort: [r, l, z], zustand?, spur?, blick?}]: Ding aus
                build-dinge.py, z in Bildpunkten im Szenenmaß (24 = auf dem
                Tisch). zustand: Zustand ab Bild 0 (project/dinge/zustaende.json);
                spur: [{zustand, ab}]: ab Bild „ab“ wechselt das Ding auf der
                Hauskurve in den Zustand (15 Bilder, 500 ms). blick: rechts
                (Vorgabe, nach rechts vorn) oder links: das Ding blickt nach
                links vorn als Spiegelbild, Grundfläche (b, a) (DINGE.md, „Zwei
                Blickrichtungen“, entschieden am 21. 12. 2026)
    figuren     [{id, ort: [r, l], theta, sichtbar_ab, spur, aussehen, ausdruck, geste, mimik,
                sitzt}]; die Figur ist nie grün; ein anderes Feld ist ein Fehler
                ausdruck, geste, mimik: Haltung von Bild 0 an, Namen aus dem
                Ausdrucksbaukasten (FIGUR.md, „Haltung in einer Szene“; KATALOG.md):
                ausdruck oder geste (nicht beide) setzen den ganzen Körper samt
                Zeichen, mimik nur das Gesicht (ruhig, laecheln, brauen, staunen, zu,
                froh). In der spur wechselt {ausdruck | geste | mimik, ab | wort} die
                Haltung in 15 Bildern auf der Hauskurve; das ist eine Bewegung wie
                jede andere. {"geste": "stehen"} führt in die Grundhaltung zurück
                sitzt: Kennung eines Stuhls der Szene (stuhl, stuhl-hinten): die Figur
                sitzt von Bild 0 an darauf, Ort und Richtung kommen vom Stuhl (ort
                und theta entfallen). Auf dem Stuhl von hinten liegt sie zwischen
                Sitz und Lehne. In der spur setzt sich {"bewegung": "hinsetzen",
                "auf": Stuhl}: ort der Figur ist der Sitz, theta die Richtung des
                Stuhls (45, von hinten 225, mit "blick": "links" 315 und 135), sie
                wartet einen Schritt davor; die Meldung nennt beides. aufstehen
                gibt den Stuhl frei
                regung: hoert oder spricht, optional: Sie nickt beim Zuhören oder
                schwächer im Reden; blinzeln tut jede Figur, solange sie
                stillsteht (regeln.json, figur_im_stand; keine Bewegung im Sinne
                von VIDEO.md Abschnitt 6, die Kästen stehen unter „regung“ in der
                Bilddatei). An einem Ort bleibt von den Zeichen nur das Feld mit dem
                grünen Häkchen (entschieden am 24. 12. 2026)
                haelt: ein Ding in der Hand, die ganze Szene lang (Namen: KATALOG.md, FIGUR.md
                „Etwas halten“): blatt, karton, koffer, tasse …; mit einem Ding in beiden
                Händen gibt es nur mimik, mit einem in einer Hand jede einarmige Geste
                aussehen: Liste von Namen aus project/assets/figur/aussehen/aussehen.json
                (Haare, Bart, Brille, Hut, Kleidung, Statur, Merkmale; FIGUR.md,
                „Aussehen“), je Gruppe höchstens einer; ohne Angabe die Grundfigur
                spur: [{bewegung, ab, bis?, schleifen?}]; eine Bewegung hält am
                Ende ihre letzte Pose, eine Schleife läuft „schleifen“-mal, bis
                „bis“ oder zur nächsten. Jede Bewegung beginnt in der Richtung
                und am Ort, an dem die vorige endet (sie dreht mit der Figur);
                Gehen trägt die Figur um seinen Vortrieb voran
    wesen       [{id, wesen, ort: [r, l] oder [r, l, z], spur?, von?}], optional:
                Fabelwesen aus build-wesen.py (WESEN.md) im Maß der Figur,
                in der Geometrie vergrößert, die Striche fest. spur:
                [{schritt, ab | wort}] mit auftritt, gesicht, gruen und abgang,
                jeder höchstens einmal und in dieser Folge. Ein Wesen steigt in
                15 Bildern aus dem Boden auf, an seinen Füßen beschnitten, und
                sinkt dort wieder ab, nur auf der Platte (z 0) und mit weißer
                Fläche um die Öffnung (BODEN_RAND bis zur Kante, zu Dingen und
                zu Füßen). Wer fliegt oder hängt (build-wesen.py, OBEN), kann
                mit „von“: „oben“ senkrecht vom oberen Bildrand kommen und
                dorthin gehen, auch auf ein Ding (z > 0). Der Yeti steht mit
                einem Schnitt da und ist mit einem weg (AUFTRITT). Von der
                Seite kommt keines (entschieden am 18. 12. 2026). Ohne
                Auftritt steht es ab dem ersten Bild. gesicht: Vorher schaut
                es ruhig nach vorn, in 15 Bildern laufen Pupillen und Lider auf
                der Hauskurve, der Mund wechselt in der Mitte, das Zeichen
                steht am Ende (build-wesen.py, mit_gesicht; Strauß und
                Glühwürmchen haben keinen Wechsel). Ohne gesicht trägt es das
                Gesicht der Vorlage von Anfang an. gruen: Die grüne Stelle
                wächst in 15 Bildern als Kreis aus ihrer Mitte, die Kanten
                stehen, frühestens wenn das Wesen steht. Vor dem Abgang steht
                das Bild 33 Bilder. Höchstens ein Wesen je Bild, mit den
                Figuren höchstens drei (VIDEO.md Abschnitt 7); ein Detail zeigt
                kein Wesen; eine Bezeichnung kann an einem Wesen stehen („an“).
    tiere       [{id, tier, ort: [r, l] oder [r, l, z], spur?, von?, blick?, groesse?}],
                optional, dazu miene?, traegt?: Tiere aus build-tiere.py (TIERE.md) im Maß der Figur,
                gezeichnet und geprüft wie Fabelwesen, mit derselben Spur
                (auftritt, gruen, abgang) und demselben Auftritt: aus dem
                Boden, wer fliegt (build-tiere.py, OBEN) mit „von“: „oben“.
                „blick“ rechts (Vorgabe) oder links (gespiegelt). „groesse“
                0.5 bis 1 (Vorgabe) macht es neben Menschen und Möbeln kleiner,
                nicht mit „fassung“ (entschieden am 24. 12. 2026). „miene“
                (offen, zu, froh, staunt, muede, skeptisch) gilt von Anfang an
                oder, mit dem Schritt gesicht, ab diesem Wechsel; „traegt“
                gibt dem Hund etwas ins Maul (stock, blatt). Ein Tier
                zählt zu den drei Figuren je Bild, nicht zu „höchstens ein
                Fabelwesen“; ein Detail zeigt kein Tier.
                Fassung (WESEN.md und TIERE.md, Abschnitt Bewegung in Szenen;
                entschieden am 18. 12. 2026): Mit „fassung“ (Stil aus
                project/assets/wesen/fassungen.json) steht ein Wesen oder Tier
                als Fassung auf seinem Gerüst (scripts/wesen/gestalt.py), in
                „ansicht“ −90, −45, 0, 45 oder 90 (Vorgabe: wie die Vorlage,
                Seitenzeichnungen 90; Tiere statt „blick“). Es lebt im Stand
                (Regung, Blinzeln, Blicke, Atmen; leben.py) und kennt statt
                gesicht und gruen die Schritte handlung (seine eine Handlung,
                Bewegungen, 33 Bilder Stand, zurück in die Ruhe), drehen
                {ansicht} (15 Bilder über alle Zwischenwinkel) und gehen
                {nach: [r, l]} (nach seiner Gangart, nur in Blickrichtung:
                bei 90 waagerecht nach rechts, bei 45 schräg nach vorn
                rechts entlang r, gespiegelt links; nie auf den Betrachter zu
                oder von ihm weg). Die Schritte stehen in der Folge der Zeit,
                handlung, drehen und gehen beliebig oft. Eine Fassung ist nie
                grün: Das Grün steht als Zeichen am Wesen oder liegt auf dem
                Ding, um das es geht (entschieden am 18. 12. 2026).
    kamera      [{bild, stufe, motive, fahrt?, versatz?}]: ab Bild „bild“ gilt die
                Einstellung; mit „fahrt“ (Bilder) fährt die Kamera dorthin.
                Eine Szene ist eine Bühne: Jede Einstellung nach der ersten
                ist eine Fahrt; geschnitten wird nur zwischen Szenen (VIDEO.md
                Abschnitt 6). Motive: „buehne“, Kennungen von Figuren, Dingen und Fabelwesen.
                versatz: [x, y] in Bildpunkten rückt die Motive aus der Mitte (x nach
                rechts, y nach unten), damit neben ihnen Platz für eine Karte ist.
                An einem Ort läuft der Raum bis an den Bildrand (entschieden am 24. 12. 2026)
    geteilt     {mit, seite?, ab | wort}, optional: das geteilte Bild (regeln.json
                „geteilt“, entschieden am 24. 12. 2026). „mit“ nennt die Datei einer
                zweiten Szene, relativ zu dieser; sie steht rechts oder mit
                „seite“: „links“ links. Ab dem Bild oder Stichwort wird die
                Trennlinie von oben gezogen, danach öffnet sich die zweite Hälfte
                von oben. Die Motive beider Szenen rücken von selbst in ihre
                Hälfte. Die zweite Szene steht (keine Stimme, Spur, Fahrt,
                Einblendung), Stimme, Bewegungen und Einblendungen gehören
                dieser Szene.
    effekt      {art, ab | wort, motiv?, motive?, zu?, variante?, ende?, kurz?,
                takt?, klang?, geraeusch?}, optional:
                ein Spezialeffekt (EFFEKTE.md, KATALOG-EFFEKTE.md; geprüft von
                scripts/effekte.py). Er liegt auf dieser Szene oder bringt seine
                Bühne mit, dann hat sie keine. Solange er läuft, bewegt sich sonst
                nichts. „zu“ nennt die Datei der nächsten Szene, wenn der Effekt in
                sie hineinführt. Seine Bilder setzt scripts/effekt-bilder.mjs ein. Mit
                stimme.raster fällt sein Höhepunkt auf ein Viertel der Musik.
    stimme      {ab, saetze: [{text, woerter: [bilder, …], pause?}]}, optional:
                der Sprechertext mit der Dauer jedes Worts in Bildern (aus der
                Vertonung). Das erste Wort beginnt bei „ab“. „pause“ nennt die
                Bilder vom Ende des Satzes bis zum ersten Wort des nächsten,
                wie gesprochen; ohne sie gilt die Satzpause aus regeln.json.
                Mit "raster": true beginnt jeder Satz auf einem Schlag der
                Hintergrundmusik (regeln.json, takt.raster: 7 Viertel sind 75
                Bilder), und mit „bilder“: „auto“ endet auch die Szene auf einem.
                Ein Klang oder das Raster dehnt eine Pause, gekürzt wird sie nie; was ein Satz
                länger wartet, steht unter „saetze“ als „gedehnt“ (Bilder).
                Dann darf ein Eintrag einer Spur
                oder der Kamera statt „ab“ oder „bild“ ein Stichwort nennen:
                „wort“: [satz, wort], beide ab 0. Takt nach VIDEO.md
                Abschnitt 6: Die Bewegung beginnt 4 Bilder vor ihrem Wort und
                wartet, bis die vorige steht. „bilder“: „auto“ endet die Szene
                33 Bilder (1,1 s) nach dem letzten Wort, Klang oder Ereignis.
                „ab“ ist mindestens 18 (0,6 s): Zwischen zwei Szenen ist es so
                1,7 s still (regeln.json, entschieden am 17. 12. 2026).
    einblendungen  [{id, art, ort | an, ab | wort, geht?, …}], optional: Text und
                Grafik über der gezeichneten Szene (regeln.json, einblendungen;
                VIDEO.md Abschnitt 6). art: bezeichnung {text}, karte {titel,
                bezeichnung?, zeilen?}, zeile {text, nummer?}, schritt {nummer,
                text?}, linie {bis, gestrichelt?}, tabelle, balken,
                stapelbalken und liniendiagramm (unten), zeichen {zeichen,
                groesse?}: ein Zeichen aus project/assets (icon-*) oder
                project/assets/icons (nz-*), quadratisch 64, 96 (Vorgabe) oder
                128 px, die Striche 4 px wie im Zeichensatz; es öffnet sich von
                oben wie ein Blatt, ganz in Tinte, ohne Grün. Zeichen mit
                Schrift oder Farben außerhalb VIDEO.md Abschnitt 3 sind ein
                Fehler (regeln.json, einblendungen.zeichen).
                geht: ein Bild oder ein Stichwort [satz, wort], ab dem sie sich in
                15 Bildern wieder schließt, frühestens wenn sie samt Marker steht;
                was mit demselben Stichwort geht, geht gemeinsam, danach ist ihr
                Platz frei (entschieden am 24. 12. 2026).
                ort: linke obere Ecke in Bildpunkten 1920 × 1080 (Schritt: Mitte der Oberkante seiner
                Zahl; Linie: Anfang); an (Bezeichnung und Zeichen): Kennung eines
                Dings, Fabelwesens oder Tiers,
                die Bezeichnung steht mittig darüber, wie die Kamera es beim
                Erscheinen zeigt. Eine Bezeichnung (kein Zeichen) kann auch an
                einer Figur stehen, als Name oder Rolle über ihrem Kopf: Die
                Figur ist dann schon da und bleibt bis zum Ende der Szene an
                ihrem Platz (entschieden am 23. 12. 2026). Ein Marker *wort* wächst 9 Bilder nach dem
                Erscheinen, höchstens einer je Einblendung. Jede Einblendung
                liegt ganz in der freien Fläche, keine überdeckt eine andere
                (Linien ausgenommen), und keine verdeckt eine Figur oder ein Ding,
                solange sie steht, auch nach einer Fahrt oder wenn eine Figur
                unter sie geht (Umriss eines Dings: Hülle seiner gezeichneten
                Linien und Flächen). Ihr Maß kommt aus regeln.json (einblendungen:
                bezeichnung, karte, zeile, schritt) und den Zeichenbreiten der
                Schriften im Film; in einer Karte (höchstens 760 px breit) brechen
                Titel und Zeilen um wie im Film, an Leerzeichen, Bindestrich und
                weichem Trennstrich, ein Wort, das allein nicht passt, ist ein
                Fehler. Gezeichnet werden
                Einblendungen erst im Film; hier stehen nur Ort und Takt
                (--bilder schreibt sie unter „einblendungen“).
                tabelle {tabelle: {spalten, zeilen, luecken?}, schritte?}:
                Kopf und Zeilen aus einzeiligen Stichworten; ein Feld „✓“
                ist ein Prüfzeichen, luecken [[zeile, spalte], …] sind
                gestrichelt. balken {balken: [[bezeichnung, wert], …], max?,
                laenge?, marker?, schritte?}: waagerechte Balken auf einem
                Blatt, der größte Wert (oder max) ist laenge Bildpunkte lang,
                marker ist der Index des Balkens, dessen Wert den Marker
                trägt. Beide öffnen sich als Blatt; ein Schritt {kopf | spalte
                | zeile | zelle: [z, s] | balken, wort | ab} lässt einen Teil
                später erscheinen oder wachsen. Ein Feld gehört zum genauesten
                Schritt, der es nennt, sonst zum früheren; Teile ohne Schritt
                stehen mit dem Blatt, Balken ohne Schritt wachsen 9 Bilder
                danach zusammen. Spaltenbreiten und Balkenlängen rechnet das
                Skript aus project/fonts/zeichenbreiten.json und gibt sie mit
                dem Bild jedes Teils aus.
                stapelbalken {stapelbalken: {abschnitte: [[bezeichnung, wert],
                …], gestrichelt?, zahlen?}, max?, laenge?, marker?, schritte?}:
                ein waagerechter Balken aus Abschnitten, die Bezeichnungen
                hängen an Leitlinien darunter wie eine Treppe (eine Zeile
                tiefer, wenn sie die Leitlinie eines späteren Abschnitts
                schneiden würden). Ein Schritt {abschnitt: i} lässt einen
                Abschnitt wachsen, von links nach rechts; ein Schritt
                {wechsel: [werte]} kommt, wenn alle stehen, und lässt die
                Abschnitte in 15 Bildern auf neue Werte gleiten (der Maßstab
                bleibt, 0 nimmt einen Abschnitt heraus, er kommt nicht zurück).
                Der Marker sitzt an der Bezeichnung (mit zahlen am Wert) und
                wächst nach dem letzten Schritt, der seinen Wert setzt.
                liniendiagramm {liniendiagramm: {linien: [[bezeichnung,
                [werte]], …] (1 bis 3), achse: [[punkt, bezeichnung], …],
                einheit?}, laenge?, hoehe?, max?, marker: [linie, punkt]?,
                schritte?}: Achsen links und unten, Skala ab 0, Bezeichnung
                am Ende jeder Linie. Ein Schritt {linie: k, bis?: punkt} zieht
                eine Linie bis zu einem Punkt weiter, ihr letzter bis ans Ende.
                Der Wert am markierten Punkt steht hart, wenn die Linie ihn
                erreicht, der Marker wächst 9 Bilder später.
                Blatt mit Formen (entschieden am 24. 12. 2026, scripts/formen.py):
                sieben Arten, jede mit ihrem Feld; ein Teil erscheint mit seinem
                Schritt oder steht mit dem Blatt, der Marker (*wort*) oder das
                grüne Feld wächst 9 Bilder nach seinem Teil.
                zeitstrahl {stationen: [[zeit, stichwort], …] (2 bis 6), offen?,
                laenge?, lagen?: [0 … 1]}: Achse mit Stationen, die Stichworte
                hängen als Treppe an Leitlinien, das offene Ende ist
                gestrichelt; Schritte {station: i}, {offen: true}.
                matrix {x: [achse, pol, pol], y: [achse, pol, pol], felder:
                [[oben links, oben rechts], [unten links, unten rechts]],
                feld?: [breite, hoehe]}: vier Felder, der zweite Pol liegt
                rechts und oben; Schritt {feld: [zeile, spalte]}.
                gegenueber {seiten: [{kopf, zeilen}, {kopf, zeilen}], breite?}:
                zwei Blätter mit Zeilen auf gleicher Höhe; Schritte {seite: 1}
                (das zweite Blatt öffnet sich), {zeile: r}, {zelle: [r, seite]}.
                pruefliste {punkte: […] (2 bis 6), kopf?, haken?: [i, …],
                gruen?: i}: Kästchen mit Stichwort, ein Haken wird gezogen, das
                Kästchen von „gruen“ wird grün; Schritte {punkt: i}, {haken: i}.
                treppe {stufen: […] (2 bis 6), stufe?: [breite, hoehe,
                zuwachs]}: Stufen wachsen von der Grundlinie, die Schrittzahl
                steht hart, wenn die Stufe steht; Schritt {stufe: i}.
                netz {knoten: [{id, text, ort: [x, y]}, …] (2 bis 7), kanten:
                [{von, nach, gestrichelt?}, …]}: Knoten als Bezeichnung im
                Kasten (ort ist die Mitte im Blatt), Kanten von Kasten zu
                Kasten, gestrichelt heißt: fehlt noch; Schritte {knoten: id},
                {kante: i}; eine Kante ohne Schritt kommt mit ihrem späteren
                Knoten.
                fenster {titel, felder: [[bezeichnung] | [bezeichnung, wert],
                …] (1 bis 4), knopf?, gruen?, breite?}: ein Formular wie ein
                Fenster, ein Feld ohne Wert ist gestrichelt, „gruen“ färbt den
                Knopf; Schritte {feld: i} (der Wert steigt), {knopf: true}.
                Drei Karten (entschieden am 24. 12. 2026) sind das ganze Bild
                einer Szene ohne Bühne; ohne „ort“ stehen sie links am Satzrand,
                in der Höhe mittig wie die Rahmenkarten.
                begriffskarte {begriff, zeilen?: […] (bis 2), bezeichnung?}:
                Bezeichnung („Begriff“), der Begriff in Zilla Slab 128 px mit
                einer Linie darunter, Zeilen in Inter 52 px; Schritte
                {begriff: true}, {zeile: i}, jeder Teil braucht seinen.
                zitatkarte {zeilen: […] (1 bis 2), von}: weißes Blatt mit dem
                Zitat in Zilla Slab 80 px, Linie und Herkunft; die entschiedene
                Ausnahme von „nur Stichworte im Bild“; Schritte {zeile: i},
                {von: true}, ohne Schritt steht ein Teil mit dem Blatt.
                zahlkarte {bezeichnung, zahl, zeilen?: […] (bis 1)}: die Zahl
                in Zilla Slab 240 px mit ihrem Wert, sie zählt nie hoch;
                Schritte {zahl: true}, {zeile: i}, jeder Teil braucht seinen.
                Maße, Lagen und das Bild jeder Form gibt das Skript unter
                „formen“ aus (Blätter und Gruppen aus Linie, Feld, Text).
    karte      {art, zeilen: [{text, wort}]}, optional, nur ohne Bühne und ohne
                Einblendungen, nur mit Stimme: eine gesprochene Rahmenkarte
                (regeln.json, rahmenkarte; VIDEO.md Abschnitt 6, Rahmen). art ist
                leitfrage (bis 3 Zeilen) oder zusammenfassung (bis 4 Zeilen, auf
                einem Blatt mit Schrittzahlen). Jede Zeile steigt im Takt mit ihrem
                Stichwort, frühestens 9 Bilder nach der vorigen Bewegung, von oben
                nach unten; das Blatt öffnet sich mit dem Schnitt, ein Marker *wort*
                wächst 9 Bilder nach seiner Zeile. Steigt die erste Zeile mehr als
                1 s nach dem ersten Wort, gibt es einen Hinweis: Der Sprechertext
                beginnt mit der Frage oder dem ersten Punkt. Jede Zeile passt in
                eine Zeile des Films (rahmenkarte.mass). Gezeichnet wird die
                Karte erst im Film (--bilder schreibt sie unter „karte“).
    klang      In einer Spur eines Dings: {zustand, wort, klang: n} heißt, ein
                Klang begleitet den Wechsel und braucht n Bilder, bis er 30 dB
                leiser ist. Das Ding wechselt dann mit dem Ende des Satzes, der
                Klang setzt in der Pause danach ein, und der nächste Satz
                wartet n Bilder länger. Ebenso in der Lichtspur: {licht, wort,
                klang: n}; das Licht wechselt hart mit dem Ende des Satzes. Welcher Klang es ist, legt die
                Klangbibliothek der Serie fest.

Grün (entschieden am 17. 12. 2026): Die Figur ist nie grün. Das Grün trägt
das Ding, um das es in der Einstellung geht (ein Motiv); andere Dinge
reagieren in Tinte. Während einer Fahrt bleibt das Grün beim alten Motiv und
geht erst mit dem Halt der Kamera an das neue. Höchstens eine grüne Stelle je Bild. Figuren außerhalb des
Bildes werden nicht gezeichnet; im Detail steht keine Figur im Bild.

Bühnenkoordinaten wie FIGUR.md, Abschnitt Bühne: Einheit r = (24, 12),
l = (−24, 12) im Szenenmaß, im Video mal 2, in Zoom z mal 2 · z. Eine Einheit
der Figur (Ort einer Bewegung) ist 0,72 Bühneneinheiten.
"""
import importlib.util
import json
import math
import os
import random
import re
import sys

CI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUELLE = os.path.join(CI, "project", "kamera")
OUT = os.path.join(CI, "project", "assets", "kamera")


def _lade(datei, name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(CI, "scripts", datei))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


BW = _lade("build-bewegung.py", "build_bewegung")
BL = BW.A.BL                       # Sprech- und Gedankenblasen (blasen.py)
D = _lade("build-dinge.py", "build_dinge")
WS = _lade("build-wesen.py", "build_wesen")
TI = _lade("build-tiere.py", "build_tiere")
O = _lade("build-orte.py", "build_orte")
O.D = D   # Orte zeichnen mit demselben Maß und derselben Füllung linker Flächen wie die Bühne
sys.path.insert(0, os.path.join(CI, "scripts", "wesen"))
import gestalt as GE  # noqa: E402  Fassungen auf dem Gerüst (Loop, Handlung, Drehen, Gehen)
A, B, f = BW.A, BW.B, BW.f
AU = A.AU
REGELN = json.load(open(os.path.join(QUELLE, "regeln.json"), encoding="utf-8"))
FPS = REGELN["fps"]
W, H = REGELN["format"]
RAND = REGELN["rand"]
ZONE = REGELN["freizone_oben"]
UNTEN = REGELN["abstand_unten"]
ANKER = tuple(REGELN["anker"])
S0 = REGELN["mass"]["buehne"]
KF = REGELN["mass"]["figur"]
STUFEN = {n: v["zoom"] for n, v in REGELN["stufen"].items()}
STRICHE = set(REGELN["striche"])
STRICH_NAH = sorted((float(z), v) for z, v in REGELN["strich_nah"]["faktor"].items())
GLIED_AB = 9            # breitere Pfade sind gezeichnete Glieder, keine Striche
DINGFN = {k: fn for k, _, fn in D.DINGE}
WESEN = {k: (name, fn, gruen) for k, name, _, fn, gruen in WS.WESEN}   # Fabelwesen: Name, Zeichnung, grün?
TIER = "tier:"           # Tiere (TIERE.md) stehen mit diesem Vorsatz in derselben Tafel
WESEN.update({TIER + k: (name, fn, True) for k, name, fn in TI.TIERE})
BLICKE = ("rechts", "links")


def auftritt(key, von=None):
    """Wie ein Wesen oder Tier auftritt (WESEN.md, TIERE.md; entschieden am 18. 12. 2026): boden
    steigt aus der weißen Fläche der Bühne auf, oben kommt von oben (nur, wer fliegt oder hängt:
    OBEN in build-wesen.py und build-tiere.py), hart steht mit einem Schnitt da (der Yeti)."""
    if von == "oben":
        return "oben"
    return "boden" if key.startswith(TIER) else WS.AUFTRITT[key]


def kommt_von_oben(key):
    """Darf das Wesen oder Tier von oben kommen (build-wesen.py, build-tiere.py: OBEN)?"""
    return key[len(TIER):] in TI.OBEN if key.startswith(TIER) else key in WS.OBEN


# Aus dem Boden steigt ein Wesen durch eine Öffnung so breit wie es selbst, an seinen Füßen. Damit
# das glaubhaft wirkt, liegt um die Öffnung freie Fläche der Bühne: BODEN_RAND Bühneneinheiten
# (eine Rasterweite) bis zur Kante der Platte, zu jedem Ding und zu den Füßen von Figuren, Wesen
# und Tieren, die dann stehen (entschieden am 18. 12. 2026)
BODEN_RAND = 1.0


WESEN_SCHRITTE = ("auftritt", "gesicht", "gruen", "abgang")
# Fassungen (WESEN.md, TIERE.md, Abschnitt Bewegung in Szenen; entschieden am 18. 12. 2026): Schritte
# der Spur, und in welche Richtung auf der Bühne eine Fassung in ihrer Ansicht geht (wie die Figur
# seitlich und schräg, nie auf den Betrachter zu oder von ihm weg; es gibt keine Rückansicht)
FASSUNG_SCHRITTE = ("auftritt", "handlung", "drehen", "gehen", "abgang")
FASSUNG_FELDER = {"drehen": ("ansicht",), "gehen": ("nach",)}
GEHEN = {90: "waagerecht nach rechts (r wächst, l fällt gleich viel)",
         -90: "waagerecht nach links (l wächst, r fällt gleich viel)",
         45: "schräg nach vorn rechts (nur r wächst)",
         -45: "schräg nach vorn links (nur l wächst)"}
# Regung im Stand (WESEN.md, TIERE.md, Abschnitt Regung; VIDEO.md Abschnitt 6): Stöße und Blinzeln
# liegen nur, wo das Wesen steht, und halten REGUNG_RAND Bilder Abstand zu seinen eigenen
# Bewegungen (Auftritt, Gesicht, Grün, Abgang); der erste Stoß kommt REGUNG_ERST Bilder nach dem
# Auftritt, jedes weitere Wesen der Szene REGUNG_VERSATZ Bilder später, damit sie nicht im Gleichtakt gehen
REGUNG_RAND, REGUNG_ERST, REGUNG_VERSATZ = 6, 12, 17
# Leben im Hintergrund (DINGE.md und ORTE.md, entschieden am 21. 12. 2026): Geräte leben in
# Schlägen (build-dinge.py, LAEUFE), draußen zieht Wind in Böen. Nur auf Wunsch je Szene
# („leben“), höchstens LEBEN_HOECHSTENS zugleich (der Wind zählt als eins), und nur, solange
# sonst nichts geschieht: Ein Schlag oder eine Böe liegt ganz außerhalb jeder Bewegung, Fahrt,
# Einblendung und Kernaussage („kern“), mit LEBEN_RAND Bildern Abstand. Der erste Schlag kommt
# wie bei der Regung REGUNG_ERST Bilder nach dem Anfang, jedes weitere Leben REGUNG_VERSATZ später.
LEBEN_HOECHSTENS, LEBEN_RAND = 2, 6
# Böen leicht, ungleich und nacheinander (Auftraggeber, 21. 12. 2026): Jede Stelle neigt sich
# auf der Hauskurve, hält und richtet sich langsamer wieder auf (BOE, Bilder); die Böe zieht in
# BOE_QUER Bildern von links nach rechts durchs Bild, jede Stelle bis BOE_STREU Bilder früher
# oder später und etwas stärker oder schwächer als ihre Nachbarn. Jede Böe hat ihre Stärke
# (BOE_STAERKE), der Abstand zur nächsten wechselt (WIND), manchmal folgt eine Nachböe.
BOE = (24, 12, 36)
BOE_QUER = 60
BOE_STREU = 6
BOE_STAERKE = (0.45, 1.0)
NACHBOE = (0.5, 45, 0.45)   # Anteil der Böen mit Nachböe, ihr Abstand (Bilder), ihre Stärke im Verhältnis
# Stärke des Winds und Abstand von Böe zu Böe (Bilder, von … bis) je Stimmung; nachts und im
# Nebel ist es still
BAEUME = ("baum", "baum-gross", "baum-klein")     # Dinge, deren Krone sich im Wind neigt
WIND = {"tag": (1.0, 100, 190), "abend": (0.7, 130, 220), "regen": (1.35, 80, 140), "schnee": (0.6, 130, 220)}


def zufall(*xs):
    """Fester Wert 0 … 1 für eine Stelle aus ihren Koordinaten: dieselbe Stelle ist in jedem Bild
    und in jedem Lauf gleich früh und gleich stark im Wind."""
    v = math.sin(sum(x * k for x, k in zip(xs, (12.9898, 78.233, 37.719))) + 0.5) * 43758.5453
    return v - math.floor(v)


def regung_von(key):
    """Takt der Regung eines Wesens oder Tiers (build-wesen.py, build-tiere.py: REGUNG)."""
    return TI.REGUNG[key[len(TIER):]] if key.startswith(TIER) else WS.REGUNG[key]
HAUS = BW.KURVEN["haus"]
WECHSEL = D.ZUSTAENDE["wechsel"]
WECHSEL_BILDER = WECHSEL["bilder"]
WECHSEL_KURVE = BW.KURVEN[WECHSEL["kurve"]]
# Ab diesem Bild eines Wechsels ist der neue Zustand zu sehen (85 % des Wegs, wie
# ein Zeichen der Figur); dort kann ein Klang einsetzen.
ANKUNFT = next(k for k in range(WECHSEL_BILDER + 1) if WECHSEL_KURVE(k / WECHSEL_BILDER) >= 0.85)
TAKT = REGELN["takt"]
VORLAUF = TAKT["vorlauf_bilder"]
SATZPAUSE = TAKT["satzpause_bilder"]
STIMME_AB = TAKT["stimme_ab_bilder"]
RASTER_VIERTEL, RASTER_BILDER = TAKT["raster"]["viertel"], TAKT["raster"]["bilder"]
STANDBILD = REGELN["grenzen"]["standbild_am_ende_bilder"]
EINBLENDUNG = REGELN["einblendungen"]
EINBLENDUNGEN = EINBLENDUNG["arten"]
EINBLENDUNG_FELDER = EINBLENDUNG["felder"]
EINBLENDUNG_ABSTAND = EINBLENDUNG["abstand_zum_ding"]
BEZEICHNUNG = EINBLENDUNG["bezeichnung"]   # Feld der Bezeichnung, wie der Film es zeichnet
KARTE = EINBLENDUNG["karte"]               # Blatt mit Bezeichnung, Titel und Zeilen
ZEILE = EINBLENDUNG["zeile"]               # Zeile in Zilla Slab, wahlweise mit Schrittzahl
SCHRITT = EINBLENDUNG["schritt"]           # Schrittzahl mit Bezeichnung darunter
UEBERSTAND = EINBLENDUNG["marker_ueberstand"]   # so weit steht ein Marker links und rechts über sein Wort
UMRISS_STRICH = max(STRICHE) / 2   # so weit reicht der Strich eines Dings über seinen Umriss hinaus
# Stand zwischen Erscheinen und Marker, wie zwischen den Zeilen einer Rahmenkarte (VIDEO.json
# ablauf.rahmenkartePauseBilder): sonst liest die Prüfung fertiger Videos beides als eine lange Bewegung
MARKER_PAUSE = EINBLENDUNG["marker_pause_bilder"]
GEHRICHTUNGEN = BW.GRENZEN["gehen_richtungen"]

# Tabelle und Balkenbild (entschieden am 17. 12. 2026): Maße aus regeln.json, Breiten aus
# den gemessenen Zeichenbreiten der Schriften im Film; der Film zeichnet nur
BLATT = EINBLENDUNG["blatt"]
TABELLE = EINBLENDUNG["tabelle"]
BALKEN = EINBLENDUNG["balken"]
SCHRITTE = EINBLENDUNG["schritte"]
STAPEL = EINBLENDUNG["stapelbalken"]
DIAGRAMM = EINBLENDUNG["liniendiagramm"]
# Blatt mit Formen (entschieden am 24. 12. 2026): zeitstrahl, matrix, gegenueber, pruefliste, treppe,
# netz, fenster. Inhalt, Maße und Lagen kennt scripts/formen.py, hier stehen Prüfung und Takt
F = _lade("formen.py", "formen")
EF = _lade("effekte.py", "effekte")       # Spezialeffekte (EFFEKTE.md)
FORMEN = tuple(EINBLENDUNG["formen"]["arten"])
WAECHST = ("balken", "stapelbalken", "liniendiagramm")   # Teile ohne Schritt wachsen zusammen nach dem Blatt
GRAFIK = ("tabelle", *WAECHST, *FORMEN)                  # Blatt mit Teilen und Schritten
ZEICHEN = EINBLENDUNG["zeichen"]           # Zeichen aus project/assets als Einblendung
KEIN = "kein"            # Einblendung ohne Marker (marker_schritt)
# Gesprochene Rahmenkarte (entschieden am 17. 12. 2026): Leitfrage und Zusammenfassung mit Stimme
RAHMENKARTE = REGELN["rahmenkarte"]
KARTEN = RAHMENKARTE["arten"]
RAHMEN_PAUSE = RAHMENKARTE["pause_bilder"]
# Geteiltes Bild: Linie ziehen, Pause wie auf den Rahmenkarten, zweite Hälfte öffnen
TEILUNG = REGELN["geteilt"]
TEILUNG_LINIE = (W // 2 - 1, W // 2 - 1 + TEILUNG["linie"])    # auf ganzen Bildpunkten
TEILUNG_OEFFNET = WECHSEL_BILDER + RAHMEN_PAUSE
TEILUNG_BILDER = TEILUNG_OEFFNET + WECHSEL_BILDER
LEER_HINWEIS = RAHMENKARTE["leer_hinweis_bilder"]
KANTE_FREI = 0.08    # so weit darf ein Ding über die Kante des Dings ragen, auf dem es steht
RAHMEN_MASS = RAHMENKARTE["mass"]
SCHRIFT = json.load(open(os.path.join(CI, EINBLENDUNG["zeichenbreiten"]), encoding="utf-8"))
SPERRUNG = 0.12          # Laufweite der Bezeichnungen in Space Mono (VIDEO.md Abschnitt 5)


def breite_text(t, px):
    """Breite eines Texts in Inter Regular, Bildpunkte; ein Zeichen allein (✓) ist ein Zeichen in Tinte."""
    t = t.replace("*", "")
    if t in TABELLE["zeichen"]:
        return TABELLE["zeichen"][t]
    em = SCHRIFT["inter_regular_em"]
    return sum(em.get(ch, SCHRIFT["unbekannt_em"]) for ch in t) * px


def breite_bezeichnung(t, px):
    """Breite einer Bezeichnung in Space Mono Bold mit Laufweite, Bildpunkte. Der Film setzt sie in
    Großbuchstaben, aus einem ß werden dabei zwei Zeichen (SS)."""
    return len(t.replace("*", "").upper()) * (SCHRIFT["space_mono_bold_em"] + SPERRUNG) * px


def breite_anzeige(t, px):
    """Breite eines Titels oder einer Zeile in Zilla Slab Bold, Bildpunkte."""
    em = SCHRIFT["zilla_slab_bold_em"]
    return sum(em.get(ch, SCHRIFT["unbekannt_em"]) for ch in t.replace("*", "")) * px


F.einrichten(EINBLENDUNG["formen"], BLATT["kante"], WECHSEL_BILDER, breite_text, breite_bezeichnung, breite_anzeige)


def umbruch(t, breite, hoechstens):
    """Zeilen eines Texts, wie der Browser ihn in einer Breite umbricht: an Leerzeichen, nach einem
    Bindestrich und an einem weichen Trennstrich (dann mit Trennstrich). Gibt die Breite jeder Zeile
    und die Stücke, die allein breiter sind als die Breite (sie ragen hinaus)."""
    stuecke = []
    for m in re.finditer(r"[^\s\xad-]*(?:-|\xad|\s+|$)", t.replace("*", "")):
        teil = m.group()
        if not teil:
            continue
        if teil[-1].isspace():
            stuecke.append((teil.rstrip(), "leer"))
        elif teil.endswith("\xad"):
            stuecke.append((teil[:-1], "weich"))
        else:
            stuecke.append((teil, ""))
    leer, strich = breite(" "), breite("-")
    zeilen, zu_breit = [], []
    jetzt, davor, weich = None, 0, False   # Zeile bisher, Leerzeichen davor, endet sie an einem Trennstrich
    for teil, art in stuecke:
        w = breite(teil)
        ende = strich if art == "weich" else 0    # bricht die Zeile hier, steht ein Trennstrich
        if jetzt is not None and jetzt + davor + w + ende > hoechstens:
            zeilen.append(jetzt + (strich if weich else 0))
            jetzt = None
        if jetzt is None:
            jetzt = w
            if w + ende > hoechstens:
                zu_breit.append((teil, w + ende))
        else:
            jetzt += davor + w
        davor = leer if art == "leer" else 0
        weich = art == "weich"
    zeilen.append(jetzt or 0)
    return zeilen, zu_breit


def karte_mass(x):
    """Breite und Höhe einer Karte mit Schatten, wie der Film sie zeichnet, und die Stücke, die nicht in
    eine Zeile der Karte passen. Die Karte ist höchstens breite_hoechstens breit (mit Kante); Titel und
    Zeilen brechen darin um, die Bezeichnung nicht."""
    oben, seite, unten = KARTE["polster"]
    innen_max = KARTE["breite_hoechstens"] - 2 * seite - 2 * KARTE["kante"]
    breiten, zu_breit, h = [], [], 0
    if "bezeichnung" in x:
        w = breite_bezeichnung(x["bezeichnung"], KARTE["bezeichnung_schrift"])
        breiten.append(w)
        zu_breit += [(x["bezeichnung"], w)] if w > innen_max else []
        h += KARTE["bezeichnung_schrift"] * KARTE["bezeichnung_zeile"] + KARTE["abstand"]
    zeilen, breit = umbruch(x["titel"], lambda t: breite_anzeige(t, KARTE["titel_schrift"]), innen_max)
    breiten += zeilen
    zu_breit += breit
    h += len(zeilen) * KARTE["titel_schrift"] * KARTE["titel_zeile"]
    for t in x.get("zeilen", []):
        zeilen, breit = umbruch(t, lambda u: breite_text(u, KARTE["zeilen_schrift"]), innen_max)
        breiten += zeilen
        zu_breit += breit
        h += KARTE["abstand"] + len(zeilen) * KARTE["zeilen_schrift"] * KARTE["zeilen_zeile"]
    umgebrochen = len(breiten) > len(x.get("zeilen", [])) + 1 + ("bezeichnung" in x)
    innen = innen_max if umgebrochen else min(max(breiten), innen_max)
    b = innen + 2 * seite + 2 * KARTE["kante"] + KARTE["schatten"]
    h += 2 * KARTE["kante"] + oben + unten + KARTE["schatten"]
    return b, h, zu_breit


def rahmenkarte_breite(art, text):
    """Breite einer Zeile der gesprochenen Rahmenkarte mit dem, was der Film um sie legt, Bildpunkte."""
    m = RAHMEN_MASS
    if art == "leitfrage":
        return breite_anzeige(text, m["leitfrage_schrift"]) + m["zeile_rand_rechts"]
    z = m["zusammenfassung"]
    return (z["polster"][1] + z["polster"][3] + 2 * z["kante"] + z["zahl"] + z["abstand_zahl"]
            + breite_text(text, z["schrift"]) + m["zeile_rand_rechts"])


#: Zeichen für Tausender und Dezimalstelle je Sprache der Texte im Bild; Deutsch ist die Quelle. Eine andere
#: Sprache setzt szene.py (erklaervideos, bildtexte.py), sie kommt mit übersetzten Einblendungen.
ZAHLEN = {"de": (".", ","), "en": (",", ".")}
SPRACHE = "de"


def zahl(w):
    """Ein Wert, wie er im Bild steht, in der Schreibweise der Sprache: deutsch „1.240“ und „2,5“."""
    tausender, dezimal = ZAHLEN[SPRACHE]
    ganz, _, rest = f"{w:,}".partition(".")
    return ganz.replace(",", tausender) + (dezimal + rest if rest else "")


def tabelle_mass(t):
    """(Spaltenbreiten, Breite, Höhe) einer Tabelle mit Kante, ohne Schatten."""
    sp = [math.ceil(max([breite_bezeichnung(k, TABELLE["kopf_schrift"])] +
                        [breite_text(z[c], TABELLE["feld_schrift"]) for z in t["zeilen"]]) + 2 * TABELLE["polster"])
          for c, k in enumerate(t["spalten"])]
    n = len(t["zeilen"])
    hoehe = 2 * BLATT["kante"] + TABELLE["kopf"] + TABELLE["kopf_linie"] + n * TABELLE["zeile"] + (n - 1) * TABELLE["linie"]
    return sp, sum(sp) + 2 * BLATT["kante"], hoehe


def balken_mass(x):
    """(Länge je Balken, Breite, Höhe) eines Balkenbilds mit Kante, ohne Schatten. Der größte
    Wert (oder „max“) ist „laenge“ Bildpunkte lang."""
    werte = x["balken"]
    hoechst = x.get("max", max(w for _, w in werte))
    lang = x.get("laenge", BALKEN["laenge"])
    laengen = [round(lang * w / hoechst) for _, w in werte]
    inhalt = max([breite_bezeichnung(n, BALKEN["bezeichnung_schrift"]) for n, _ in werte] +
                 [l + BALKEN["abstand_wert"] + breite_text(zahl(w), BALKEN["wert_schrift"])
                  for l, (_, w) in zip(laengen, werte)])
    oben, seite, unten = BALKEN["polster"]
    n = len(werte)
    hoehe = (2 * BLATT["kante"] + oben + unten + n * (BALKEN["bezeichnung"] + BALKEN["abstand_bezeichnung"] + BALKEN["hoehe"])
             + (n - 1) * BALKEN["abstand"])
    return laengen, math.ceil(inhalt) + 2 * seite + 2 * BLATT["kante"], hoehe


def stapel_staende(x):
    """Werte je Stand: Stand 0 nennt „stapelbalken.abschnitte“, jeder Wechsel einen weiteren."""
    st = [[w for _, w in x["stapelbalken"]["abschnitte"]]]
    st += [list(s["wechsel"]) for s in x.get("schritte", []) if "wechsel" in s]
    return st


def stapel_mass(x):
    """Gestapelter Balken mit Kante, ohne Schatten: Breite jedes Abschnitts und Zeile seiner
    Bezeichnung je Stand, dazu Zeilenhöhe, Breite und Höhe des Blatts. Der längste Stand (oder
    „max“) ist „laenge“ Bildpunkte lang, ein Wechsel behält den Maßstab. Die Bezeichnung hängt
    an einer Leitlinie am Beginn ihres Abschnitts; würde sie die Leitlinie eines späteren
    Abschnitts schneiden oder seine Bezeichnung berühren, rückt sie eine Zeile tiefer."""
    S = STAPEL
    st = x["stapelbalken"]
    namen = [t for t, _ in st["abschnitte"]]
    n, zahlen = len(namen), st.get("zahlen", False)
    staende = stapel_staende(x)
    hoechst = x.get("max", max(sum(w) for w in staende))
    lang = x.get("laenge", S["laenge"])
    breiten = [[round(lang * w / hoechst) for w in werte] for werte in staende]
    links = [[sum(b[:j]) for j in range(n)] for b in breiten]
    text = [breite_bezeichnung(t, S["bezeichnung_schrift"])
            + (S["abstand_zahl"] + max(breite_text(zahl(w[j]), S["zahl_schrift"]) for w in staende if w[j] > 0)
               if zahlen else 0) for j, t in enumerate(namen)]
    reihen = []
    for s, b in enumerate(breiten):
        r = [None] * n
        for j in reversed(range(n)):
            if b[j] == 0:
                continue
            bis = links[s][j] + 2 * S["einzug"] + text[j] + S["luecke"]
            spaeter = [r[k] for k in range(j + 1, n) if b[k] > 0 and links[s][k] + S["einzug"] < bis]
            r[j] = max(spaeter) + 1 if spaeter else 0
        reihen.append(r)
    zeilen = 1 + max(v for r in reihen for v in r if v is not None)
    zeile = S["zeile_mit_zahl"] if zahlen else S["zeile"]
    inhalt = max([sum(b) for b in breiten] + [links[s][j] + 2 * S["einzug"] + text[j]
                                               for s, b in enumerate(breiten) for j in range(n) if b[j] > 0])
    oben, seite, unten = S["polster"]
    return {"breiten": breiten, "reihen": reihen, "zeile": zeile,
            "zahlen": [[zahl(w[j]) if zahlen and w[j] > 0 else None for w in staende] for j in range(n)],
            "breite": math.ceil(inhalt) + 2 * seite + 2 * BLATT["kante"],
            "hoehe": (2 * BLATT["kante"] + oben + S["hoehe"] + S["abstand_unten"] + zeilen * zeile
                      + (zeilen - 1) * S["zeilen_abstand"] + unten)}


def diagramm_mass(x):
    """Liniendiagramm mit Kante, ohne Schatten, alle Lagen im Blatt: Achsenfeld (links, oben,
    Breite, Höhe), Punkte jeder Linie, Mitte ihrer Bezeichnung am Ende, Zeitpunkte unter der
    Achse, Wert am markierten Punkt, Breite und Höhe des Blatts. Die Skala beginnt bei 0, der
    größte Wert (oder „max“) steht oben im Feld, mit Platz für den Wert über dem Marker."""
    D_ = DIAGRAMM
    d = x["liniendiagramm"]
    linien = d["linien"]
    n = len(linien[0][1])
    lang, hoch = x.get("laenge", D_["laenge"]), x.get("hoehe", D_["hoehe"])
    hoechst = x.get("max", max(max(w) for _, w in linien))
    oben, seite, unten = D_["polster"]
    k = BLATT["kante"]
    px = k + seite
    py = k + oben + (D_["einheit"] + D_["abstand_einheit"] if d.get("einheit") else 0)
    frei = D_["abstand_wert"] + D_["wert"] + D_["punkt"] / 2 if "marker" in x else D_["oben_frei"]
    X = lambda i: px + D_["einzug"] + i * (lang - 2 * D_["einzug"]) / (n - 1)
    Y = lambda v: py + hoch - v / hoechst * (hoch - frei)
    punkte = [[[round(X(i), 1), round(Y(v), 1)] for i, v in enumerate(w)] for _, w in linien]
    # Bezeichnungen am Ende: mindestens „abstand_enden“ auseinander, nicht unter der Achse
    folge = sorted(range(len(linien)), key=lambda i: punkte[i][-1][1])
    ys = [punkte[i][-1][1] for i in folge]
    for j in range(1, len(ys)):
        ys[j] = max(ys[j], ys[j - 1] + D_["abstand_enden"])
    ueber = ys[-1] + D_["bezeichnung"] / 2 - (py + hoch)
    if ueber > 0:
        ys[-1] -= ueber
        for j in reversed(range(len(ys) - 1)):
            ys[j] = min(ys[j], ys[j + 1] - D_["abstand_enden"])
    ende = [0] * len(linien)
    for i, y in zip(folge, ys):
        ende[i] = round(y, 1)
    achse = []
    for p, t in d["achse"]:
        b = breite_bezeichnung(t, D_["bezeichnung_schrift"])
        achse.append({"punkt": p, "x": round(X(p), 1), "text": t,
                      "links": round(min(max(px, X(p) - b / 2), px + lang - b), 1), "breite": round(b, 1)})
    aus = {"feld": [px, py, lang, hoch], "punkte": punkte, "ende": ende, "achse": achse,
           "breite": math.ceil(max(lang, X(n - 1) - px + D_["abstand_ende"]
                                   + max(breite_bezeichnung(t, D_["bezeichnung_schrift"]) for t, _ in linien)))
           + 2 * seite + 2 * k,
           "hoehe": py + hoch + D_["abstand_achse"] + D_["bezeichnung"] + unten + k}
    if "marker" in x:
        li, p = x["marker"]
        w = zahl(linien[li][1][p])
        b = breite_text(w, D_["wert_schrift"])
        aus["wert"] = {"text": w, "x": round(min(max(px + b / 2, X(p)), px + lang - b / 2), 1),
                       "y": round(punkte[li][p][1] - D_["punkt"] / 2 - D_["abstand_wert"] - D_["wert"], 1)}
    return aus


def _ueberdeckt(a, b):
    """Zwei Rechtecke (x0, y0, x1, y1) haben eine gemeinsame Fläche oder berühren sich."""
    return a[0] <= b[2] and b[0] <= a[2] and a[1] <= b[3] and b[1] <= a[3]


def _umrisspunkte(svg):
    """Alle Punkte, durch die eine Vorlage Linien und Flächen zieht (polygon, path mit M, L, Q, ellipse)."""
    p = []
    for z in re.findall(r'points="([^"]+)"', svg):
        v = [float(x) for x in re.split(r"[ ,]+", z.strip())]
        p += list(zip(v[::2], v[1::2]))
    for d in re.findall(r' d="([^"]+)"', svg):
        v = [float(x) for x in re.findall(r"-?\d+(?:\.\d+)?", d)]
        p += list(zip(v[::2], v[1::2]))
    for m in re.finditer(r"<ellipse([^>]*)>", svg):
        a = {k: float(v) for k, v in re.findall(r'(c[xy]|r[xy])="([-\d.]+)"', m.group(1))}
        p += [(a["cx"] + a["rx"] * math.cos(t * math.pi / 8), a["cy"] + a["ry"] * math.sin(t * math.pi / 8))
              for t in range(16)]
    return p


def _huelle(p):
    """Konvexe Hülle einer Punktmenge, gegen den Uhrzeigersinn im Bild."""
    p = sorted(set(p))
    if len(p) < 3:
        return p
    kreuz = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    unten, oben = [], []
    for q in p:
        while len(unten) >= 2 and kreuz(unten[-2], unten[-1], q) <= 0:
            unten.pop()
        unten.append(q)
    for q in reversed(p):
        while len(oben) >= 2 and kreuz(oben[-2], oben[-1], q) <= 0:
            oben.pop()
        oben.append(q)
    return unten[:-1] + oben[:-1]


def _trifft(kasten, vieleck):
    """Ein Rechteck (x0, y0, x1, y1) und ein konvexes Vieleck haben eine gemeinsame Fläche
    (Satz von der trennenden Achse: Achsen des Rechtecks und Normalen der Kanten)."""
    ecken = [(kasten[0], kasten[1]), (kasten[2], kasten[1]), (kasten[2], kasten[3]), (kasten[0], kasten[3])]
    achsen = [(1, 0), (0, 1)] + [(a[1] - b[1], b[0] - a[0]) for a, b in zip(vieleck, vieleck[1:] + vieleck[:1])]
    for ax, ay in achsen:
        k = [ax * x + ay * y for x, y in ecken]
        v = [ax * x + ay * y for x, y in vieleck]
        if max(k) <= min(v) or max(v) <= min(k):
            return False
    return True


def ip(r, l, z, s):
    """Bühne: Einheit (24, 12) im Szenenmaß, mal s; z in Bildpunkten im Szenenmaß."""
    return (s * 24 * (r - l), s * (12 * (r + l) - z))


# Gruppen des Aussehens, die Kleidung sind (FIGUR.md „Aussehen“: ein Merkmal, keine Kleidung)
KLEIDUNGSGRUPPEN = ("kleidung", "schuhe", "guertel", "handschuhe", "schal")
FIGUR_FELDER = {"regung", "id", "ort", "theta", "sichtbar_ab", "spur", "aussehen", "ausdruck", "geste", "mimik", "sitzt",
                "sagt", "denkt", "haelt"}
SPUR_FELDER = {"bewegung", "ab", "wort", "bis", "schleifen", "klang", "ausdruck", "geste", "mimik", "auf", "sagt", "denkt"}
HALTUNG_FELDER = ("ausdruck", "geste", "mimik", "sagt", "denkt")
BLASE_FELDER = ("sagt", "denkt")
SITZ_HEBUNG = 0.0                   # Figureinheiten, um die der Stuhl höher ist als der Hocker
SITZ_TIEFE = 0.14                   # Bodeneinheiten von der Mitte des Sitzes zur Lehne
# dasselbe auf dem Stuhl von hinten: ganz (hinter dem Sitz) und nur bis zum Knie (auf dem Sitz)
SITZBEINE_RUECK, SITZBEINE_OBEN, ARM_RUECK = "sitzen_rueck", "sitzen_rueck_oben", "haende_bauch"
ARM_SITZ = "knie"                    # hängende Arme im Sitzen von vorn: Die Hände liegen auf den Oberschenkeln
SITZBEINE = "sitzen_hocker"          # Beine im Sitzen ohne den Hocker der Vorlage (build-bewegung.py)


HUEFT_WEG = BW.A.KO.SITZ_HEBUNG      # so weit senkt sich die Hüfte beim Hinsetzen


def _hueftanteil(beine):
    """Wie weit die Hüfte zwischen Stand (0) und Sitz (1) liegt."""
    heb = beine["hebung"] if isinstance(beine, dict) else HUEFT_WEG if beine == SITZBEINE else 0
    return min(max(heb / HUEFT_WEG, 0), 1)


def _im_schoss(arm, u, ziel=ARM_RUECK):
    """Ein hängender Arm legt beim Hinsetzen (u von 0 bis 1) die Hand in den Schoß; andere Haltungen bleiben."""
    if arm in ("haengend", "locker"):
        return ziel if u >= 1 else BW.A.KO.uebergang(arm, ziel, u)
    if isinstance(arm, tuple) and arm and arm[0] == "zwischen":
        return ("zwischen", _im_schoss(arm[1], u, ziel), _im_schoss(arm[2], u, ziel), arm[3])
    return arm

NUR_VORLAGE = {"geste": {"sitzen": "Sitzen braucht einen Stuhl: „sitzt“: Kennung des Stuhls an der Figur, "
                                   "oder die Bewegung hinsetzen mit „auf“",
                         "gehen": "Gehen ist eine Bewegung: {\"bewegung\": \"gehen\"} in der Spur"}}


def haltung_teile(fid, e, von):
    """Die Teile einer Figur nach „ausdruck“, „geste“ oder „mimik“ (KATALOG.md, FIGUR.md): Ausdruck
    und Geste setzen Gesicht, Arme, Beine und Zeichen, die Mimik nur das Gesicht. Die Richtung
    bleibt die der Figur, wer sitzt, bleibt sitzen. von: die Teile davor."""
    if "ausdruck" in e and "geste" in e:
        raise ValueError(f"{fid}: „ausdruck“ und „geste“ zugleich; eine Haltung ist eines von beiden "
                         f"(dazu auf Wunsch „mimik“)")
    t = dict(von)
    for feld, gruppe in (("ausdruck", BW.A.AUSDRUECKE), ("geste", BW.A.GESTEN)):
        if feld not in e:
            continue
        name = e[feld]
        if name in NUR_VORLAGE.get(feld, {}):
            raise ValueError(f"{fid}: {NUR_VORLAGE[feld][name]}")
        if name not in gruppe:
            raise ValueError(f"{fid}: unbekannte{'r Ausdruck' if feld == 'ausdruck' else ' Geste'} „{name}“ "
                             f"(Namen: KATALOG.md, Abschnitt Figur)")
        pose = dict(BW.A.teile_von(gruppe[name]))
        pose.pop("theta", None)
        arme = pose.pop("arme", ("haengend", "haengend"))
        ziel = {n: BW.VORGABE[n] for n in BW.POSE_TEILE}
        ziel.update(pose, arm_l=arme[0], arm_r=arme[1])
        ziel["zeichen_"] = tuple(ziel["zeichen_"])
        if von.get("beine") == SITZBEINE:
            ziel["beine"] = SITZBEINE
        t.update(ziel)
    if "mimik" in e:
        if e["mimik"] not in MIMIKEN:
            raise ValueError(f"{fid}: unbekannte Mimik „{e['mimik']}“ ({', '.join(MIMIKEN)})")
        t.update({n: BW.VORGABE[n] for n in BW.GESICHT})
        t.update(BW.A.ORIGINAL[e["mimik"]])
    if all(k in e for k in BLASE_FELDER):
        raise ValueError(f"{fid}: „sagt“ und „denkt“ zugleich; eine Figur hat höchstens eine Blase")
    for feld, art in zip(BLASE_FELDER, BL.ARTEN):
        if feld in e:
            t["zeichen_"], t["gruen_haken"] = (), False
            if e[feld] != "":                # "" nimmt die Blase weg
                try:
                    name = BL.name_von(art, e[feld])
                    if e[feld].startswith(tuple(ZEICHEN["ordner"])):
                        zeichen_svg(e[feld], ZEICHEN["raster"])
                except ValueError as x:
                    raise ValueError(f"{fid}: {feld}: {x}") from None
                t["zeichen_"] = (name,)
    return t


def _blase(t):
    """Name der Blase in den Teilen einer Figur, oder None."""
    return next((z for z in t["zeichen_"] if BL.ist_blase(z)), None)


BLASE_SCHRIFT_AB = 32                # so groß ist ein Stichwort in einer Blase mindestens (wie eine Bezeichnung)
MIMIKEN = ("ruhig", "laecheln", "brauen", "staunen", "zu", "froh")


class Haltung:
    """Wechsel in einen Ausdruck, eine Geste oder eine Mimik als Bewegung der Spur: in
    WECHSEL_BILDER auf der Hauskurve aus der Haltung davor; „sagt“ und „denkt“ setzen dabei eine
    Blase, die in dieser Zeit wächst (Szene.blasen_laeufe). Arme und Beine gleiten, das Gesicht
    wechselt in der Mitte, ein Zeichen steht am Ende (wie in build-bewegung.py, mische)."""
    schleife = False

    def __init__(self, fid, eintrag):
        self.fid, self.eintrag = fid, eintrag
        self.name = "haltung-" + "-".join(str(eintrag[k]) for k in HALTUNG_FELDER if k in eintrag)
        self.n = WECHSEL_BILDER
        self.d = {"id": f"haltung.figur.{self.name[8:]}", "ereignisse": []}
        self.von = self.nach = None
        self.theta = 0

    def beginne(self, von, theta):
        """von: Teile am Ende des Abschnitts davor; theta: Richtung der Figur im Bild."""
        if not isinstance(von["beine"], str):
            raise ValueError(f"{self.fid}: {self.name[8:]} beginnt mitten in einem Schritt; die Figur steht "
                             f"oder sitzt, bevor sie die Haltung wechselt (anhalten)")
        self.von = dict(von, theta=0, ort=(0.0, 0.0, 0.0), stauchung=0.0)
        self.nach = haltung_teile(self.fid, self.eintrag, self.von)
        self.theta = theta

    def teile(self, j):
        u = min(max(j / self.n, 0.0), 1.0)
        e = BW.KURVEN["haus"](u)
        t = dict(self.von)
        for n in BW.POSE_TEILE:
            t[n] = BW.mische(n, self.von[n], self.nach[n], u, e, False, self.theta)
        return t


def _ding(key, s, werte=None, gruen=False, spiegel=False):
    """SVG ohne Raster-Definition, Grundfläche (a, b), Höhe im Szenenmaß. spiegel: das Ding
    blickt nach links vorn ("blick": "links", DINGE.md), die Grundfläche ist dann (b, a)."""
    if werte or spiegel:
        return D.ding_zustand(key, werte, s, gruen, spiegel)
    alt, D.SK = D.SK, s
    try:
        return DINGFN[key]()
    finally:
        D.SK = alt


def _links(x):
    """Blickt das Ding x der Szene nach links vorn?"""
    return x.get("blick") == "links"


_WESEN_ZEICHNUNG = {}


def _wesen(key, k, gruen=False, spiegel=False, t=1.0, regung=None, tier=()):
    """Ein Fabelwesen im Maß k (Füße auf 0, 0): (svg, (x0, y0, x1, y1), grün (cx, cy, r) oder None).
    t (0 … 1) ist die Zeit im Wechsel des Gesichts: 0 davor, 1 danach wie die Vorlage; Pupillen
    und Lider laufen auf der Hauskurve (build-wesen.py, mit_gesicht). regung ist der Ausschlag
    der Teile und das Blinzeln in diesem Bild (Szene.wesen_regung), None steht wie die Vorlage.
    Die Vorlage aus build-wesen.py wird in der Geometrie vergrößert, nicht als Bild: Striche
    bleiben fest wie bei der Figur (VIDEO.md Abschnitt 7) und nehmen den nächsten Strich der
    Szene (regeln.json, striche), Röhren (Schwanz, Arme) werden mit k breiter, ihr Umriss bleibt
    2,5. „grün“ ist Mitte und Halbmesser der grünen Fläche, aus der das Grün wächst."""
    rg = (tuple(sorted((n, round(a, 6)) for n, a in regung["a"].items())), regung["zu"]) if regung else None
    schluessel = (key, round(k, 6), gruen, spiegel, round(t, 6), rg, tier)
    if schluessel in _WESEN_ZEICHNUNG:
        return _WESEN_ZEICHNUNG[schluessel]
    if spiegel:
        # Blick nach links: gespiegelt wie in TIERE.md (scale(-1 1)), Rahmen und Grün mit
        svg, (x0, y0, x1, y1), mitte = _wesen(key, k, gruen, t=t, regung=regung, tier=tier)
        if mitte:
            mitte = (-mitte[0], mitte[1], mitte[2])
        _WESEN_ZEICHNUNG[schluessel] = (f'<g transform="scale(-1 1)">{svg}</g>', (-x1, y0, -x0, y1), mitte)
        return _WESEN_ZEICHNUNG[schluessel]
    if key.startswith(TIER):
        svg, rahmen = TI.mit_regung(WESEN[key][1], gruen, regung, **dict(tier), t=t)
    else:
        svg, rahmen = WS.mit_gesicht(WESEN[key][1], gruen, HAUS(t), t, regung)
    roehren = set(re.findall(rf'<path d="([^"]+)" fill="none" stroke="{WS.FL}"', svg))
    zahl = lambda v: f(float(v) * k)

    def pfad(d):
        out, cmd, n = [], None, 0
        for t in re.findall(r"[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)", d):
            if t.isalpha():
                cmd, n = t, 0
                out.append(t)
                continue
            # Bogen: Halbmesser und Endpunkt wachsen, Drehung und Schalter bleiben
            out.append(t if cmd == "A" and n % 7 in (2, 3, 4) else zahl(t))
            n += 1
        return " ".join(out)

    def transform(t):
        def eins(q):
            name, args = q.group(1), [a for a in re.split(r"[ ,]+", q.group(2).strip()) if a]
            if name == "translate":
                args = [zahl(a) for a in args]
            elif name == "rotate" and len(args) == 3:
                args = [args[0], zahl(args[1]), zahl(args[2])]
            elif name != "rotate":
                raise ValueError(f"{key}: Transformation {name} wird nicht vergrößert")
            return f"{name}({' '.join(args)})"
        return re.sub(r"(\w+)\(([^)]*)\)", eins, t)

    def element(m):
        tag, attr = m.group(1), m.group(2)
        d = None
        if tag == "path":
            d = re.search(r' d="([^"]+)"', attr).group(1)
            attr = attr.replace(f' d="{d}"', f' d="{pfad(d)}"', 1)
        for name in {"circle": ("cx", "cy", "r"), "ellipse": ("cx", "cy", "rx", "ry"),
                     "rect": ("x", "y", "width", "height")}.get(tag, ()):
            attr = re.sub(rf'(\s{name}=")([-\d.]+)"', lambda q: f'{q.group(1)}{zahl(q.group(2))}"', attr)
        attr = re.sub(r'transform="([^"]+)"', lambda q: f'transform="{transform(q.group(1))}"', attr)
        sw = re.search(r'stroke-width="([\d.]+)"', attr)
        if sw:
            w = float(sw.group(1))
            if d in roehren and 'fill="none"' in attr:
                neu = w * k if f'stroke="{WS.FL}"' in attr else (w - 2 * WS.UMRISS) * k + 2 * WS.UMRISS
            else:
                neu = min(STRICHE, key=lambda x: (abs(x - w), -x))
            attr = attr.replace(sw.group(0), f'stroke-width="{f(neu)}"', 1)
        return f"<{tag}{attr}"

    svg = re.sub(r"<(path|circle|ellipse|rect|g)(\s[^>]*)", element, svg)
    mitte = None
    if gruen:
        el = re.search(rf'<(path|circle|ellipse|rect)[^>]*fill="{B.SIG}"[^>]*>', svg).group(0)
        p = _umrisspunkte(el)
        for c in re.finditer(r'cx="([-\d.]+)" cy="([-\d.]+)" r="([-\d.]+)"', el):
            x, y, r = map(float, c.groups())
            p += [(x - r, y - r), (x + r, y + r)]
        for c in re.finditer(r'x="([-\d.]+)" y="([-\d.]+)" width="([-\d.]+)" height="([-\d.]+)"', el):
            x, y, b, h = map(float, c.groups())
            p += [(x, y), (x + b, y + h)]
        xs, ys = [q[0] for q in p], [q[1] for q in p]
        cx, cy = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2
        mitte = (cx, cy, max(math.hypot(q[0] - cx, q[1] - cy) for q in p) + WS.UMRISS)
    _WESEN_ZEICHNUNG[schluessel] = (svg, tuple(v * k for v in rahmen), mitte)
    return _WESEN_ZEICHNUNG[schluessel]


_GESTALT_BILD = {}


def _pfad_mal(d, k):
    """Pfad in der Geometrie mal k; Bögen (A, a) behalten Drehung und Schalter."""
    out, cmd, n = [], None, 0
    for t in re.findall(r"[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?", d):
        if t.isalpha():
            cmd, n = t, 0
            out.append(t)
            continue
        out.append(t if cmd in "Aa" and n % 7 in (2, 3, 4) else f(float(t) * k))
        n += 1
    return " ".join(out)


def _attr(el, name):
    m = re.search(rf'\s{name}="([^"]*)"', el)
    return m.group(1) if m else None


def _gestalt(gs, grad, pose, k):
    """Eine Fassung (scripts/wesen/gestalt.py) in Ansicht grad und Haltung pose im Maß k, Füße auf
    0, 0: (svg, (x0, y0, x1, y1)). Wie _wesen in der Geometrie vergrößert, die Striche fest: ein
    einzelner Strich nimmt den nächsten Strich der Szene (regeln.json, striche); eine Röhre (Glied:
    schwarzer und weißer Strich auf demselben Pfad ohne Fläche) wird mit k breiter, ihr Umriss bleibt
    2,5; ein Umriss als schwarze Fläche unter der weißen (Fassung „Umriss allein“) behält seine
    Stärken, so bleibt auch sein Rand 2,5. data-strich (geruest.bild_mit) nennt die Stärke vor dem
    Ausgleich einer Stauchung; der Ausgleich bleibt erhalten."""
    schluessel = (gs.key, gs.stil, round(grad, 3), GE.LB.schluessel(pose), round(k, 6))
    if schluessel in _GESTALT_BILD:
        return _GESTALT_BILD[schluessel]
    svg, box = gs.zeichne(grad, pose)
    arten = {}
    for m in re.finditer(r"<path(\s[^>]*)>", svg):
        el = m.group(1)
        d, sw = _attr(el, "d"), _attr(el, "stroke-width")
        if d and sw:
            arten.setdefault(d, set()).add((_attr(el, "fill") or "none", _attr(el, "stroke")))
    roehren = {d for d, a in arten.items() if ("none", B.FL) in a and ("none", B.INK) in a}
    umrisse = {d for d, a in arten.items() if (B.FL, B.FL) in a and (B.INK, B.INK) in a}

    def transform(t):
        def eins(q):
            name, args = q.group(1), [a for a in re.split(r"[ ,]+", q.group(2).strip()) if a]
            if name == "translate":
                args = [f(float(a) * k) for a in args]
            elif name == "rotate" and len(args) == 3:
                args = [args[0], f(float(args[1]) * k), f(float(args[2]) * k)]
            elif name not in ("rotate", "scale"):
                raise ValueError(f"{gs.key} ({gs.stil}): Transformation {name} wird nicht vergrößert")
            return f"{name}({' '.join(args)})"
        return re.sub(r"(\w+)\(([^)]*)\)", eins, t)

    def element(m):
        tag, attr = m.group(1), m.group(2)
        d = None
        if tag == "path":
            d = _attr(attr, "d")
            attr = attr.replace(f' d="{d}"', f' d="{_pfad_mal(d, k)}"', 1)
        for name in {"circle": ("cx", "cy", "r"), "ellipse": ("cx", "cy", "rx", "ry"),
                     "rect": ("x", "y", "width", "height")}.get(tag, ()):
            attr = re.sub(rf'(\s{name}=")([-\d.]+)"', lambda q: f'{q.group(1)}{f(float(q.group(2)) * k)}"', attr)
        attr = re.sub(r'transform="([^"]+)"', lambda q: f'transform="{transform(q.group(1))}"', attr)
        sw = _attr(attr, "stroke-width")
        if sw is not None:
            w = float(sw)
            nenn = float(_attr(attr, "data-strich") or sw)
            fuell, strich = _attr(attr, "fill") or "none", _attr(attr, "stroke")
            if d in roehren and fuell == "none":
                neu = nenn * k if strich == B.FL else (nenn - 2 * WS.UMRISS) * k + 2 * WS.UMRISS
            elif d in umrisse and fuell != "none":
                neu = nenn
            else:
                neu = min(STRICHE, key=lambda x: (abs(x - nenn), -x))
            attr = attr.replace(f'stroke-width="{sw}"', f'stroke-width="{f(neu * w / nenn)}"', 1)
            if _attr(attr, "data-strich") is not None:
                attr = attr.replace(f'data-strich="{_attr(attr, "data-strich")}"', f'data-strich="{f(neu)}"', 1)
        return f"<{tag}{attr}"

    svg = re.sub(r"<(path|circle|ellipse|rect|g)(\s[^>]*)", element, svg)
    x0, y0, x1, y1 = box
    _GESTALT_BILD[schluessel] = (svg, (x0 * k - 2, y0 * k - 2, x1 * k + 2, y1 * k + 2))
    return _GESTALT_BILD[schluessel]


_ZEICHEN = {}


def zeichen_datei(name):
    """Pfad eines Zeichens: icon-* unter project/assets, nz-* unter project/assets/icons; None, wenn es
    das Zeichen nicht gibt."""
    for vorsatz, ordner in ZEICHEN["ordner"].items():
        if name.startswith(vorsatz):
            pfad = os.path.join(CI, ordner, name + ".svg")
            return pfad if re.fullmatch(r"[a-z0-9-]+", name) and os.path.exists(pfad) else None
    return None


def zeichen_svg(name, groesse):
    """Ein Zeichen, wie der Film es zeichnet: <svg> groesse × groesse, alles Tinte, Striche in jeder
    Größe 4 px wie im Zeichensatz; grüne Flächen werden Tinte (regeln.json,
    einblendungen.zeichen). Wirft ValueError, wenn das Zeichen fremde Farben oder Text trägt."""
    schluessel = (name, groesse)
    if schluessel in _ZEICHEN:
        return _ZEICHEN[schluessel]
    pfad = zeichen_datei(name)
    if pfad is None:
        raise ValueError(f"unbekanntes Zeichen „{name}“ (project/assets/icon-*.svg, project/assets/icons/nz-*.svg)")
    svg = open(pfad, encoding="utf-8").read()
    if re.search(r"<text\b", svg):
        raise ValueError(f"{name}: das Zeichen trägt Text; im Bild stehen Zeichen ohne Schrift")
    fremd = sorted({c for c in re.findall(r"#[0-9A-Fa-f]{3,6}\b", svg) if c.upper() not in ZEICHEN["farben"]})
    if fremd:
        raise ValueError(f"{name}: Farben {', '.join(fremd)} gibt es im Film nicht (VIDEO.md Abschnitt 3)")
    innen = re.search(r"<svg[^>]*>(.*)</svg>", svg, re.S).group(1)
    innen = re.sub(B.SIG, B.INK, innen, flags=re.I).replace("currentColor", B.INK)
    k = ZEICHEN["raster"] / groesse
    innen = re.sub(r'stroke-width="([\d.]+)"', lambda m: f'stroke-width="{f(float(m.group(1)) * k)}"', innen)
    _ZEICHEN[schluessel] = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {ZEICHEN["raster"]} '
                            f'{ZEICHEN["raster"]}" width="{groesse}" height="{groesse}" fill="none" '
                            f'stroke="{B.INK}" stroke-width="{f(ZEICHEN["strich"] * k)}" stroke-linecap="square" '
                            f'stroke-linejoin="miter">{innen.strip()}</svg>')
    return _ZEICHEN[schluessel]


# Felder, die nur bestimmte Arten haben
NUR_FUER = {"tabelle": ("tabelle",), "balken": ("balken",), "stapelbalken": ("stapelbalken",),
            "liniendiagramm": ("liniendiagramm",), "max": ("balken", "stapelbalken", "liniendiagramm"),
            "laenge": ("balken", "stapelbalken", "liniendiagramm"), "hoehe": ("liniendiagramm",),
            "marker": ("balken", "stapelbalken", "liniendiagramm"), "schritte": GRAFIK,
            "zeichen": ("zeichen",), "groesse": ("zeichen",),
            **{art: (art,) for art in FORMEN}}
EIGENE_FELDER = {art: {k for k, arten in NUR_FUER.items() if art in arten} for art in (*GRAFIK, "zeichen")}
# Teile, die ein Schritt je Art nennen kann
SCHRITT_TEILE = {"tabelle": ("kopf", "spalte", "zeile", "zelle"), "balken": ("balken",),
                 "stapelbalken": ("abschnitt", "wechsel"), "liniendiagramm": ("linie",), **F.SCHRITT_TEILE}


def auf_schlag(bild):
    """Das erste Bild ab „bild“, auf dem ein Viertel der Hintergrundmusik liegt, gezählt ab Beginn der Szene."""
    k = max(0, bild * RASTER_VIERTEL // RASTER_BILDER - 1)
    while round(k * RASTER_BILDER / RASTER_VIERTEL) < bild:
        k += 1
    return round(k * RASTER_BILDER / RASTER_VIERTEL)


class Szene:
    def __init__(self, pfad, haelfte=None, ziel=False):
        """haelfte: (Seite, Bilder) für die zweite Szene eines geteilten Bildes. ziel: Die Szene steht
        nur als nächstes Bild im Effekt einer anderen (effekt.zu); wohin ihr eigener Effekt führt, zählt nicht."""
        self._blasen = None             # blasen_plan
        self.fremde_striche = set()     # Stärken außerhalb regeln.json, beim Zeichnen gefunden
        self.pfad = pfad
        self.d = json.load(open(pfad, encoding="utf-8"))
        self.name = os.path.splitext(os.path.basename(pfad))[0]
        # Geteiltes Bild: Die Motive rücken in ihre Hälfte (schub), feld ist die Hälfte im Bild
        self.teil, self.zweite, self.schub, self.feld = self.d.get("geteilt"), None, 0, (0, W)
        if haelfte is not None:
            verboten = [k for k in ("geteilt", "stimme", "einblendungen", "karte", "licht", "effekt") if k in self.d]
            if verboten:
                raise ValueError("die zweite Szene eines geteilten Bildes ist eine Bühne, die steht: ohne "
                                 + ", ".join(verboten))
            self.d["bilder"], self.teil = haelfte[1], None
            self._haelfte(haelfte[0])
        elif self.teil is not None:
            t = self.teil
            if not isinstance(t, dict) or set(t) - {"mit", "seite", "ab", "wort"} or not isinstance(t.get("mit"), str):
                raise ValueError("geteilt: {mit, seite?, ab | wort}; „mit“ nennt die Datei der zweiten Szene")
            if t.get("seite", "rechts") not in ("links", "rechts"):
                raise ValueError("geteilt: seite ist „links“ oder „rechts“")
            if "ab" in t and (type(t["ab"]) is not int or t["ab"] < 0):
                raise ValueError("geteilt: ab ist ein Bild ab 0")
            if "ab" not in t and "wort" not in t:
                t["ab"] = 0
            self._haelfte("links" if t.get("seite", "rechts") == "rechts" else "rechts")
        self.n = self.d["bilder"]
        self.ort = self._ort_vorbereiten()
        if self.schub and ("buehne" not in self.d or self.d.get("karte") is not None):
            raise ValueError(("geteilt: " if self.teil is not None else "") + "Ein geteiltes Bild braucht in beiden "
                             "Hälften eine Bühne (oder einen Ort) und ist keine Rahmenkarte")
        self.bew = {b.name: b for b in BW.bewegungen()}
        for feld in ("figuren", "dinge", "wesen", "tiere", "einblendungen"):
            for n, x in enumerate(self.d.get(feld, [])):
                if not isinstance(x, dict) or "id" not in x:
                    raise ValueError(f"{feld}: Eintrag {n} hat keine Kennung („id“)")
        self.figuren = {x["id"]: x for x in self.d.get("figuren", [])}
        for fid, x in self.figuren.items():
            grund = AU.pruefe(x.get("aussehen", []))
            if grund:
                raise ValueError(f"{fid}: {grund}")
        self.dinge = {x["id"]: x for x in self.d.get("dinge", [])}
        self._pruefe_figuren()
        self.wesen = {x["id"]: x for x in self.d.get("wesen", [])}
        # Tiere (TIERE.md) stehen wie Fabelwesen auf der Bühne, mit eigener Kennung in self.tiere
        self.tiere = set()
        for x in self.d.get("tiere", []):
            self._pruefe_tier(x)
            if x["id"] in self.wesen:
                raise ValueError(f"{x['id']}: Kennung doppelt (Figur, Ding, Fabelwesen und Tier haben eigene Kennungen)")
            self.wesen[x["id"]] = x
            self.tiere.add(x["id"])
        self.einblendungen = {x["id"]: x for x in self.d.get("einblendungen", [])}
        self._umrisse = {}
        if "buehne" not in self.d:
            if self.figuren or self.dinge or self.wesen or "kamera" in self.d:
                raise ValueError("Ohne Bühne gibt es keine Figuren, Dinge, Fabelwesen, Tiere und keine Kamera, "
                                 "nur Einblendungen")
            self.d["kamera"] = [{"bild": 0, "stufe": "totale", "motive": []}]
        for x in self.einblendungen.values():
            self._pruefe_einblendung(x)
            if "geht" in x:         # sie schließt sich wieder: ein Bild oder ein Stichwort
                if not (isinstance(x["geht"], int) or (isinstance(x["geht"], list) and len(x["geht"]) == 2)):
                    raise ValueError(f"{x['id']}: „geht“ ist ein Bild oder ein Stichwort [Satz, Wort]")
                x["_geht"] = {"ab": x["geht"]} if isinstance(x["geht"], int) else {"wort": x["geht"]}
        self.karte = self.d.get("karte")
        if self.karte is not None:
            self._pruefe_karte()
        self.effekt, self.zu = EF.vorbereiten(self), None
        self._teile = {}
        self._abschn = {}
        for x in self.figuren.values():
            if "gruen" in x:
                raise ValueError(f"{x['id']}: Die Figur ist nie grün (FIGUR.md, Farbe)")
        for x in self.dinge.values():
            if "blick" in x and x["blick"] not in BLICKE:
                raise ValueError(f"{x['id']}: Blick „{x['blick']}“ ({', '.join(BLICKE)})")
            namen = [x["zustand"]] if "zustand" in x else []
            namen += [e["zustand"] for e in x.get("spur", [])]
            if namen and x["ding"] not in D.ZUSTAENDE["dinge"]:
                raise ValueError(f"{x['id']}: {x['ding']} hat keine Zustände")
            for n in namen:
                if n not in D.ZUSTAENDE["dinge"][x["ding"]]["zustaende"]:
                    raise ValueError(f"{x['id']}: unbekannter Zustand {n}")
        self._pruefe_wesen()
        self.stimme, self.saetze = [], []
        if "stimme" in self.d:
            self._takt()
        else:
            for e in self._spuren():
                if "wort" in e[2]:
                    raise ValueError(f"{e[1] or 'kamera'}: Stichwort ohne Stimme")
            EF.pause(self.effekt, 0, 0, 0, lambda bild: bild, letzte=True)
        self._handlung()
        self._pruefe_folge()
        if self.d["bilder"] == "auto":
            self.n = self._ende() + STANDBILD
            if self.d.get("stimme", {}).get("raster"):
                self.n = auf_schlag(self.n)
        self._pruefe_licht()
        self._pruefe_leben()
        ks = sorted(self.d["kamera"], key=lambda k: k["bild"])
        self.einstellungen = [self._einstellung(k, ks[j + 1]["bild"] if j + 1 < len(ks) else self.n)
                              for j, k in enumerate(ks)]
        if haelfte is not None and (len(self.einstellungen) > 1 or any(True for _ in self._spuren())):
            raise ValueError("die zweite Szene eines geteilten Bildes steht: keine Spur, keine Fahrt; "
                             "was sich bewegt, spielt in der Szene, die sie nennt")
        if self.teil is not None:
            mit = os.path.join(os.path.dirname(pfad), self.teil["mit"])
            if not os.path.isfile(mit):
                raise ValueError(f"geteilt: Die Szene {self.teil['mit']} gibt es nicht (relativ zu dieser Datei)")
            try:
                self.zweite = Szene(mit, haelfte=(self.teil.get("seite", "rechts"), self.n))
            except ValueError as e:
                raise ValueError(f"geteilt ({self.teil['mit']}): {e}")
        if self.effekt is not None and "zu" in self.effekt and not ziel:
            zu = os.path.join(os.path.dirname(pfad), self.effekt["zu"])
            if os.path.abspath(zu) == os.path.abspath(pfad) or not os.path.isfile(zu):
                raise ValueError(f"effekt: Die nächste Szene {self.effekt['zu']} gibt es nicht (relativ zu dieser Datei)")
            self.zu = Szene(zu, ziel=True)
            if self.zu.effekt is not None and EF.beginn(self.zu) == 0:
                raise ValueError(f"effekt: Die nächste Szene {self.effekt['zu']} beginnt mit ihrem eigenen Effekt "
                                 f"{self.zu.effekt['art']}; {self.effekt['art']} braucht dort ein gezeichnetes erstes Bild")

    def _haelfte(self, seite):
        self.schub = -TEILUNG["versatz"] if seite == "links" else TEILUNG["versatz"]
        self.feld = (0, TEILUNG_LINIE[0]) if seite == "links" else (TEILUNG_LINIE[1], W)

    # ── Licht (ORTE.md, Licht an und aus) ─────────────────────────────────
    def _pruefe_licht(self):
        ab = [e.get("ab") for e in self.d.get("licht", [])]
        for n, a in enumerate(ab):
            if type(a) is not int or not 0 <= a < self.n:
                raise ValueError(f"licht: Wechsel {n} braucht ab (Bild 0 bis {self.n - 1}) oder wort")
            if n and a <= ab[n - 1]:
                raise ValueError(f"licht: Wechsel {n} in Bild {a}, nicht nach Wechsel {n - 1} (Bild {ab[n - 1]})")

    # ── Leben im Hintergrund (DINGE.md, ORTE.md; entschieden am 21. 12. 2026) ──
    def _pruefe_leben(self):
        d = self.d
        leben = d.get("leben", [])
        if not isinstance(leben, list):
            raise ValueError("leben: eine Liste [{id, lauf} oder {wind: boeen}]")
        if len(leben) > LEBEN_HOECHSTENS:
            raise ValueError(f"leben: höchstens {LEBEN_HOECHSTENS} Dinge leben im Hintergrund, der Wind zählt "
                             f"als eins (DINGE.md, Leben im Hintergrund)")
        gesehen = set()
        for n, e in enumerate(leben):
            if not isinstance(e, dict):
                raise ValueError(f"leben: Eintrag {n} ist {{id, lauf}} oder {{wind: boeen}}")
            if "wind" in e:
                fremd, wer = set(e) - {"wind"}, "wind"
                if e["wind"] != "boeen":
                    raise ValueError(f"leben: Wind „{e['wind']}“ gibt es nicht; der Wind kommt in Böen („boeen“)")
                if not self.ort or self.ort["o"]["art"] == "raum":
                    raise ValueError("leben: Wind gibt es nur draußen, an einem Ort ohne Wände (ORTE.md, Wind)")
                if self.ort["stimmung"] not in WIND:
                    raise ValueError(f"leben: Bei {self.ort['stimmung']} weht kein Wind ({', '.join(WIND)})")
            else:
                fremd, wer = set(e) - {"id", "lauf"}, e.get("id")
                if wer not in self.dinge:
                    raise ValueError(f"leben: unbekanntes Ding „{wer}“")
                if e.get("lauf") not in D.LAEUFE:
                    raise ValueError(f"leben: {wer}: unbekannter Lauf „{e.get('lauf')}“ ({', '.join(D.LAEUFE)})")
                key, L = self.dinge[wer]["ding"], D.LAEUFE[e["lauf"]]
                if key not in L["dinge"]:
                    raise ValueError(f"leben: {wer} ist {key}, der Lauf „{e['lauf']}“ gehört zu {', '.join(L['dinge'])}")
                if self.dinge[wer].get("spur"):
                    raise ValueError(f"leben: {wer} hat eine Spur; was lebt, steht im Hintergrund und wechselt nicht")
            if fremd:
                raise ValueError(f"leben: Eintrag {n}: unbekanntes Feld „{sorted(fremd)[0]}“")
            if wer in gesehen:
                raise ValueError(f"leben: {wer} lebt schon")
            gesehen.add(wer)
        kern = d.get("kern", [])
        if not isinstance(kern, list):
            raise ValueError("kern: eine Liste von Sätzen (Nummer ab 0) oder Bildern [ab, bis]")
        for n, k in enumerate(kern):
            if type(k) is int:
                if not self.saetze:
                    raise ValueError(f"kern: Satz {k} braucht eine Stimme; ohne sie nennt kern Bilder [ab, bis]")
                if not 0 <= k < len(self.saetze):
                    raise ValueError(f"kern: Satz {k} gibt es nicht (0 bis {len(self.saetze) - 1})")
            elif not (isinstance(k, list) and len(k) == 2 and all(type(v) is int for v in k)
                      and 0 <= k[0] < k[1] <= self.n):
                raise ValueError(f"kern: Eintrag {n} ist ein Satz (Nummer ab 0) oder Bilder [ab, bis] "
                                 f"mit 0 ≤ ab < bis ≤ {self.n}")

    def kern_bilder(self):
        """Kernaussagen als Bilder [ab, bis): ein Satz vom ersten bis zum letzten Wort."""
        return [(self.saetze[k]["ab"], self.saetze[k]["bis"]) if type(k) is int else tuple(k)
                for k in self.d.get("kern", [])]

    def leben_plan(self):
        """{"dinge": {id: (lauf, [Bild, …])}, "boeen": [(Bild, Stärke), …], "belegt": Bilder}: wann
        jedes Gerät einen Schlag tut und wann eine Böe beginnt. Nur, solange sonst nichts
        geschieht: ganz außerhalb jeder Bewegung, Fahrt, Einblendung und Kernaussage, mit
        LEBEN_RAND Bildern Abstand."""
        if "_leben_plan" in self.__dict__:
            return self._leben_plan
        belegt = set()
        for art, ref, e in self._spuren():
            a, n = e.get("bild" if art == "kamera" else "ab"), self._dauer(art, e)
            if a is not None and n:
                belegt.update(range(a - LEBEN_RAND, a + n + LEBEN_RAND))
        for a, b in self.kern_bilder() + ([self.effekt_zeit()] if self.effekt is not None else []):
            belegt.update(range(a - LEBEN_RAND, b + LEBEN_RAND))
        plan = {"dinge": {}, "boeen": [], "belegt": belegt}
        for k, e in enumerate(self.d.get("leben", [])):
            erst = REGUNG_ERST + REGUNG_VERSATZ * k
            if "wind" in e:
                plan["boeen"] = self._lege_boeen(belegt, erst)
            else:
                L = D.LAEUFE[e["lauf"]]
                plan["dinge"][e["id"]] = (e["lauf"], self._lege(belegt, L["bilder"], L["takt"], erst))
        self._leben_plan = plan
        return plan

    def _lege(self, belegt, laenge, takt, t):
        ab = []
        while t + laenge <= self.n:
            weg = [j for j in range(t, t + laenge) if j in belegt]
            if weg:
                t = max(weg) + 1
                continue
            ab.append(t)
            t += takt
        return ab

    @staticmethod
    def boe_bilder(nach):
        """So lange ist eine Böe (mit Nachböe) im Bild, vom ersten bis zum letzten Halm."""
        return 2 * BOE_STREU + BOE_QUER + sum(BOE) + (NACHBOE[1] if nach else 0)

    def _lege_boeen(self, belegt, t):
        """Böen als (Bild, Stärke), ungleich stark und ungleich weit auseinander, manchmal mit
        einer schwächeren Nachböe. Der Zufall ist fest je Szene (Kennung): Dieselbe Szene weht
        in jedem Lauf gleich."""
        rnd = random.Random(self.d.get("id", self.name))
        _, lo, hi = WIND[self.ort["stimmung"]]
        aus = []
        while True:
            staerke, nach = rnd.uniform(*BOE_STAERKE), rnd.random() < NACHBOE[0]
            laenge = self.boe_bilder(nach)
            if t + laenge > self.n:
                return aus
            weg = [j for j in range(t, t + laenge) if j in belegt]
            if weg:
                t = max(weg) + 1
                continue
            aus.append((t + BOE_STREU, round(staerke, 3)))
            if nach:
                aus.append((t + BOE_STREU + NACHBOE[1], round(staerke * NACHBOE[2], 3)))
            t += rnd.randint(lo, hi)

    def leben_an(self):
        return bool(self.d.get("leben")) and self.__dict__.get("regung_an", True)

    def wind(self, u, i, k=0.5):
        """Stärke der Böe (0 bis gut 1, mal Stärke des Winds) an einer Stelle u (0 links bis 1
        rechts im Bild) in Bild i; k (0 bis 1, zufall) macht die Stelle etwas früher oder
        später und stärker oder schwächer."""
        boeen = self.leben_plan()["boeen"] if self.leben_an() else []
        if not boeen:
            return 0.0
        spaet = u * BOE_QUER + (2 * k - 1) * BOE_STREU
        mal = 0.85 + 0.3 * zufall(k, 3.1)
        return WIND[self.ort["stimmung"]][0] * mal * sum(st * D.stoss(i - g - spaet, *BOE, HAUS) for g, st in boeen)

    def welle(self, u, i):
        """Wie weit die Welle einer Fahne an der Stelle u bis Bild i gewandert ist (Bogenmaß):
        je Böe um ihre Stärke mal eine halbe Länge, langsam auf der Hauskurve."""
        boeen = self.leben_plan()["boeen"] if self.leben_an() else []
        lang = sum(BOE)
        return math.pi * sum(st * HAUS(min(max((i - g - u * BOE_QUER) / lang, 0.0), 1.0)) for g, st in boeen)

    def _wind_u(self, xs):
        """Stelle u (0 links bis 1 rechts) eines Punkts mit x im Szenenmaß (ip mit s = 1)."""
        a, b = self.d["buehne"]["platte"]
        return min(max((xs / 24 + b) / (a + b), 0.0), 1.0)

    def leben_werte(self, did, i, werte):
        """Werte des Dings did in Bild i mit seinem Leben (Lauf oder Wind) oder werte."""
        if not self.leben_an():
            return werte
        plan, x = self.leben_plan(), self.dinge[did]
        if did in plan["dinge"]:
            lauf, schlaege = plan["dinge"][did]
            L = D.LAEUFE[lauf]["bilder"]
            c = next((i - t for t in schlaege if t <= i < t + L), None)
            return D.lauf_werte(lauf, c, sum(1 for t in schlaege if t <= i), werte, HAUS)
        if plan["boeen"] and x["ding"] in BAEUME + ("fahne",):
            r, l, _ = x["ort"]
            u = self._wind_u(24 * (r - l))
            w = self.wind(u, i, zufall(r, l))
            if x["ding"] in BAEUME:
                return dict(werte or {}, wind=w)
            return dict(werte or {}, wehen=min(1.0, w), welle=self.welle(u, i))
        return werte

    def leben_kaesten(self):
        """Wo das Leben im Hintergrund das Bild ändert: je Schlag der Rahmen des Geräts und
        8 Bildpunkte ringsum, je Böe die ganze freie Fläche (Gras, Bäume und Fahne ziehen mit),
        Bilder von … bis (ausschließlich). Für die Prüfung fertiger Videos wie die Regung."""
        if not self.d.get("leben"):
            return []
        plan, aus = self.leben_plan(), []
        for did, (lauf, schlaege) in plan["dinge"].items():
            L = max(D.LAEUFE[lauf]["bilder"], 1)
            for t in schlaege:
                ks = [im_bild(self.rahmen(did, j, j + 1), *self.ansicht(j)[:2]) for j in range(t, t + L)]
                k = [min(q[0] for q in ks) - 8, min(q[1] for q in ks) - 8, max(q[2] for q in ks) + 8,
                     max(q[3] for q in ks) + 8]
                aus.append({"wer": did, "art": lauf, "von": t, "bis": t + L,
                            "kasten": [round(max(0, k[0])), round(max(0, k[1])), round(min(W, k[2])),
                                       round(min(ZONE, k[3]))]})
        for g, _ in plan["boeen"]:
            aus.append({"wer": "wind", "art": "boe", "von": max(0, g - BOE_STREU),
                        "bis": min(self.n, g + BOE_STREU + BOE_QUER + sum(BOE)), "kasten": [0, 0, W, ZONE]})
        return sorted(aus, key=lambda x: (x["von"], x["wer"]))

    def stimmung(self, i):
        """Stimmung des Orts in Bild i: dunkel, solange die Lichtspur das Licht aus hat."""
        aus = False
        for e in self.d.get("licht", []):
            if i >= e["ab"]:
                aus = e["licht"] == "aus"
        return "dunkel" if aus else self.ort["stimmung"]

    # ── Takt ───────────────────────────────────────────────────────────────
    @staticmethod
    def aussehen_pruefen(teile):
        return AU.pruefe(teile)

    def _handlung(self):
        """Eine Handlung (HANDLUNG.md) bekommt ihre Zeiten: je Stichwort VORLAUF Bilder vor dem Wort, dazu die Viertel."""
        if self.effekt is None or "stueck" not in self.effekt:
            return
        zeit = {(w["satz"], w["wort"]): w["ab"] for w in self.stimme}
        ab = []
        for i, a in enumerate(self.effekt["stueck"]["tut"]):
            if "wort" in a and tuple(a["wort"]) not in zeit:
                raise ValueError(f"effekt: Handlung {i + 1}: Das Stichwort {a['wort']} gibt es nicht")
            ab.append(max(0, zeit[tuple(a["wort"])] - VORLAUF) if "wort" in a else a.get("ab"))
        viertel = []
        if self.d.get("stimme", {}).get("raster"):
            while len(viertel) < 400:
                viertel.append(auf_schlag(viertel[-1] + 1 if viertel else 0))
        EF.plane(self.effekt, ab, viertel)

    def _spuren(self):
        """Alle Einträge, die eine Bewegung beginnen: (art, kennung, eintrag)."""
        for fid, fig in self.figuren.items():
            for e in fig.get("spur", []):
                yield "figur", fid, e
        for did, x in self.dinge.items():
            for e in x.get("spur", []):
                yield "ding", did, e
        for wid, x in self.wesen.items():
            for e in x.get("spur", []):
                yield "wesen", wid, e
        for k in self.d["kamera"][1:]:
            yield "kamera", None, k
        for e in self.d.get("licht", []):
            yield "licht", "licht", e
        if self.teil is not None:
            yield "teilung", "geteilt", self.teil
        if self.effekt is not None:
            yield "effekt", "effekt", self.effekt
        for eid, x in self.einblendungen.items():
            yield "einblendung", eid, x
            if "_geht" in x:
                yield "abgang", eid, x["_geht"]
            for s in x.get("schritte", []):
                yield "schritt", eid, s
        if self.karte is not None:
            for i, z in enumerate(self.karte["zeilen"]):
                yield "kartenzeile", i, z

    # Gesprochene Rahmenkarte
    def _pruefe_karte(self):
        k = self.karte
        if "buehne" in self.d or self.einblendungen:
            raise ValueError("karte: Eine Rahmenkarte ist das ganze Bild, ohne Bühne und ohne Einblendungen")
        if "stimme" not in self.d:
            raise ValueError("karte: Eine Rahmenkarte ohne Stimme steht in der Szenenliste (Spalte karte), "
                             "nicht in einer Szene")
        for f in k:
            if f not in ("art", "zeilen"):
                raise ValueError(f"karte: unbekanntes Feld „{f}“")
        if k.get("art") in ("titel", "abspann"):
            raise ValueError("karte: Titel und Abspann bleiben still und stehen nur in der Szenenliste; "
                             "gesprochen werden Leitfrage und Zusammenfassung")
        if k.get("art") not in KARTEN:
            raise ValueError(f"karte: art ist {' oder '.join(KARTEN)}")
        zeilen = k.get("zeilen")
        if not isinstance(zeilen, list) or not 1 <= len(zeilen) <= KARTEN[k["art"]]:
            raise ValueError(f"karte: {k['art']} hat 1 bis {KARTEN[k['art']]} Zeilen")
        for i, z in enumerate(zeilen):
            if not isinstance(z, dict) or set(z) != {"text", "wort"} or not str(z["text"]).strip():
                raise ValueError(f"karte: Zeile {i} braucht text und wort (ihr Stichwort)")
        sterne = sum(z["text"].count("*") for z in zeilen)
        if sterne % 2 or sterne > 2:
            raise ValueError("karte: höchstens ein Wort trägt den Marker, zwischen zwei Sternchen (*wort*)")

    def karte_aus(self):
        """Die gesprochene Rahmenkarte, wie der Film sie zeichnet: Zeilen und das Bild, mit dem
        jede Bewegung beginnt (Blatt, Zeilen, Marker)."""
        k = self.karte
        aus = {"art": k["art"], "zeilen": [z["text"] for z in k["zeilen"]], "ab": [z["ab"] for z in k["zeilen"]]}
        if k["art"] == "zusammenfassung":
            aus["blatt_ab"] = 0
        for z in k["zeilen"]:
            if "*" in z["text"]:
                aus["marker_ab"] = z["ab"] + WECHSEL_BILDER + MARKER_PAUSE
        return aus

    # Teile einer Tabelle oder eines Balkenbilds und der Schritt, mit dem sie erscheinen
    def einblendung_teile(self, x):
        """{teil: schritt}: Teil ist ("kopf", c), ("zelle", r, c) oder ("balken", i); Schritt ist
        None (mit dem Blatt) oder der Index in „schritte“. Ein Feld gehört zum genauesten Schritt,
        der es nennt (Kopf und Zelle vor Zeile und Spalte), sonst zum früheren in der Liste. Die
        Teile eines Blatts mit Formen nennt formen.py."""
        if x["art"] in FORMEN:
            return F.teile(x)
        if x["art"] in ("balken", "stapelbalken", "liniendiagramm"):
            # Ein Balken, ein Abschnitt oder eine Linie erscheint mit dem ersten Schritt, der ihn nennt
            name, anzahl = {"balken": ("balken", lambda: len(x["balken"])),
                            "stapelbalken": ("abschnitt", lambda: len(x["stapelbalken"]["abschnitte"])),
                            "liniendiagramm": ("linie", lambda: len(x["liniendiagramm"]["linien"]))}[x["art"]]
            teile = {(name, i): None for i in range(anzahl())}
            for k, s in enumerate(x.get("schritte", [])):
                if (name, s.get(name)) in teile and teile[(name, s[name])] is None:
                    teile[(name, s[name])] = k
            return teile
        t = x["tabelle"]
        teile = {("kopf", c): None for c in range(len(t["spalten"]))}
        teile.update({("zelle", r, c): None for r in range(len(t["zeilen"])) for c in range(len(t["spalten"]))})
        genau = {}
        for k, s in enumerate(x.get("schritte", [])):
            if "kopf" in s:
                genau[("kopf", s["kopf"])] = k
            elif "zelle" in s:
                genau[("zelle", *s["zelle"])] = k
        for teil in teile:
            if teil in genau:
                teile[teil] = genau[teil]
                continue
            for k, s in enumerate(x.get("schritte", [])):
                if ("spalte" in s and teil[-1] == s["spalte"]) or ("zeile" in s and teil[0] == "zelle" and teil[1] == s["zeile"]):
                    teile[teil] = k
                    break
        return teile

    def marker_teil(self, x):
        if x["art"] in FORMEN:
            return F.marker_teil(x)
        if x["art"] == "balken":
            return ("balken", x["marker"]) if "marker" in x else None
        if x["art"] != "tabelle":
            return None
        t = x["tabelle"]
        for c, k in enumerate(t["spalten"]):
            if "*" in k:
                return ("kopf", c)
        for r, z in enumerate(t["zeilen"]):
            for c, v in enumerate(z):
                if "*" in v:
                    return ("zelle", r, c)
        return None

    def marker_schritt(self, x):
        """Wann der Marker einer Grafik wächst: KEIN ohne Marker, None nach dem Blatt oder nach
        den Teilen ohne Schritt, sonst nach dem Schritt mit diesem Index. Im gestapelten Balken
        ist das der letzte Schritt, der den Wert seines Abschnitts setzt (Erscheinen oder Wechsel),
        im Liniendiagramm der Schritt, der die Linie bis zu seinem Punkt zieht."""
        teile = self.einblendung_teile(x)
        if x["art"] in ("tabelle", "balken", *FORMEN):
            mt = self.marker_teil(x)
            return KEIN if mt is None else teile[mt]
        if "marker" not in x:
            return KEIN
        if x["art"] == "stapelbalken":
            i = x["marker"]
            k0, vorher = teile[("abschnitt", i)], x["stapelbalken"]["abschnitte"][i][1]
            for k, s in enumerate(x.get("schritte", [])):
                if "wechsel" in s:
                    if s["wechsel"][i] != vorher:
                        k0 = k
                    vorher = s["wechsel"][i]
            return k0
        li, p = x["marker"]
        n = len(x["liniendiagramm"]["linien"][0][1])
        for k, s in enumerate(x.get("schritte", [])):
            if s.get("linie") == li and s.get("bis", n - 1) >= p:
                return k
        return None

    def abschnitte(self, x):
        """Bewegungen einer Einblendung in ihrer Reihenfolge als (von, bis, schritt): Erscheinen,
        bei Balken ohne Schritt das Wachsen, Marker; dann jeder Schritt mit seinem Marker.
        „schritt“ ist None für das Öffnen oder der Index in „schritte“."""
        out = [(x["ab"], x["ab"] + WECHSEL_BILDER, None)]
        if x["art"] not in GRAFIK:
            if _hat_marker(x):
                m = x["ab"] + WECHSEL_BILDER + MARKER_PAUSE
                out.append((m, m + WECHSEL_BILDER, None))
            return out
        if x["art"] in WAECHST and None in self.einblendung_teile(x).values():
            # Balken, Abschnitte und Linien ohne eigenes Stichwort wachsen zusammen, nachdem das Blatt steht
            g = out[-1][1] + MARKER_PAUSE
            out.append((g, g + WECHSEL_BILDER, None))
        ms = self.marker_schritt(x)
        if ms is None:
            m = out[-1][1] + MARKER_PAUSE
            out.append((m, m + WECHSEL_BILDER, None))
        for k, s in enumerate(x.get("schritte", [])):
            if "ab" not in s:
                continue
            out.append((s["ab"], s["ab"] + WECHSEL_BILDER, k))
            if ms == k:
                m = s["ab"] + WECHSEL_BILDER + MARKER_PAUSE
                out.append((m, m + WECHSEL_BILDER, k))
        return out

    def teil_ab(self, x, teil):
        """Bild, ab dem ein Teil erscheint oder wächst."""
        k = self.einblendung_teile(x)[teil]
        if k is not None:
            return x["schritte"][k]["ab"]
        if x["art"] in WAECHST:
            return x["ab"] + WECHSEL_BILDER + MARKER_PAUSE
        return x["ab"]

    def _pruefe_einblendung(self, x):
        eid = x["id"]
        if x.get("art") not in EINBLENDUNGEN:
            raise ValueError(f"{eid}: Art der Einblendung ist eine von {', '.join(EINBLENDUNGEN)}")
        for k in x:
            if k not in ("id", "art", "ort", "an", "ab", "wort", "geht", "_geht", *EINBLENDUNG_FELDER):
                raise ValueError(f"{eid}: unbekanntes Feld „{k}“")
        if x["art"] in F.KARTEN and "ort" not in x and "an" not in x and x["art"] in x:
            # Eine Karte ohne Ort steht links am Satzrand, in der Höhe mittig wie die Rahmenkarten
            F.pruefe(eid, x)
            x["ort"] = F.karten_ort(x)
        if ("ort" in x) == ("an" in x):
            raise ValueError(f"{eid}: eine Einblendung steht entweder an einem Ort (Bildpunkte) oder an einem Ding "
                             f"oder einer Figur")
        for k in EINBLENDUNGEN[x["art"]]:
            if k not in x:
                raise ValueError(f"{eid}: {x['art']} braucht „{k}“")
        if "an" in x:
            if x["art"] not in EINBLENDUNG["am_ding"]:
                raise ValueError(f"{eid}: nur eine Bezeichnung oder ein Zeichen steht an einem Ding, "
                                 f"{x['art']} steht an einem Ort")
            if x["an"] not in self.dinge and x["an"] not in self.wesen and x["an"] not in self.figuren:
                raise ValueError(f"{eid}: steht an {x['an']}, das ist kein Ding der Szene, keine Figur, kein Fabelwesen "
                                 f"und kein Tier")
            if x["an"] in self.figuren and x["art"] != "bezeichnung":
                raise ValueError(f"{eid}: an einer Figur steht nur eine Bezeichnung (Name oder Rolle); ihr Zeichen "
                                 f"trägt sie mit „ausdruck“ oder „geste“")
        if sum(t.count("*") for t in _texte(x)) not in (0, 2):
            raise ValueError(f"{eid}: höchstens ein Marker (*wort*) je Einblendung")
        for k, arten in NUR_FUER.items():
            if k in x and x["art"] not in arten:
                raise ValueError(f"{eid}: „{k}“ hat nur {' oder '.join(arten)}, nicht {x['art']}")
        if x["art"] in EIGENE_FELDER:
            fremd = [k for k in x if k in EINBLENDUNG_FELDER and k not in EIGENE_FELDER[x["art"]]]
            if fremd:
                raise ValueError(f"{eid}: {x['art']} hat kein Feld „{fremd[0]}“")
        if x["art"] == "zeichen":
            g = x.get("groesse", ZEICHEN["groesse"])
            if g not in ZEICHEN["groessen"]:
                raise ValueError(f"{eid}: „groesse“ ist {' oder '.join(map(str, ZEICHEN['groessen']))} Bildpunkte")
            try:
                zeichen_svg(x["zeichen"], g)
            except ValueError as e:
                raise ValueError(f"{eid}: {e}")
        if x["art"] == "tabelle":
            self._pruefe_tabelle(eid, x["tabelle"])
        if x["art"] == "balken":
            self._pruefe_balken(eid, x)
        if x["art"] == "stapelbalken":
            self._pruefe_stapel(eid, x)
        if x["art"] == "liniendiagramm":
            self._pruefe_diagramm(eid, x)
        if x["art"] in FORMEN:
            F.pruefe(eid, x)
        if "schritte" in x:
            self._pruefe_schritte(eid, x)
        if x["art"] == "stapelbalken" and "max" in x and x["max"] < max(sum(w) for w in stapel_staende(x)):
            raise ValueError(f"{eid}: „max“ ist mindestens die Summe des längsten Stands")

    @staticmethod
    def _pruefe_tabelle(eid, t):
        if not isinstance(t, dict):
            raise ValueError(f"{eid}: „tabelle“ ist {{spalten, zeilen, luecken?}}")
        for k in t:
            if k not in ("spalten", "zeilen", "luecken"):
                raise ValueError(f"{eid}: unbekanntes Feld „tabelle.{k}“")
        sp, zl = t.get("spalten"), t.get("zeilen")
        if not isinstance(sp, list) or not sp or not all(isinstance(k, str) and k.strip() for k in sp):
            raise ValueError(f"{eid}: „tabelle.spalten“ nennt mindestens eine Spalte, jede mit Bezeichnung")
        if not isinstance(zl, list) or not zl:
            raise ValueError(f"{eid}: „tabelle.zeilen“ nennt mindestens eine Zeile")
        for r, z in enumerate(zl):
            if not isinstance(z, list) or len(z) != len(sp) or not all(isinstance(v, str) for v in z):
                raise ValueError(f"{eid}: Zeile {r} hat {len(z) if isinstance(z, list) else 0} Felder, "
                                 f"die Tabelle {len(sp)} Spalten; jedes Feld ist ein Text")
        for v in [*sp, *(v for z in zl for v in z)]:
            if "\n" in v:
                raise ValueError(f"{eid}: „{v.splitlines()[0]} …“: ein Feld ist ein Stichwort in einer Zeile")
            for zeichen in TABELLE["zeichen"]:
                if zeichen in v and v != zeichen:
                    raise ValueError(f"{eid}: „{v}“: das Zeichen {zeichen} steht allein in seinem Feld")
        if sum(v.count("*") for v in [*sp, *(v for z in zl for v in z)]) not in (0, 2):
            raise ValueError(f"{eid}: höchstens ein Marker (*wort*) je Einblendung")
        for lk in t.get("luecken", []):
            if not (isinstance(lk, list) and len(lk) == 2 and 0 <= lk[0] < len(zl) and 0 <= lk[1] < len(sp)):
                raise ValueError(f"{eid}: Lücke {lk} ist kein Feld [zeile, spalte] der Tabelle")

    @staticmethod
    def _pruefe_balken(eid, x):
        werte = x["balken"]
        if not isinstance(werte, list) or not werte:
            raise ValueError(f"{eid}: „balken“ nennt mindestens einen Balken als [bezeichnung, wert]")
        for i, b in enumerate(werte):
            if not (isinstance(b, list) and len(b) == 2 and isinstance(b[0], str) and b[0].strip()
                    and type(b[1]) in (int, float) and b[1] > 0):
                raise ValueError(f"{eid}: Balken {i} ist [bezeichnung, wert] mit einem Wert über 0")
            if "*" in b[0] or "\n" in b[0]:
                raise ValueError(f"{eid}: Balken {i}: die Bezeichnung ist eine Zeile ohne Marker; "
                                 f"der Marker sitzt am Wert („marker“)")
        if "max" in x and not (type(x["max"]) in (int, float) and x["max"] >= max(w for _, w in werte)):
            raise ValueError(f"{eid}: „max“ ist mindestens der größte Wert")
        if "laenge" in x and not (type(x["laenge"]) is int and x["laenge"] > 0):
            raise ValueError(f"{eid}: „laenge“ ist die Länge des größten Balkens in Bildpunkten")
        if "marker" in x and not (type(x["marker"]) is int and 0 <= x["marker"] < len(werte)):
            raise ValueError(f"{eid}: Marker an Balken {x['marker']}, den es nicht gibt")

    @staticmethod
    def _zeile(eid, was, t):
        """Eine Bezeichnung ist eine Zeile ohne Marker."""
        if not (isinstance(t, str) and t.strip()) or "*" in t or "\n" in t:
            raise ValueError(f"{eid}: {was} ist eine Bezeichnung in einer Zeile, ohne Marker; "
                             f"der Marker sitzt am Abschnitt oder Punkt („marker“)")

    @classmethod
    def _pruefe_stapel(cls, eid, x):
        st = x["stapelbalken"]
        if not isinstance(st, dict):
            raise ValueError(f"{eid}: „stapelbalken“ ist {{abschnitte, gestrichelt?, zahlen?}}")
        for k in st:
            if k not in ("abschnitte", "gestrichelt", "zahlen"):
                raise ValueError(f"{eid}: unbekanntes Feld „stapelbalken.{k}“")
        ab = st.get("abschnitte")
        if not isinstance(ab, list) or len(ab) < 2:
            raise ValueError(f"{eid}: „stapelbalken.abschnitte“ nennt mindestens zwei Abschnitte als [bezeichnung, wert]")
        for i, a in enumerate(ab):
            if not (isinstance(a, list) and len(a) == 2 and type(a[1]) in (int, float) and a[1] > 0):
                raise ValueError(f"{eid}: Abschnitt {i} ist [bezeichnung, wert] mit einem Wert über 0")
            cls._zeile(eid, f"Abschnitt {i}", a[0])
        g = st.get("gestrichelt", [])
        if not (isinstance(g, list) and all(type(i) is int and 0 <= i < len(ab) for i in g) and len(set(g)) == len(g)):
            raise ValueError(f"{eid}: „stapelbalken.gestrichelt“ nennt Abschnitte des Balkens, jeden einmal")
        if type(st.get("zahlen", False)) is not bool:
            raise ValueError(f"{eid}: „stapelbalken.zahlen“ ist true oder false")
        if "laenge" in x and not (type(x["laenge"]) is int and x["laenge"] > 0):
            raise ValueError(f"{eid}: „laenge“ ist die Länge des längsten Stands in Bildpunkten")
        if "max" in x and not (type(x["max"]) in (int, float) and x["max"] > 0):
            raise ValueError(f"{eid}: „max“ ist die Summe, die „laenge“ Bildpunkte lang ist")
        if "marker" in x and not (type(x["marker"]) is int and 0 <= x["marker"] < len(ab)):
            raise ValueError(f"{eid}: Marker an Abschnitt {x['marker']}, den es nicht gibt")

    @classmethod
    def _pruefe_diagramm(cls, eid, x):
        d = x["liniendiagramm"]
        if not isinstance(d, dict):
            raise ValueError(f"{eid}: „liniendiagramm“ ist {{linien, achse, einheit?}}")
        for k in d:
            if k not in ("linien", "achse", "einheit"):
                raise ValueError(f"{eid}: unbekanntes Feld „liniendiagramm.{k}“")
        linien = d.get("linien")
        hoechstens = DIAGRAMM["linien_hoechstens"]
        if not isinstance(linien, list) or not 1 <= len(linien) <= hoechstens:
            raise ValueError(f"{eid}: „liniendiagramm.linien“ nennt 1 bis {hoechstens} Linien als [bezeichnung, [werte]]")
        for i, l in enumerate(linien):
            if not (isinstance(l, list) and len(l) == 2 and isinstance(l[1], list) and len(l[1]) >= 2
                    and all(type(v) in (int, float) and v >= 0 for v in l[1])):
                raise ValueError(f"{eid}: Linie {i} ist [bezeichnung, [werte]] mit mindestens zwei Werten ab 0")
            cls._zeile(eid, f"Linie {i}", l[0])
        n = len(linien[0][1])
        if any(len(l[1]) != n for l in linien):
            raise ValueError(f"{eid}: alle Linien haben gleich viele Punkte ({n})")
        achse = d.get("achse")
        if not isinstance(achse, list) or not achse:
            raise ValueError(f"{eid}: „liniendiagramm.achse“ nennt mindestens einen Zeitpunkt als [punkt, bezeichnung]")
        for a in achse:
            if not (isinstance(a, list) and len(a) == 2 and type(a[0]) is int and 0 <= a[0] < n):
                raise ValueError(f"{eid}: Zeitpunkt {a} ist [punkt, bezeichnung] mit einem Punkt von 0 bis {n - 1}")
            cls._zeile(eid, f"Zeitpunkt {a[0]}", a[1])
        if [a[0] for a in achse] != sorted({a[0] for a in achse}):
            raise ValueError(f"{eid}: die Zeitpunkte stehen in der Reihenfolge ihrer Punkte, jeder einmal")
        if "einheit" in d:
            cls._zeile(eid, "„einheit“", d["einheit"])
        if "laenge" in x and not (type(x["laenge"]) is int and x["laenge"] > 0):
            raise ValueError(f"{eid}: „laenge“ ist die Breite des Achsenfelds in Bildpunkten")
        if "hoehe" in x and not (type(x["hoehe"]) is int and x["hoehe"] >= DIAGRAMM["hoehe_mindestens"]):
            raise ValueError(f"{eid}: „hoehe“ ist die Höhe des Achsenfelds, mindestens "
                             f"{DIAGRAMM['hoehe_mindestens']} Bildpunkte")
        if "max" in x and not (type(x["max"]) in (int, float) and x["max"] >= max(max(l[1]) for l in linien)):
            raise ValueError(f"{eid}: „max“ ist mindestens der größte Wert")
        if max(max(l[1]) for l in linien) <= 0 and "max" not in x:
            raise ValueError(f"{eid}: mindestens ein Wert liegt über 0, sonst nennt „max“ die Skala")
        if "marker" in x:
            m = x["marker"]
            if not (isinstance(m, list) and len(m) == 2 and all(type(v) is int for v in m)
                    and 0 <= m[0] < len(linien) and 0 <= m[1] < n):
                raise ValueError(f"{eid}: Marker {m} ist [linie, punkt] eines Punkts im Diagramm")
        mass = diagramm_mass(x)
        for a, b in zip(mass["achse"], mass["achse"][1:]):
            if b["links"] < a["links"] + a["breite"] + DIAGRAMM["luecke"]:
                raise ValueError(f"{eid}: die Zeitpunkte „{a['text']}“ und „{b['text']}“ überdecken sich auf der Achse")
        if "wert" in mass:
            w = mass["wert"]
            b = breite_text(w["text"], DIAGRAMM["wert_schrift"])
            box = (w["x"] - b / 2, w["y"], w["x"] + b / 2, w["y"] + DIAGRAMM["wert"])
            ende_x = mass["punkte"][0][-1][0] + DIAGRAMM["abstand_ende"]
            for (t, _), y in zip(x["liniendiagramm"]["linien"], mass["ende"]):
                bt = breite_bezeichnung(t, DIAGRAMM["bezeichnung_schrift"])
                if _ueberdeckt(box, (ende_x, y - DIAGRAMM["bezeichnung"] / 2, ende_x + bt, y + DIAGRAMM["bezeichnung"] / 2)):
                    raise ValueError(f"{eid}: der Wert am Marker und die Bezeichnung „{t}“ überdecken sich")
            for (t, _), pk in zip(x["liniendiagramm"]["linien"], mass["punkte"]):
                if any(_ueberdeckt(box, (a[0] + (b_[0] - a[0]) * u / 20, a[1] + (b_[1] - a[1]) * u / 20) * 2)
                       for a, b_ in zip(pk, pk[1:]) for u in range(21)):
                    raise ValueError(f"{eid}: die Linie „{t}“ läuft durch den Wert am Marker")

    def _pruefe_schritte(self, eid, x):
        art = x["art"]
        groesse = ({} if art in FORMEN else
                   {"balken": len(x["balken"])} if art == "balken" else
                   {"abschnitt": len(x["stapelbalken"]["abschnitte"])} if art == "stapelbalken" else
                   {"linie": len(x["liniendiagramm"]["linien"])} if art == "liniendiagramm" else
                   {"kopf": len(x["tabelle"]["spalten"]), "spalte": len(x["tabelle"]["spalten"]),
                    "zeile": len(x["tabelle"]["zeilen"])})
        if not isinstance(x["schritte"], list) or not x["schritte"]:
            raise ValueError(f"{eid}: „schritte“ nennt mindestens einen Schritt")
        for k, s in enumerate(x["schritte"]):
            if not isinstance(s, dict):
                raise ValueError(f"{eid}: Schritt {k} ist {{teil, wort | ab}}")
            teil = [t for t in s if t in SCHRITTE]
            extra = ("bis",) if art == "liniendiagramm" else ()
            fremd = [t for t in s if t not in SCHRITTE and t not in ("wort", "ab", *extra) and not t.startswith("_")]
            if fremd:
                raise ValueError(f"{eid}: Schritt {k}: unbekanntes Feld „{fremd[0]}“")
            erlaubt = SCHRITT_TEILE[art]
            if len(teil) != 1 or teil[0] not in erlaubt:
                raise ValueError(f"{eid}: Schritt {k} nennt genau einen Teil: {', '.join(erlaubt)}")
            if ("wort" in s) == ("ab" in s):
                raise ValueError(f"{eid}: Schritt {k} nennt entweder „wort“ oder „ab“")
            t, v = teil[0], s[teil[0]]
            if art in FORMEN:
                ok = F.schritt_gueltig(x, t, v)
            elif t == "zelle":
                ok = (isinstance(v, list) and len(v) == 2 and all(type(i) is int for i in v)
                      and 0 <= v[0] < len(x["tabelle"]["zeilen"]) and 0 <= v[1] < len(x["tabelle"]["spalten"]))
            elif t == "wechsel":
                ok = True                       # eigene Prüfung in _pruefe_wechsel
            else:
                ok = type(v) is int and 0 <= v < groesse[t]
            if not ok:
                raise ValueError(f"{eid}: Schritt {k}: {t} {v} gibt es nicht")
        teile = self.einblendung_teile(x)
        for k, s in enumerate(x["schritte"]):
            if art != "liniendiagramm" and "wechsel" not in s and k not in teile.values():
                raise ValueError(f"{eid}: Schritt {k} zeigt nichts, was nicht ein Schritt davor "
                                 f"oder ein genauerer schon zeigt")
        if art == "stapelbalken":
            folge = [-1 if teile[("abschnitt", j)] is None else teile[("abschnitt", j)]
                     for j in range(len(x["stapelbalken"]["abschnitte"]))]
            for j in range(1, len(folge)):
                if folge[j] < folge[j - 1]:
                    raise ValueError(f"{eid}: Abschnitt {j} erscheint vor Abschnitt {j - 1}; "
                                     f"der Balken wächst von links nach rechts")
            self._pruefe_wechsel(eid, x)
        if art == "liniendiagramm":
            self._pruefe_linienschritte(eid, x)
        if art in FORMEN:
            F.pruefe_schritte(eid, x)
        ms = self.marker_schritt(x)
        for k, s in enumerate(x["schritte"]):
            s["_marker"] = ms == k

    @staticmethod
    def _pruefe_wechsel(eid, x):
        """Ein Wechsel nennt neue Werte für alle Abschnitte; 0 nimmt einen heraus, er kommt nicht
        zurück. Gewechselt wird erst, wenn alle Abschnitte stehen."""
        ab = x["stapelbalken"]["abschnitte"]
        n, vorher, gewechselt = len(ab), [w for _, w in ab], None
        for k, s in enumerate(x["schritte"]):
            if "wechsel" not in s:
                if gewechselt is not None:
                    raise ValueError(f"{eid}: Schritt {k}: ein Abschnitt erscheint nach dem Wechsel in Schritt "
                                     f"{gewechselt}; gewechselt wird erst, wenn alle Abschnitte stehen")
                continue
            w = s["wechsel"]
            if not (isinstance(w, list) and len(w) == n and all(type(v) in (int, float) and v >= 0 for v in w)
                    and any(v > 0 for v in w)):
                raise ValueError(f"{eid}: Schritt {k}: „wechsel“ nennt {n} Werte ab 0, mindestens einer über 0")
            if w == vorher:
                raise ValueError(f"{eid}: Schritt {k}: der Wechsel ändert keinen Wert")
            zurueck = [j for j in range(n) if vorher[j] == 0 and w[j] > 0]
            if zurueck:
                raise ValueError(f"{eid}: Schritt {k}: Abschnitt {zurueck[0]} ist herausgenommen und kommt nicht zurück")
            if "marker" in x and w[x["marker"]] == 0:
                raise ValueError(f"{eid}: Schritt {k} nimmt den Abschnitt mit dem Marker heraus")
            vorher, gewechselt = w, k if gewechselt is None else gewechselt

    @staticmethod
    def _pruefe_linienschritte(eid, x):
        """Ein Schritt zieht eine Linie von ihrem Stand bis zu einem Punkt weiter („bis“, ohne:
        bis ans Ende); am Schluss reicht jede Linie bis an ihr Ende."""
        n = len(x["liniendiagramm"]["linien"][0][1])
        stand = {}
        for k, s in enumerate(x["schritte"]):
            li, bis = s["linie"], s.get("bis", n - 1)
            if not (type(bis) is int and 1 <= bis <= n - 1):
                raise ValueError(f"{eid}: Schritt {k}: Linie {li} hat keinen Punkt {bis} zum Ziehen (1 bis {n - 1})")
            if bis <= stand.get(li, 0):
                raise ValueError(f"{eid}: Schritt {k}: Linie {li} steht schon bis Punkt {stand[li]}; "
                                 f"ein Schritt zieht sie weiter")
            stand[li] = bis
        for li, bis in stand.items():
            if bis != n - 1:
                raise ValueError(f"{eid}: Linie {li} endet bei Punkt {bis}; ihr letzter Schritt zieht sie "
                                 f"bis ans Ende (Punkt {n - 1})")

    def _dauer(self, art, e):
        if art == "figur":
            bew = self.bew[e["bewegung"]]
            if bew.schleife and "schleifen" in e:
                return bew.n * e["schleifen"]
            if bew.schleife and "bis" in e:
                return e["bis"] - e["ab"]
            return bew.n
        if art == "einblendung":
            if e["art"] in GRAFIK:
                # Öffnen des Blatts mit allem, was ohne Schritt wächst; die Schritte folgen im Takt
                return max(bis for _, bis, k in self.abschnitte(e) if k is None) - e["ab"]
            # Erscheinen, dann wächst der Marker: zwei Bewegungen
            return WECHSEL_BILDER + (MARKER_PAUSE + WECHSEL_BILDER if _hat_marker(e) else 0)
        if art == "schritt":
            return WECHSEL_BILDER + (MARKER_PAUSE + WECHSEL_BILDER if e.get("_marker") else 0)
        if art == "kartenzeile":
            return WECHSEL_BILDER + (MARKER_PAUSE + WECHSEL_BILDER if "*" in e["text"] else 0)
        if art == "wesen":
            # Schritte einer Fassung: Handlung, Drehen, Gehen haben ihre eigene Länge (_pruefe_fassung)
            if e.get("_bilder"):
                return e["_bilder"]
            # ein harter Auftritt oder Abgang ist ein Schnitt: ein Bild
            return 1 if e["_hart"] else WECHSEL_BILDER
        if art == "abgang":
            return WECHSEL_BILDER
        if art == "licht":
            return 1        # hart: das Licht wechselt in einem Bild
        if art == "teilung":
            return TEILUNG_BILDER   # Linie ziehen, Pause, zweite Hälfte öffnen
        if art == "effekt":
            return EF.dauer(e)
        return WECHSEL_BILDER if art == "ding" else e.get("fahrt", 0)

    def _takt(self):
        """Setzt „ab“ und „bild“ aus den Stichworten (VIDEO.md Abschnitt 6, Takt):
        Eine Bewegung beginnt VORLAUF Bilder vor ihrem Wort und wartet, bis die
        vorige steht. Ein Wechsel mit Klang steht mit dem Ende seines Satzes, der
        Klang setzt dort ein, und der nächste Satz wartet, bis er ausgeklungen ist."""
        st = self.d["stimme"]
        cues = []
        for art, ref, e in self._spuren():
            if "wort" not in e:
                continue
            if ("ab" if art != "kamera" else "bild") in e:
                raise ValueError(f"{ref or 'kamera'}: entweder ab/bild oder wort")
            if "klang" in e and art not in ("ding", "licht", "effekt"):
                raise ValueError(f"{ref or 'kamera'}: einen Klang tragen nur Wechsel von Dingen und des Lichts")
            cues.append((art, ref, e))
        raster = st.get("raster", False)
        if type(raster) is not bool:
            raise ValueError("stimme.raster: true oder false")
        frei, t = 0, auf_schlag(st["ab"]) if raster else st["ab"]
        gegangen = {}
        if self.karte is not None and self.karte["art"] == "zusammenfassung":
            # Das Blatt öffnet sich mit dem Schnitt; die erste Zeile wartet, bis es steht
            frei = WECHSEL_BILDER + RAHMEN_PAUSE
        auf = lambda bild: auf_schlag(bild) == bild
        if raster and self.effekt is not None and "ab" in self.effekt:
            EF.lege(self.effekt, 0, auf)
        schlag = auf_schlag if raster else (lambda bild: bild)
        t = schlag(EF.pause(self.effekt, 0, t, SATZPAUSE, schlag))      # klingt ein Motiv vor dem ersten Satz, wartet er
        for s, satz in enumerate(st["saetze"]):
            woerter = satz["text"].split()
            if len(woerter) != len(satz["woerter"]):
                raise ValueError(f"Satz {s}: {len(woerter)} Wörter, {len(satz['woerter'])} Dauern")
            pause = satz.get("pause", SATZPAUSE)
            if type(pause) is not int or pause < 0:
                raise ValueError(f"Satz {s}: die Pause muss eine ganze Zahl von Bildern ab 0 sein")
            zeiten = []
            for w, (wort, n) in enumerate(zip(woerter, satz["woerter"])):
                zeiten.append((t, t + n))
                self.stimme.append({"satz": s, "wort": w, "text": wort, "ab": t, "bis": t + n})
                t += n
            ende, naechster = t, t + pause
            hier = [c for c in cues if c[2]["wort"][0] == s]
            for c in hier:
                if not 0 <= c[2]["wort"][1] < len(zeiten):
                    raise ValueError(f"{c[1] or 'kamera'}: Satz {s} hat kein Wort {c[2]['wort'][1]}")
            traegt = lambda art, e: art != "effekt" and "klang" in e
            zeitpunkt = lambda c: ende if traegt(c[0], c[2]) else zeiten[c[2]["wort"][1]][0]
            for art, ref, e in sorted(hier, key=zeitpunkt):
                if traegt(art, e):
                    # ein Ding steht nach ANKUNFT Bildern, das Licht wechselt hart: beide mit dem Satzende
                    ank = 0 if art == "licht" else ANKUNFT
                    start = max(ende - ank, frei)
                    naechster = max(naechster, start + ank + e["klang"] + SATZPAUSE)
                else:
                    start = max(zeiten[e["wort"][1]][0] - VORLAUF, frei)
                    if art == "abgang":     # was mit demselben Wort geht, geht zusammen
                        start = gegangen.setdefault(tuple(e["wort"]), start)
                e["bild" if art == "kamera" else "ab"] = start
                e["_wort"] = zeiten[e["wort"][1]][0]
                if art == "effekt":
                    start = EF.setze(e, start, frei, ende, auf if raster else None)
                # Auf der Rahmenkarte steht zwischen zwei Bewegungen eine Pause, sonst liest die
                # Prüfung fertiger Videos zwei Zeilen als eine Bewegung; ebenso nach dem Öffnen der
                # zweiten Hälfte eines geteilten Bildes, in der gleich darauf etwas erscheint
                frei = start + self._dauer(art, e) + (RAHMEN_PAUSE if art in ("kartenzeile", "teilung") else 0)
            naechster = EF.pause(self.effekt, ende, naechster, SATZPAUSE, schlag, s + 1 == len(st["saetze"]))
            if raster and s + 1 < len(st["saetze"]):
                naechster = auf_schlag(naechster)
            self.saetze.append({"satz": s, "ab": zeiten[0][0], "bis": ende, "pause": pause,
                                "gedehnt": naechster - ende - pause})
            t = naechster
        for art, ref, e in cues:
            if "_wort" not in e:
                raise ValueError(f"{ref or 'kamera'}: Stichwort in Satz {e['wort'][0]} fehlt")
        if self.karte is not None:
            ab = [z["ab"] for z in self.karte["zeilen"]]
            for i in range(1, len(ab)):
                if ab[i] < ab[i - 1]:
                    raise ValueError(f"karte: Zeile {i} steigt vor Zeile {i - 1}; die Zeilen kommen von oben "
                                     f"nach unten, ihre Stichworte in dieser Reihenfolge")

    def _ende(self):
        """Letztes Bild, in dem noch etwas geschieht: Wort, Bewegung, Klang."""
        ende = [w["bis"] for w in self.stimme]
        for art, ref, e in self._spuren():
            ab = e.get("bild" if art == "kamera" else "ab", 0)
            ende.append(ab + self._dauer(art, e))
            if "klang" in e and art != "effekt":
                ende.append(ab + (0 if art == "licht" else ANKUNFT) + e["klang"])
        ende.extend(bis for _, _, bis in EF.toene(self.effekt))
        if self.effekt is not None and self.effekt["_e"]["lauf"] == "schleife":
            ende.append(self.effekt["ab"] + EF.SCHLEIFE_MIN - STANDBILD)
        return max(ende)

    # ── Figuren ────────────────────────────────────────────────────────────
    def _pruefe_figuren(self):
        """Felder der Figuren und ihrer Spur; Haltungen (Ausdruck, Geste, Mimik) der Spur werden
        Bewegungen; wer sitzt („sitzt“), bekommt Ort und Richtung von seinem Stuhl."""
        self.sitzt_auf = {}                 # Figur → [(ab, bis, Kennung des Stuhls)]
        for fid, x in self.figuren.items():
            fremd = set(x) - FIGUR_FELDER - {"gruen"}
            if fremd:
                raise ValueError(f"{fid}: unbekanntes Feld „{sorted(fremd)[0]}“ an der Figur "
                                 f"({', '.join(sorted(FIGUR_FELDER))})")
            if "regung" in x and x["regung"] not in REGELN["figur_im_stand"]["nicken"]["arten"]:
                raise ValueError(f"{fid}: „regung“ ist {' oder '.join(REGELN['figur_im_stand']['nicken']['arten'])}")
            if "sitzt" in x:
                if "ort" in x or "theta" in x:
                    raise ValueError(f"{fid}: sitzt auf {x['sitzt']}; Ort und Richtung kommen vom Stuhl, "
                                     f"„ort“ und „theta“ entfallen")
                x["ort"], x["theta"] = self.sitzplatz(fid, x["sitzt"])
            for feld in ("ort", "theta"):
                if feld not in x:
                    raise ValueError(f"{fid}: „{feld}“ fehlt")
            haltung_teile(fid, x, BW.VORGABE)           # prüft die Namen
            self._pruefe_haelt(fid, x)
            for j, e in enumerate(x.get("spur", [])):
                fremd = {k for k in e if not k.startswith("_")} - SPUR_FELDER
                if fremd:
                    raise ValueError(f"{fid}: Spur {j}: unbekanntes Feld „{sorted(fremd)[0]}“ "
                                     f"({', '.join(sorted(SPUR_FELDER))})")
                haltung = [k for k in HALTUNG_FELDER if k in e]
                if haltung and "bewegung" in e:
                    raise ValueError(f"{fid}: Spur {j}: „bewegung“ und „{haltung[0]}“ zugleich; "
                                     f"ein Eintrag ist eine Bewegung oder eine Haltung")
                if haltung:
                    haltung_teile(fid, e, BW.VORGABE)
                    name = f"haltung:{fid}:{j}"
                    self.bew[name] = Haltung(fid, e)
                    e["bewegung"] = name
                elif e.get("bewegung") not in self.bew:
                    raise ValueError(f"{fid}: Spur {j}: unbekannte Bewegung „{e.get('bewegung')}“ "
                                     f"(Namen: KATALOG.md, Abschnitt Figur) oder „ausdruck“, „geste“, „mimik“")
                if "auf" in e:
                    if e["bewegung"] != "hinsetzen":
                        raise ValueError(f"{fid}: Spur {j}: „auf“ gehört zur Bewegung hinsetzen")
                    self.sitzplatz(fid, e["auf"])

    @staticmethod
    def _pruefe_haelt(fid, x):
        """Was die Figur hält, hält sie die ganze Szene; eine Geste braucht den freien Arm (FIGUR.md, „Etwas halten“)."""
        HA, name = BW.A.HA, x.get("haelt")
        if "haelt" not in x:
            return
        if name not in HA.HALTEN:
            raise ValueError(f"{fid}: „haelt“ kennt {', '.join(HA.HALTEN)}; wer etwas nimmt, abstellt oder weiterreicht, "
                             "steht in einer Handlung (HANDLUNG.md)")
        beide = HA.HALTEN[name]["griff"] == "beide"
        for e in (x, *x.get("spur", [])):
            art = next((a for a in ("ausdruck", "geste") if e.get(a)), None)
            if art is None:
                continue
            arme = (BW.A.AUSDRUECKE if art == "ausdruck" else BW.A.GESTEN)[e[art]]["teile"]["arme"]
            gebraucht = sum(a not in BW.A.RUHEND and not a.startswith("schwingen") and a not in ("locker", "steif") for a in arme)
            if gebraucht > (0 if beide else 1):
                raise ValueError(f"{fid}: {art} „{e[art]}“ braucht {'einen freien Arm' if gebraucht == 1 else 'beide Arme'}, die Figur hält "
                                 f"aber etwas ({name}); „mimik“ geht immer")

    def sitzplatz(self, fid, did):
        """Ort (r, l) und Richtung einer Figur, die auf dem Stuhl did sitzt (D.SITZE)."""
        x = self.dinge.get(did)
        if x is None or x["ding"] not in D.SITZE:
            raise ValueError(f"{fid}: sitzt auf {did}: kein Sitz der Szene "
                             f"({', '.join(k for k, v in self.dinge.items() if v['ding'] in D.SITZE) or 'keiner da'})")
        sitz = D.SITZE[x["ding"]]
        a, b = sitz["flaeche"][::-1] if _links(x) else sitz["flaeche"]
        theta = (360 - sitz["theta"]) % 360 if _links(x) else sitz["theta"]
        # die Sitzpose ruht 0,05 Bodeneinheiten hinter ihrem Ursprung (hinsetzen.json, „hocker“)
        o = BW.drehe_ort((0.05, 0.05), (theta - 90) % 360)
        k = self.figur_mass(fid) / S0
        # wer sitzt, lehnt an: SITZ_TIEFE von der Mitte des Sitzes zur Lehne hin
        tiefe = sitz.get("tiefe", SITZ_TIEFE)
        vor = {45: (1, 0), 225: (-1, 0), 315: (0, 1), 135: (0, -1)}[theta]
        return [round(x["ort"][0] + a / 2 + o[0] * k - tiefe * vor[0], 3),
                round(x["ort"][1] + b / 2 + o[1] * k - tiefe * vor[1], 3)], theta

    def _tiefe_im_sitz(self, did, tiefen):
        """Tiefe einer Figur auf dem Sitz did. Sitze, die bündig nebeneinander stehen, sind ein
        Möbel (Sofa): Wer auf einem sitzt, liegt vor allen, sonst deckte der vordere Sitz sein Bein."""
        def flaeche(k):
            x = self.dinge[k]
            a, b = D.SITZE[x["ding"]]["flaeche"][::-1] if _links(x) else D.SITZE[x["ding"]]["flaeche"]
            return x["ort"][0], x["ort"][1], x["ort"][0] + a, x["ort"][1] + b
        reihe, neu = {did}, True
        while neu:
            neu = False
            for k, x in self.dinge.items():
                if k in reihe or x["ding"] != self.dinge[did]["ding"] or x["ort"][2] != self.dinge[did]["ort"][2]:
                    continue
                r0, l0, r1, l1 = flaeche(k)
                for m in tuple(reihe):
                    q0, m0, q1, m1 = flaeche(m)
                    seite = min(abs(l0 - m1), abs(m0 - l1)) < 0.02 and min(r1, q1) - max(r0, q0) > 0.1
                    laengs = min(abs(r0 - q1), abs(q0 - r1)) < 0.02 and min(l1, m1) - max(l0, m0) > 0.1
                    if seite or laengs:
                        reihe.add(k)
                        neu = True
                        break
        return max(tiefen[k] for k in reihe) + 1e-6 + 1e-7 * (tiefen[did] - min(tiefen[k] for k in reihe))

    def sitz(self, fid, i):
        """Kennung des Stuhls, auf dem die Figur in Bild i sitzt, sich setzt oder von dem sie
        aufsteht; sonst None."""
        if fid not in self.sitzt_auf:
            fig, out = self.figuren[fid], []
            offen = (0, fig["sitzt"]) if "sitzt" in fig else None
            for e, bew, ende, phi, weg in self._abschnitte(fid):
                if "auf" in e:
                    offen = (e["ab"], e["auf"])
                elif offen and bew.name == "aufstehen":
                    out.append((offen[0], ende, offen[1]))
                    offen = None
            if offen:
                out.append((offen[0], self.n + 1, offen[1]))
            self.sitzt_auf[fid] = out
        for ab, bis, did in self.sitzt_auf[fid]:
            if ab <= i < bis:
                return did
        return None

    def _grundteile(self, fid):
        """Teile der Figur vor ihrer ersten Bewegung: Ruhe, ihre Haltung, im Sitzen die Sitzbeine."""
        fig = self.figuren[fid]
        t = dict(self.bew["ruhe"].teile(0))
        if "sitzt" in fig:
            t["beine"] = SITZBEINE
        if any(k in fig for k in HALTUNG_FELDER):
            t = haltung_teile(fid, fig, t)
        return t

    def _abschnitte(self, fid):
        """Die Spur einer Figur als Abschnitte (Eintrag, Bewegung, Ende, Drehung,
        Weg bis dorthin). Jede Bewegung beginnt in der Richtung und am Ort, an
        dem die vorige endet: Sie wird um die Differenz ihrer ersten Richtung zur
        Richtung der Figur gedreht, ihr Ort und ihr Vortrieb drehen mit. Die
        erste beginnt in der Richtung „theta“ der Figur."""
        if fid in self._abschn:
            return self._abschn[fid]
        fig = self.figuren[fid]
        theta, weg = fig.get("theta", 0), (0.0, 0.0)
        spur = sorted(fig.get("spur", []), key=lambda e: e["ab"])
        out = []
        stand = self._grundteile(fid)       # Teile am Ende des Abschnitts davor
        haelt = any(k in fig for k in HALTUNG_FELDER) or "sitzt" in fig
        for j, e in enumerate(spur):
            bew = self.bew[e["bewegung"]]
            if isinstance(bew, Haltung):
                bew.beginne(stand, theta)
                haelt = True
            elif haelt:
                # nach einer Haltung beginnt eine Bewegung nur dort, wo ihre erste Pose steht
                erste = bew.teile(0)
                anders = [n for n in ("arm_l", "arm_r", "beine") if erste[n] != stand[n]]
                if anders:
                    was = "sitzt" if stand["beine"] == SITZBEINE else "hält eine Geste oder einen Ausdruck"
                    raise ValueError(
                        f"{fid}: {e['bewegung']} beginnt im "
                        f"{'Sitzen' if erste['beine'] == SITZBEINE else 'ruhigen Stand'}, die Figur {was}; davor "
                        + ("{\"bewegung\": \"aufstehen\"}" if stand["beine"] == SITZBEINE and erste["beine"] != SITZBEINE
                           else "{\"geste\": \"stehen\"}" if erste["beine"] != SITZBEINE
                           else "{\"bewegung\": \"hinsetzen\"}"))
                haelt = False
            ende = e["ab"] + self._dauer("figur", e)
            if j + 1 < len(spur):
                ende = min(ende, spur[j + 1]["ab"])
            phi = (theta - bew.teile(0)["theta"]) % 360
            if "auf" in e:
                # hinsetzen auf einen Stuhl: Sitzfläche und Richtung müssen passen
                ort, soll = self.sitzplatz(fid, e["auf"])
                k = self.figur_mass(fid) / S0
                ist = (fig["ort"][0] + weg[0] * k, fig["ort"][1] + weg[1] * k)
                if theta != soll or math.hypot(ist[0] - ort[0], ist[1] - ort[1]) > 0.15:
                    raise ValueError(
                        f"{fid}: hinsetzen auf {e['auf']}: die Figur ist bei {ist[0]:.2f}, {ist[1]:.2f} in Richtung "
                        f"{theta:g}°, der Sitz liegt bei {ort[0]:.2f}, {ort[1]:.2f} in Richtung {soll}°; ihr Ort ist der "
                        f"Sitz (sie steht bis dahin einen Schritt davor), ihre Richtung die des Stuhls")
            out.append((e, bew, ende, phi, weg))
            t = self._bild_einer_bewegung(bew, ende - e["ab"])
            stand = t
            theta = (t["theta"] + phi) % 360
            o = BW.drehe_ort(t["ort"], phi)
            weg = (weg[0] + o[0], weg[1] + o[1])
        self._abschn[fid] = out
        return out

    @staticmethod
    def _bild_einer_bewegung(bew, j):
        """Teile im Bild j einer Bewegung, mit dem Vortrieb einer Schleife im Ort."""
        if not bew.schleife:
            return bew.teile(min(j, bew.n))
        t = dict(bew.teile(j % bew.n))
        d = B.richtung(t["theta"])[0]
        v = bew.d.get("vortrieb", 0.0) * j / bew.n
        t["ort"] = (t["ort"][0] + d[0] * v, t["ort"][1] + d[1] * v) + tuple(t["ort"][2:])
        return t

    def teile(self, fid, i):
        """Teile der Figur fid in Bild i, oder None, solange sie nicht da ist.
        Der Ort ist der Weg seit dem Anfang, in Bodeneinheiten der Figur."""
        if (fid, i) in self._teile:
            return self._teile[fid, i]
        fig = self.figuren[fid]
        t = None
        if i >= fig.get("sichtbar_ab", 0):
            t = BW.gedreht(self._grundteile(fid), fig.get("theta", 0))
            ab = self._abschnitte(fid)
            if ab and i < ab[0][0]["ab"] and not isinstance(ab[0][1], Haltung):
                # die Figur wartet dort, wo ihre erste Bewegung beginnt (hinsetzen: einen Schritt vor dem Sitz)
                o = BW.drehe_ort(ab[0][1].teile(0)["ort"], ab[0][3])
                t = dict(t, ort=tuple(o[:2]) + tuple(t["ort"][2:]))
            for e, bew, ende, phi, weg in ab:
                if i < e["ab"]:
                    break
                u = self._bild_einer_bewegung(bew, min(i, ende) - e["ab"])
                o = BW.drehe_ort(u["ort"], phi)
                t = dict(u, theta=(u["theta"] + phi) % 360, ort=(weg[0] + o[0], weg[1] + o[1]) + tuple(o[2:]))
        if t is not None and fig.get("aussehen"):
            t = dict(t, aussehen=tuple(fig["aussehen"]))
        if t is not None and fig.get("haelt"):
            t = dict(t, haelt=fig["haelt"])
        if t is not None and "ort" in self.d and t["zeichen_"] and not t["gruen_haken"]:
            # Vor Wand, Fenster und Möbeln liest sich ein Strichzeichen nicht: An einem Ort tragen
            # Haltung und Gesicht den Ausdruck allein, es bleiben das Feld mit dem grünen Häkchen und die
            # Blase, die eine eigene weiße Fläche hat.
            t = dict(t, zeichen_=tuple(z for z in t["zeichen_"] if BL.ist_blase(z)))
        self._teile[fid, i] = t
        return t

    # ── Blasen (FIGUR.md, „Sprech- und Gedankenblasen“) ─────────────────────
    def blasen_laeufe(self, fid):
        """Jede Blase der Figur mit ihrer Zeit: [{name, gruen, ab, steht, geht, weg}]. Sie wächst von ab
        bis steht, geht von geht bis weg zu ihrer Spitze zurück; beides gehört zu der Bewegung, die sie
        bringt oder nimmt. Löst eine Blase eine andere ab, teilen sie sich diese Zeit. In einer Bewegung
        wie staunen kommt sie am Schluss, wenn der Körper schon steht, und wächst in der halben Zeit."""
        halb = WECHSEL_BILDER // 2
        laeufe, offen = [], None

        def auf(t, ab, steht):
            lauf = {"name": _blase(t), "gruen": t["gruen_haken"], "ab": ab, "steht": steht, "geht": self.n, "weg": self.n}
            laeufe.append(lauf)
            return lauf

        def zu(lauf, ab, weg):
            lauf["geht"], lauf["weg"] = ab, weg

        t = self._grundteile(fid)
        if _blase(t):
            da = self.figuren[fid].get("sichtbar_ab", 0)
            offen = auf(t, da, da)
        for e, bew, ende, _, _ in self._abschnitte(fid):
            ab = e["ab"]
            if isinstance(bew, Haltung):
                name = _blase(bew.nach)
                if offen and (name, bew.nach["gruen_haken"]) == (offen["name"], offen["gruen"]):
                    continue
                if offen:
                    zu(offen, ab, ab + (halb if name else WECHSEL_BILDER))
                offen = auf(bew.nach, ab + (halb if offen else 0), ab + WECHSEL_BILDER) if name else None
                continue
            if offen:
                zu(offen, ab, ab + halb)
                offen = None
            for j in range(ende - ab + 1):
                t = self._bild_einer_bewegung(bew, j)
                if offen and _blase(t) != offen["name"]:
                    zu(offen, ab + j, ab + j)
                    offen = None
                if not offen and _blase(t):
                    offen = auf(t, ab + j, max(ab + j, min(ab + j + halb, ende)))
        return laeufe

    def kopf_lage(self, fid, i, z=1.0):
        """Kopf, Hände und Blickseite der Figur in Bild i, in Bildpunkten der Bühne beim Zoom z."""
        fig, t = self.figuren[fid], self.teile(fid, i)
        did = self.sitz(fid, i)
        if did or t["beine"] == SITZBEINE:
            t = self._im_sitz(t, did)
        lage = BW.A.kopf_lage(k=KF * z, **BW.figur_teile(t))
        px, py = ip(*fig["ort"], 0, S0 * z)
        ox, oy = B.iso(*t["ort"], self.figur_mass(fid) * z)
        weg = lambda p: (p[0] + px + ox, p[1] + py + oy)
        return dict(lage, kopf=weg(lage["kopf"]), haende=[weg(p) for p in lage["haende"]])

    def _im_sitz(self, t, did):
        """Der Sitz liegt höher als der Hocker der Vorlage: die Figur hebt sich mit ihrer Hüfte."""
        if t["beine"] == SITZBEINE or (isinstance(t["beine"], dict) and did):
            u = _hueftanteil(t["beine"])
            if self._von_hinten(did):
                # Oberschenkel auf dem Sitz, die Hände im Schoß, sonst hingen sie durch den Sitz;
                # beim Hinsetzen und Aufstehen gleitet beides mit der Hüfte dorthin
                t = dict(t, beine=self._auf_den_sitz(t, SITZBEINE_RUECK, u),
                         arm_l=_im_schoss(t["arm_l"], u), arm_r=_im_schoss(t["arm_r"], u))
                hoch = BW.RUECK_HEBUNG
            else:
                # auch hier hinge die Hand sonst vor Sitz und Stuhlbein (Auftraggeber, 24. 12. 2026)
                t = dict(t, arm_l=_im_schoss(t["arm_l"], u, ARM_SITZ), arm_r=_im_schoss(t["arm_r"], u, ARM_SITZ))
                hoch = SITZ_HEBUNG
            t = dict(t, ort=tuple(t["ort"][:2]) + (t["ort"][2] + hoch * u,))
        return t

    @staticmethod
    def _auf_den_sitz(t, lage, u):
        """Die Beine beim Anteil u auf dem Weg zu einer Lage auf dem Stuhl von hinten."""
        return lage if t["beine"] == SITZBEINE else BW.mische("beine", t["beine"], lage, u, u, False, t["theta"])

    def _von_hinten(self, did):
        """Ist did ein Stuhl, dessen Lehne vor der Person steht, die darauf sitzt?"""
        return did is not None and bool(D.SITZE[self.dinge[did]["ding"]].get("lehne_vorn"))

    def _blase_form(self, fid, lauf, z=1.0):
        """Die ausgewachsene Blase in Bildpunkten der Bühne beim Zoom z, am Platz aus blasen_plan."""
        lage = self.kopf_lage(fid, min(lauf["steht"], self.n - 1), z)
        oben, seite = lauf["platz"]
        return BL.geometrie(lauf["name"], *lage["kopf"], lage["hr"], lage["sx"] * seite, oben, lage["luft"])

    def blasen_plan(self):
        """Alle Blasen der Szene mit ihrem Platz: neben dem Kopf auf der Blickseite, sonst über dem
        Scheitel, sonst auf der anderen Seite. Genommen wird der erste Platz, an dem die Blase in der
        freien Fläche liegt und weder Hand noch Gesicht, keine andere Blase, keine Einblendung und kein
        Fabelwesen trifft; passt keiner, bleibt der erste und „fehler“ nennt den Grund."""
        if self._blasen is not None:
            return self._blasen
        self._blasen = {}
        fertig = []
        for fid in self.figuren:
            self._blasen[fid] = self.blasen_laeufe(fid) if "buehne" in self.d else []
            for lauf in self._blasen[fid]:
                erster = None
                for platz in ((False, 1), (True, 1), (False, -1), (True, -1)):
                    lauf["platz"] = platz
                    lauf["fehler"] = self._blase_fehler(fid, lauf, fertig)
                    erster = erster or (platz, lauf["fehler"])
                    if not lauf["fehler"]:
                        break
                else:
                    lauf["platz"], lauf["fehler"] = erster
                fertig.append((fid, lauf))
        return self._blasen

    def _blase_fehler(self, fid, lauf, fertig):
        geo = self._blase_form(fid, lauf)
        wer = f"Blase „{BL.inhalt(lauf['name'])}“ an Figur {fid}"
        if not BL.frei(geo, self.kopf_lage(fid, min(lauf["steht"], self.n - 1))["haende"]):
            return f"{wer} liegt auf ihrer eigenen Hand"
        form = BL.vereint(geo)
        kasten = form.bounds
        andere = [(f"Blase „{BL.inhalt(l['name'])}“ an Figur {o}", BL.vereint(self._blase_form(o, l)), l["ab"], l["weg"])
                  for o, l in fertig]
        ab, bis = lauf["steht"], min(max(lauf["geht"], lauf["steht"] + 1), self.n)
        for i in sorted({*range(ab, bis, 5), bis - 1}):
            for name, g, von, weg in andere:
                if von <= i < weg and form.intersects(g):
                    return f"Bild {i}: {wer} überdeckt {name}"
            for o in self.figuren:
                if o != fid and self.teile(o, i) is not None:
                    lage = self.kopf_lage(o, i)
                    if not BL.frei(dict(geo, k=lage["hr"] / 15.5), lage["haende"]) or \
                            form.distance(BL.Point(lage["kopf"])) < lage["hr"]:
                        return f"Bild {i}: {wer} verdeckt Gesicht oder Hand von Figur {o}"
            for wid in self.wesen:
                if self.wesen_lage(wid, i) is not None and form.intersects(BL.box(*self.wesen_rahmen(wid, i))):
                    return f"Bild {i}: {wer} verdeckt {self._art(wid)} {wid}"
            z, c, faehrt, _ = self.ansicht(i)
            if faehrt:
                continue
            x0, y0, x1, y1 = im_bild(kasten, z, c)
            if (x1 <= 0 or x0 >= W or y1 <= 0 or y0 >= H) and not self.figur_im_bild(fid, i, z, c):
                continue
            # ein Stichwort wird gelesen und hält den Sicherheitsrand, ein Zeichen allein bleibt wie die Figur im Bild
            rand = RAND if BL.ist_text(lauf["name"]) else UNTEN
            if x0 < rand or x1 > W - rand or y0 < rand or y1 > ZONE - UNTEN:
                return (f"Bild {i}: {wer} liegt außerhalb der freien Fläche ({rand}–{W - rand} × {rand}–{ZONE - UNTEN}): "
                        f"sie reicht von {x0:.0f}, {y0:.0f} bis {x1:.0f}, {y1:.0f}")
            if BL.ist_text(lauf["name"]) and BL.SCHRIFT * self.figur_mass(fid) * z < BLASE_SCHRIFT_AB:
                return (f"Bild {i}: {wer} ist {BL.SCHRIFT * self.figur_mass(fid) * z:.0f} px groß und nicht zu lesen "
                        f"(mindestens {BLASE_SCHRIFT_AB}); eine nähere Stufe oder ein Zeichen statt des Stichworts")
            for eid, x in self.einblendungen.items():
                k = self.einblendung_kasten(eid) if x["ab"] <= i < self.einblendung_bis(eid) else None
                if k and _ueberdeckt(k, (x0, y0, x1, y1)):
                    return f"Bild {i}: {wer} und Einblendung {eid} überdecken sich"
        return None

    def blasen_ebene(self, i):
        """Die Blasen in Bild i, über allem auf der Bühne; Einblendungen liegen darüber."""
        z, c, _, _ = self.ansicht(i)
        svg = ""
        for fid, laeufe in self.blasen_plan().items():
            for x in laeufe:
                if not x["ab"] <= i < x["weg"] or self.teile(fid, i) is None:
                    continue
                e = 1.0
                if i < x["steht"]:
                    e = HAUS((i - x["ab"]) / (x["steht"] - x["ab"]))
                elif i >= x["geht"]:
                    e = 1 - HAUS((i - x["geht"]) / (x["weg"] - x["geht"]))
                if e < 0.1:             # kleiner wäre sie nur ein Fleck aus Strich
                    continue
                svg += BL.zeichne_geometrie(self._blase_form(fid, x, z), f, B.INK, B.FL, B.SIG, B.UMRISS * strich_faktor(z),
                                            x["gruen"], e, lambda name: zeichen_svg(name, ZEICHEN["raster"]))
        return f'<g transform="translate({f(ANKER[0] - z * c[0])} {f(ANKER[1] - z * c[1])})">{svg}</g>' if svg else ""

    def effekt_zeit(self):
        """(von, bis): Solange ein Effekt das Bild der Szene hält, regt sich darin nichts (EFFEKTE.md)."""
        return None if self.effekt is None or "ab" not in self.effekt else (self.effekt["ab"], EF.bis(self))

    def lebendig(self, fid, i):
        """Teile der Figur mit Regung im Stand: Lidschlag, mit „regung“ auch ein Nicken (regeln.json,
        figur_im_stand). Keine Bewegung im Sinne von VIDEO.md Abschnitt 6: nur, wo die Figur sonst
        stillsteht, wie die Regung der Wesen."""
        t = self.teile(fid, i)
        if t is None or not self.__dict__.get("regung_an", True):
            return t
        ruhe = self.effekt_zeit()
        if ruhe and ruhe[0] <= i < ruhe[1]:
            return t

        def steht(j):
            return self.teile(fid, min(max(j, 0), self.n - 1)) == t

        r = REGELN["figur_im_stand"]
        if not (steht(i - r["abstand"]) and steht(i + r["abstand"])):
            return t
        k = list(self.figuren).index(fid)
        t = dict(t)
        for takt, erst in r["lidschlag"]["takte"]:
            if erst <= (i + r["lidschlag"]["versatz"] * k) % takt < erst + r["lidschlag"]["bilder"]:
                t["augen"], t["augen_r"] = "zu", None
        art = self.figuren[fid].get("regung")
        if art is not None:
            n = r["nicken"][art]
            p = (i + r["nicken"]["erst"] + r["nicken"]["versatz"] * k) % n["takt"]
            a = i - p
            if p < n["bilder"] and a >= 0 and a + n["bilder"] < self.n and not (
                    ruhe and a < ruhe[1] and a + n["bilder"] > ruhe[0]) and all(
                    self.teile(fid, j) == self.teile(fid, i) for j in (a, a + n["bilder"])):
                t["neigung"] = t.get("neigung", 0) + n["grad"] * math.sin(math.pi * p / n["bilder"])
        return t

    def figur_regung_kaesten(self):
        """Wo Figuren im Stand blinzeln oder nicken, wie regung_kaesten der Wesen: für die Prüfung
        fertiger Videos."""
        aus = []
        for fid in self.figuren:
            lauf = []
            for i in range(self.n + 1):
                if i < self.n and self.lebendig(fid, i) != self.teile(fid, i):
                    lauf.append(i)
                    continue
                if lauf:
                    ks = []
                    for j in lauf:
                        x0, y0, x1, y1 = self.figur_rahmen(fid, j)
                        rand = max(x1 - x0, y1 - y0) / 8
                        ks.append(im_bild((x0 - rand, y0 - rand, x1 + rand, y1 + rand), *self.ansicht(j)[:2]))
                    kasten = [max(0, min(k[0] for k in ks)), max(0, min(k[1] for k in ks)),
                              min(W, max(k[2] for k in ks)), min(H, max(k[3] for k in ks))]
                    aus.append({"wer": fid, "art": "stand", "von": lauf[0], "bis": lauf[-1] + 1,
                                "kasten": [round(v) for v in kasten]})
                lauf = []
        return aus

    def figur_mass(self, fid):
        """Maß der Figur; ein Kind ist kleiner und macht kleinere Schritte."""
        return KF * AU.skala(self.figuren[fid].get("aussehen", ()))

    def fussort(self, fid, i):
        """Wo die Figur in Bild i auf der Bühne steht, in Bühneneinheiten (r, l)."""
        r, l = self.figuren[fid]["ort"]
        t = self.teile(fid, i) or self.teile(fid, self.n - 1)
        k = self.figur_mass(fid)
        return r + t["ort"][0] * k / S0, l + t["ort"][1] * k / S0

    # ── Dinge ──────────────────────────────────────────────────────────────
    def ding_werte(self, did, i):
        """Werte des Dings did in Bild i und ob es gerade wechselt; None ohne Zustände."""
        x = self.dinge[did]
        if "zustand" not in x and not x.get("spur"):
            return None, False
        dz = D.ZUSTAENDE["dinge"][x["ding"]]
        werte = D.zustand_werte(x["ding"], x.get("zustand", dz["grund"]))
        wechselt = False
        for e in sorted(x.get("spur", []), key=lambda e: e["ab"]):
            if i < e["ab"]:
                break
            ziel = D.zustand_werte(x["ding"], e["zustand"])
            u = (i - e["ab"]) / WECHSEL_BILDER
            if u >= 1:
                werte = ziel
            else:
                werte = D.zwischen_werte(werte, ziel, WECHSEL_KURVE(u))
                wechselt = ziel != werte
        return werte, wechselt

    def ding_zustaende(self, did):
        """Alle Werte, die das Ding in der Szene annimmt (für den Bildausschnitt)."""
        x = self.dinge[did]
        if "zustand" not in x and not x.get("spur"):
            return [None]
        dz = D.ZUSTAENDE["dinge"][x["ding"]]
        namen = [x.get("zustand", dz["grund"])] + [e["zustand"] for e in x.get("spur", [])]
        return [D.zustand_werte(x["ding"], n) for n in namen]

    def ding_umriss(self, did, i, z, c):
        """Umriss des Dings did in Bild i (Zoom z, Blickpunkt c): Hülle seiner gezeichneten Linien
        und Flächen im Bild, so breit wie sein Strich nach außen."""
        x = self.dinge[did]
        werte = self.ding_werte(did, i)[0]
        schluessel = (x["ding"], json.dumps(werte, sort_keys=True), _links(x))
        if schluessel not in self._umrisse:
            svg = _ding(x["ding"], S0, werte, spiegel=_links(x))[0]
            self._umrisse[schluessel] = _huelle(_umrisspunkte(svg))
        px, py = ip(*x["ort"], S0)
        return [(ANKER[0] + z * (px + a - c[0]), ANKER[1] + z * (py + b - c[1])) for a, b in self._umrisse[schluessel]]

    def figur_im_bild(self, fid, i, z, c):
        """Steht die Figur in Bild i (Zoom z, Blickpunkt c) wenigstens teilweise im Bild?"""
        x0, y0, x1, y1 = im_bild(self.figur_rahmen(fid, i), z, c)
        return x1 > 0 and x0 < W and y1 > 0 and y0 < ZONE

    def figur_rahmen(self, fid, i):
        """Rahmen der Figur in Bild i in Bildpunkten der Totale, mit Platz für Arme und Zeichen."""
        fig = self.figuren[fid]
        t = self.teile(fid, i) or self.teile(fid, self.n - 1)
        x, y = ip(*fig["ort"], 0, S0)
        k = self.figur_mass(fid)
        ox, oy = B.iso(*t["ort"], k)
        x0, y0, x1, y1 = B.ausmass(k, "stehend", t["theta"])
        if fig.get("aussehen"):               # Haar, Hut und Umhang stehen über
            seitlich, oben = AU.ueberstand(tuple(fig["aussehen"]))
            x0, y0, x1 = min(x0, -seitlich * k), y0 - oben * k, max(x1, seitlich * k)
        if fig.get("haelt"):                  # ein Karton steht bis zu 46 Bildpunkte vor
            u = BW.A.HA.HALTEN[fig["haelt"]].get("vor", 0) * k
            x0, x1 = min(x0, -u), max(x1, u)
        return x + ox + x0 - 8, y + oy + y0 - 16, x + ox + x1 + 8, y + oy + y1

    # ── Fabelwesen ─────────────────────────────────────────────────────────
    def _pruefe_tier(self, x):
        """Ein Tier aus build-tiere.py: {id, tier, ort, spur?, von?, blick?}."""
        tid = x.get("id")
        namen = ", ".join(k for k, _, _ in TI.TIERE)
        if x.get("tier") not in {k for k, _, _ in TI.TIERE}:
            raise ValueError(f"{tid}: unbekanntes Tier „{x.get('tier')}“ ({namen}; scripts/build-tiere.py)")
        for k in x:
            if k not in ("id", "tier", "ort", "spur", "von", "blick", "fassung", "ansicht", "groesse", "miene", "traegt") and not k.startswith("_"):
                raise ValueError(f"{tid}: unbekanntes Feld „{k}“")
        if "blick" in x and x["blick"] not in BLICKE:
            raise ValueError(f"{tid}: blick ist rechts oder links")
        if "blick" in x and "fassung" in x:
            raise ValueError(f"{tid}: Eine Fassung steht in einer Ansicht („ansicht“: 90 rechts, −90 links, "
                             f"±45 schräg), nicht mit „blick“")
        g = x.get("groesse", 1)
        if isinstance(g, bool) or not isinstance(g, (int, float)) or not 0.5 <= g <= 1:
            raise ValueError(f"{tid}: groesse ist eine Zahl von 0.5 bis 1 (TIERE.md, neben Menschen und Möbeln)")
        if "groesse" in x and "fassung" in x:
            raise ValueError(f"{tid}: groesse gibt es nur ohne „fassung“")
        if "miene" in x and x["miene"] not in TI.MIENEN:
            raise ValueError(f"{tid}: miene ist {', '.join(TI.MIENEN)} (TIERE.md, Miene)")
        if "traegt" in x and (x["tier"] != "hund" or x["traegt"] not in TI.LASTEN):
            raise ValueError(f"{tid}: traegt gibt es nur beim Hund: {', '.join(TI.LASTEN)} (TIERE.md, Miene)")
        if "fassung" in x and ("miene" in x or "traegt" in x):
            raise ValueError(f"{tid}: miene und traegt gibt es nur ohne „fassung“")
        x["_tier"] = tuple((k, x[k]) for k in ("miene", "traegt") if k in x)
        x["_key"], x["_blick"] = TIER + x["tier"], x.get("blick", "rechts")
        self._pruefe_von(tid, x)

    def _art(self, wid):
        return "Tier" if wid in self.tiere else "Fabelwesen"

    def _pruefe_wesen(self):
        for wid, x in self.wesen.items():
            if wid in self.figuren or wid in self.dinge:
                raise ValueError(f"{wid}: Kennung doppelt (Figur, Ding, Fabelwesen und Tier haben eigene Kennungen)")
            if wid in self.tiere:
                self._pruefe_ort_und_spur(wid, x)
                continue
            if x.get("wesen") not in WESEN or x["wesen"].startswith(TIER):
                raise ValueError(f"{wid}: unbekanntes Fabelwesen „{x.get('wesen')}“ (scripts/build-wesen.py)")
            x["_key"], x["_blick"] = x["wesen"], "rechts"
            for k in x:
                if k not in ("id", "wesen", "ort", "spur", "von", "fassung", "ansicht") and not k.startswith("_"):
                    raise ValueError(f"{wid}: unbekanntes Feld „{k}“")
            self._pruefe_von(wid, x)
            self._pruefe_ort_und_spur(wid, x)

    def _pruefe_von(self, wid, x):
        """„von“: unten (aus dem Boden, die Vorgabe) oder oben, nur wer fliegt oder hängt; nie von
        der Seite (entschieden am 18. 12. 2026). Der Yeti tritt hart auf, ohne „von“."""
        key, von = x["_key"], x.get("von")
        if von is None:
            return
        oben = ", ".join(WESEN[k][0] for k in WS.OBEN) + "; Tiere: " + \
            ", ".join(WESEN[TIER + k][0] for k in TI.OBEN)
        if von in ("links", "rechts"):
            raise ValueError(f"{wid}: Wesen und Tiere kommen nicht von der Seite, sondern aus dem Boden "
                             f"(entschieden am 18. 12. 2026); wo es passt, von oben („von“: „oben“; {oben})")
        if von not in ("unten", "oben"):
            raise ValueError(f"{wid}: „von“ ist unten (aus dem Boden, Vorgabe) oder oben")
        if WS.AUFTRITT.get(key) == "hart":
            raise ValueError(f"{wid}: {WESEN[key][0]} steht mit einem Schnitt da, ohne „von“")
        if von == "oben" and not kommt_von_oben(key):
            raise ValueError(f"{wid}: {WESEN[key][0]} kommt aus dem Boden; von oben kommt nur, wer fliegt "
                             f"oder hängt ({oben})")

    def _pruefe_ort_und_spur(self, wid, x):
        key = x["_key"]
        if not isinstance(x.get("ort"), list) or len(x["ort"]) not in (2, 3):
            raise ValueError(f"{wid}: ort ist [r, l] oder [r, l, z]")
        if "fassung" in x or "ansicht" in x:
            self._pruefe_fassung(wid, x)
            return
        art = auftritt(key, x.get("von"))
        schritte = [e.get("schritt") for e in x.get("spur", [])]
        for e in x.get("spur", []):
            if e.get("schritt") not in WESEN_SCHRITTE:
                raise ValueError(f"{wid}: Schritt ist {', '.join(WESEN_SCHRITTE)}")
            if "ab" not in e and "wort" not in e:
                raise ValueError(f"{wid}: {e['schritt']} braucht ab oder wort")
            e["_hart"] = art == "hart" and e["schritt"] in ("auftritt", "abgang")
        if len(set(schritte)) != len(schritte):
            raise ValueError(f"{wid}: jeder Schritt höchstens einmal")
        if "gruen" in schritte and not WESEN[key][2]:
            raise ValueError(f"{wid}: {WESEN[key][0]} hat keine grüne Stelle")
        if "gesicht" in schritte and key.startswith(TIER) and x.get("miene", "offen") == "offen":
            raise ValueError(f"{wid}: Der Schritt gesicht führt ein Tier in seine Miene; „miene“ fehlt oder ist „offen“ "
                             f"(TIERE.md, Miene)")
        if "gesicht" in schritte and key in WS.OHNE_GESICHT:
            raise ValueError(f"{wid}: {WESEN[key][0]} hat keinen Wechsel des Gesichts "
                             f"(scripts/build-wesen.py, OHNE_GESICHT)")

    # ── Fassungen (WESEN.md, TIERE.md, Abschnitt Bewegung in Szenen; entschieden am 18. 12. 2026) ──
    @staticmethod
    def _pruefe_ansicht(wid, name, gs, a):
        if a not in GE.ANSICHTEN:
            raise ValueError(f"{wid}: ansicht ist {', '.join(map(str, GE.ANSICHTEN))} (Grad: 0 von vorn, 90 im Profil "
                             f"nach rechts, negativ gespiegelt; es gibt keine Rückansicht)")
        if gs.ohne_vorn and abs(a) < gs.ohne_vorn:
            raise ValueError(f"{wid}: {name} hat keine Vorderansicht; ansicht ±{gs.ohne_vorn} oder ±90")

    @staticmethod
    def _gehrichtung(dr, dl):
        """Ansicht, in der eine Fassung von [r, l] um (dr, dl) geht, oder None."""
        eps = 1e-9
        if abs(dr + dl) < eps and abs(dr) > eps:
            return 90 if dr > 0 else -90
        if abs(dl) < eps and dr > eps:
            return 45
        if abs(dr) < eps and dl > eps:
            return -45
        return None

    def _pruefe_fassung(self, wid, x):
        """Eine Fassung auf ihrem Gerüst: Stil, Ansicht, Spur. Jeder Weg geht in Blickrichtung, die
        Länge eines Wegs gibt seine Bilder nach der Gangart (scripts/wesen/gang.py)."""
        key = x["_key"]
        name = WESEN[key][0]
        if "fassung" not in x:
            raise ValueError(f"{wid}: „ansicht“ nur mit „fassung“; ohne Fassung steht die Vorlage, wie sie gezeichnet ist")
        stile = GE.stile(key)
        if not stile:
            raise ValueError(f"{wid}: {name} hat keine Fassung (project/assets/wesen/fassungen.json); ohne „fassung“ "
                             f"steht es als Vorlage")
        if x["fassung"] not in stile:
            raise ValueError(f"{wid}: {name} hat keine Fassung „{x['fassung']}“, nur {', '.join(stile)}")
        gs = x["_gestalt"] = GE.gestalt(key, x["fassung"])
        ans = x.get("ansicht", gs.vorgabe)
        self._pruefe_ansicht(wid, name, gs, ans)
        x["_ansicht"] = ans
        art = auftritt(key, x.get("von"))
        spur = x.get("spur", [])
        r, l = x["ort"][:2]
        for n, e in enumerate(spur):
            s = e.get("schritt")
            if s in ("gesicht", "gruen"):
                raise ValueError(f"{wid}: Eine Fassung hat keinen Schritt {s}: " + (
                    "sie bewegt sich mit ihrer Handlung („handlung“)" if s == "gesicht" else
                    "sie bleibt ohne Grün; das Grün steht als Zeichen am Wesen (Einblendung „zeichen“ mit „an“ "
                    "und „gruen“) oder liegt auf dem Ding, um das es geht (entschieden am 18. 12. 2026)"))
            if s not in FASSUNG_SCHRITTE:
                raise ValueError(f"{wid}: Schritt einer Fassung ist {', '.join(FASSUNG_SCHRITTE)}")
            if "ab" not in e and "wort" not in e:
                raise ValueError(f"{wid}: {s} braucht ab oder wort")
            for k in e:
                if k not in ("schritt", "ab", "wort", *FASSUNG_FELDER.get(s, ())) and not k.startswith("_"):
                    raise ValueError(f"{wid}: {s} kennt kein Feld „{k}“")
            for k in FASSUNG_FELDER.get(s, ()):
                if k not in e:
                    raise ValueError(f"{wid}: {s} braucht „{k}“")
            if s == "auftritt" and n:
                raise ValueError(f"{wid}: der Auftritt ist der erste Schritt")
            if s == "abgang" and n != len(spur) - 1:
                raise ValueError(f"{wid}: der Abgang ist der letzte Schritt")
            e["_hart"] = art == "hart" and s in ("auftritt", "abgang")
            if s == "handlung":
                e["_bilder"] = gs.handlung_bilder
            elif s == "drehen":
                neu = e["ansicht"]
                self._pruefe_ansicht(wid, name, gs, neu)
                if neu == ans:
                    raise ValueError(f"{wid}: dreht sich in die Ansicht {neu}°, in der es schon steht")
                if gs.ohne_vorn and (neu > 0) != (ans > 0):
                    raise ValueError(f"{wid}: {name} hat keine Vorderansicht und dreht sich nicht durch sie "
                                     f"hindurch; es bleibt auf seiner Seite (±{gs.ohne_vorn} bis ±90)")
                e["_von"], e["_bilder"] = ans, GE.DREHEN
                ans = neu
            elif s == "gehen":
                grund = gs.geht_nicht()
                if grund:
                    raise ValueError(f"{wid}: {name} {grund}")
                nach = e["nach"]
                if not (isinstance(nach, list) and len(nach) == 2
                        and all(isinstance(v, (int, float)) and not isinstance(v, bool) for v in nach)):
                    raise ValueError(f"{wid}: gehen nach [r, l]")
                dr, dl = nach[0] - r, nach[1] - l
                richtung = self._gehrichtung(dr, dl)
                weg = f"von [{r:g}, {l:g}] nach [{nach[0]:g}, {nach[1]:g}]"
                if richtung is None:
                    raise ValueError(f"{wid}: geht {weg}; eine Fassung geht wie die Figur nur seitlich (r und l "
                                     f"gleich weit gegenläufig) oder schräg nach vorn (allein r oder allein l "
                                     f"wächst), nie auf den Betrachter zu oder von ihm weg")
                if richtung != ans:
                    raise ValueError(f"{wid}: geht {weg}, {GEHEN[richtung]}, steht aber in Ansicht {ans}°; "
                                     f"vorher drehen ({{\"schritt\": \"drehen\", \"ansicht\": {richtung}}})")
                laenge = abs(dr) * 96 / KF if abs(richtung) == 90 else max(abs(dr), abs(dl)) * 48 * math.sqrt(2) / KF
                e["_gang"] = gs.gehen(laenge)
                e["_richtung"], e["_bilder"] = richtung, len(e["_gang"])
                r, l = nach

    def _pruefe_folge(self):
        """Die Schritte einer Fassung stehen in der Folge der Zeit (Ort und Ansicht gehen von Schritt zu Schritt)."""
        for wid, x in self.wesen.items():
            if "_gestalt" not in x:
                continue
            ab = [e["ab"] for e in x.get("spur", [])]
            for n in range(1, len(ab)):
                if ab[n] < ab[n - 1]:
                    raise ValueError(f"{wid}: Schritt {n} ({x['spur'][n]['schritt']}) beginnt in Bild {ab[n]}, vor "
                                     f"Schritt {n - 1} (Bild {ab[n - 1]}); die Schritte einer Fassung stehen in der "
                                     f"Folge der Zeit")

    def fassung_ablauf(self, wid):
        """Bild für Bild, wie eine Fassung steht und sich bewegt: None, solange sie nicht da ist, sonst
        (schritt, u, ansicht, r, l, werte): schritt läuft gerade (None im Stand), u (0 … 1) ist der Lauf
        eines Auftritts oder Abgangs, ansicht der Winkel, r, l der Ort der Füße, werte die Kanäle der
        Gelenke ohne das Leben im Stand (Handlung, Gang und was danach bleibt)."""
        ablauf = self.__dict__.setdefault("_ablauf", {})
        if wid in ablauf:
            return ablauf[wid]
        x = self.wesen[wid]
        gs = x["_gestalt"]
        n = self.n
        out = [None] * n
        th = x["_ansicht"]
        r, l = x["ort"][:2]
        basis = dict(gs.ruhe("start"))
        spur = x.get("spur", [])
        da = not (spur and spur[0]["schritt"] == "auftritt")
        t = 0

        def setze(i, wert):
            if 0 <= i < n:
                out[i] = wert

        for e in spur:
            if da:
                for i in range(t, min(e["ab"], n)):
                    out[i] = (None, 1.0, th, r, l, dict(basis))
            s, ab = e["schritt"], e["ab"]
            if s in ("auftritt", "abgang"):
                if not e["_hart"]:
                    for j in range(WECHSEL_BILDER):
                        setze(ab + j, (s, HAUS(j / WECHSEL_BILDER), th, r, l, dict(basis)))
                da, t = s == "auftritt", ab + (0 if e["_hart"] else WECHSEL_BILDER)
            elif s == "handlung":
                for j in range(e["_bilder"]):
                    setze(ab + j, (s, 1.0, th, r, l, {**basis, **GE.H.kanaele(gs.spur, j)}))
                basis.update(gs.nach_handlung)
                t = ab + e["_bilder"]
            elif s == "drehen":
                for j in range(GE.DREHEN):
                    setze(ab + j, (s, 1.0, GE.dreh_winkel(e["_von"], e["ansicht"], j), r, l, dict(basis)))
                th, t = e["ansicht"], ab + GE.DREHEN
            elif s == "gehen":
                quer = abs(e["_richtung"]) == 90
                for j, (w, ds) in enumerate(e["_gang"]):
                    d = ds * KF / 96 if quer else ds * KF * math.sqrt(0.5) / 48
                    if e["_richtung"] == 90:
                        r, l = r + d, l - d
                    elif e["_richtung"] == -90:
                        r, l = r - d, l + d
                    elif e["_richtung"] == 45:
                        r += d
                    else:
                        l += d
                    setze(ab + j, (s, 1.0, th, r, l, {**basis, **w}))
                r, l = e["nach"]
                basis.update(gs.ruhe("ziel"))
                basis.update({k: v for k, v in e["_gang"][-1][0].items() if k in gs.g.halten})
                t = ab + e["_bilder"]
        if da:
            for i in range(t, n):
                out[i] = (None, 1.0, th, r, l, dict(basis))
        ablauf[wid] = out
        return out

    def fassung_leben(self, wid):
        """(versatz, loop): Bild, ab dem der Loop der Fassung zählt, und die Bilder, in denen er läuft.
        Der Loop (Regung, Blinzeln, Blick zur Seite; leben.py) läuft nur im Stand, jede seiner Regungen
        ganz und mit REGUNG_RAND Bildern Abstand zu den eigenen Schritten; Atem und Blicke je Gruppe
        (Hydra, Chamäleon) laufen immer."""
        leben = self.__dict__.setdefault("_leben", {})
        if wid in leben:
            return leben[wid]
        abl = self.fassung_ablauf(wid)
        gs = self.wesen[wid]["_gestalt"]
        stand = [i for i in range(self.n) if abl[i] is not None and abl[i][0] is None]
        frei = {i for i in stand
                if all(0 <= j < self.n and abl[j] is not None and abl[j][0] is None
                       for j in range(i - REGUNG_RAND, i + REGUNG_RAND + 1))}
        versatz = (stand[0] if stand else 0) + REGUNG_RAND + REGUNG_ERST + REGUNG_VERSATZ * list(self.wesen).index(wid)
        loop, lauf = set(), []
        for i in range(self.n + 1):
            if i < self.n and not gs.ruhig(i, versatz):
                lauf.append(i)
                continue
            if lauf and all(j in frei for j in lauf):
                loop.update(lauf)
            lauf = []
        leben[wid] = (versatz, loop)
        return leben[wid]

    def fassung_pose(self, wid, i):
        """Haltung der Fassung in Bild i (POSE des Gerüsts)."""
        schritt, _, _, _, _, werte = self.fassung_ablauf(wid)[i]
        gs = self.wesen[wid]["_gestalt"]
        if not self.__dict__.get("regung_an", True):
            # ohne das Leben im Stand (Prüfung des Standbilds am Ende): nur Handlung, Gang und was bleibt
            return GE.H.pose(werte)
        if schritt in ("handlung", "drehen", "gehen"):
            return gs.pose_bewegt(werte, i)
        versatz, loop = self.fassung_leben(wid)
        return gs.pose_stand(werte, i, versatz, i in loop)

    def fassung_ort(self, wid, i):
        """(r, l, z) der Füße einer Fassung in Bild i; ist sie nicht da, der Ort, an dem sie zuletzt oder
        zuerst steht."""
        abl = self.fassung_ablauf(wid)
        z = self.wesen[wid]["ort"][2] if len(self.wesen[wid]["ort"]) == 3 else 0
        da = [j for j in range(self.n) if abl[j] is not None]
        if abl[i] is None and da:
            i = max([j for j in da if j <= i] or [da[0]])
        if abl[i] is None:
            return (*self.wesen[wid]["ort"][:2], z)
        return abl[i][3], abl[i][4], z

    def fassung_box(self, wid, i):
        """Rahmen der Zeichnung in Bild i in Einheiten der Vorlage (Füße auf 0, 0)."""
        abl = self.fassung_ablauf(wid)
        if abl[i] is None:
            da = [j for j in range(self.n) if abl[j] is not None]
            if not da:
                gs = self.wesen[wid]["_gestalt"]
                return gs.zeichne(self.wesen[wid]["_ansicht"], gs.leben.immer(0))[1]
            i = max([j for j in da if j <= i] or [da[0]])
        return self.wesen[wid]["_gestalt"].zeichne(abl[i][2], self.fassung_pose(wid, i))[1]

    def _wesen_spur(self, wid):
        return {e["schritt"]: e for e in self.wesen[wid].get("spur", [])}

    def wesen_lage(self, wid, i):
        """Wie das Wesen in Bild i steht: None, solange es nicht da ist oder nachdem es gegangen
        ist, sonst (schritt, u, gruen, gesicht): schritt ist der Auftritt oder Abgang, der gerade
        läuft, mit u (0 … 1 nach der Hauskurve), oder None, wenn es steht; gruen (0 … 1) sagt, wie
        weit das Grün gewachsen ist; gesicht (0 … 1) ist die Zeit im Wechsel des Gesichts, ohne
        Wechsel 1. Ohne Auftritt steht es ab dem ersten Bild da.
        Eine Fassung gibt statt gesicht ihren Zustand ohne das Leben im Stand (Ansicht, Ort, Gelenke):
        Er ändert sich nur, wo sie sich bewegt; gruen ist immer 0."""
        if "_gestalt" in self.wesen[wid]:
            a = self.fassung_ablauf(wid)[i]
            if a is None:
                return None
            schritt, u, th, r, l, werte = a
            zustand = (round(th, 3), round(r, 5), round(l, 5),
                       tuple(sorted((k, round(v, 5)) for k, v in werte.items() if abs(v) > 1e-9)))
            return (schritt if schritt in ("auftritt", "abgang") else None), u, 0.0, zustand
        sp = self._wesen_spur(wid)
        a, g, b, m = sp.get("auftritt"), sp.get("gruen"), sp.get("abgang"), sp.get("gesicht")
        lauf = lambda e: HAUS(min(max((i - e["ab"]) / WECHSEL_BILDER, 0.0), 1.0))
        if a and i < a["ab"]:
            return None
        if b and i >= b["ab"] + (0 if b["_hart"] else WECHSEL_BILDER):
            return None
        gruen = lauf(g) if g and i >= g["ab"] else 0.0
        gesicht = min(max((i - m["ab"]) / WECHSEL_BILDER, 0.0), 1.0) if m else 1.0
        if a and not a["_hart"] and i < a["ab"] + WECHSEL_BILDER:
            return "auftritt", lauf(a), gruen, gesicht
        if b and not b["_hart"] and i >= b["ab"]:
            return "abgang", lauf(b), gruen, gesicht
        return None, 1.0, gruen, gesicht

    def regung_plan(self, wid):
        """(Stöße, Blinzeln): Bilder, in denen ein Stoß der Regung beginnt und in denen die Augen
        zugehen. Nur im Stand, mit REGUNG_RAND Bildern Abstand zu den eigenen Bewegungen."""
        plaene = self.__dict__.setdefault("_regung", {})
        if wid in plaene:
            return plaene[wid]
        r = regung_von(self.wesen[wid]["_key"])
        stand = [i for i in range(self.n) if (lage := self.wesen_lage(wid, i)) is not None and lage[0] is None]
        if not stand:
            plaene[wid] = ([], [])
            return plaene[wid]
        s0, s1 = stand[0] + REGUNG_RAND, stand[-1] + 1 - REGUNG_RAND
        gesperrt = [(e["ab"] - REGUNG_RAND, e["ab"] + WECHSEL_BILDER + REGUNG_RAND)
                    for e in self.wesen[wid].get("spur", []) if e["schritt"] in ("gesicht", "gruen")]
        if self.effekt is not None:
            von, bis_ = self.effekt_zeit()
            gesperrt.append((von - REGUNG_RAND, bis_ + REGUNG_RAND))
        versatz = REGUNG_VERSATZ * list(self.wesen).index(wid)

        def lege(erst, laenge, takt):
            ab, t = [], s0 + erst
            while takt and t + laenge <= s1:
                im_weg = [g1 for g0, g1 in gesperrt if t < g1 and t + laenge > g0]
                if im_weg:
                    t = max(im_weg)
                    continue
                ab.append(t)
                t += takt
            return ab
        plaene[wid] = (lege(REGUNG_ERST + versatz, WS.stoss_bilder(r), r["zyklus"]),
                       lege(r["blinzeln"] // 2 + versatz, WS.ZU_BILDER, r["blinzeln"]))
        return plaene[wid]

    def wesen_regung(self, wid, i):
        """Ausschlag der Teile und Blinzeln des Wesens in Bild i ({"a": …, "zu": …}) oder None."""
        if not self.__dict__.get("regung_an", True):
            return None
        stoesse, zu = self.regung_plan(wid)
        r = regung_von(self.wesen[wid]["_key"])
        a = next((WS.ausschlag(r, i - t, HAUS) for t in stoesse if t <= i < t + WS.stoss_bilder(r)), {})
        a = {n: v for n, v in a.items() if v}
        auf = any(t <= i < t + WS.ZU_BILDER for t in zu)
        return {"a": a, "zu": auf} if a or auf else None

    def regung_kaesten(self):
        """Wo sich Wesen und Tiere im Stand regen: je Stoß und je Blinzeln Bilder von … bis
        (ausschließlich) und der Kasten im Bild, den die Regung höchstens überstreicht (Rahmen
        des Wesens und ein Viertel seiner Größe ringsum). Für die Prüfung fertiger Videos."""
        aus = []
        for wid in self.wesen:
            if "_gestalt" in self.wesen[wid]:
                aus += self._leben_kaesten(wid)
                continue
            stoesse, zu = self.regung_plan(wid)
            r = regung_von(self.wesen[wid]["_key"])
            x0, y0, x1, y1 = self.wesen_rahmen(wid)
            rand = max(x1 - x0, y1 - y0) / 4
            for art, ab, n in [("stoss", t, WS.stoss_bilder(r)) for t in stoesse] + \
                              [("blinzeln", t, WS.ZU_BILDER) for t in zu]:
                ks = [im_bild((x0 - rand, y0 - rand, x1 + rand, y1 + rand), *self.ansicht(i)[:2])
                      for i in range(ab, ab + n)]
                kasten = [max(0, min(k[0] for k in ks)), max(0, min(k[1] for k in ks)),
                          min(W, max(k[2] for k in ks)), min(ZONE, max(k[3] for k in ks))]
                aus.append({"wer": wid, "art": art, "von": ab, "bis": ab + n, "kasten": [round(v) for v in kasten]})
        return sorted(aus, key=lambda x: (x["von"], x["wer"]))

    def _leben_kaesten(self, wid):
        """Eine Fassung lebt im Stand in jedem Bild (Atem, Blicke, Loop; leben.py): ein Kasten je Lauf
        von Bildern, in denen sie da ist und sich nicht bewegt (Stand, auch der Stand einer Handlung),
        mit ihrem Rahmen und einem Viertel seiner Größe ringsum, wie die Regung im Stand."""
        laeufe, lauf, vorher = [], [], None
        for i in range(self.n + 1):
            lage = self.wesen_lage(wid, i) if i < self.n else None
            steht = lage is not None and lage[0] is None
            if steht and lauf and lage == vorher:
                lauf.append(i)
            else:
                if len(lauf) > 1:
                    laeufe.append(lauf)
                lauf = [i] if steht else []
            vorher = lage
        aus = []
        for lauf in laeufe:
            ks = []
            for i in lauf:
                x0, y0, x1, y1 = self.wesen_rahmen(wid, i)
                rand = max(x1 - x0, y1 - y0) / 4
                ks.append(im_bild((x0 - rand, y0 - rand, x1 + rand, y1 + rand), *self.ansicht(i)[:2]))
            kasten = [max(0, min(k[0] for k in ks)), max(0, min(k[1] for k in ks)),
                      min(W, max(k[2] for k in ks)), min(ZONE, max(k[3] for k in ks))]
            aus.append({"wer": wid, "art": "leben", "von": lauf[0], "bis": lauf[-1] + 1,
                        "kasten": [round(v) for v in kasten]})
        return aus

    def wesen_rahmen(self, wid, i=None):
        """Rahmen des stehenden Wesens in Bildpunkten der Totale; eine Fassung in Bild i (ohne i über
        alle Bilder, in denen sie da ist)."""
        x = self.wesen[wid]
        if "_gestalt" in x:
            if i is None:
                rs = [self.wesen_rahmen(wid, j) for j in range(self.n) if self.fassung_ablauf(wid)[j] is not None]
                rs = rs or [self.wesen_rahmen(wid, 0)]
                return min(r[0] for r in rs), min(r[1] for r in rs), max(r[2] for r in rs), max(r[3] for r in rs)
            x0, y0, x1, y1 = self.fassung_box(wid, i)
            px, py = ip(*self.fassung_ort(wid, i), S0)
            return px + x0 * KF - 4, py + y0 * KF - 4, px + x1 * KF + 4, py + y1 * KF + 4
        _, (x0, y0, x1, y1), _ = _wesen(x["_key"], KF * x.get("groesse", 1), spiegel=x["_blick"] == "links", tier=x.get("_tier", ()))
        px, py = ip(*x["ort"][:2], x["ort"][2] if len(x["ort"]) == 3 else 0, S0)
        return px + x0 - 4, py + y0 - 4, px + x1 + 4, py + y1 + 4

    def oeffnung(self, wid, i=None):
        """Öffnung, durch die das Wesen aus dem Boden steigt: die Strecke auf der Bühne (r, l) unter
        seinen Füßen, so breit wie das Wesen im Bild. Waagerecht im Bild heißt auf der Bühne: r
        wächst, l fällt, je Bildpunkt um 1 / (48 · S0). Eine Fassung in Bild i, wo sie dann steht."""
        x = self.wesen[wid]
        if "_gestalt" in x:
            x0, _, x1, _ = self.fassung_box(wid, i or 0)
            r, l, _ = self.fassung_ort(wid, i or 0)
            return [(r + v * KF / (48 * S0), l - v * KF / (48 * S0)) for v in (x0, x1)]
        _, (x0, _, x1, _), _ = _wesen(x["_key"], KF * x.get("groesse", 1), spiegel=x["_blick"] == "links", tier=x.get("_tier", ()))
        r, l = x["ort"][:2]
        return [(r + v / (48 * S0), l - v / (48 * S0)) for v in (x0, x1)]

    def figur_fuesse(self, fid, i):
        """Strecke unter den Füßen der Figur in Bild i auf der Bühne (r, l), wie bei oeffnung."""
        fr, fl = self.fussort(fid, i)
        t = self.teile(fid, i) or self.teile(fid, self.n - 1)
        x0, _, x1, _ = B.ausmass(self.figur_mass(fid), "stehend", t["theta"])
        return [(fr + v / (48 * S0), fl - v / (48 * S0)) for v in (x0, x1)]

    def ding_flaeche(self, did):
        """Grundfläche des Dings auf der Bühne (r0, l0, r1, l1), über alle seine Zustände."""
        x = self.dinge[did]
        da = max(_ding(x["ding"], S0, w, spiegel=_links(x))[1][0] for w in self.ding_zustaende(did))
        db = max(_ding(x["ding"], S0, w, spiegel=_links(x))[1][1] for w in self.ding_zustaende(did))
        r, l = x["ort"][:2]
        return r, l, r + da, l + db

    def ueber_kante(self):
        """Dinge, die auf einem anderen stehen und über seine Kante ragen: [(oben, unten, Maß)].
        Unten liegt, was auf dem Boden steht und mindestens die Hälfte der Grundfläche trägt."""
        flaeche = {did: self.ding_flaeche(did) for did in self.dinge}
        hoehe = {did: (x["ort"][2] if len(x["ort"]) > 2 else 0) for did, x in self.dinge.items()}
        aus = []
        for did, (r0, l0, r1, l1) in flaeche.items():
            if hoehe[did] <= 0:
                continue
            traegt = []
            for e, (a0, b0, a1, b1) in flaeche.items():
                gemeinsam = max(0, min(r1, a1) - max(r0, a0)) * max(0, min(l1, b1) - max(l0, b0))
                if hoehe[e] <= 0 and gemeinsam >= 0.5 * (r1 - r0) * (l1 - l0):
                    traegt.append((gemeinsam, e, max(a0 - r0, b0 - l0, r1 - a1, l1 - b1)))
            if traegt and max(traegt)[2] > KANTE_FREI:
                aus.append((did, max(traegt)[1], max(traegt)[2]))
        return aus

    def wesen_im_bild(self, wid, i, z, c):
        """Steht das Wesen in Bild i (Zoom z, Blickpunkt c) wenigstens teilweise im Bild?"""
        if self.wesen_lage(wid, i) is None:
            return False
        x0, y0, x1, y1 = im_bild(self.wesen_rahmen(wid, i), z, c)
        return x1 > 0 and x0 < W and y1 > 0 and y0 < ZONE

    def _wesen_zeichnen(self, wid, i, s, z, ox, oy):
        """(tiefe, svg) des Wesens in Bild i oder None. Boden: steigt an seinen Füßen aus der
        Bühne auf und ist darunter beschnitten; oben: kommt senkrecht vom oberen Bildrand und
        geht dorthin; hart: steht da oder ist weg. Das Grün wächst als Kreis aus der Mitte seiner
        Fläche, die Kanten bleiben stehen; das Gesicht wechselt, wie build-wesen.py es zeichnet
        (mit_gesicht; WESEN.md, Abschnitt Bewegung)."""
        lage = self.wesen_lage(wid, i)
        if lage is None:
            return None
        schritt, u, gruen, gesicht = lage
        x = self.wesen[wid]
        key, k = x["_key"], KF * z * x.get("groesse", 1)
        sp = x["_blick"] == "links"
        zz = x["ort"][2] if len(x["ort"]) == 3 else 0
        if "_gestalt" in x:
            # Fassung: in ihrer Ansicht und Haltung, am Ort ihrer Füße in diesem Bild, ohne Grün
            _, _, th, r, l, _ = self.fassung_ablauf(wid)[i]
            weiss, (x0, y0, x1, y1) = _gestalt(x["_gestalt"], th, self.fassung_pose(wid, i), k)
            weiss = re.sub(r'(\sid="|url\(#)(g\d+)', rf"\g<1>@@ids@@-{wid}-\g<2>", weiss)
            px, py = ip(r, l, zz, s)
            gruen, wo = 0.0, (r, l)
        else:
            px, py = ip(*x["ort"][:2], zz, s)
            regung = self.wesen_regung(wid, i)
            weiss, (x0, y0, x1, y1), _ = _wesen(key, k, spiegel=sp, t=gesicht, regung=regung, tier=x.get("_tier", ()))
            wo = x["ort"][:2]
        art = auftritt(key, x.get("von"))
        rest = 1 - u if schritt == "auftritt" else u if schritt == "abgang" else 0.0
        dy = 0.0
        clip = ""
        if art == "boden" and rest:
            dy = rest * ((y1 - y0) + 2 * WS.UMRISS)
            unten = py + y1 + WS.UMRISS
            clip = (f'<clipPath id="@@ids@@-{wid}-boden"><rect x="{f(px + x0 - 20)}" y="{f(unten - 1e4)}" '
                    f'width="{f(x1 - x0 + 40)}" height="1e4"/></clipPath>')
        elif art == "oben" and rest:
            dy = -rest * (oy + py + y1 + 2 * WS.UMRISS)
        bild = weiss
        if gruen >= 1:
            bild = _wesen(key, k, True, sp, gesicht, regung, x.get("_tier", ()))[0]
        elif gruen > 0:
            g_svg, _, (cx, cy, r) = _wesen(key, k, True, sp, gesicht, tier=x.get("_tier", ()))
            bild += (f'<clipPath id="@@ids@@-{wid}-gruen"><circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r * gruen)}"/>'
                     f'</clipPath><g clip-path="url(#@@ids@@-{wid}-gruen)">{g_svg}</g>')
        svg = f'<g transform="translate({f(px)} {f(py + dy)})">{bild}</g>'
        if clip:
            svg = f'{clip}<g clip-path="url(#@@ids@@-{wid}-boden)">{svg}</g>'
        r, l = wo
        return r + l + (0.5 if zz else 0), svg

    # ── Ort (ORTE.md) ──────────────────────────────────────────────────────
    def _ort_vorbereiten(self):
        """Lädt den Ort: Platte, Stimmung, Dinge des Orts mit Zustand und Spur aus der Szene."""
        d = self.d
        if "ort" not in d:
            if "stimmung" in d or "ohne" in d:
                raise ValueError("„stimmung“ und „ohne“ gibt es nur mit „ort“ (ORTE.md)")
            if "licht" in d or "schalter" in d:
                raise ValueError("„licht“ und „schalter“ gibt es nur in einem Raum (ORTE.md, Licht an und aus)")
            return None
        key = d["ort"]
        if key not in O.ORTE:
            raise ValueError(f"unbekannter Ort „{key}“ ({', '.join(O.ORTE)}; project/orte/orte.json)")
        o = O.ORTE[key]
        st = d.get("stimmung", "tag")
        if st not in O.STIMMUNGEN:
            raise ValueError(f"unbekannte Stimmung „{st}“ ({', '.join(O.STIMMUNGEN)})")
        if st not in O.stimmungen(o):
            raise ValueError(f"Stimmung „{st}“ gibt es nur in Räumen, {key} liegt draußen (ORTE.md)")
        if ("licht" in d or "schalter" in d) and o["art"] != "raum":
            raise ValueError(f"„licht“ und „schalter“ gibt es nur in Räumen, {key} liegt draußen (ORTE.md)")
        if d.get("schalter", True) is not True:
            raise ValueError("schalter: true zeigt den Lichtschalter des Orts, sonst entfällt das Feld")
        if "licht" in d:
            if st == "dunkel":
                raise ValueError("licht: Die Stimmung der Szene ist das Licht an, aus ist „dunkel“; "
                                 "eine Szene, die dunkel beginnt, schaltet in Bild 0 aus")
            if not isinstance(d["licht"], list) or not d["licht"]:
                raise ValueError("licht: eine Liste von Wechseln [{licht: aus | an, ab | wort}]")
            for n, e in enumerate(d["licht"]):
                fremd = set(e) - {"licht", "ab", "wort", "klang"}
                if fremd:
                    raise ValueError(f"licht: Wechsel {n}: unbekanntes Feld „{sorted(fremd)[0]}“")
                if e.get("licht") != ("aus" if n % 2 == 0 else "an"):
                    raise ValueError(f"licht: Wechsel {n} schaltet {'aus' if n % 2 == 0 else 'an'}; "
                                     f"der erste schaltet aus, dann wechseln sie sich ab")
        platte = {"platte": list(o["platte"]), "hoehe": O.hoehe(o)}
        if "buehne" in d and d["buehne"] != platte:
            raise ValueError(f"Ort {key} hat die Platte {o['platte']} (Höhe {O.hoehe(o):g}); „buehne“ entfällt oder nennt sie")
        d["buehne"] = platte
        eigene = {x["id"]: x for x in o.get("dinge", [])}
        ohne = d.get("ohne", [])
        for k in ohne:
            if k not in eigene:
                raise ValueError(f"ohne: {k} ist kein Ding des Orts {key} ({', '.join(eigene)})")
        dinge = {k: dict(x) for k, x in eigene.items() if k not in ohne}
        weitere = []
        for x in d.get("dinge", []):
            if x["id"] in eigene:
                if "ding" in x or "ort" in x:
                    raise ValueError(f"{x['id']}: Ding des Orts {key}; ohne „ding“ und „ort“ gibt die Szene "
                                     f"ihm nur Zustand und Spur, ein eigenes Ding braucht eine andere Kennung")
                if x["id"] in ohne:
                    raise ValueError(f"{x['id']}: steht unter „ohne“")
                fremd = set(x) - {"id", "zustand", "spur"}
                if fremd:
                    raise ValueError(f"{x['id']}: unbekanntes Feld „{sorted(fremd)[0]}“ für ein Ding des Orts")
                dinge[x["id"]].update(x)
            else:
                weitere.append(x)
        d["dinge"] = list(dinge.values()) + weitere
        return {"key": key, "o": o, "stimmung": st}

    def boden_kante(self, p):
        """Abstand eines Punkts (r, l) zur nächsten Kante des Bodens, positiv auf dem Boden:
        ohne Ort die Platte, mit Ort ohne Wände und Rinne, mit dem Steg."""
        if self.ort:
            return max([O.boden_kante(self.ort["o"], p)] + [min(p[0] - r0, r1 - p[0], p[1] - l0, l1 - p[1])
                                                            for r0, l0, r1, l1 in self.bruecken()])
        a, b = self.d["buehne"]["platte"]
        return min(p[0], a - p[0], p[1], b - p[1])

    def bruecken(self):
        """Dinge der Szene, auf denen man geht wie auf dem Boden (D.BEGEHBAR): die Brücke. Ob sie
        gerade eine Lücke hat, entscheidet die Szene; geprüft wird nur der Grundriss."""
        return [self.ding_flaeche(did) for did, x in self.dinge.items()
                if x["ding"] in D.BEGEHBAR and x["ort"][2] == 0]

    # ── Rahmen der Motive ──────────────────────────────────────────────────
    def rahmen(self, motiv, von, bis):
        """Rahmen eines Motivs über die Bilder von … bis, in Bildpunkten der Totale."""
        if motiv == "buehne":
            a, b = self.d["buehne"]["platte"]
            h = self.d["buehne"]["hoehe"]
            xs = [ip(r, l, 0, S0)[0] for r, l in ((0, 0), (a, 0), (0, b), (a, b))]
            y0 = ip(0, 0, 0, S0)[1]
            if self.ort:
                y0 = min(y0, O.oberkante(self.ort["o"], self.ort["stimmung"], S0))
            return min(xs), y0, max(xs), ip(a, b, -h, S0)[1]
        if motiv in self.wesen:
            if "_gestalt" in self.wesen[motiv]:
                rs = [self.wesen_rahmen(motiv, i) for i in range(von, min(bis, self.n))
                      if self.fassung_ablauf(motiv)[i] is not None]
                if rs:
                    return min(r[0] for r in rs), min(r[1] for r in rs), max(r[2] for r in rs), max(r[3] for r in rs)
            return self.wesen_rahmen(motiv)
        if motiv in self.figuren:
            rs = [self.figur_rahmen(motiv, i) for i in range(von, bis, 2)]
            return min(r[0] for r in rs), min(r[1] for r in rs), max(r[2] for r in rs), max(r[3] for r in rs)
        x = self.dinge[motiv]
        rs = [_ding_rahmen(x["ding"], w, _links(x)) for w in self.ding_zustaende(motiv)]
        x0, y0 = min(r[0] for r in rs), min(r[1] for r in rs)
        x1, y1 = max(r[2] for r in rs), max(r[3] for r in rs)
        px, py = ip(*x["ort"], S0)
        return px + x0, py + y0, px + x1, py + y1

    def _einstellung(self, k, bis):
        z = STUFEN[k["stufe"]]
        v = k.get("versatz", [0, 0])
        if not (isinstance(v, list) and len(v) == 2 and all(isinstance(q, (int, float)) and not isinstance(q, bool) for q in v)):
            raise ValueError(f"Einstellung ab Bild {k['bild']}: versatz ist [x, y] in Bildpunkten "
                             f"(x nach rechts, y nach unten)")
        if not k["motive"]:
            # Szene ohne Bühne: das Bild ist die Fläche, Bildpunkte der Einblendungen gelten direkt
            return {"bild": k["bild"], "stufe": k["stufe"], "motive": [], "fahrt": 0, "zoom": z,
                    "blick": ANKER, "rahmen": (RAND, RAND, W - RAND, ZONE - UNTEN)}
        rs = [self.rahmen(m, k["bild"], bis) for m in k["motive"]]
        x0, y0 = min(r[0] for r in rs), min(r[1] for r in rs)
        x1, y1 = max(r[2] for r in rs), max(r[3] for r in rs)
        return {"bild": k["bild"], "stufe": k["stufe"], "motive": k["motive"], "fahrt": k.get("fahrt", 0),
                "zoom": z, "blick": ((x0 + x1) / 2 - (v[0] + self.schub) / z,
                                     (y0 + y1) / 2 - v[1] / z), "rahmen": (x0, y0, x1, y1)}

    # ── Kamera ─────────────────────────────────────────────────────────────
    def ansicht(self, i):
        """(zoom, blickpunkt, fährt, Einstellung) in Bild i."""
        es = self.einstellungen
        j = max(n for n, e in enumerate(es) if e["bild"] <= i)
        e = es[j]
        if j == 0 or not e["fahrt"] or i >= e["bild"] + e["fahrt"]:
            return e["zoom"], e["blick"], False, e
        v = es[j - 1]
        u = (i - e["bild"]) / e["fahrt"]
        z, c = fahrt(v["zoom"], v["blick"], e["zoom"], e["blick"], HAUS(u))
        return z, c, True, e

    # ── Einblendungen ──────────────────────────────────────────────────────
    def einblendung_ort(self, eid):
        """(x, y, anker) im Bild 1920 × 1080: „ort“ ist die linke obere Ecke, bei einem Schritt
        die Mitte der Oberkante seiner Zahl, bei einer Linie ihr Anfang; „an“ setzt die
        Bezeichnung mittig über das Ding, so wie die Kamera es zeigt, wenn sie erscheint."""
        x = self.einblendungen[eid]
        if "ort" in x:
            return x["ort"][0], x["ort"][1], "oben-mitte" if x["art"] == "schritt" else "oben-links"
        z, c, _, _ = self.ansicht(x["ab"])
        x0, y0, x1, _ = im_bild(self.rahmen(x["an"], x["ab"], x["ab"] + 1), z, c)
        if x["an"] in self.figuren:
            y0 += self._kopf_frei(x["an"], x["ab"], self.einblendung_bis(eid)) * z
        return round((x0 + x1) / 2), round(y0 - EINBLENDUNG_ABSTAND), "unten-mitte"

    def _kopf_frei(self, fid, von, bis):
        """Bildpunkte der Totale zwischen dem Rahmen der Figur und ihrem Kopf, solange eine Bezeichnung
        an ihr steht: Der Rahmen hält 16 für ein Zeichen frei und rechnet im Stehen. Ohne Zeichen
        bleiben 8, wer sitzt, ist um die Hebung der Sitzbeine kleiner. Mit Zeichen bleibt der Platz."""
        ts = [t for t in (self.teile(fid, i) for i in range(von, min(bis, self.n))) if t]
        if not ts or any(t["zeichen_"] for t in ts):
            return 0
        sitz = -HUEFT_WEG * self.figur_mass(fid) if all(t["beine"] == SITZBEINE for t in ts) else 0
        return 8 + sitz

    def marker_start(self, x):
        """Bild, ab dem der Marker einer Einblendung wächst, oder None."""
        if x["art"] in GRAFIK:
            ms = self.marker_schritt(x)
            if ms == KEIN:
                return None
            if ms is not None:
                return x["schritte"][ms]["ab"] + WECHSEL_BILDER + MARKER_PAUSE
            gruppe = x["art"] in WAECHST and None in self.einblendung_teile(x).values()
            return x["ab"] + (WECHSEL_BILDER + MARKER_PAUSE if gruppe else 0) + WECHSEL_BILDER + MARKER_PAUSE
        if _hat_marker(x):
            return x["ab"] + WECHSEL_BILDER + MARKER_PAUSE
        return None

    def marker_ab(self):
        """Bilder, ab denen ein Marker einer Einblendung wächst und grün ist."""
        ms = [m for m in (self.marker_start(x) for x in self.einblendungen.values()) if m is not None]
        if self.karte is not None and "marker_ab" in self.karte_aus():
            ms.append(self.karte_aus()["marker_ab"])
        return ms

    def einblendung_bewegt(self, eid):
        """Bilder, in denen sich die Einblendung bewegt: Erscheinen, Schritte, Wachsen, Marker."""
        bs = set()
        for von, bis, _ in self.abschnitte(self.einblendungen[eid]):
            bs |= set(range(von + 1, bis + 1))
        if "_geht" in self.einblendungen[eid]:
            g = self.einblendungen[eid]["_geht"]["ab"]
            bs |= set(range(g + 1, g + WECHSEL_BILDER + 1))
        return bs

    def einblendung_bis(self, eid):
        g = self.einblendungen[eid].get("_geht")
        return g["ab"] + WECHSEL_BILDER if g else self.n

    def einblendung_rahmen(self, eid):
        """(x0, y0, x1, y1) einer Tabelle oder eines Balkenbilds mit Schatten."""
        x = self.einblendungen[eid]
        if x["art"] in FORMEN:
            b, h = F.mass(x)
        elif x["art"] == "tabelle":
            _, b, h = tabelle_mass(x["tabelle"])
        elif x["art"] == "balken":
            _, b, h = balken_mass(x)
        else:
            m = stapel_mass(x) if x["art"] == "stapelbalken" else diagramm_mass(x)
            b, h = m["breite"], m["hoehe"]
        return x["ort"][0], x["ort"][1], x["ort"][0] + b + BLATT["schatten"], x["ort"][1] + h + BLATT["schatten"]

    def einblendung_kasten(self, eid):
        """(x0, y0, x1, y1) einer Einblendung, wie der Film sie zeichnet: Feld, Blatt mit Schatten,
        Zeile oder Schrittzahl mit Bezeichnung, mit dem Überstand eines Markers; None für eine Linie."""
        x = self.einblendungen[eid]
        if x["art"] in GRAFIK:
            return self.einblendung_rahmen(eid)
        ueber = 0
        if x["art"] == "bezeichnung":
            b = breite_bezeichnung(x["text"], BEZEICHNUNG["schrift"]) + 2 * (BEZEICHNUNG["polster"] + BEZEICHNUNG["kante"])
            h = EINBLENDUNG["hoehe_bezeichnung"]
        elif x["art"] == "karte":
            b, h, _ = karte_mass(x)
        elif x["art"] == "zeile":
            zahl = ZEILE["zahl"] + ZEILE["abstand_zahl"] if "nummer" in x else 0
            b = zahl + breite_anzeige(x["text"], ZEILE["schrift"])
            h = max(ZEILE["schrift"] * ZEILE["zeile"], ZEILE["zahl"] if zahl else 0)
            ueber = UEBERSTAND if "*" in x["text"] else 0
        elif x["art"] == "schritt":
            text = x.get("text", "")
            b = max(SCHRITT["zahl"], breite_bezeichnung(text, SCHRITT["schrift"]))
            h = SCHRITT["zahl"] + (SCHRITT["abstand"] + SCHRITT["schrift"] * SCHRITT["zeile"] if text else 0)
            ueber = UEBERSTAND if "*" in text else 0
        elif x["art"] == "zeichen":
            b = h = x.get("groesse", ZEICHEN["groesse"])
        else:
            return None
        px, py, anker = self.einblendung_ort(eid)
        x0 = px - b / 2 if anker in ("unten-mitte", "oben-mitte") else px
        y0 = py - h if anker == "unten-mitte" else py
        return x0 - ueber, y0, x0 + b + ueber, y0 + h

    # ── Zeichnen ───────────────────────────────────────────────────────────
    def motive_gruen(self, i):
        """Motive, die in Bild i das Grün tragen dürfen: während einer Fahrt die
        der vorigen Einstellung, sonst die der geltenden."""
        _, _, faehrt, e = self.ansicht(i)
        if faehrt:
            return self.einstellungen[self.einstellungen.index(e) - 1]["motive"]
        return e["motive"]

    def raster_zoom(self, i):
        """Zoom, für den das Punktraster in Bild i gilt. Steht die Kamera, ist es
        ihr Zoom. In einer Fahrt wächst und schrumpft das Raster mit der Fläche,
        damit es nicht über sie gleitet, und verdichtet sich in Oktaven: Bezug
        ist der kleinere Zoom der Fahrt mal der größten Zweierpotenz, die der
        Zoom erreicht hat. So liegt der Abstand immer zwischen 6 und 12 px; beim
        Hineinfahren kommen am Halt Punkte dazu, beim Herausfahren fallen sie mit
        dem ersten Bild weg. Die Punkte, die bleiben, liegen fest auf der Fläche."""
        z, _, faehrt, e = self.ansicht(i)
        if not faehrt:
            return z
        v = self.einstellungen[self.einstellungen.index(e) - 1]
        zmin = min(v["zoom"], e["zoom"])
        return zmin * 2 ** math.floor(math.log2(z / zmin) + 1e-9)

    def welt(self, i):
        alt, D.SK_FUELLUNG = D.SK_FUELLUNG, S0 * self.raster_zoom(i)
        try:
            return self.striche_wachsen(self._welt(i), self.ansicht(i)[0]) + self.blasen_ebene(i)
        finally:
            D.SK_FUELLUNG = alt

    def striche_wachsen(self, svg, z):
        """Näher heran werden alle Striche der Bühne gemeinsam kräftiger (regeln.json, strich_nah):
        Figuren, Dinge, Wesen, Tiere und Orte im selben Verhältnis. Röhren und Umrisse aus einem
        schwarzen und einem weißen Strich auf demselben Pfad behalten ihr Inneres, nur ihr Rand wächst."""
        mal = strich_faktor(z)
        weiss, schwarz = {}, set()
        strich = re.compile(r'<(\w+)(\s[^>]*?stroke-width="([\d.]+)"[^>]*)>')
        for m in strich.finditer(svg):
            d, farbe = _attr(m.group(2), "d"), _attr(m.group(2), "stroke")
            if d and farbe == B.FL:
                weiss[d] = float(m.group(3))
            elif d and farbe == B.INK:
                schwarz.add(d)
        paare = schwarz & set(weiss)

        def element(m):
            attr, w = m.group(2), float(m.group(3))
            d, farbe = _attr(attr, "d"), _attr(attr, "stroke")
            nenn = float(_attr(attr, "data-strich") or w)
            if farbe != B.FL and not (farbe == B.INK and _attr(attr, "fill") == B.INK):
                if nenn < GLIED_AB and nenn not in STRICHE:
                    self.fremde_striche.add(nenn)
            if d in paare and farbe in (B.INK, B.FL):
                neu = w if farbe == B.FL else w + max(w - weiss[d], 0) * (mal - 1)
            elif nenn < GLIED_AB:
                neu = w * mal
            else:
                neu = w
            return m.group(0) if neu == w else m.group(0).replace(
                f'stroke-width="{m.group(3)}"', f'stroke-width="{f(neu)}"', 1)

        return strich.sub(element, svg)

    kennungen = False       # für die Spezialeffekte (EFFEKTE.md): jedes Ding und jede Figur trägt ihre Kennung

    def _mit_kennung(self, wer, svg):
        return f'<g data-id="{wer}">{svg}</g>' if self.kennungen else svg

    def _welt(self, i):
        z, c, _, e = self.ansicht(i)
        gruen = self.motive_gruen(i)
        s = S0 * z
        ox, oy = ANKER[0] - z * c[0], ANKER[1] - z * c[1]
        teile = []
        if "buehne" not in self.d:
            return ""
        a, b = self.d["buehne"]["platte"]
        h = self.d["buehne"]["hoehe"]
        if self.ort:
            # Ort (ORTE.md): Platte, Boden, Wände oder Kulisse und Stimmung hinter allem,
            # der Steg in der Tiefe zwischen Dingen und Figuren
            wind = None
            if self.leben_an() and self.leben_plan()["boeen"]:
                def wind(x, y):
                    return self.wind(self._wind_u(x / s), i, zufall(x / s, y / s))
            teile.append((-1e9, O.hinten(self.ort["o"], self.stimmung(i), h, s, self.d.get("schalter", False),
                                         wind)))
            teile += O.davor(self.ort["o"], s)
        else:
            alt, D.SK = D.SK, s
            try:
                # Deckfläche in Papier wie der Boden der Orte (entschieden am 21. 12. 2026)
                pl = D.quader(0, 0, -h, a, b, h, oben=D.PAPIER, schmal=False)
            finally:
                D.SK = alt
            for r in range(1, a):
                for l in range(1, b):
                    x, y = ip(r, l, 0, s)
                    pl += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(D.PUNKT_R)}" fill="{B.INK}"/>'
            teile.append((-1e9, pl))
        sichtbar = [fid for fid in self.figuren
                    if self.teile(fid, i) is not None and self.figur_im_bild(fid, i, z, c)]
        besetzt = {self.sitz(fid, i): fid for fid in sichtbar if self.sitz(fid, i)}
        tiefen = {}
        for did, x in self.dinge.items():
            werte, _ = self.ding_werte(did, i)
            werte = self.leben_werte(did, i, werte)
            svg, (da, db), _ = _ding(x["ding"], s, werte, did in gruen, _links(x))
            r, l, zz = x["ort"]
            px, py = ip(r, l, zz, s)
            # ein Bau an der hinteren Kante (ORTE.md, „hinten“) liegt hinter allem, was vor ihm steht
            # was flach liegt oder begehbar ist (D.FLACH), liegt unter jeder Figur darauf
            tiefe = -1e8 if x.get("hinten") else r + da / 2 + l + db / 2 + (0.5 if zz else 0)
            if x["ding"] in D.FLACH:
                tiefe = r + l
            tiefen[did] = tiefe
            if did in besetzt and (D.SITZE[x["ding"]].get("lehne_vorn") or D.SITZE[x["ding"]].get("geteilt")):
                # wer sitzt, liegt zwischen Sitz und Lehne
                for teil, vor in (("sitz", 0.0), ("lehne", 2e-6)):
                    svg = D.ding_teil(x["ding"], teil, s, _links(x))[0]
                    teile.append((tiefe + vor, self._mit_kennung(did, f'<g transform="translate({f(px)} {f(py)})">{svg}</g>')))
                continue
            teile.append((tiefe, self._mit_kennung(did, f'<g transform="translate({f(px)} {f(py)})">{svg}</g>')))
        for fid in sichtbar:
            fig = self.figuren[fid]
            t = self.lebendig(fid, i)
            r, l = fig["ort"]
            px, py = ip(r, l, 0, s)
            fr, fl = self.fussort(fid, i)
            did = self.sitz(fid, i)
            tiefe = self._tiefe_im_sitz(did, tiefen) if did else fr + fl
            roh, t = t, self._im_sitz(t, did)
            if _blase(t):                    # Blasen liegen über allem (blasen_ebene)
                t = dict(t, zeichen_=tuple(x for x in t["zeichen_"] if not BL.ist_blase(x)))
            bild = self._mit_kennung(fid, f'<g transform="translate({f(px)} {f(py)})">{BW.zeichne(t, KF * z)}</g>')
            if self._von_hinten(did):
                # von hinten gesehen verdeckt der Sitz die Unterschenkel: Die ganze Figur liegt hinter ihm,
                # Körper und Oberschenkel, eine geschlossene Kontur, liegen auf ihm. Wer sich setzt oder
                # aufsteht, steht bis zur halben Höhe noch vor dem Stuhl, also ganz hinter dem Sitz.
                u = _hueftanteil(roh["beine"])
                if u >= 0.5:                 # Zeichen und Häkchen trägt nur, was auf dem Sitz liegt
                    unten = BW.zeichne(dict(t, zeichen_=(), gruen_haken=False), KF * z)
                    bild = self._mit_kennung(fid, f'<g transform="translate({f(px)} {f(py)})">{unten}</g>')
                teile.append((tiefen[did] - 1e-6, bild))
                if u < 0.5:
                    continue
                oben = BW.beine_dict(SITZBEINE_OBEN, t["theta"])
                oben["hebung"] = HUEFT_WEG * u
                for seite in ("links", "rechts"):
                    oben[seite] = [(oben[seite][0][0], 0, 26 + HUEFT_WEG * u)] + oben[seite][1:]
                oben = dict(t, beine=oben)
                bild = self._mit_kennung(fid, f'<g transform="translate({f(px)} {f(py)})">{BW.zeichne(oben, KF * z)}</g>')
            teile.append((tiefe, bild))
        for wid in self.wesen:
            w = self._wesen_zeichnen(wid, i, s, z, ox, oy)
            if w:
                teile.append((w[0], self._mit_kennung(wid, w[1])))
        inhalt = "".join(t for _, t in sorted(teile, key=lambda x: x[0]))
        return f'<g transform="translate({f(ox)} {f(oy)})">{inhalt}</g>'

    def bild(self, i, ids="b"):
        """Ein ganzes Bild 1920 × 1080; im geteilten Bild mit Trennlinie und zweiter Hälfte."""
        eigen = self._bild(i, ids)
        if self.zweite is None or i <= self.teil["ab"]:
            return eigen
        ab = self.teil["ab"]
        linie = HAUS(min((i - ab) / WECHSEL_BILDER, 1))
        offen = HAUS(min(max((i - ab - TEILUNG_OEFFNET) / WECHSEL_BILDER, 0), 1))
        x0, x1 = self.zweite.feld
        # ohne Regung gerechnet (Prüfung des Standbilds) ruht auch die zweite Hälfte; danach lebt sie wieder
        self.zweite.regung_an = self.__dict__.get("regung_an", True)
        try:
            zweite = (f'<clipPath id="{ids}-teil"><rect x="{x0}" width="{x1 - x0}" height="{f(H * offen)}"/></clipPath>'
                      f'<g clip-path="url(#{ids}-teil)">{self.zweite.bild(i, ids + "z")}</g>') if offen > 0 else ""
        finally:
            self.zweite.regung_an = True
        hoch = H if self.ort or self.zweite.ort else ZONE
        return (f'{eigen}{zweite}<rect x="{TEILUNG_LINIE[0]}" width="{TEILUNG["linie"]}" '
                f'height="{f(hoch * linie)}" fill="{B.INK}"/>')

    def alle_bilder(self):
        """Alle Bilder der Szene, einmal gezeichnet: Die Prüfung misst dieselben, die danach in die Datei gehen."""
        if "_alle_bilder" not in self.__dict__:
            self._alle_bilder = [self.bild(i) for i in range(self.n)]
        return self._alle_bilder

    def _bild(self, i, ids="b"):
        """Die eigene Bühne als ganzes Bild: Papier, Welt bis zur Untertitelkante."""
        w = D.RASTER * self.ansicht(i)[0] / self.raster_zoom(i)
        welt = self.welt(i)
        # lichtes Raster (Teppich, ORTE.md): doppelter Abstand, jeder zweite Punkt des Punktrasters
        muster = [("raster", w)] + ([("licht", 2 * w)] if "url(#nz-licht)" in welt else [])
        raster = "<defs>" + "".join(
            f'<pattern id="{ids}-{name}" x="{f(-v / 2)}" y="{f(-v / 2)}" width="{f(v)}" '
            f'height="{f(v)}" patternUnits="userSpaceOnUse"><rect width="{f(v)}" height="{f(v)}" fill="{B.FL}"/>'
            f'<circle cx="{f(v / 2)}" cy="{f(v / 2)}" r="{D.PUNKT_R}" fill="{B.INK}"/></pattern>'
            for name, v in muster) + AU.muster_defs(welt, ids, w / D.RASTER) + "</defs>"
        welt = (welt.replace("url(#nz-raster)", f"url(#{ids}-raster)")
                .replace("url(#nz-licht)", f"url(#{ids}-licht)").replace("url(#nz-au-", f"url(#{ids}-au-").replace("@@ids@@", ids))
        return (f'{raster}<clipPath id="{ids}-frei"><rect width="{W}" height="{H if self.ort else ZONE}"/></clipPath>'
                f'<rect width="{W}" height="{H}" fill="{B.PAPIER}"/><g clip-path="url(#{ids}-frei)">{welt}</g>')


def _einblendung_aus(sz, eid, x):
    """Eine Einblendung, wie der Film sie zeichnet: Ort und Takt; bei Tabelle und Balkenbild
    dazu Spaltenbreiten, Balkenlängen und das Bild, ab dem jeder Teil erscheint oder wächst."""
    aus = dict(zip(("x", "y", "anker"), sz.einblendung_ort(eid)), id=eid, art=x["art"], ab=x["ab"],
               **({"geht_ab": x["_geht"]["ab"]} if "_geht" in x else {}))
    if x["art"] == "tabelle":
        t = x["tabelle"]
        n = range(len(t["spalten"]))
        aus["tabelle"] = {"spalten": t["spalten"], "zeilen": t["zeilen"], "luecken": t.get("luecken", []),
                          "breiten": tabelle_mass(t)[0],
                          "kopf_ab": [sz.teil_ab(x, ("kopf", c)) for c in n],
                          "zellen_ab": [[sz.teil_ab(x, ("zelle", r, c)) for c in n] for r in range(len(t["zeilen"]))]}
    elif x["art"] == "balken":
        aus["balken"] = [{"text": text, "wert": w, "zahl": zahl(w), "laenge": l, "ab": sz.teil_ab(x, ("balken", i))}
                         for i, ((text, w), l) in enumerate(zip(x["balken"], balken_mass(x)[0]))]
        if "marker" in x:
            aus["marker"] = x["marker"]
    elif x["art"] == "stapelbalken":
        m, st = stapel_mass(x), x["stapelbalken"]
        aus["stapelbalken"] = {
            "abschnitte": [{"text": t, "breiten": [b[j] for b in m["breiten"]], "reihen": [r[j] for r in m["reihen"]],
                            "zahlen": m["zahlen"][j], "gestrichelt": j in st.get("gestrichelt", []),
                            "ab": sz.teil_ab(x, ("abschnitt", j))} for j, (t, _) in enumerate(st["abschnitte"])],
            "wechsel_ab": [s["ab"] for s in x.get("schritte", []) if "wechsel" in s],
            "zeile": m["zeile"], "breite": m["breite"], "hoehe": m["hoehe"]}
        if "marker" in x:
            aus["marker"] = x["marker"]
    elif x["art"] == "liniendiagramm":
        m, d = diagramm_mass(x), x["liniendiagramm"]
        n = len(d["linien"][0][1])
        linien = []
        for li, (t, _) in enumerate(d["linien"]):
            sch = [{"bis": s.get("bis", n - 1), "ab": s["ab"]} for s in x.get("schritte", []) if s["linie"] == li]
            linien.append({"text": t, "punkte": m["punkte"][li], "ende_y": m["ende"][li],
                           "schritte": sch or [{"bis": n - 1, "ab": sz.teil_ab(x, ("linie", li))}]})
        aus["liniendiagramm"] = {"feld": m["feld"], "linien": linien, "einheit": d.get("einheit"),
                                 "achse": [{k: a[k] for k in ("x", "links", "text")} for a in m["achse"]],
                                 "breite": m["breite"], "hoehe": m["hoehe"]}
        if "marker" in x:
            # der Wert steht hart, wenn der Schritt steht, der die Linie bis zu seinem Punkt zieht
            ms = sz.marker_schritt(x)
            steht = (x["schritte"][ms]["ab"] if ms is not None else sz.teil_ab(x, ("linie", x["marker"][0]))) + WECHSEL_BILDER
            aus["marker"] = {"linie": x["marker"][0], "punkt": x["marker"][1], **m["wert"], "ab": steht}
    elif x["art"] in FORMEN:
        # Blätter und Gruppen aus Linie, Feld und Text, jede mit ihrem Bild; der Film zeichnet nur
        aus["formen"] = F.aus(x, x["ab"], [s["ab"] for s in x.get("schritte", [])], sz.marker_start(x))
    elif x["art"] == "zeichen":
        g = x.get("groesse", ZEICHEN["groesse"])
        aus.update(zeichen=x["zeichen"], groesse=g, svg=zeichen_svg(x["zeichen"], g))
    else:
        aus.update({k: x[k] for k in EINBLENDUNG_FELDER if k in x})
    if x["art"] in GRAFIK and sz.marker_start(x) is not None:
        aus["marker_ab"] = sz.marker_start(x)
    return aus


def _texte(x):
    """Alle Texte einer Einblendung, in denen ein Marker (*wort*) stehen kann."""
    if x.get("art") in FORMEN:
        return F.texte(x)
    return [x[k] for k in ("bezeichnung", "titel", "text") if k in x] + list(x.get("zeilen", []))


def _hat_marker(x):
    """Wächst nach dem Erscheinen etwas Grünes: ein Marker *wort*?"""
    return any("*" in t for t in _texte(x))


def _ding_rahmen(key, werte=None, spiegel=False):
    """Rahmen eines Dings im Videomaß, ohne den Rand der Vorlage."""
    svg, (a, b), h = _ding(key, S0, werte, spiegel=spiegel)
    pts = [ip(r, l, zz, S0) for r in (0, a) for l in (0, b) for zz in (0, h)]
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]
    return min(xs) - 12, min(ys) - 12, max(xs) + 12, max(ys) + 6


def strich_faktor(z):
    """Wie viel kräftiger ein Strich im Zoom z steht: gleichmäßig je Verdopplung (regeln.json, strich_nah)."""
    (z0, f0), (z1, f1) = STRICH_NAH
    u = math.log(min(max(z, z0), z1) / z0) / math.log(z1 / z0)
    return f0 * (f1 / f0) ** u


def fahrt(z0, c0, z1, c1, e):
    """Zwischenstand einer Fahrt beim Fortschritt e (nach der Kurve). Der Zoom
    läuft logarithmisch um den Punkt q, der in beiden Einstellungen an derselben
    Stelle im Bild steht; so bewegt sich jeder Punkt auf einer Geraden."""
    if abs(z0 - z1) < 1e-9:
        return z0, (c0[0] + (c1[0] - c0[0]) * e, c0[1] + (c1[1] - c0[1]) * e)
    q = tuple((z0 * c0[n] - z1 * c1[n]) / (z0 - z1) for n in (0, 1))
    z = math.exp(math.log(z0) + (math.log(z1) - math.log(z0)) * e)
    return z, tuple(q[n] - z0 * (q[n] - c0[n]) / z for n in (0, 1))


def im_bild(rahmen, z, c):
    x0, y0, x1, y1 = rahmen
    sx = lambda x: ANKER[0] + z * (x - c[0])
    sy = lambda y: ANKER[1] + z * (y - c[1])
    return sx(x0), sy(y0), sx(x1), sy(y1)


# ── Prüfen ─────────────────────────────────────────────────────────────────
def _abstand_punkt_strecke(p, a, b):
    """Abstand des Punkts p von der Strecke a–b (Bühneneinheiten)."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = 0.0 if not (dx or dy) else min(max(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy), 0.0), 1.0)
    return math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)


def _abstand_strecken(s, t):
    """Abstand zweier Strecken auf der Bühne; 0, wenn sie sich kreuzen."""
    (a, b), (c, d) = s, t
    kreuz = lambda p, q, r: (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if kreuz(a, b, c) * kreuz(a, b, d) < 0 and kreuz(c, d, a) * kreuz(c, d, b) < 0:
        return 0.0
    return min(_abstand_punkt_strecke(a, c, d), _abstand_punkt_strecke(b, c, d),
               _abstand_punkt_strecke(c, a, b), _abstand_punkt_strecke(d, a, b))


def _abstand_flaeche(s, fl):
    """Abstand der Strecke s von der Fläche fl (r0, l0, r1, l1); 0, wenn sie hineinreicht."""
    r0, l0, r1, l1 = fl
    ecken = [(r0, l0), (r1, l0), (r1, l1), (r0, l1)]
    if any(r0 <= p[0] <= r1 and l0 <= p[1] <= l1 for p in s):
        return 0.0
    return min(_abstand_strecken(s, (ecken[k], ecken[(k + 1) % 4])) for k in range(4))


def _pruefe_oeffnung(sz, wid, x, wer, art, zz, wo, oe, schritte, a, b, fehler):
    """Prüfung 6h für eine Öffnung: Auftritt und Abgang an einem Ort (wo, Strecke oe unter den Füßen)."""
    fassung = "_gestalt" in x
    kante = min(sz.boden_kante(p) for p in oe)
    if art == "oben":
        if not zz and kante < 0:
            fehler.append(f"{wer} kommt von oben und landet neben der Platte; es steht auf der Platte "
                          f"oder auf einem Ding (z > 0)")
        # Der Weg von oben ist frei: Über seinem Platz steht im Bild keine Figur, kein Ding und
        # kein anderes Wesen, solange es kommt oder geht (es flöge durch sie hindurch)
        # Das Ding, auf dem es landet (z > 0 über dessen Grundfläche), ist sein Boden und steht
        # nicht im Weg (TIERE.md: auch auf ein Ding)
        x0, _, x1, y1 = sz.wesen_rahmen(wid, schritte[0]["ab"] if fassung else None)
        im_weg = {}
        boden = {did for did in sz.dinge if zz and _abstand_flaeche([wo, wo], sz.ding_flaeche(did)) == 0
                 and sz.dinge[did]["ort"][2] < zz}
        for e in schritte:
            for i in range(e["ab"], min(e["ab"] + WECHSEL_BILDER, sz.n)):
                kaesten = [("Figur", fid, sz.figur_rahmen(fid, i)) for fid in sz.figuren
                           if sz.teile(fid, i) is not None]
                kaesten += [("Ding", did, sz.rahmen(did, i, i + 1)) for did in sz.dinge if did not in boden]
                kaesten += [(sz._art(w2), w2, sz.wesen_rahmen(w2, i)) for w2 in sz.wesen
                            if w2 != wid and sz.wesen_lage(w2, i) is not None]
                for art2, wer2, k in kaesten:
                    if wer2 not in im_weg and k[0] < x1 and x0 < k[2] and k[1] < y1:
                        im_weg[wer2] = (art2, i)
        for wer2, (art2, i) in im_weg.items():
            fehler.append(f"{wer} kommt von oben, sein Weg führt in Bild {i} durch {art2} {wer2}; "
                          f"ein Platz mit freiem Weg darüber oder aus dem Boden")
        return
    if zz:
        fehler.append(f"{wer} steigt aus dem Boden, steht aber auf einem Ding (z {zz:g}): aus dem Boden "
                      f"nur auf der Platte; auf ein Ding kommt, wer fliegt oder hängt, von oben "
                      f"(„von“: „oben“), sonst steht es ohne Auftritt da")
        return
    ort = f"[{', '.join(f'{v:g}' for v in wo)}]"
    if kante < BODEN_RAND:
        fehler.append(f"{wer} steigt bei {ort} aus dem Boden, die Öffnung an seinen Füßen liegt {kante:.2f} "
                      f"von der Kante der Platte; nötig sind {BODEN_RAND:g} (eine Rasterweite freie Fläche "
                      f"ringsum), weiter in die Platte hinein")
    for did in sz.dinge:
        d_ = _abstand_flaeche(oe, sz.ding_flaeche(did))
        if d_ < BODEN_RAND:
            fehler.append(f"{wer} steigt bei {ort} aus dem Boden, {d_:.2f} vom Ding {did}; nötig sind "
                          f"{BODEN_RAND:g} freie Fläche ringsum")
    nah = {}
    for e in schritte:
        for i in range(e["ab"], min(e["ab"] + WECHSEL_BILDER, sz.n)):
            for fid in sz.figuren:
                if fid not in nah and sz.teile(fid, i) is not None:
                    d_ = _abstand_strecken(oe, sz.figur_fuesse(fid, i))
                    if d_ < BODEN_RAND:
                        nah[fid] = ("Figur", i, d_)
            for ander in sz.wesen:
                if ander != wid and ander not in nah and sz.wesen_lage(ander, i) is not None:
                    d_ = _abstand_strecken(oe, sz.oeffnung(ander, i))
                    if d_ < BODEN_RAND:
                        nah[ander] = (sz._art(ander), i, d_)
    for wer2, (art2, i, d_) in nah.items():
        fehler.append(f"{wer} steigt bei {ort} aus dem Boden, in Bild {i} {d_:.2f} von den Füßen von "
                      f"{art2} {wer2}; nötig sind {BODEN_RAND:g} freie Fläche ringsum")


def pruefe(sz):
    """Fehler und Messwerte einer Szene; Hinweise stehen unter mess["hinweise"]."""
    fehler, mess, hinweise = [], {}, []
    bilder = sz.alle_bilder()
    ans = [sz.ansicht(i) for i in range(sz.n)]
    # Regung und Leben im Hintergrund zählen nicht als Bewegung: Stand und Standbild werden
    # an den Bildern ohne sie gemessen (VIDEO.md Abschnitt 6)
    ruhig = {}

    def ohne_regung(von=0, bis=sz.n):
        if not (sz.wesen or sz.figuren or sz.d.get("leben")):
            return bilder[von:bis]
        sz.regung_an = False
        try:
            for i in range(von, bis):
                if i not in ruhig:
                    ruhig[i] = sz.bild(i)
        finally:
            sz.regung_an = True
        return [ruhig[i] for i in range(von, bis)]

    # 1 Nur Striche der Szene (regeln.json, striche)
    fremd = sz.fremde_striche      # gesammelt beim Zeichnen, vor dem Wachsen in der Nähe
    mess["striche"] = "fest" if not fremd else sorted(fremd)
    if fremd:
        fehler.append(f"Strichstärken außerhalb {sorted(STRICHE)}: {sorted(fremd)}")

    # 2 Fahrten nach VIDEO.md Abschnitt 6
    lo, hi = REGELN["fahrt"]["bilder"]
    for e in sz.einstellungen:
        if e["fahrt"] and not lo <= e["fahrt"] <= hi:
            fehler.append(f"Fahrt ab Bild {e['bild']}: {e['fahrt']} Bilder, erlaubt {lo}–{hi}")
    mess["fahrten"] = sum(1 for e in sz.einstellungen if e["fahrt"])
    mess["schnitte"] = sum(1 for e in sz.einstellungen[1:] if not e["fahrt"])
    if REGELN["wechsel_in_der_buehne"] == "fahrt":
        for e in sz.einstellungen[1:]:
            if not e["fahrt"]:
                fehler.append(f"Einstellung ab Bild {e['bild']}: Schnitt in derselben Bühne, "
                              "VIDEO.md Abschnitt 6 verlangt eine Fahrt")

    # 3 Zoom in den Grenzen, ruhend nur auf Stufen
    zs = [a[0] for a in ans]
    mess["zoom"] = f"{min(zs):g}–{max(zs):g}"
    if min(zs) < REGELN["grenzen"]["zoom_min"] - 1e-9 or max(zs) > REGELN["grenzen"]["zoom_max"] + 1e-9:
        fehler.append(f"Zoom {min(zs):g}–{max(zs):g} außerhalb der Grenzen")
    for i, (z, _, faehrt, e) in enumerate(ans):
        if not faehrt and z not in STUFEN.values():
            fehler.append(f"Bild {i}: ruhender Zoom {z:g} ist keine Stufe")
            break

    # 4 Motive ganz in der freien Fläche, Detail ohne Figur
    for e in sz.einstellungen:
        x0, y0, x1, y1 = im_bild(e["rahmen"], e["zoom"], e["blick"])
        buehne = e["motive"] == ["buehne"]
        if buehne and sz.ort:
            continue                # der Raum läuft über den Bildrand
        # im geteilten Bild ist die freie Fläche die eigene Hälfte, zur Trennlinie hin mit deren Abstand
        links = sz.feld[0] + (RAND if sz.feld[0] == 0 else TEILUNG["abstand_linie"])
        rechts = sz.feld[1] - (RAND if sz.feld[1] == W else TEILUNG["abstand_linie"])
        if x0 < links - 0.5 or x1 > rechts + 0.5 or (y0 < RAND - 0.5 and not buehne) or y1 > (H - RAND if sz.ort else ZONE - UNTEN) + 0.5:
            fehler.append(f"Einstellung ab Bild {e['bild']} ({e['stufe']}): Motive passen nicht in die freie Fläche"
                          + (" ihrer Hälfte des geteilten Bildes" if sz.schub else ""))
        if e["stufe"] == "detail" and any(m in sz.figuren or m in sz.wesen for m in e["motive"]):
            fehler.append(f"Einstellung ab Bild {e['bild']}: Detail zeigt nur Dinge")
    for i, (z, c, faehrt, e) in enumerate(ans):
        if e["stufe"] != "detail" or faehrt:
            continue
        im = [f"Figur {fid}" for fid in sz.figuren if sz.teile(fid, i) is not None and sz.figur_im_bild(fid, i, z, c)]
        im += [f"{sz._art(wid)} {wid}" for wid in sz.wesen if sz.wesen_im_bild(wid, i, z, c)]
        if im:
            fehler.append(f"Bild {i} (detail): {im[0]} steht im Bild, ein Detail zeigt nur Dinge")
            break

    # 5 Anschnitt: ruhend steht jede Figur ganz im Bild oder ganz außerhalb
    if REGELN["anschnitt"] == "nie":
        for i, (z, c, faehrt, e) in enumerate(ans):
            if faehrt:
                continue
            for fid in sz.figuren:
                if sz.teile(fid, i) is None:
                    continue
                x0, y0, x1, y1 = im_bild(sz.figur_rahmen(fid, i), z, c)
                ganz_drin = x0 >= 0 and x1 <= W and y0 >= 0 and y1 <= (H if sz.ort else ZONE)
                ganz_draussen = x1 <= 0 or x0 >= W or y1 <= 0 or y0 >= (H if sz.ort else ZONE)
                if not (ganz_drin or ganz_draussen):
                    fehler.append(f"Bild {i} ({e['stufe']}): Figur {fid} angeschnitten")
                    break
            else:
                continue
            break
        # ein Fabelwesen, das steht, ebenso; während es von der Seite kommt, kommt es aus dem Rand
        for wid in sz.wesen:
            for i, (z, c, faehrt, e) in enumerate(ans):
                lage = sz.wesen_lage(wid, i)
                if faehrt or lage is None or lage[0] is not None:
                    continue
                x0, y0, x1, y1 = im_bild(sz.wesen_rahmen(wid, i), z, c)
                if not ((x0 >= 0 and x1 <= W and y0 >= 0 and y1 <= (H if sz.ort else ZONE)) or x1 <= 0 or x0 >= W or y1 <= 0 or y0 >= ZONE):
                    fehler.append(f"Bild {i} ({e['stufe']}): {sz._art(wid)} {wid} angeschnitten")
                    break

    # 6 Eine Bewegung zur selben Zeit
    bewegt = {}
    for fid in sz.figuren:
        bewegt[fid] = {i for i in range(1, sz.n) if sz.teile(fid, i) != sz.teile(fid, i - 1)}
    for did in sz.dinge:
        bewegt[did] = {i for i in range(1, sz.n) if sz.ding_werte(did, i)[0] != sz.ding_werte(did, i - 1)[0]}
    for wid in sz.wesen:
        bewegt[wid] = {i for i in range(1, sz.n) if sz.wesen_lage(wid, i) != sz.wesen_lage(wid, i - 1)}
    for eid in sz.einblendungen:
        bewegt[eid] = sz.einblendung_bewegt(eid)
    licht = object()    # die Lichtspur: eigener Schlüssel, keine Kennung kann ihn treffen
    if "licht" in sz.d:
        bewegt[licht] = {i for i in range(1, sz.n) if sz.stimmung(i) != sz.stimmung(i - 1)}
    teilung = object()  # das geteilte Bild: Linie ziehen und zweite Hälfte öffnen sind zwei Bewegungen
    if sz.zweite is not None:
        ab = sz.teil["ab"]
        bewegt[teilung] = {i for i in range(ab + 1, min(ab + TEILUNG_BILDER, sz.n - 1) + 1)
                           if not ab + WECHSEL_BILDER < i <= ab + TEILUNG_OEFFNET}
    effekt = object()   # der Spezialeffekt: Solange er läuft, bewegt sich sonst nichts (EFFEKTE.md)
    if sz.effekt is not None:
        bewegt[effekt] = EF.tut_bilder(sz) if "stueck" in sz.effekt else set(range(sz.effekt["ab"] + 1, EF.schluss(sz)))
        mess["effekt"] = sz.effekt["art"]
        fehler += EF.pruefe(sz, STANDBILD, WECHSEL_BILDER)
    kamera = {i for i in range(1, sz.n) if ans[i][2] or ans[i - 1][2]}
    art = lambda x: ("Figur" if x in sz.figuren else "Ding" if x in sz.dinge
                     else sz._art(x) if x in sz.wesen else "Einblendung")
    wer = lambda x, gross=True: (("Das Licht" if gross else "das Licht") if x is licht else
                                 ("Das geteilte Bild" if gross else "das geteilte Bild") if x is teilung else
                                 ("Der Effekt" if gross else "der Effekt") if x is effekt
                                 else f"{art(x)} {x}")
    for fid, bs in bewegt.items():
        zugleich = sorted(bs & kamera)
        if zugleich:
            fehler.append(f"{wer(fid)} {'wechselt' if fid is licht else 'teilt sich' if fid is teilung else 'läuft' if fid is effekt else 'bewegt sich'} während einer Fahrt "
                          f"(Bild {zugleich[0]})")
    for eid, x in sz.einblendungen.items():
        if "_geht" in x:
            steht = max([x["ab"] + WECHSEL_BILDER] + [v + WECHSEL_BILDER for v in [sz.marker_start(x)] if v is not None])
            if x["_geht"]["ab"] < steht or x["_geht"]["ab"] + WECHSEL_BILDER > sz.n:
                fehler.append(f"Einblendung {eid} geht in Bild {x['_geht']['ab']}, bevor sie steht (Bild {steht}) "
                              f"oder nach dem Ende der Szene")
    ids = list(bewegt)
    for n, a in enumerate(ids):
        for b in ids[n + 1:]:
            zugleich = sorted(bewegt[a] & bewegt[b])
            if a in sz.einblendungen and b in sz.einblendungen and \
                    sz.einblendungen[a].get("_geht", {}).get("ab", -1) == sz.einblendungen[b].get("_geht", {}).get("ab", -2):
                continue            # gehen zusammen
            if zugleich:
                fehler.append(f"{wer(a)} und {wer(b, False)} bewegen sich zugleich (Bild {zugleich[0]})")
    if "licht" in sz.d:
        # hart wie ein Schnitt: Die Prüfung fertiger Videos will davor das Standbild eines Szenenendes
        mess["licht"] = len(sz.d["licht"])
        for e in sz.d["licht"]:
            k = e["ab"]
            vorher = ohne_regung(0, k)
            j = max((i for i in range(1, k) if vorher[i] != vorher[i - 1]), default=0)
            if k and k - j < STANDBILD:
                hinweise.append(f"Das Licht wechselt in Bild {k} nach {k - j} Bildern Stand; die Prüfung fertiger "
                                f"Videos liest den Wechsel als Schnitt und erwartet davor {STANDBILD} Bilder Stand")
    mess["wechsel"] = sum(len(x.get("spur", [])) for x in sz.dinge.values())

    # 6b Wege: Die Figur geht quer und schräg, nie frontal oder von hinten
    # (project/bewegung/regeln.json, gehen_richtungen), und bleibt auf der Bühne
    a, b = sz.d["buehne"]["platte"] if "buehne" in sz.d else (0, 0)
    for fid in sz.figuren:
        frontal = draussen = None
        for i in range(1, sz.n):
            t = sz.teile(fid, i)
            if t is None or sz.teile(fid, i - 1) is None:
                continue
            p0, p1 = sz.fussort(fid, i - 1), sz.fussort(fid, i)
            if frontal is None and math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 1e-6 \
                    and round(t["theta"]) % 360 not in GEHRICHTUNGEN:
                frontal = i
            did = sz.sitz(fid, i)            # wer im Boot sitzt, sitzt über dem Wasser
            if draussen is None and sz.boden_kante(p1) < -1e-9 and not (did and sz.dinge[did]["ort"][2] < 0):
                draussen = i
        if any(e["bewegung"] == "hinsetzen" and "auf" not in e for e in sz.figuren[fid].get("spur", [])):
            hinweise.append(f"Figur {fid} setzt sich, ohne dass die Szene sagt, worauf: "
                            f"{{\"bewegung\": \"hinsetzen\", \"auf\": Kennung eines Stuhls}}")
        if frontal is not None:
            fehler.append(f"Figur {fid} geht frontal oder von hinten (Bild {frontal}); "
                          f"erlaubt sind {', '.join(f'{r}°' for r in GEHRICHTUNGEN)}")
        if draussen is not None:
            p = sz.fussort(fid, draussen)
            wo = (" in eine Wand, einen Bau oder ins Wasser" if sz.ort and 0 <= p[0] <= a and 0 <= p[1] <= b else "")
            fehler.append(f"Figur {fid} verlässt die Bühne{wo} (Bild {draussen})")
    # 6j Dinge stehen auf dem Boden des Orts: nicht in einer Wand, im Wasser nur auf seinem Grund
    if sz.ort:
        o = sz.ort["o"]
        for did, x in sz.dinge.items():
            zz = x["ort"][2]
            fl = sz.ding_flaeche(did)
            if x.get("hinten"):     # der Bau selbst: Der Boden des Orts lässt ihn aus
                if fl[0] < 0 or fl[1] < 0 or fl[2] > a or fl[3] > b:
                    fehler.append(f"Ding {did} ragt über die Platte des Orts {sz.ort['key']}")
            elif zz < 0:
                tief = O.grund(o, fl)
                if tief is None or abs(zz + tief) > 1e-9:
                    fehler.append(f"Ding {did} steht unter der Deckfläche (z {zz:g}); nur in der Rinne, im See, Gleis oder "
                                  f"Becken, auf z −{tief or O.TIEF:g}")
            elif zz == 0 and min(sz.boden_kante(p) for p in ((fl[0], fl[1]), (fl[2], fl[1]), (fl[0], fl[3]),
                                                           (fl[2], fl[3]))) < -1e-9:
                fehler.append(f"Ding {did} steht nicht auf dem Boden des Orts {sz.ort['key']} (Wand, Wasser "
                              f"oder Kante); Grundfläche {', '.join(f'{v:g}' for v in fl)}")

    # 6c Einblendungen liegen in der freien Fläche; eine Bezeichnung am Ding bleibt, wo
    # das Ding beim Erscheinen steht, die Kamera fährt danach nicht mehr
    # 5b Blasen: in der freien Fläche, über keinem Gesicht, keiner Hand, keiner Einblendung
    for laeufe in sz.blasen_plan().values():
        fehler += [x["fehler"] for x in laeufe if x["fehler"]]

    for eid, x in sz.einblendungen.items():
        if "an" in x:
            fahrt = [e["bild"] for e in sz.einstellungen[1:] if e["bild"] + e["fahrt"] > x["ab"] and e["bild"] < sz.einblendung_bis(eid)]
            if fahrt:
                fehler.append(f"Einblendung {eid} steht an {x['an']}, die Kamera fährt danach (Bild {fahrt[0]}); "
                              f"sie fährt nicht mit")
            if x["an"] in sz.figuren:
                # an einer Figur (Name, Rolle): Sie steht oder sitzt schon dort und bleibt bis zum Ende der Szene
                fid, da = x["an"], sz.teile(x["an"], x["ab"])
                if da is None:
                    fehler.append(f"Einblendung {eid} steht an Figur {fid}, die in Bild {x['ab']} noch nicht da ist")
                else:
                    weg = next((i for i in range(x["ab"], sz.n)
                                if any(abs(p - q) > 1e-6 for p, q in zip(sz.teile(fid, i)["ort"], da["ort"]))), None)
                    if weg is not None:
                        fehler.append(f"Einblendung {eid} steht an Figur {fid}, die danach geht, sich setzt oder "
                                      f"aufsteht (Bild {weg}); sie geht nicht mit")
        if x["art"] == "karte":
            innen = KARTE["breite_hoechstens"] - 2 * KARTE["polster"][1] - 2 * KARTE["kante"]
            for t, w in karte_mass(x)[2]:
                fehler.append(f"Einblendung {eid}: „{t}“ ist {w:.0f} px breit und passt in keine Zeile der Karte "
                              f"(höchstens {innen} px); ein kürzeres Stichwort oder ein weicher Trennstrich")
        kasten = sz.einblendung_kasten(eid)
        punkte = [kasten[:2], kasten[2:]] if kasten else [tuple(x["ort"])] + ([tuple(x["bis"])] if "bis" in x else [])
        if x["art"] in GRAFIK:
            # Eins nach dem anderen: Jeder Schritt beginnt, wenn das Blatt und der Schritt davor stehen
            steht = 0
            for von, bis, k in sz.abschnitte(x):
                if von < steht:
                    fehler.append(f"Einblendung {eid}: Schritt {k} beginnt in Bild {von}, bevor das Blatt "
                                  f"und der Schritt davor stehen (Bild {steht})")
                    break
                steht = bis
        if any(not (RAND - 0.5 <= px <= W - RAND + 0.5 and RAND - 0.5 <= py <= ZONE - UNTEN + 0.5) for px, py in punkte):
            (x0, y0), (x1, y1) = punkte[0], punkte[-1]
            fehler.append(f"Einblendung {eid} liegt außerhalb der freien Fläche "
                          f"({RAND}–{W - RAND} × {RAND}–{ZONE - UNTEN}): sie reicht von {min(x0, x1):.0f}, "
                          f"{min(y0, y1):.0f} bis {max(x0, x1):.0f}, {max(y0, y1):.0f}")
    # 6d Einblendungen bleiben bis zum Ende der Szene stehen: Sie dürfen sich nicht überdecken
    # (Maß wie im Film aus regeln.json und den Zeichenbreiten; Linien zeigen auf etwas und bleiben frei)
    kaesten = [(eid, sz.einblendung_kasten(eid)) for eid in sz.einblendungen]
    kaesten = [(eid, k) for eid, k in kaesten if k is not None]
    for i, (a, ka) in enumerate(kaesten):
        for b, kb in kaesten[i + 1:]:
            if sz.einblendung_bis(a) <= sz.einblendungen[b]["ab"] or sz.einblendung_bis(b) <= sz.einblendungen[a]["ab"]:
                continue
            if ka[0] < kb[2] and kb[0] < ka[2] and ka[1] < kb[3] and kb[1] < ka[3]:
                fehler.append(f"Einblendung {a} und Einblendung {b} überdecken sich")
    # 6f Einblendungen stehen über der Szene, nicht in ihr: Solange eine steht, verdeckt sie keine Figur
    # und kein Ding, auch nicht nach einer Fahrt oder wenn eine Figur unter sie geht (VIDEO.md Abschnitt 6, 7)
    for eid, k in kaesten:
        k = (k[0] - UMRISS_STRICH, k[1] - UMRISS_STRICH, k[2] + UMRISS_STRICH, k[3] + UMRISS_STRICH)
        verdeckt = {}
        for i in range(sz.einblendungen[eid]["ab"], sz.einblendung_bis(eid)):
            z, c, _, e_ = ans[i]
            for fid in sz.figuren:
                if fid == sz.einblendungen[eid].get("an"):
                    continue            # steht über ihrem Kopf (_kopf_frei), die Figur bleibt dort (6c)
                if fid not in verdeckt and sz.teile(fid, i) is not None \
                        and _ueberdeckt(k, im_bild(sz.figur_rahmen(fid, i), z, c)):
                    verdeckt[fid] = ("Figur", i)
            for did in sz.dinge:
                if did not in verdeckt and (not sz.ort or did in e_["motive"]) and _trifft(k, sz.ding_umriss(did, i, z, c)):
                    verdeckt[did] = ("Ding", i)
            for wid in sz.wesen:
                if wid not in verdeckt and sz.wesen_lage(wid, i) is not None \
                        and _ueberdeckt(k, im_bild(sz.wesen_rahmen(wid, i), z, c)):
                    verdeckt[wid] = (sz._art(wid), i)
        for wer, (art_, i) in verdeckt.items():
            fehler.append(f"Einblendung {eid} verdeckt {art_} {wer} (ab Bild {i}): "
                          f"sie steht über der Szene, nicht in ihr; anderer Ort oder andere Einstellung")
    mess["einblendungen"] = len(sz.einblendungen)
    # 6h Geteiltes Bild (regeln.json „geteilt“): Die zweite Szene besteht für sich; ab der Teilung steht
    # jede Figur ganz in ihrer Hälfte mit Abstand zur Trennlinie, zusammen höchstens drei Figuren und ein
    # Fabelwesen; Einblendungen liegen ganz in einer Hälfte und verdecken auch drüben nichts
    if sz.zweite is not None:
        zw, ab = sz.zweite, sz.teil["ab"]
        offen = ab + TEILUNG_OEFFNET
        mess["geteilt"] = f"{zw.name} ab Bild {ab}"
        if ab + TEILUNG_BILDER > sz.n:
            fehler.append(f"geteilt: Das Bild teilt sich ab Bild {ab} in {TEILUNG_BILDER} Bildern, "
                          f"die Szene endet nach {sz.n}")
        fehler += [f"geteilt ({zw.name}): {x}" for x in pruefe(zw)[0]]
        ans2 = [zw.ansicht(i) for i in range(sz.n)]
        luft = TEILUNG["abstand_linie"]

        def im_feld(s, r):
            return r[0] >= s.feld[0] + (0 if s.feld[0] == 0 else luft) - 0.5 and r[2] <= s.feld[1] - (0 if s.feld[1] == W else luft) + 0.5

        for s, a, von in ((sz, ans, ab), (zw, ans2, offen)):
            for i in range(von, sz.n):
                z, c = a[i][:2]
                draussen = [f"Figur {fid}" for fid in s.figuren if s.teile(fid, i) is not None
                            and not im_feld(s, im_bild(s.figur_rahmen(fid, i), z, c))]
                draussen += [f"{s._art(wid)} {wid}" for wid in s.wesen if s.wesen_lage(wid, i) is not None
                             and not im_feld(s, im_bild(s.wesen_rahmen(wid, i), z, c))]
                if draussen:
                    fehler.append(f"geteilt: Bild {i}: {draussen[0]}{'' if s is sz else f' ({zw.name})'} steht nicht ganz in "
                                  f"der eigenen Hälfte ({luft} px Abstand zur Trennlinie)")
                    break
        for i in range(offen, sz.n):
            zahl_ = [0, 0]
            for s, a in ((sz, ans), (zw, ans2)):
                z, c = a[i][:2]
                zahl_[0] += sum(1 for wid in s.wesen if wid not in s.tiere and s.wesen_im_bild(wid, i, z, c))
                zahl_[1] += sum(1 for wid in s.tiere if s.wesen_im_bild(wid, i, z, c))
                zahl_[1] += sum(1 for fid in s.figuren if s.teile(fid, i) is not None and s.figur_im_bild(fid, i, z, c))
            if zahl_[0] > 1 or sum(zahl_) > 3:
                fehler.append(f"geteilt: Bild {i}: in beiden Hälften zusammen {zahl_[1]} Figuren und Tiere und "
                              f"{zahl_[0]} Fabelwesen, höchstens drei und höchstens ein Fabelwesen")
                break
        for eid, k in kaesten:
            x = sz.einblendungen[eid]
            von, bis = max(x["ab"], ab), sz.einblendung_bis(eid)
            if von >= bis:
                continue
            if k[0] < TEILUNG_LINIE[1] + 0.5 and k[2] > TEILUNG_LINIE[0] - 0.5:
                fehler.append(f"Einblendung {eid} liegt über der Trennlinie des geteilten Bildes; sie steht ganz in einer Hälfte")
                continue
            if not (k[0] >= zw.feld[0] and k[2] <= zw.feld[1]):
                continue
            kk = (k[0] - UMRISS_STRICH, k[1] - UMRISS_STRICH, k[2] + UMRISS_STRICH, k[3] + UMRISS_STRICH)
            if von < offen:
                fehler.append(f"Einblendung {eid} steht ab Bild {x['ab']} in der zweiten Hälfte, "
                              f"die sich erst ab Bild {offen} öffnet")
                continue
            for i in range(von, bis):
                z, c, _, e_ = ans2[i]
                wen = [f"Figur {fid}" for fid in zw.figuren if zw.teile(fid, i) is not None
                       and _ueberdeckt(kk, im_bild(zw.figur_rahmen(fid, i), z, c))]
                wen += [f"Ding {did}" for did in zw.dinge if (not zw.ort or did in e_["motive"])
                        and _trifft(kk, zw.ding_umriss(did, i, z, c))]
                wen += [f"{zw._art(wid)} {wid}" for wid in zw.wesen if zw.wesen_lage(wid, i) is not None
                        and _ueberdeckt(kk, im_bild(zw.wesen_rahmen(wid, i), z, c))]
                if wen:
                    fehler.append(f"Einblendung {eid} verdeckt {wen[0]} der zweiten Hälfte ({zw.name}, ab Bild {i})")
                    break
    # 6e Eine gesprochene Rahmenkarte bricht keine Zeile um: Jede passt zwischen die Ränder des Films
    if sz.karte is not None:
        frei = W - 2 * RAHMEN_MASS["rand"]
        for z in sz.karte["zeilen"]:
            w = rahmenkarte_breite(sz.karte["art"], z["text"])
            if w > frei:
                fehler.append(f"Karte: Zeile „{z['text'].replace('*', '')}“ ist {w:.0f} px breit, "
                              f"höchstens {frei} px passen in eine Zeile")

    # 6g Fabelwesen (WESEN.md): höchstens eines je Bild und mit den Figuren höchstens drei (VIDEO.md
    # Abschnitt 7); Auftritt, Grün, Abgang in dieser Reihenfolge, das Grün erst, wenn das Wesen steht,
    # und vor dem Abgang steht das Bild 33 Bilder
    # Ein Tier zählt wie ein Fabelwesen zu den drei Figuren, die Grenze von einem Wesen je Bild
    # gilt nur für Fabelwesen
    for i, (z, c, _, _) in enumerate(ans):
        wes = [wid for wid in sz.wesen if wid not in sz.tiere and sz.wesen_im_bild(wid, i, z, c)]
        tie = [wid for wid in sz.tiere if sz.wesen_im_bild(wid, i, z, c)]
        fig = [fid for fid in sz.figuren if sz.teile(fid, i) is not None and sz.figur_im_bild(fid, i, z, c)]
        if len(wes) > 1:
            fehler.append(f"Bild {i}: Fabelwesen {' und '.join(wes)} zugleich im Bild, höchstens eines je Bild")
            break
        if len(wes) + len(tie) + len(fig) > 3:
            fehler.append(f"Bild {i}: {len(fig)} Figuren, {len(wes)} Fabelwesen und {len(tie)} Tiere im Bild, "
                          f"höchstens drei")
            break
    for wid, x in sz.wesen.items():
        sp = sz._wesen_spur(wid)
        # eine Fassung: die Schritte in ihrer Folge (Handlung, Drehen, Gehen auch mehrmals)
        folge = x.get("spur", []) if "_gestalt" in x else [sp[n] for n in WESEN_SCHRITTE if n in sp]
        for a, b in zip(folge, folge[1:]):
            steht = a["ab"] + sz._dauer("wesen", a)
            if b["schritt"] == "abgang" and b["ab"] < steht + STANDBILD:
                fehler.append(f"{sz._art(wid)} {wid}: der Abgang beginnt in Bild {b['ab']}, vorher steht das Bild "
                              f"{STANDBILD} Bilder (ab Bild {steht + STANDBILD})")
            elif b["ab"] < steht:
                fehler.append(f"{sz._art(wid)} {wid}: {b['schritt']} beginnt in Bild {b['ab']}, bevor "
                              f"{a['schritt']} steht (Bild {steht})")
    # 6h Auftritt aus dem Boden (WESEN.md, TIERE.md; entschieden am 18. 12. 2026): Wesen und Tiere
    # steigen dort auf, wo freie Fläche der Bühne ist. Die Öffnung an ihren Füßen liegt auf der Platte
    # (z 0), mit BODEN_RAND bis zur Kante, zu jedem Ding und zu den Füßen aller, die während des
    # Auftritts oder Abgangs stehen; wer von oben kommt, landet auf der Platte oder auf einem Ding
    if "buehne" in sz.d:
        a, b = sz.d["buehne"]["platte"]
        for wid, x in sz.wesen.items():
            fassung = "_gestalt" in x
            if fassung:
                schritte = [e for e in x.get("spur", []) if e["schritt"] in ("auftritt", "abgang")]
            else:
                sp = sz._wesen_spur(wid)
                schritte = [sp[n] for n in ("auftritt", "abgang") if n in sp]
            art = auftritt(x["_key"], x.get("von"))
            if not schritte or art == "hart":
                continue
            wer = f"{sz._art(wid)} {wid}"
            zz = x["ort"][2] if len(x["ort"]) == 3 else 0
            # Die Vorlage tritt an ihrem Ort auf und ab; eine Fassung tritt ab, wo sie hingegangen ist
            orte = {}
            for e in schritte:
                wo = sz.fassung_ort(wid, e["ab"])[:2] if fassung else tuple(x["ort"][:2])
                oe = sz.oeffnung(wid, e["ab"]) if fassung else sz.oeffnung(wid)
                orte.setdefault(tuple(round(v, 6) for v in wo), (oe, []))[1].append(e)
            for wo, (oe, es) in orte.items():
                _pruefe_oeffnung(sz, wid, x, wer, art, zz, wo, oe, es, a, b, fehler)
        # 6i Eine Fassung geht auf der Platte und um die Dinge herum, nicht durch sie hindurch; eine
        # Einblendung an ihr bleibt, wo sie erscheint, und geht nicht mit
        for wid, x in sz.wesen.items():
            gaenge = [e for e in x.get("spur", []) if e["schritt"] == "gehen"] if "_gestalt" in x else []
            wer = f"{sz._art(wid)} {wid}"
            for e in gaenge:
                draussen, durch = None, {}
                for i in range(e["ab"], min(e["ab"] + e["_bilder"], sz.n)):
                    oe = sz.oeffnung(wid, i)
                    if draussen is None and min(sz.boden_kante(p) for p in oe) < 0:
                        draussen = i
                    for did in sz.dinge:
                        if did not in durch and _abstand_flaeche(oe, sz.ding_flaeche(did)) < 1e-6:
                            durch[did] = i
                if draussen is not None:
                    fehler.append(f"{wer} geht über die Kante der Platte (Bild {draussen})")
                for did, i in durch.items():
                    fehler.append(f"{wer} geht durch das Ding {did} (Bild {i}); ein Weg daran vorbei")
            for eid, y in sz.einblendungen.items():
                if y.get("an") == wid and any(e["ab"] + e["_bilder"] > y["ab"] for e in gaenge):
                    fehler.append(f"Einblendung {eid} steht an {wer}, das danach geht; sie geht nicht mit")

    if sz.wesen:
        if len(sz.wesen) > len(sz.tiere):
            mess["wesen"] = len(sz.wesen) - len(sz.tiere)
    if sz.tiere:
        mess["tiere"] = len(sz.tiere)

    # 7 Grün: höchstens eine Stelle je Bild, Marker der Einblendungen eingerechnet
    marker = [(sz.marker_start(x), sz.einblendung_bis(k)) for k, x in sz.einblendungen.items() if sz.marker_start(x) is not None]
    if sz.karte is not None and "marker_ab" in sz.karte_aus():
        marker.append((sz.karte_aus()["marker_ab"], sz.n))
    gruen = max(b.count(B.SIG) + sum(1 for m, m1 in marker if m <= i < m1) for i, b in enumerate(bilder))
    mess["gruen_max"] = gruen
    if gruen > 1:
        fehler.append(f"{gruen} grüne Stellen in einem Bild")

    # 9 Takt: Klänge nur in Sprechpausen, die Stimme endet in der Szene
    if sz.stimme:
        mess["woerter"] = len(sz.stimme)
        verzug = []
        for art, ref, e in sz._spuren():
            if "_wort" in e and "klang" not in e and "geraeusch" not in e:
                verzug.append(e["bild" if art == "kamera" else "ab"] - (e["_wort"] - VORLAUF))
        mess["verzug_max_s"] = round(max(verzug, default=0) / FPS, 2)
        if sz.karte is not None:
            leer = sz.karte["zeilen"][0]["ab"] - sz.stimme[0]["ab"]
            if leer > LEER_HINWEIS:
                hinweise.append(f"Die Karte bleibt {leer / FPS:.1f} s ohne Zeile, während gesprochen wird: ".replace(".", ",")
                                + "Der Sprechertext beginnt mit der Frage oder dem ersten Punkt")
        if sz.stimme[0]["ab"] < STIMME_AB:
            fehler.append(f"die Stimme beginnt vor Bild {STIMME_AB} (bei {sz.stimme[0]['ab']}): "
                          f"{STIMME_AB} Bilder Vorlauf und {STANDBILD} Bilder Standbild ergeben die Stille zwischen Szenen")
        if sz.stimme[-1]["bis"] > sz.n:
            fehler.append(f"die Stimme endet nach dem letzten Bild ({sz.stimme[-1]['bis']} > {sz.n})")
        for did, x in sz.dinge.items():
            for e in x.get("spur", []):
                if "klang" not in e:
                    continue
                an = e["ab"] + ANKUNFT
                ueber = [w for w in sz.stimme if w["ab"] < an + e["klang"] and w["bis"] > an]
                if ueber:
                    fehler.append(f"Klang von {did} ab Bild {an} liegt über dem Wort „{ueber[0]['text']}“")
        for e in sz.d.get("licht", []):
            if "klang" in e:
                ueber = [w for w in sz.stimme if w["ab"] < e["ab"] + e["klang"] and w["bis"] > e["ab"]]
                if ueber:
                    fehler.append(f"Klang des Lichts ab Bild {e['ab']} liegt über dem Wort „{ueber[0]['text']}“")

    # 9 Klang und Geräusch eines Motivs: in Sprechpausen, nah am Höhepunkt, allein (EFFEKTE.md, Klang)
    if sz.effekt is not None:
        x, name = sz.effekt, sz.effekt["art"]
        toene = EF.toene(x)
        andere = [(f"der Klang von {did}", e["ab"] + ANKUNFT, e["ab"] + ANKUNFT + e["klang"])
                  for did, d in sz.dinge.items() for e in d.get("spur", []) if "klang" in e]
        andere += [("der Klang des Lichts", e["ab"], e["ab"] + e["klang"]) for e in sz.d.get("licht", []) if "klang" in e]
        for was, ab, bis_ in toene:
            ueber = [w for w in sz.stimme if w["ab"] < bis_ and w["bis"] > ab]
            if ueber:
                fehler.append(f"{was} von {name} ab Bild {ab} liegt über dem Wort „{ueber[0]['text']}“: Das Stichwort des "
                              f"Motivs näher an das Satzende legen, oder „{'geraeusch' if was == 'Geräusch' else 'klang'}“ streichen")
            if ab < 0 or bis_ > sz.n:
                fehler.append(f"{was} von {name} (Bild {ab} bis {bis_ - 1}) liegt nicht in der Szene ({sz.n} Bilder)")
            for wer_, von, bis_2 in andere:
                if von < bis_ and bis_2 > ab:
                    fehler.append(f"{was} von {name} ab Bild {ab} und {wer_} klingen zugleich")
        if "_klang_ab" in x and x["_klang_ab"] - x["_klang_soll"] > EF.KLANG_SPAET:
            fehler.append(f"Klang von {name}: Die nächste Sprechpause kommt {(x['_klang_ab'] - x['_klang_soll']) / FPS:.1f} s".replace(".", ",")
                          + f" zu spät. Den Satz nach dem Höhepunkt enden lassen, oder „{'klang“ oder „geraeusch' if '_geraeusch' in x else 'klang'}“ streichen")

    # 8 Endet auf einem Standbild; die Regung von Wesen und Tieren im Stand und das Leben im
    # Hintergrund laufen weiter und zählen nicht (VIDEO.md Abschnitt 6, WESEN.md Abschnitt
    # Regung, DINGE.md Abschnitt Leben im Hintergrund)
    m = REGELN["grenzen"]["standbild_am_ende_bilder"]
    ende = ohne_regung(max(0, sz.n - m), sz.n)
    if len(set(ende)) != 1:
        fehler.append(f"die letzten {m} Bilder sind kein Standbild")
    regung = sz.regung_kaesten() if sz.wesen else []
    if regung:
        mess["regung"] = f"{sum(1 for x in regung if x['art'] == 'stoss')} Stöße, " \
                         f"{sum(1 for x in regung if x['art'] == 'blinzeln')} × Blinzeln" + (
                             f", {sum(1 for x in regung if x['art'] == 'leben')} × Leben im Stand"
                             if any(x["art"] == "leben" for x in regung) else "")
    if sz.d.get("leben"):
        plan = sz.leben_plan()
        teile = [f"{did} {lauf} {len(t)}×" for did, (lauf, t) in plan["dinge"].items()]
        if any("wind" in e for e in sz.d["leben"]):
            teile.append(f"{len(plan['boeen'])} Böen und Nachböen")
        mess["leben"] = ", ".join(teile)
        # Leben ohne einen einzigen Schlag: Die Szene ist zu voll oder zu kurz dafür
        leer = [did for did, (_, t) in plan["dinge"].items() if not t]
        if any("wind" in e for e in sz.d["leben"]) and not plan["boeen"]:
            leer.append("wind")
        if leer:
            hinweise.append(f"leben: {', '.join(leer)} kommt nicht zum Zug; sonst geschieht immer etwas "
                            f"oder die Szene ist zu kurz")

    mess["dauer_s"] = round(sz.n / FPS, 2)
    mess["kb_je_bild"] = round(max(len(b) for b in bilder) / 1024, 1)
    # Ein Merkmal, keine Kleidung (FIGUR.md „Aussehen“, entschieden am 24. 12. 2026): ein Hinweis,
    # kein Fehler, weil eine Serie die Kleidung mit eigener Entscheidung nutzen darf
    for fid, fig in sz.figuren.items():
        teile = list(fig.get("aussehen", []))
        kleidung = [t for t in teile if AU.TEILE[t]["gruppe"] in KLEIDUNGSGRUPPEN]
        if kleidung:
            hinweise.append(f"Figur {fid} trägt Kleidung ({', '.join(kleidung)}); Figuren tragen keine, "
                            "nur mit einer Entscheidung der Serie (FIGUR.md, „Aussehen“)")
        if len(teile) > 1:
            hinweise.append(f"Figur {fid} trägt {len(teile)} Teile ({', '.join(teile)}); "
                            "eine Person trägt genau ein Merkmal (FIGUR.md, „Aussehen“)")
    # Was auf einem Tisch steht, liegt ganz auf seiner Platte (Auftraggeber, 25. 12. 2026:
    # „Der Laptop fällt fast vom Tisch.“)
    for did, unten, mass in sz.ueber_kante():
        hinweise.append(f"Ding {did} ragt {mass:.2f} Rasterfelder über die Kante von {unten}; "
                        "was auf einem Ding steht, liegt ganz auf ihm (DINGE.md)".replace(".", ",", 1))
    if hinweise:
        mess["hinweise"] = hinweise
    return fehler, mess


# ── Kontaktbogen ───────────────────────────────────────────────────────────
def zellen(sz):
    """Bilder für den Kontaktbogen: Anfang und Ende jeder Einstellung, Mitte jeder
    Fahrt und jeder Figurbewegung, jeder Wechsel des Lichts, das letzte Bild; vom Leben im
    Hintergrund die Mitte des ersten Schlags jedes Geräts und die erste Böe, wenn sie die
    Mitte des Bilds erreicht."""
    i_s = {0, sz.n - 1} | {e["ab"] for e in sz.d.get("licht", [])}
    if sz.effekt is not None:
        i_s |= {sz.effekt["ab"] - 1, sz.effekt["ab"], EF.schluss(sz) - 1, EF.bis(sz)}
        i_s |= {t["treffer"] for t in sz.effekt.get("_tut", [])}
    if sz.d.get("leben"):
        plan = sz.leben_plan()
        for lauf, t in plan["dinge"].values():
            if t:
                i_s.add(t[0] + D.LAEUFE[lauf]["bilder"] // 2)
        if plan["boeen"]:
            g = plan["boeen"][0][0]
            i_s |= {g + BOE_QUER // 2 + BOE[0] + BOE[1] // 2, g + BOE_QUER + BOE[0] + BOE[1] // 2}
    for e in sz.einstellungen:
        i_s.add(e["bild"])
        if e["fahrt"]:
            i_s.add(e["bild"] + e["fahrt"] // 3)
            i_s.add(e["bild"] + e["fahrt"])
    for fig in sz.figuren.values():
        for e in fig.get("spur", []):
            n = sz.bew[e["bewegung"]].n
            i_s |= {e["ab"] + n // 2, e["ab"] + n}
    for x in sz.dinge.values():
        for e in x.get("spur", []):
            i_s |= {e["ab"] + WECHSEL_BILDER // 3, e["ab"] + WECHSEL_BILDER}
    for x in sz.wesen.values():
        for e in x.get("spur", []):
            if e["schritt"] == "handlung" and "_gestalt" in x:
                i_s |= {e["ab"] + x["_gestalt"].hoehepunkt, e["ab"] + e["_bilder"]}
            elif e["schritt"] in ("drehen", "gehen"):
                i_s |= {e["ab"] + e["_bilder"] // 2, e["ab"] + e["_bilder"]}
            else:
                i_s |= {e["ab"] + WECHSEL_BILDER // 3, e["ab"] + WECHSEL_BILDER} if not e["_hart"] else {e["ab"]}
    return sorted(i for i in i_s if 0 <= i < sz.n)


def kontaktbogen(sz, je_zeile=4, w=384):
    h = w * H / W
    kopf = 52
    zs = zellen(sz)
    zeilen = math.ceil(len(zs) / je_zeile)
    zh = h + 30
    # Einen Spezialeffekt zeichnet erst der Browser: Hier steht, welches seiner Bilder die Szene zeigt
    effekt = {i: t for i, t, _ in EF.folge(sz, HAUS)} if sz.effekt is not None else {}
    breite = 24 + je_zeile * (w + 12)
    hoehe = kopf + zeilen * zh + 12
    s = f'<rect x="0" y="0" width="{f(breite)}" height="{f(hoehe)}" fill="{B.PAPIER}"/>'
    s += A.text(24, 22, f"KAMERA · {sz.d['name'].upper()} · {sz.d['id']}", 12, abstand="0.12em")
    s += A.text(24, 40, f"{sz.n} Bilder · {sz.n / FPS:.2f} s · {sz.d['status']} · "
                f"Bilder in Originalgröße 1920 × 1080, hier verkleinert", 10, gewicht="400")
    for j, i in enumerate(zs):
        cx = 24 + (j % je_zeile) * (w + 12)
        cy = kopf + (j // je_zeile) * zh
        z, _, faehrt, e = sz.ansicht(i)
        s += (f'<svg x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" viewBox="0 0 {W} {H}">'
              + (A.text(96, 560, f"SPEZIALEFFEKT {sz.effekt['art'].upper()} · BILD {effekt[i]}", 48) if i in effekt
                 else sz.bild(i, f"k{i}")) + "</svg>")
        s += f'<rect x="{f(cx)}" y="{f(cy)}" width="{f(w)}" height="{f(h)}" fill="none" stroke="{B.INK}" stroke-width="1.5"/>'
        art = "FAHRT" if faehrt else e["stufe"].upper()
        s += A.text(cx, cy + h + 16, f"{i:03d}", 10)
        s += A.text(cx + w, cy + h + 16, f"{art} · ZOOM {z:.2f}".replace(".", ","), 9, anker="end")
    return A.svg_datei(s, breite, hoehe, f"Kamera, Szene {sz.d['name']}, Kontaktbogen")


def szenen():
    pfade = sorted(os.path.join(QUELLE, p) for p in os.listdir(QUELLE)
                   if p.endswith(".json") and p != "regeln.json")
    return [Szene(p) for p in pfade]


def alle():
    return {f"kamera-{sz.name}.svg": kontaktbogen(sz) for sz in szenen()}


def bilder_json(sz):
    ereig = []
    for fid, fig in sz.figuren.items():
        for e in fig.get("spur", []):
            for x in sz.bew[e["bewegung"]].d.get("ereignisse", []):
                ereig.append({"bild": e["ab"] + x["bild"], "figur": fid, "bewegung": sz.bew[e["bewegung"]].d["id"],
                              "name": x["name"]})
    for did, x in sz.dinge.items():
        for e in x.get("spur", []):
            ereig.append({"bild": e["ab"] + ANKUNFT, "ding": did, "zustand": f"{x['ding']}.{e['zustand']}",
                          "name": "zustand", **({"klang": e["klang"]} if "klang" in e else {})})
    for e in sz.d.get("licht", []):
        ereig.append({"bild": e["ab"], "licht": e["licht"], "name": "licht",
                      **({"klang": e["klang"]} if "klang" in e else {})})
    for wid, x in sz.wesen.items():
        for e in x.get("spur", []):
            wer = ({"tier": wid, "art": x["tier"], "blick": x["_blick"]} if wid in sz.tiere
                   else {"wesen": wid, "fabelwesen": x["wesen"]})
            mehr = {}
            if "_gestalt" in x:
                mehr["fassung"] = x["fassung"]
                if e["schritt"] == "handlung":
                    mehr["handlung"] = x["_gestalt"].handlung_text
                if e["schritt"] in ("handlung", "drehen", "gehen"):
                    mehr["bilder"] = e["_bilder"]
                if e["schritt"] == "drehen":
                    mehr["ansicht"] = e["ansicht"]
                if e["schritt"] == "gehen":
                    mehr["nach"] = e["nach"]
            ereig.append({"bild": e["ab"], **wer, "name": e["schritt"], "auftritt": auftritt(x["_key"], x.get("von")),
                          **mehr})
    # Regung im Stand und Leben im Hintergrund: Kästen, die pruefe-video.py --regung ausspart
    kaesten = (sz.regung_kaesten() if sz.wesen else []) + sz.figur_regung_kaesten() + sz.leben_kaesten()
    if sz.zweite is not None:
        # die zweite Hälfte lebt im Stand, sobald sie offen ist
        zw, offen = sz.zweite, sz.teil["ab"] + TEILUNG_OEFFNET
        ereig.append({"bild": sz.teil["ab"], "name": "geteilt", "mit": zw.d["id"]})
        for k in (zw.regung_kaesten() if zw.wesen else []) + zw.figur_regung_kaesten() + zw.leben_kaesten():
            if k["bis"] > offen:
                kaesten.append(dict(k, von=max(k["von"], offen), wer=f"{zw.name}.{k['wer']}"))
    if sz.effekt is not None:
        # Ein Effekt bricht die Regeln mit Absicht: Die Prüfung fertiger Videos spart ihn ganz aus
        ereig.append({"bild": sz.effekt["ab"], "name": "effekt", "effekt": sz.effekt["art"]})
        ereig += [{"bild": t["treffer"], "name": "handlung", "klang": t["klang"]} for t in sz.effekt.get("_tut", []) if "klang" in t]
        for was, ab, bis_ in EF.toene(sz.effekt):
            ereig.append({"bild": ab, "name": "effekt-geraeusch" if was == "Geräusch" else "effekt-klang",
                          "effekt": sz.effekt["art"], "klang": bis_ - ab})
        kaesten.append({"wer": "effekt", "art": "effekt", "von": sz.effekt["ab"],
                        "bis": EF.bis(sz) if sz.effekt["_e"].get("vorlage") else sz.n, "kasten": [0, 0, W, H]})
    kaesten = sorted(kaesten, key=lambda x: (x["von"], x["wer"]))
    return {
        "id": sz.d["id"], "name": sz.d["name"], "version": sz.d["version"], "status": sz.d["status"],
        "fps": FPS, "format": [W, H],
        "einstellungen": [{k: v for k, v in e.items() if k in ("bild", "stufe", "motive", "fahrt", "zoom")}
                          for e in sz.einstellungen],
        "ereignisse": sorted(ereig, key=lambda x: x["bild"]),
        "stimme": sz.stimme,
        "saetze": sz.saetze,
        "bilder": list(sz.alle_bilder()),
        "einblendungen": [_einblendung_aus(sz, eid, x) for eid, x in sz.einblendungen.items()],
        **({"karte": sz.karte_aus()} if sz.karte is not None else {}),
        **({"geteilt": {"mit": sz.zweite.d["id"], "seite": sz.teil.get("seite", "rechts"), "ab": sz.teil["ab"],
                        "offen": sz.teil["ab"] + TEILUNG_BILDER}} if sz.zweite is not None else {}),
        # scripts/effekt-bilder.mjs setzt seine Bilder in „bilder“ ein
        **({"effekt": EF.aus(sz, HAUS)} if sz.effekt is not None else {}),
        **({"regung": kaesten} if kaesten else {}),
    }


def selbsttest():
    """Fehlerhafte Abwandlungen der Szene sequenz.json müssen ihren Fehler melden,
    der Takt muss die erwarteten Bilder setzen."""
    import copy
    import tempfile
    basis = json.load(open(os.path.join(QUELLE, "sequenz.json"), encoding="utf-8"))
    falsch = []

    # Striche in der Nähe: Totale 1, Halbnah 1,6, dazwischen gleichmäßig je Verdopplung
    if [round(strich_faktor(z), 3) for z in (0.5, 1, 2, 4, 5)] != [1, 1, 1.265, 1.6, 1.6]:
        falsch.append("Striche wachsen in der Nähe nicht wie in regeln.json")
    # Bezeichnungen stehen in Großbuchstaben: „ß“ ist im Bild SS und so breit wie zwei Zeichen
    if breite_bezeichnung("Bleibt draußen", 24) != breite_bezeichnung("BLEIBT DRAUSSEN", 24):
        falsch.append("Breite einer Bezeichnung mit ß passt nicht zum Film (SS)")

    def szene(aendern, d0=basis):
        d = copy.deepcopy(d0)
        aendern(d)
        with tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8") as fh:
            json.dump(d, fh, ensure_ascii=False)
        try:
            return Szene(fh.name)
        finally:
            os.unlink(fh.name)

    faelle = []

    def erwarte(name, aendern, teil, d0=basis):
        faelle.append(name)
        try:
            fehler, _ = pruefe(szene(aendern, d0))
        except ValueError as x:
            fehler = [str(x)]
        if not any(teil in x for x in fehler):
            falsch.append(f"{name}: erwartet „{teil}“, gemeldet {fehler}")

    sz = szene(lambda d: None)
    ab = {(a, r, e.get("zustand", e.get("bewegung", e.get("stufe")))): e.get("ab", e.get("bild"))
          for a, r, e in sz._spuren()}
    soll = {("figur", "a", "zeigen"): 28, ("ding", "tafel", "beschrieben"): 50,
            ("ding", "tafel", "markiert"): 139, ("kamera", None, "detail"): 175,
            ("ding", "bildschirm", "erledigt"): 242}
    if ab != soll:
        falsch.append(f"Takt: erwartet {soll}, gesetzt {ab}")
    if pruefe(sz)[0]:
        falsch.append(f"sequenz.json: {pruefe(sz)[0]}")
    mitte = sz.einstellungen[1]["bild"] + 7
    if sz.motive_gruen(mitte) != ["a", "tafel"] or sz.bild(mitte).count(B.SIG) != 1:
        falsch.append("Grün während der Fahrt nicht beim alten Motiv")

    def schnitt(d):
        d["kamera"][1].pop("fahrt")
    erwarte("Schnitt", schnitt, "Schnitt in derselben Bühne")

    def klang_im_satz(d):
        e = d["dinge"][0]["spur"][1]
        e.pop("wort")
        e["ab"] = 100
    erwarte("Klang im Satz", klang_im_satz, "liegt über dem Wort")

    def kurz(d):
        d["bilder"] = 200
    erwarte("Stimme zu lang", kurz, "die Stimme endet nach dem letzten Bild")

    def doppelt(d):
        d["dinge"][0]["spur"][0]["ab"] = 40
    erwarte("ab und wort", doppelt, "entweder ab/bild oder wort")

    def ohne_stimme(d):
        d.pop("stimme")
    erwarte("ohne Stimme", ohne_stimme, "Stichwort ohne Stimme")

    def frontal(d):
        d["figuren"][0]["spur"] = [{"bewegung": "gehen", "wort": [0, 2]}]
    erwarte("Gehen frontal", frontal, "geht frontal oder von hinten")

    def hinaus(d):
        d["figuren"][0]["theta"] = 90
        d["figuren"][0]["spur"] = [{"bewegung": "gehen", "wort": [0, 2], "schleifen": 8}]
    erwarte("Bühne verlassen", hinaus, "verlässt die Bühne")

    # Pausen aus der Aufnahme: ohne Klang wie gesprochen, ein Klang dehnt, kürzt aber nie
    def pause(i, n):
        def aendern(d):
            d["stimme"]["saetze"][i]["pause"] = n
        return aendern
    s = szene(pause(0, 30)).saetze
    if s[1]["ab"] != s[0]["bis"] + 30 or s[0]["gedehnt"] != 0:
        falsch.append(f"Pause 30 nach Satz 0 nicht übernommen: {s[:2]}")
    s = szene(pause(1, 40)).saetze
    if s[1]["gedehnt"] != 0 or s[2]["ab"] != s[1]["bis"] + 40:
        falsch.append(f"Klang kürzer als die Pause hat gedehnt: {s[1:]}")
    s = szene(pause(1, 5)).saetze
    if s[1]["gedehnt"] != 17 + SATZPAUSE - 5 or s[2]["ab"] != s[1]["bis"] + 17 + SATZPAUSE:
        falsch.append(f"Klang länger als die Pause hat nicht gedehnt: {s[1:]}")
    erwarte("Pause negativ", pause(0, -1), "Pause muss eine ganze Zahl")

    # Raster der Hintergrundmusik: Sätze und Szenenende auf einem Viertel, Pausen nur gedehnt
    def auf_raster(d):
        d["stimme"]["raster"] = True
    mit, viertel = szene(auf_raster), {round(k * RASTER_BILDER / RASTER_VIERTEL) for k in range(400)}
    if not all(s["ab"] in viertel and 0 <= s["gedehnt"] for s in mit.saetze) or mit.n not in viertel:
        falsch.append(f"Raster: Sätze {[s['ab'] for s in mit.saetze]}, Ende {mit.n} nicht auf dem Schlag")
    if any(m["ab"] < o["ab"] for m, o in zip(mit.saetze, sz.saetze)) or mit.saetze[0]["ab"] - sz.saetze[0]["ab"] > 10:
        falsch.append(f"Raster kürzt oder dehnt um mehr als ein Viertel: {mit.saetze}")
    if [auf_schlag(x) for x in (0, 1, 11, 12, 75, 76)] != [0, 11, 11, 21, 75, 86]:
        falsch.append(f"auf_schlag rechnet falsch: {[auf_schlag(x) for x in (0, 1, 11, 12, 75, 76)]}")
    erwarte("Raster kein Wahrheitswert", lambda d: d["stimme"].update(raster=1), "true oder false")

    # Zwischen zwei Szenen 1,7 s still: 0,6 s Vorlauf der Stimme, 1,1 s Standbild am Ende
    if sz.n - sz._ende() != 33:
        falsch.append(f"Standbild am Ende {sz.n - sz._ende()} statt 33 Bilder")

    def frueh(d):
        d["stimme"]["ab"] = 10
    erwarte("Stimme zu früh", frueh, "die Stimme beginnt vor Bild 18")

    def knapp(d):
        d["bilder"] = sz._ende() + 20
    erwarte("Standbild zu kurz", knapp, "die letzten 33 Bilder sind kein Standbild")

    # Einblendungen (VIDEO.md Abschnitt 6): Eine Szene ohne Bühne trägt nur Einblendungen,
    # sie kommen im Takt wie jede Bewegung, ein Marker wächst 9 Bilder nach dem Erscheinen
    tafel = {"id": "kamera.szene.einblendung", "name": "Einblendungen", "version": "0.1.0",
             "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
             "stimme": {"ab": 18, "saetze": [{"text": "Die Brücke hat drei Felder.", "woerter": [10] * 5}]},
             "einblendungen": [
                 {"id": "titel", "art": "zeile", "text": "Fluss-Brücke", "ort": [120, 120], "wort": [0, 1]},
                 {"id": "felder", "art": "bezeichnung", "text": "drei *Felder*", "ort": [120, 260], "wort": [0, 2]},
                 {"id": "achse", "art": "linie", "ort": [120, 400], "bis": [1800, 400], "wort": [0, 3]}]}
    sz = szene(lambda d: None, tafel)
    ab = {r: e["ab"] for a, r, e in sz._spuren()}
    if ab != {"titel": 24, "felder": 39, "achse": 78}:
        falsch.append(f"Takt der Einblendungen: erwartet titel 24, felder 39, achse 78, gesetzt {ab}")
    fehler, mess = pruefe(sz)
    if fehler or mess.get("einblendungen") != 3 or mess.get("gruen_max") != 1 or sz.n != 78 + 15 + 33:
        falsch.append(f"Szene ohne Bühne: {fehler}, {mess.get('einblendungen')} Einblendungen, "
                      f"Grün {mess.get('gruen_max')}, {sz.n} Bilder")
    if sz.marker_ab() != [39 + 15 + 9]:
        falsch.append(f"Marker ab {sz.marker_ab()} statt [63]")
    aus = bilder_json(sz)["einblendungen"]
    if aus[1] != {"id": "felder", "art": "bezeichnung", "ab": 39, "x": 120, "y": 260, "anker": "oben-links",
                  "text": "drei *Felder*"}:
        falsch.append(f"Einblendung in den Bildern: {aus[1]}")

    def eb(i, **felder):
        def aendern(d):
            d["einblendungen"][i].update(felder)
            for k in [k for k, v in felder.items() if v is None]:
                d["einblendungen"][i].pop(k)
        return aendern
    sz = szene(eb(0, art="schritt", nummer=1, ort=[960, 200]), tafel)
    if sz.einblendung_ort("titel") != (960, 200, "oben-mitte"):
        falsch.append(f"Schritt steht nicht mittig über seinem Ort: {sz.einblendung_ort('titel')}")
    erwarte("Art unbekannt", eb(0, art="kreis"), "Art der Einblendung", tafel)
    erwarte("Feld unbekannt", eb(0, farbe="gruen"), "unbekanntes Feld „farbe“", tafel)
    erwarte("Ort und Ding", eb(1, an="tafel"), "entweder an einem Ort", tafel)
    erwarte("Bezeichnung ohne Text", eb(1, text=None), "braucht „text“", tafel)
    erwarte("Karte ohne Titel", eb(1, art="karte", text=None, zeilen=["eins"]), "braucht „titel“", tafel)
    erwarte("Linie ohne Ende", eb(2, bis=None), "braucht „bis“", tafel)
    erwarte("Zwei Marker", eb(1, text="*drei* *Felder*"), "höchstens ein Marker", tafel)
    erwarte("Im Untertitel", eb(1, ort=[120, 900]), "außerhalb der freien Fläche", tafel)
    erwarte("Linie bis in den Rand", eb(2, bis=[1880, 400]), "außerhalb der freien Fläche", tafel)
    erwarte("Zugleich", eb(1, wort=None, ab=30), "Einblendung titel und Einblendung felder bewegen sich zugleich", tafel)
    erwarte("Bezeichnungen übereinander", eb(0, art="bezeichnung", ort=[300, 240]),
            "Einblendung titel und Einblendung felder überdecken sich", tafel)
    # Karte, Zeile und Schritt haben ihr Maß aus den Zeichenbreiten: Sie liegen ganz in der freien
    # Fläche und überdecken nichts; eine Karte bricht keine Zeile um
    karte = dict(art="karte", text=None, titel="Offizielle Ablage", zeilen=["nicht verzeichnet"])
    sz = szene(eb(1, ort=[1100, 120], **karte), tafel)
    if pruefe(sz)[0] or [round(v) for v in sz.einblendung_kasten("felder")] != [1100, 120, 1656, 336]:
        falsch.append(f"Karte in der freien Fläche: {pruefe(sz)[0]}, Kasten {sz.einblendung_kasten('felder')}")
    erwarte("Karte im Rand", eb(1, ort=[1340, 120], **karte), "außerhalb der freien Fläche", tafel)
    # Titel und Zeilen brechen in der Karte um wie im Film, an Leerzeichen, Bindestrich und weichem Trennstrich;
    # Maße am gerenderten Film gemessen (Karte 760 px mit Kante, drei Zeilen Titel, 12 px Schatten)
    sz = szene(eb(1, art="karte", text=None, ort=[240, 110], bezeichnung="Bestand", titel="Verzeichnis der Brücken\xadpfeilerprüfungen",
                  zeilen=["Pegel und Planung", "jedes Jahr"]), tafel)
    if [round(v) for v in sz.einblendung_kasten("felder")] != [240, 110, 1012, 589]:
        falsch.append(f"Umgebrochene Karte: Kasten {sz.einblendung_kasten('felder')} statt (240, 110, 1012, 589)")
    erwarte("Wort breiter als die Karte", eb(1, art="karte", text=None, titel="Brückenpfeilerfundamentprüfung"),
            "passt in keine Zeile der Karte (höchstens 682 px)", tafel)
    erwarte("Zeile in den Rand", eb(0, text="Wie die Brücke über den Fluss kommt", ort=[800, 120]),
            "außerhalb der freien Fläche", tafel)
    erwarte("Zeile über der Bezeichnung", eb(1, ort=[300, 150]),
            "Einblendung titel und Einblendung felder überdecken sich", tafel)
    erwarte("Schritt in den Rand", eb(0, art="schritt", nummer=1, ort=[1760, 200]), "außerhalb der freien Fläche", tafel)

    def figur_ohne_buehne(d):
        d["figuren"] = [{"id": "a", "ort": [1, 1], "theta": 0, "sichtbar_ab": 0, "spur": []}]
    erwarte("Figur ohne Bühne", figur_ohne_buehne, "Ohne Bühne", tafel)

    # Auf der Bühne: eine Bezeichnung steht über ihrem Ding, wie die Kamera es zeigt
    def ohne_fahrt(d):
        d["kamera"] = d["kamera"][:1]
        d["einblendungen"] = [{"id": "l", "art": "bezeichnung", "text": "Tafel", "an": "tafel", "ab": 100}]
    sz = szene(ohne_fahrt)
    x, y, anker = sz.einblendung_ort("l")
    z, c, _, _ = sz.ansicht(100)
    x0, y0, x1, _ = im_bild(sz.rahmen("tafel", 100, 101), z, c)
    if anker != "unten-mitte" or not x0 < x < x1 or y != round(y0 - EINBLENDUNG_ABSTAND) or pruefe(sz)[0]:
        falsch.append(f"Bezeichnung am Ding: ({x}, {y}, {anker}), Ding ({x0:.0f}, {y0:.0f}, {x1:.0f}), {pruefe(sz)[0]}")

    def einblendung(**x):
        def aendern(d):
            d["einblendungen"] = [dict({"id": "l", "art": "bezeichnung", "text": "Tisch"}, **x)]
        return aendern

    # Eine Einblendung verdeckt keine Figur und kein Ding, solange sie steht; der Umriss eines Dings ist
    # die Hülle seiner Linien, sein umschließendes Rechteck wäre zu groß (hier: leere Ecke über der Tafel)
    def still(**x):
        def aendern(d):
            d["kamera"] = d["kamera"][:1]
            d["einblendungen"] = [dict({"id": "l", "art": "bezeichnung", "text": "Tisch", "ab": 100}, **x)]
        return aendern
    if pruefe(szene(still(ort=[560, 326])))[0]:
        falsch.append(f"Bezeichnung über der leeren Ecke der Tafel: {pruefe(szene(still(ort=[560, 326])))[0]}")
    erwarte("Über der Figur", still(ort=[1100, 400]), "Einblendung l verdeckt Figur a (ab Bild 100)")
    erwarte("Über einem Ding", still(ort=[700, 400]), "Einblendung l verdeckt Ding tafel (ab Bild 100)")
    erwarte("Über dem, was auf dem Ding steht", still(an="tisch"), "Einblendung l verdeckt Ding bildschirm")
    erwarte("Fahrt unter die Bezeichnung", einblendung(ort=[880, 320], ab=100), "Einblendung l verdeckt Ding bildschirm (ab Bild 186)")
    weg = json.load(open(os.path.join(QUELLE, "weg.json"), encoding="utf-8"))
    erwarte("Figur geht unter die Bezeichnung", einblendung(ort=[860, 220], ab=0), "Einblendung l verdeckt Figur a (ab Bild 72)", weg)
    erwarte("Ding unbekannt", einblendung(an="kiste", ab=100), "kein Ding der Szene")
    erwarte("Zeile am Ding", einblendung(art="zeile", an="tisch", ab=100), "nur eine Bezeichnung oder ein Zeichen steht an einem Ding")
    erwarte("Am Ding vor der Fahrt", einblendung(an="tisch", ab=100), "die Kamera fährt danach")
    erwarte("In der Fahrt", einblendung(ort=[120, 120], ab=176), "Einblendung l bewegt sich während einer Fahrt")
    erwarte("Marker und grünes Ding", einblendung(ort=[120, 120], ab=100, text="drei *Fragen*"), "2 grüne Stellen")

    # Tabelle: Spalten erscheinen mit ihrem Stichwort, eins nach dem anderen
    tab = {"id": "kamera.szene.tabelle", "name": "Tabelle", "version": "0.1.0",
           "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
           "stimme": {"ab": 18, "saetze": [{"text": "Jedes Feld hat Länge, Last und Prüfung.", "woerter": [10] * 7}]},
           "einblendungen": [
               {"id": "felder", "art": "tabelle", "ort": [120, 120], "wort": [0, 1],
                "tabelle": {"spalten": ["Feld", "Länge", "Last", "Prüfung"],
                            "zeilen": [["Nord", "42 m", "40 t", "✓"], ["Mitte", "60 m", "*unklar*", "–"]],
                            "luecken": [[1, 2]]},
                "schritte": [{"spalte": 1, "wort": [0, 3]}, {"spalte": 2, "wort": [0, 4]},
                             {"spalte": 3, "wort": [0, 6]}]}]}
    sz = szene(lambda d: None, tab)
    x = sz.einblendungen["felder"]
    takt = [x["ab"]] + [s["ab"] for s in x["schritte"]]
    if takt != [24, 44, 59, 98] or sz.marker_ab() != [83] or sz.n != 113 + STANDBILD:
        falsch.append(f"Takt der Tabelle: erwartet [24, 44, 59, 98], Marker 83, {113 + STANDBILD} Bilder; "
                      f"gesetzt {takt}, Marker {sz.marker_ab()}, {sz.n} Bilder")
    fehler, mess = pruefe(sz)
    if fehler or mess.get("gruen_max") != 1:
        falsch.append(f"Tabelle: {fehler}, Grün {mess.get('gruen_max')}")
    aus = bilder_json(sz)["einblendungen"][0]["tabelle"]
    if aus["kopf_ab"] != [24, 44, 59, 98] or aus["zellen_ab"] != [[24, 44, 59, 98]] * 2 \
            or aus["breiten"] != [130, 151, 142, 192] or aus["luecken"] != [[1, 2]]:
        falsch.append(f"Tabelle in den Bildern: {aus}")
    teile = sz.einblendung_teile({"art": "tabelle", "tabelle": {"spalten": ["a", "b", "c"], "zeilen": [["1", "2", "3"]] * 2},
                                  "schritte": [{"spalte": 1}, {"kopf": 1}, {"zeile": 0}]})
    if (teile[("kopf", 1)], teile[("zelle", 0, 1)], teile[("zelle", 0, 2)], teile[("zelle", 1, 2)]) != (1, 0, 2, None):
        falsch.append(f"Teile der Tabelle: Kopf und Feld vor Spalte und Zeile, sonst der frühere Schritt: {teile}")
    if (zahl(1240), zahl(2.5), zahl(12500.75)) != ("1.240", "2,5", "12.500,75"):
        falsch.append(f"Zahl im Bild: {zahl(1240)}, {zahl(2.5)}, {zahl(12500.75)}")
    global SPRACHE
    SPRACHE = "en"
    englisch = [zahl(1240), zahl(2.5), zahl(12500.75)]
    SPRACHE = "de"
    if englisch != ["1,240", "2.5", "12,500.75"]:
        falsch.append(f"Zahl im Bild, englisch: {englisch}")

    def tb(**felder):
        def aendern(d):
            x = d["einblendungen"][0]
            for k, v in felder.items():
                if k in ("spalten", "zeilen", "luecken"):
                    x["tabelle"][k] = v
                elif v is None:
                    x.pop(k)
                else:
                    x[k] = v
        return aendern
    zeilen = tab["einblendungen"][0]["tabelle"]["zeilen"]
    schritte = tab["einblendungen"][0]["schritte"]
    erwarte("Zeile zu kurz", tb(zeilen=[["Nord", "42 m", "40 t"]]), "Zeile 0 hat 3 Felder, die Tabelle 4 Spalten", tab)
    erwarte("Satz im Feld", tb(zeilen=[["Nord", "42 m", "40 t", "geprüft\nim Mai"], zeilen[1]]),
            "ein Feld ist ein Stichwort in einer Zeile", tab)
    erwarte("Prüfzeichen mit Text", tb(zeilen=[["Nord", "42 m", "40 t", "✓ ja"], zeilen[1]]),
            "steht allein in seinem Feld", tab)
    erwarte("Zwei Marker", tb(zeilen=[["*Nord*", "42 m", "40 t", "✓"], zeilen[1]]), "höchstens ein Marker", tab)
    erwarte("Lücke außerhalb", tb(luecken=[[2, 0]]), "Lücke [2, 0] ist kein Feld", tab)
    erwarte("Schritt ohne Teil", tb(schritte=[{"wort": [0, 3]}]), "nennt genau einen Teil", tab)
    erwarte("Schritt mit zwei Teilen", tb(schritte=[{"spalte": 1, "zeile": 0, "wort": [0, 3]}]),
            "nennt genau einen Teil", tab)
    erwarte("Spalte fehlt", tb(schritte=[{"spalte": 4, "wort": [0, 3]}]), "spalte 4 gibt es nicht", tab)
    erwarte("Schritt ohne Neues", tb(schritte=[schritte[0], {"spalte": 1, "wort": [0, 4]}]), "Schritt 1 zeigt nichts", tab)
    erwarte("Schritt ohne Stichwort", tb(schritte=[{"spalte": 1}]), "entweder „wort“ oder „ab“", tab)
    erwarte("Schritt vor dem Blatt", tb(schritte=[{"spalte": 1, "ab": 30}]), "Schritt 0 beginnt in Bild 30", tab)
    erwarte("Schritte außer der Reihe", tb(schritte=[{"spalte": 1, "wort": [0, 4]}, {"spalte": 2, "wort": [0, 3]}]),
            "Schritt 1 beginnt in Bild 44", tab)
    erwarte("Tabelle zu breit", tb(ort=[1300, 120]), "außerhalb der freien Fläche", tab)
    erwarte("Bezeichnung auf der Tabelle", lambda d: d["einblendungen"].append(
        {"id": "pruefung", "art": "bezeichnung", "text": "Prüfung", "ort": [300, 200], "wort": [0, 6]}),
        "Einblendung felder und Einblendung pruefung überdecken sich", tab)
    erwarte("Tabelle mit Text", tb(text="Felder"), "tabelle hat kein Feld „text“", tab)

    def zeile_dazu(ab):
        def aendern(d):
            d["einblendungen"].append({"id": "titel", "art": "zeile", "text": "Fluss-Brücke", "ort": [120, 600], "ab": ab})
        return aendern
    erwarte("Zugleich mit einem Schritt", zeile_dazu(50),
            "Einblendung felder und Einblendung titel bewegen sich zugleich", tab)

    # Balkenbild: ohne Schritte wachsen alle Balken zusammen, dann der Marker am Wert
    bal = {"id": "kamera.szene.balken", "name": "Balken", "version": "0.1.0",
           "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
           "stimme": {"ab": 18, "saetze": [{"text": "Drei Brücken tragen verschieden viel Last.", "woerter": [10] * 6}]},
           "einblendungen": [{"id": "last", "art": "balken", "ort": [120, 120], "wort": [0, 0], "marker": 0,
                              "balken": [["Fluss-Brücke", 1240], ["Steg", 310], ["Bahnbrücke", 2480]]}]}
    sz = szene(lambda d: None, bal)
    aus = bilder_json(sz)["einblendungen"][0]
    if [(b["zahl"], b["laenge"], b["ab"]) for b in aus["balken"]] != [("1.240", 320, 38), ("310", 80, 38), ("2.480", 640, 38)] \
            or aus.get("marker_ab") != 62 or sz.n != 78 + STANDBILD or pruefe(sz)[0]:
        falsch.append(f"Balkenbild zusammen: {aus.get('balken')}, Marker {aus.get('marker_ab')}, {sz.n} Bilder, "
                      f"{pruefe(sz)[0]}")

    def je_balken(d):
        d["einblendungen"][0]["schritte"] = [{"balken": i, "wort": [0, 2 + i]} for i in range(3)]
    sz = szene(je_balken, bal)
    aus = bilder_json(sz)["einblendungen"][0]
    if [b["ab"] for b in aus["balken"]] != [34, 73, 88] or aus.get("marker_ab") != 58 or pruefe(sz)[0]:
        falsch.append(f"Balken mit Stichwort: {[b['ab'] for b in aus['balken']]}, Marker {aus.get('marker_ab')}, "
                      f"{pruefe(sz)[0]}")

    def bk(**felder):
        def aendern(d):
            d["einblendungen"][0].update(felder)
        return aendern
    erwarte("Wert null", bk(balken=[["Steg", 0]], marker=None), "mit einem Wert über 0", bal)
    erwarte("Marker in der Bezeichnung", bk(balken=[["*Steg*", 310]]), "der Marker sitzt am Wert", bal)
    erwarte("Marker ohne Balken", bk(marker=3), "Marker an Balken 3, den es nicht gibt", bal)
    erwarte("Größter Wert über max", bk(max=2000), "„max“ ist mindestens der größte Wert", bal)
    erwarte("Spalte im Balkenbild", bk(schritte=[{"spalte": 0, "wort": [0, 2]}]), "nennt genau einen Teil: balken", bal)
    erwarte("Marker an einer Zeile", lambda d: d["einblendungen"].append(
        {"id": "z", "art": "zeile", "text": "Last", "ort": [120, 700], "ab": 100, "marker": 0}),
        "„marker“ hat nur balken", bal)

    # Gestapelter Balken: Abschnitte wachsen von links mit ihrem Stichwort, ein Wechsel nimmt einen heraus
    sta = {"id": "kamera.szene.stapelbalken", "name": "Gestapelter Balken", "version": "0.1.0",
           "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
           "stimme": {"ab": 18, "saetze": [
               {"text": "Die Brücke kostet Planung, Bau, Prüfung und Puffer.", "woerter": [10] * 8},
               {"text": "Ohne Puffer wird es knapp.", "woerter": [10] * 5}]},
           "einblendungen": [{"id": "kosten", "art": "stapelbalken", "ort": [120, 120], "wort": [0, 0], "marker": 1,
                              "stapelbalken": {"abschnitte": [["Planung", 120], ["Bau", 640], ["Prüfung", 80],
                                                              ["Puffer", 60]], "gestrichelt": [3]},
                              "schritte": [{"abschnitt": 1, "wort": [0, 4]}, {"abschnitt": 2, "wort": [0, 5]},
                                           {"abschnitt": 3, "wort": [0, 7]},
                                           {"wechsel": [120, 640, 80, 0], "wort": [1, 1]}]}]}
    sz = szene(lambda d: None, sta)
    x = sz.einblendungen["kosten"]
    takt = [x["ab"]] + [s["ab"] for s in x["schritte"]]
    aus = bilder_json(sz)["einblendungen"][0]
    ab_ = aus["stapelbalken"]["abschnitte"]
    if takt != [14, 54, 93, 108, 123] or aus.get("marker_ab") != 78 or sz.n != 157 + STANDBILD \
            or [a["ab"] for a in ab_] != [38, 54, 93, 108] or [a["breiten"] for a in ab_] != [[160, 160], [853, 853], [107, 107], [80, 0]] \
            or [a["reihen"] for a in ab_] != [[1, 1], [0, 0], [1, 0], [0, None]] or aus["stapelbalken"]["wechsel_ab"] != [123] \
            or pruefe(sz)[0]:
        falsch.append(f"Gestapelter Balken: Takt {takt}, Marker {aus.get('marker_ab')}, {sz.n} Bilder, {ab_}, {pruefe(sz)[0]}")
    teile = sz.marker_schritt({"art": "stapelbalken", "marker": 0, "stapelbalken": {"abschnitte": [["a", 1], ["b", 2]]},
                               "schritte": [{"abschnitt": 1}, {"wechsel": [2, 2]}, {"wechsel": [2, 1]}]})
    if teile != 1:
        falsch.append(f"Marker im gestapelten Balken nach dem letzten Wechsel seines Werts: Schritt {teile}, erwartet 1")

    def stb(**felder):
        def aendern(d):
            x = d["einblendungen"][0]
            for k, v in felder.items():
                if k in ("abschnitte", "gestrichelt", "zahlen"):
                    x["stapelbalken"][k] = v
                elif v is None:
                    x.pop(k)
                else:
                    x[k] = v
        return aendern
    sch = sta["einblendungen"][0]["schritte"]
    erwarte("Ein Abschnitt", stb(abschnitte=[["Bau", 640]], schritte=None, marker=None),
            "mindestens zwei Abschnitte", sta)
    erwarte("Abschnitt null", stb(abschnitte=[["Planung", 120], ["Bau", 0]], schritte=None, marker=None, gestrichelt=[]),
            "Abschnitt 1 ist [bezeichnung, wert] mit einem Wert über 0", sta)
    erwarte("Marker in der Bezeichnung des Abschnitts", stb(abschnitte=[["*Planung*", 120], ["Bau", 640]],
            schritte=None, gestrichelt=[]), "ohne Marker", sta)
    erwarte("Gestrichelt ohne Abschnitt", stb(gestrichelt=[4]), "„stapelbalken.gestrichelt“ nennt Abschnitte", sta)
    erwarte("Abschnitte außer der Reihe", stb(schritte=[sch[1], sch[0], sch[2]]),
            "Abschnitt 2 erscheint vor Abschnitt 1", sta)
    erwarte("Wechsel ohne Änderung", stb(schritte=sch[:3] + [{"wechsel": [120, 640, 80, 60], "wort": [1, 1]}]),
            "der Wechsel ändert keinen Wert", sta)
    erwarte("Wechsel mit zu wenig Werten", stb(schritte=sch[:3] + [{"wechsel": [120, 640], "wort": [1, 1]}]),
            "„wechsel“ nennt 4 Werte", sta)
    erwarte("Herausgenommen kommt zurück", stb(schritte=sch + [{"wechsel": [120, 640, 80, 60], "wort": [1, 4]}]),
            "Abschnitt 3 ist herausgenommen und kommt nicht zurück", sta)
    erwarte("Marker herausgenommen", stb(marker=3), "nimmt den Abschnitt mit dem Marker heraus", sta)
    erwarte("Abschnitt nach dem Wechsel", stb(schritte=[sch[0], sch[1], sch[3], sch[2]]),
            "Schritt 3: ein Abschnitt erscheint nach dem Wechsel", sta)
    erwarte("Summe über max", stb(max=800), "„max“ ist mindestens die Summe des längsten Stands", sta)
    erwarte("Balken im gestapelten Balken", stb(schritte=[{"balken": 1, "wort": [0, 4]}]),
            "nennt genau einen Teil: abschnitt, wechsel", sta)
    erwarte("Bis im gestapelten Balken", stb(schritte=[{"abschnitt": 1, "bis": 2, "wort": [0, 4]}]),
            "unbekanntes Feld „bis“", sta)

    # Liniendiagramm: eine Linie zieht sich bis zum markierten Punkt, der Wert steht, dann der Marker
    lin = {"id": "kamera.szene.liniendiagramm", "name": "Liniendiagramm", "version": "0.1.0",
           "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
           "stimme": {"ab": 18, "saetze": [
               {"text": "Der Pegel steigt im Frühjahr und fällt im Herbst.", "woerter": [10] * 9}]},
           "einblendungen": [{"id": "pegel", "art": "liniendiagramm", "ort": [120, 120], "wort": [0, 1],
                              "marker": [0, 4],
                              "liniendiagramm": {"linien": [["Pegel", [2.1, 2.4, 3.0, 3.6, 4.2, 3.1, 2.5, 2.2]],
                                                            ["Mittel", [2.6] * 8]],
                                                 "achse": [[0, "Jan"], [4, "Mai"], [7, "Aug"]], "einheit": "Meter"},
                              "schritte": [{"linie": 0, "bis": 4, "wort": [0, 3]}, {"linie": 0, "wort": [0, 6]},
                                           {"linie": 1, "wort": [0, 8]}]}]}
    sz = szene(lambda d: None, lin)
    x = sz.einblendungen["pegel"]
    takt = [x["ab"]] + [s["ab"] for s in x["schritte"]]
    aus = bilder_json(sz)["einblendungen"][0]
    ld = aus["liniendiagramm"]
    if takt != [24, 44, 83, 98] or aus.get("marker_ab") != 68 or sz.n != 113 + STANDBILD \
            or aus["marker"]["text"] != "4,2" or aus["marker"]["ab"] != 59 \
            or [l["schritte"] for l in ld["linien"]] != [[{"bis": 4, "ab": 44}, {"bis": 7, "ab": 83}], [{"bis": 7, "ab": 98}]] \
            or [l["ende_y"] for l in ld["linien"]] != [331.5, 287.5] or pruefe(sz)[0]:
        falsch.append(f"Liniendiagramm: Takt {takt}, Marker {aus.get('marker_ab')}, {sz.n} Bilder, {aus.get('marker')}, "
                      f"{[l['schritte'] for l in ld['linien']]}, Enden {[l['ende_y'] for l in ld['linien']]}, {pruefe(sz)[0]}")

    def lnd(**felder):
        def aendern(d):
            x = d["einblendungen"][0]
            for k, v in felder.items():
                if k in ("linien", "achse", "einheit"):
                    x["liniendiagramm"][k] = v
                elif v is None:
                    x.pop(k)
                else:
                    x[k] = v
        return aendern
    linien = lin["einblendungen"][0]["liniendiagramm"]["linien"]
    sch = lin["einblendungen"][0]["schritte"]
    erwarte("Vier Linien", lnd(linien=linien * 2, schritte=None), "1 bis 3 Linien", lin)
    erwarte("Linien verschieden lang", lnd(linien=[linien[0], ["Mittel", [2.6] * 7]]), "gleich viele Punkte (8)", lin)
    erwarte("Zeitpunkte außer der Reihe", lnd(achse=[[4, "Mai"], [0, "Jan"]]), "in der Reihenfolge ihrer Punkte", lin)
    erwarte("Zeitpunkte überdecken sich", lnd(laenge=600, achse=[[4, "Mai"], [5, "Juni"]]),
            "„Mai“ und „Juni“ überdecken sich", lin)
    erwarte("Achsenfeld zu niedrig", lnd(hoehe=120), "mindestens 200 Bildpunkte", lin)
    erwarte("Größter Wert über max im Diagramm", lnd(max=4), "„max“ ist mindestens der größte Wert", lin)
    erwarte("Marker ohne Punkt", lnd(marker=[0, 8]), "Marker [0, 8] ist [linie, punkt]", lin)
    erwarte("Linie läuft durch den Wert", lnd(linien=[["Pegel", [2.1, 2.4, 3.0, 3.6, 1.0, 4.2, 2.5, 2.2]], linien[1]]),
            "die Linie „Pegel“ läuft durch den Wert am Marker", lin)
    erwarte("Wert an der Bezeichnung", lnd(marker=[0, 7]), "der Wert am Marker und die Bezeichnung „Mittel“ überdecken sich", lin)
    erwarte("Linie endet zu früh", lnd(schritte=[sch[0], sch[2]]), "Linie 0 endet bei Punkt 4", lin)
    erwarte("Linie zieht zurück", lnd(schritte=[sch[0], {"linie": 0, "bis": 3, "wort": [0, 6]}, sch[1], sch[2]]),
            "Linie 0 steht schon bis Punkt 4", lin)
    erwarte("Linie ohne Strecke", lnd(schritte=[{"linie": 0, "bis": 0, "wort": [0, 3]}] + sch[1:]),
            "Linie 0 hat keinen Punkt 0 zum Ziehen", lin)
    erwarte("Höhe im Balkenbild", bk(hoehe=300), "„hoehe“ hat nur liniendiagramm", bal)

    # Blatt mit Formen (formen.py): Teile erscheinen mit ihrem Stichwort, der Marker nach seinem Teil
    frm = {"id": "kamera.szene.formen", "name": "Blatt mit Formen", "version": "0.1.0",
           "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
           "stimme": {"ab": 18, "saetze": [
               {"text": "Erst der Antrag, dann der Beschluss, am Ende der Bescheid.", "woerter": [10] * 10}]},
           "einblendungen": [{"id": "f", "art": "zeitstrahl", "ort": [120, 120], "wort": [0, 1],
                              "zeitstrahl": {"stationen": [["März", "Antrag"], ["Mai", "*Beschluss* im Rat"], ["Juni", "Bescheid"]],
                                             "lagen": [0, 0.5, 0.7], "offen": True},
                              "schritte": [{"station": 1, "wort": [0, 5]}, {"station": 2, "wort": [0, 9]}]}]}
    sz = szene(lambda d: None, frm)
    x = sz.einblendungen["f"]
    takt = [x["ab"]] + [s["ab"] for s in x["schritte"]]
    aus = bilder_json(sz)["einblendungen"][0]
    fo_ = aus["formen"]
    kommt = [(g["kommt"], g.get("ab")) for g in fo_["gruppen"]]
    if takt != [24, 64, 104] or aus.get("marker_ab") != 88 or sz.n != 119 + STANDBILD \
            or (fo_["breite"], fo_["hoehe"], fo_["blaetter"]) != (1280, 258, [{"x": 0, "y": 0, "b": 1280, "h": 258, "ab": 24}]) \
            or kommt != [("steht", None)] * 3 + [("zieht", 64), ("steigt", 64), ("steigt", 64)] \
            + [("zieht", 104), ("steigt", 104), ("steigt", 104), ("zieht", 104)] \
            or fo_["gruppen"][5]["formen"][0]["y"] != 181 or fo_["gruppen"][8]["formen"][0]["y"] != 128 \
            or fo_["gruppen"][9]["formen"][0] != {"form": "linie", "punkte": [[758, 100], [1240, 100]], "breite": 3, "strich": [10, 8]} \
            or pruefe(sz)[0]:
        falsch.append(f"Zeitstrahl: Takt {takt}, Marker {aus.get('marker_ab')}, {sz.n} Bilder, {fo_['breite']} × {fo_['hoehe']}, "
                      f"{fo_['blaetter']}, {kommt}, {fo_['gruppen'][5]['formen'][0]}, {fo_['gruppen'][9]['formen'][0]}, {pruefe(sz)[0]}")

    def fo(art, inhalt, schritte=None, **mehr):
        def aendern(d):
            d["einblendungen"] = [{"id": "f", "art": art, "ort": [120, 120], "wort": [0, 1], art: inhalt, **mehr,
                                   **({"schritte": schritte} if schritte else {})}]
        return aendern
    zs = frm["einblendungen"][0]["zeitstrahl"]
    felder = [["*Sofort*", "Planen"], ["Nebenbei", ""]]
    achsen = {"x": ["Aufwand", "gering", "hoch"], "y": ["Wirkung", "gering", "hoch"]}
    seiten = [{"kopf": "Vorher", "zeilen": ["Liste auf Papier", "Anruf"]}, {"kopf": "Nachher", "zeilen": ["Liste im Netz"]}]
    knoten = [{"id": "v", "text": "Verein", "ort": [500, 200]}, {"id": "s", "text": "Stadt", "ort": [150, 100]},
              {"id": "h", "text": "*Hochschule*", "ort": [850, 100]}]
    kanten = [{"von": "v", "nach": "s"}, {"von": "v", "nach": "h", "gestrichelt": True}]
    gut = {"matrix": ({**achsen, "felder": felder}, [{"feld": [0, 1], "wort": [0, 5]}], (1090, 572, 48)),
           "gegenueber": ({"seiten": seiten}, [{"seite": 1, "wort": [0, 5]}, {"zelle": [0, 1], "wort": [0, 9]}], (848, 241, None)),
           "pruefliste": ({"punkte": ["Namen entfernt", "Quelle genannt"], "haken": [0, 1], "gruen": 1, "kopf": "Vorher"},
                          [{"haken": 0, "wort": [0, 5]}, {"haken": 1, "wort": [0, 9]}], (367, 241, 128)),
           "treppe": ({"stufen": ["Papier", "Tabelle", "*Datenbank*"]}, [{"stufe": 1, "wort": [0, 5]}, {"stufe": 2, "wort": [0, 9]}],
                      (833, 368, 128)),
           "netz": ({"knoten": knoten, "kanten": kanten}, [{"knoten": "s", "wort": [0, 5]}, {"knoten": "h", "wort": [0, 9]}],
                    (1009, 266, 128)),
           "fenster": ({"titel": "Anmeldung", "felder": [["Name", "Erika Beispiel"], ["Telefon"]], "knopf": "Anmelden", "gruen": True},
                       [{"feld": 0, "wort": [0, 5]}, {"knopf": True, "wort": [0, 9]}], (740, 493, 128))}
    for art, (inhalt, schritte, soll) in gut.items():
        faelle.append("Blatt mit Formen: " + art)
        sz = szene(fo(art, inhalt, schritte), frm)
        aus = bilder_json(sz)["einblendungen"][0]
        ist = (aus["formen"]["breite"], aus["formen"]["hoehe"], aus.get("marker_ab"))
        if ist != soll or pruefe(sz)[0] or sz.einblendung_rahmen("f") != (120, 120, 120 + soll[0] + 12, 120 + soll[1] + 12):
            falsch.append(f"{art}: Maß und Marker {ist} statt {soll}, {pruefe(sz)[0]}")
    aus = bilder_json(szene(fo("gegenueber", *gut["gegenueber"][:2]), frm))["einblendungen"][0]["formen"]
    if [b["ab"] for b in aus["blaetter"]] != [24, 64] or [g["blatt"] for g in aus["gruppen"]] != [0, 0, 0, 1, 1] \
            or [g.get("ab") for g in aus["gruppen"]] != [None, None, None, None, 104]:
        falsch.append(f"Gegenüberstellung: Blätter {aus['blaetter']}, Gruppen {[(g['blatt'], g.get('ab')) for g in aus['gruppen']]}")
    erwarte("Eine Station", fo("zeitstrahl", {"stationen": zs["stationen"][:1]}), "„zeitstrahl.stationen“ nennt Stationen", frm)
    erwarte("Station vor ihrer Vorgängerin", fo("zeitstrahl", zs, [{"station": 2, "wort": [0, 5]}, {"station": 1, "wort": [0, 9]}]),
            "Station 2 erscheint vor Station 1", frm)
    erwarte("Stationen zu dicht", fo("zeitstrahl", {"stationen": zs["stationen"], "offen": True, "laenge": 400}),
            "die Stationen 0 und 1 liegen zu dicht", frm)
    erwarte("Marker an der Zeit", fo("zeitstrahl", {"stationen": [["*März*", "Antrag"], ["Mai", "Bescheid"]]}),
            "trägt keinen Marker", frm)
    erwarte("Offenes Ende vor der letzten Station", fo("zeitstrahl", zs, [{"offen": True, "wort": [0, 5]}, {"station": 2, "wort": [0, 9]}]),
            "das offene Ende erscheint vor der letzten Station", frm)
    erwarte("Stufe im Zeitstrahl", fo("zeitstrahl", zs, [{"stufe": 1, "wort": [0, 5]}]), "nennt genau einen Teil: station, offen", frm)
    erwarte("Station ohne Platz", fo("zeitstrahl", zs, [{"station": 5, "wort": [0, 5]}]), "station 5 gibt es nicht", frm)
    erwarte("Zeitstrahl mit Marker-Feld", fo("zeitstrahl", zs, marker=1), "„marker“ hat nur", frm)
    erwarte("Feld zu lang", fo("matrix", {**achsen, "felder": [["Sofort und ohne Umweg umsetzen", "Planen"], ["", ""]]}),
            "passt nicht in sein Feld", frm)
    erwarte("Schritt an leerem Feld", fo("matrix", {**achsen, "felder": felder}, [{"feld": [1, 1], "wort": [0, 5]}]),
            "feld [1, 1] gibt es nicht", frm)
    erwarte("Drei Pole", fo("matrix", {"x": ["Aufwand", "gering"], "y": achsen["y"], "felder": felder}), "„matrix.x“ ist [achse, pol, pol]", frm)
    erwarte("Zeile vor ihrem Blatt", fo("gegenueber", {"seiten": seiten}, [{"zelle": [0, 1], "wort": [0, 5]}, {"seite": 1, "wort": [0, 9]}]),
            "Zeile 0 der zweiten Seite erscheint vor ihrem Blatt", frm)
    erwarte("Drei Seiten", fo("gegenueber", {"seiten": seiten + seiten[:1]}), "nennt zwei Seiten", frm)
    erwarte("Kästchen und Marker grün", fo("pruefliste", {"punkte": ["*Namen* entfernt", "Quelle genannt"], "gruen": 0}),
            "höchstens eine grüne Stelle", frm)
    erwarte("Haken vor seinem Punkt", fo("pruefliste", {"punkte": ["Namen entfernt", "Quelle genannt"], "haken": [0]},
                                         [{"haken": 0, "wort": [0, 5]}, {"punkt": 0, "wort": [0, 9]}]),
            "der Haken von Punkt 0 erscheint vor seinem Punkt", frm)
    erwarte("Haken ohne Eintrag", fo("pruefliste", {"punkte": ["Namen entfernt", "Quelle genannt"]}, [{"haken": 0, "wort": [0, 5]}]),
            "haken 0 gibt es nicht", frm)
    erwarte("Stufe zu schmal", fo("treppe", {"stufen": ["Papier", "Schnittstelle"], "stufe": [120, 90, 80]}),
            "passt nicht über seine Stufe", frm)
    erwarte("Stufe vor ihrer Vorgängerin", fo("treppe", {"stufen": ["Papier", "Tabelle", "Datenbank"]},
                                              [{"stufe": 2, "wort": [0, 5]}, {"stufe": 1, "wort": [0, 9]}]),
            "Stufe 2 erscheint vor Stufe 1", frm)
    erwarte("Knoten aufeinander", fo("netz", {"knoten": knoten[:2] + [{"id": "h", "text": "Hochschule", "ort": [520, 230]}], "kanten": kanten}),
            "die Knoten v und h liegen aufeinander", frm)
    erwarte("Kante durch einen Knoten", fo("netz", {"knoten": [knoten[1], {"id": "v", "text": "Verein", "ort": [500, 100]}, knoten[2]],
                                                    "kanten": [{"von": "s", "nach": "h"}]}),
            "läuft durch den Knoten v", frm)
    erwarte("Kante vor ihrem Knoten", fo("netz", {"knoten": knoten, "kanten": kanten},
                                         [{"kante": 0, "wort": [0, 5]}, {"knoten": "s", "wort": [0, 9]}]),
            "Kante 0 erscheint vor ihrem Knoten s", frm)
    erwarte("Knoten am Rand", fo("netz", {"knoten": [{"id": "v", "text": "Verein", "ort": [60, 200]}, knoten[2]], "kanten": [{"von": "v", "nach": "h"}]}),
            "liegt zu nah am Rand des Blatts", frm)
    erwarte("Grün ohne Knopf", fo("fenster", {"titel": "Anmeldung", "felder": [["Name", "Erika Beispiel"]], "gruen": True}),
            "es gibt keinen", frm)
    erwarte("Wert zu lang", fo("fenster", {"titel": "Anmeldung", "breite": 400, "felder": [["Kurs", "Tabellen für den Einstieg am Abend"]]}),
            "passt nicht in sein Feld", frm)
    erwarte("Schritt an Feld ohne Wert", fo("fenster", {"titel": "Anmeldung", "felder": [["Name"], ["Kurs", "Tabellen"]]},
                                            [{"feld": 0, "wort": [0, 5]}]), "feld 0 gibt es nicht", frm)
    erwarte("Blatt mit Formen an einem Ding", lambda d: d["einblendungen"][0].update(an="x") or d["einblendungen"][0].pop("ort"),
            "steht an einem Ort", frm)

    # Karten (formen.py): Begriff, Zitat und Zahl als ganzes Bild, ohne Ort links am Satzrand und mittig
    def ka(art, inhalt, schritte=None, **mehr):
        def aendern(d):
            d["einblendungen"] = [{"id": "f", "art": art, "ab": 0, art: inhalt, **mehr, **({"schritte": schritte} if schritte else {})}]
        return aendern
    begriff = {"begriff": "*Offene* Daten", "zeilen": ["Daten, die alle nutzen dürfen", "frei zugänglich"]}
    zitat = {"zeilen": ["Daten sind dann offen,", "wenn *alle* sie nutzen können."], "von": "Satzung der Stadt"}
    kzahl = {"bezeichnung": "Anträge im Jahr", "zahl": "312", "zeilen": ["davon *84 Prozent* im Netz"]}
    karten = {"begriffskarte": (begriff, [{"begriff": True, "wort": [0, 2]}, {"zeile": 0, "wort": [0, 5]}, {"zeile": 1, "wort": [0, 8]}],
                                (120, 264, 746, 433, 58, True, [("steigt", 0), ("steigt", 34), ("zieht", 34), ("steigt", 73), ("steigt", 94)])),
              "zitatkarte": (zitat, [{"zeile": 0, "wort": [0, 2]}, {"zeile": 1, "wort": [0, 5]}, {"von": True, "wort": [0, 8]}],
                             (120, 278, 1156, 403, 88, False, [("steigt", 34), ("steigt", 64), ("zieht", 103), ("steigt", 103)])),
              "zahlkarte": (kzahl, [{"zahl": True, "wort": [0, 2]}, {"zeile": 0, "wort": [0, 5]}], (120, 286, 641, 387, 88, True, [("steigt", 0), ("steigt", 34), ("steigt", 64)]))}
    for art, (inhalt, schritte, soll) in karten.items():
        faelle.append("Karte: " + art)
        sz = szene(ka(art, inhalt, schritte), frm)
        aus = bilder_json(sz)["einblendungen"][0]
        fo_ = aus["formen"]
        ist = (aus["x"], aus["y"], fo_["breite"], fo_["hoehe"], aus.get("marker_ab"), "ohne_flaeche" in fo_["blaetter"][0],
               [(g["kommt"], g.get("ab")) for g in fo_["gruppen"]])
        if ist != soll or pruefe(sz)[0]:
            falsch.append(f"{art}: {ist} statt {soll}, {pruefe(sz)[0]}")
    sz = szene(ka("zitatkarte", zitat, ort=[400, 200]), frm)
    aus = bilder_json(sz)["einblendungen"][0]
    if (aus["x"], aus["y"]) != (400, 200) or [g["kommt"] for g in aus["formen"]["gruppen"]] != ["steht"] * 4 or pruefe(sz)[0]:
        falsch.append(f"Zitatkarte mit Ort und ohne Schritte: {aus['x']}, {aus['y']}, {aus['formen']['gruppen']}, {pruefe(sz)[0]}")
    erwarte("Begriffskarte ohne Schritte", ka("begriffskarte", begriff), "braucht jeder Teil seinen Schritt", frm)
    erwarte("Zeile vor dem Begriff", ka("begriffskarte", begriff, [{"zeile": 0, "wort": [0, 2]}, {"begriff": True, "wort": [0, 5]},
                                                                  {"zeile": 1, "wort": [0, 8]}]), "Zeile 0 erscheint vor dem Begriff", frm)
    erwarte("Drei Zeilen auf der Begriffskarte", ka("begriffskarte", {**begriff, "zeilen": ["eins", "zwei", "drei"]},
                                                    [{"begriff": True, "wort": [0, 2]}]),
            "„begriffskarte.zeilen“ nennt", frm)
    erwarte("Begriff zu lang", ka("begriffskarte", {"begriff": "Geodateninfrastrukturverordnung der Länder"}, [{"begriff": True, "wort": [0, 2]}]),
            "passt nicht auf die Karte", frm)
    erwarte("Zwei Marker auf einer Karte", ka("begriffskarte", {**begriff, "zeilen": ["Daten, die *alle* nutzen dürfen"]},
                                              [{"begriff": True, "wort": [0, 2]}, {"zeile": 0, "wort": [0, 5]}]),
            "höchstens ein Marker", frm)
    erwarte("Karte an einem Ding", ka("zahlkarte", kzahl, [{"zahl": True, "wort": [0, 2]}, {"zeile": 0, "wort": [0, 5]}], an="x"),
            "steht an einem Ort", frm)
    erwarte("Zitat ohne Herkunft", ka("zitatkarte", {"zeilen": zitat["zeilen"]}), "„zitatkarte“ braucht", frm)
    erwarte("Herkunft vor dem Zitat", ka("zitatkarte", zitat, [{"von": True, "wort": [0, 2]}, {"zeile": 1, "wort": [0, 5]}]),
            "die Herkunft erscheint vor der letzten Zeile", frm)
    erwarte("Zitat zu lang", ka("zitatkarte", {**zitat, "zeilen": ["Offen sind Daten, wenn alle sie nutzen können."]}),
            "passt nicht auf das Blatt des Zitats", frm)
    erwarte("Zwei Zeilen unter der Zahl", ka("zahlkarte", {**kzahl, "zeilen": ["eins", "zwei"]}, [{"zahl": True, "wort": [0, 2]}]),
            "„zahlkarte.zeilen“ nennt", frm)
    erwarte("Stufe auf einer Karte", ka("zitatkarte", zitat, [{"stufe": 0, "wort": [0, 2]}]), "nennt genau einen Teil: zeile, von", frm)

    # Gesprochene Rahmenkarte (VIDEO.md Abschnitt 6, Rahmen): Leitfrage und Zusammenfassung als
    # Szene ohne Bühne mit Stimme; jede Zeile steigt mit ihrem Stichwort, eins nach dem anderen
    lf = {"id": "kamera.szene.leitfrage", "name": "Gesprochene Leitfrage", "version": "0.1.0",
          "status": "experimentell", "beschreibung": "Selbsttest", "bilder": "auto",
          "stimme": {"ab": 18, "saetze": [{"text": "Wie kommt die Brücke über den Fluss?", "woerter": [10] * 7},
                                          {"text": "Und wer prüft den Pegel?", "woerter": [10] * 5}]},
          "karte": {"art": "leitfrage", "zeilen": [{"text": "Wie kommt die Brücke über den Fluss?", "wort": [0, 0]},
                                                   {"text": "Wer prüft den *Pegel*?", "wort": [1, 1]}]}}
    sz = szene(lambda d: None, lf)
    fehler, mess = pruefe(sz)
    karte = bilder_json(sz).get("karte")
    if fehler or mess.get("hinweise") or sz.n != 147 + 33 or mess.get("gruen_max") != 1 or karte != {
            "art": "leitfrage", "zeilen": ["Wie kommt die Brücke über den Fluss?", "Wer prüft den *Pegel*?"],
            "ab": [14, 103], "marker_ab": 127}:
        falsch.append(f"Gesprochene Leitfrage: {fehler}, {mess.get('hinweise')}, {sz.n} Bilder, "
                      f"Grün {mess.get('gruen_max')}, {karte}")
    zf = dict(lf, stimme={"ab": 18, "saetze": [{"text": "Wir messen den Pegel.", "woerter": [10] * 4},
                                                {"text": "Dann prüfen wir die Planung.", "woerter": [10] * 5}]},
              karte={"art": "zusammenfassung", "zeilen": [{"text": "Pegel messen", "wort": [0, 2]},
                                                          {"text": "*Planung* prüfen", "wort": [1, 3]}]})
    sz = szene(lambda d: None, zf)
    fehler, mess = pruefe(sz)
    karte = bilder_json(sz).get("karte")
    # Das Blatt öffnet sich mit dem Schnitt; die erste Zeile wartet 9 Bilder, nachdem es steht
    if fehler or mess.get("hinweise") or sz.n != 132 + 33 or karte != {
            "art": "zusammenfassung", "zeilen": ["Pegel messen", "*Planung* prüfen"], "ab": [34, 93],
            "blatt_ab": 0, "marker_ab": 117}:
        falsch.append(f"Gesprochene Zusammenfassung: {fehler}, {mess.get('hinweise')}, {sz.n} Bilder, {karte}")
    sz = szene(lambda d: d["karte"]["zeilen"][0].update(wort=[0, 0]), zf)
    if [z["ab"] for z in sz.karte["zeilen"]] != [24, 93]:
        falsch.append(f"Erste Zeile vor dem Blatt: {[z.get('ab') for z in sz.karte['zeilen']]} statt [24, 93]")
    # Zwischen zwei Zeilen stehen 9 Bilder, auch wenn ihre Stichworte aufeinander folgen
    sz = szene(lambda d: d["karte"]["zeilen"][1].update(wort=[0, 1]), lf)
    if [z["ab"] for z in sz.karte["zeilen"]] != [14, 38]:
        falsch.append(f"Pause zwischen zwei Zeilen: {[z.get('ab') for z in sz.karte['zeilen']]} statt [14, 38]")
    # Vor dem ersten Stichwort: Die Frage kommt zuerst; bleibt die Karte länger als 1 s ohne Zeile, ein Hinweis
    _, mess = pruefe(szene(lambda d: d["karte"].update(zeilen=d["karte"]["zeilen"][1:]), lf))
    if not any("2,8 s ohne Zeile" in h for h in mess.get("hinweise", [])):
        falsch.append(f"Leere Karte ohne Hinweis: {mess.get('hinweise')}")

    def kt(**felder):
        def aendern(d):
            for k, v in felder.items():
                if v is None:
                    d["karte"].pop(k)
                else:
                    d["karte"][k] = v
        return aendern
    zeilen = lf["karte"]["zeilen"]
    erwarte("Rahmenkarte mit Bühne", lambda d: d.update(buehne={"platte": [4, 4], "hoehe": 12}),
            "Eine Rahmenkarte ist das ganze Bild", lf)
    erwarte("Rahmenkarte mit Einblendung", lambda d: d.update(einblendungen=tafel["einblendungen"][:1]),
            "Eine Rahmenkarte ist das ganze Bild", lf)
    erwarte("Rahmenkarte ohne Stimme", lambda d: d.pop("stimme"), "Rahmenkarte ohne Stimme steht in der Szenenliste", lf)
    erwarte("Rahmenkarte Titel", kt(art="titel"), "Titel und Abspann bleiben still", lf)
    erwarte("Rahmenkarte Feld unbekannt", kt(farbe="gruen"), "unbekanntes Feld „farbe“", lf)
    erwarte("Leitfrage mit vier Zeilen", kt(zeilen=zeilen * 2), "hat 1 bis 3 Zeilen", lf)
    erwarte("Zeile ohne Stichwort", kt(zeilen=[{"text": "Wer prüft?"}]), "braucht text und wort", lf)
    erwarte("Zeile mit ab", kt(zeilen=[{"text": "Wer prüft?", "ab": 40}]), "braucht text und wort", lf)
    erwarte("Zwei Marker", kt(zeilen=[{"text": "*Wie* kommt?", "wort": [0, 0]}, zeilen[1]]),
            "höchstens ein Wort trägt den Marker", lf)
    erwarte("Zeilen außer der Reihe", kt(zeilen=[zeilen[1], zeilen[0]]), "Zeile 1 steigt vor Zeile 0", lf)
    erwarte("Leitfrage zu breit", kt(zeilen=[{"text": "Wie kommt die Brücke über den breiten Fluss?", "wort": [0, 0]},
                                             zeilen[1]]), "höchstens 1680 px passen in eine Zeile", lf)
    erwarte("Zusammenfassung zu breit", lambda d: d["karte"]["zeilen"][0].update(
        text="Pegel messen, Planung prüfen, Bau abnehmen und den Puffer für jede Prüfung am Fluss neu rechnen"),
            "höchstens 1680 px passen in eine Zeile", zf)

    # Fabelwesen auf der Bühne (WESEN.md): Probe wesen.json und Abwandlungen
    wes = json.load(open(os.path.join(QUELLE, "wesen.json"), encoding="utf-8"))
    if pruefe(szene(lambda d: None, wes))[0]:
        falsch.append(f"wesen.json: {pruefe(szene(lambda d: None, wes))[0]}")

    def ws(**felder):
        def aendern(d):
            d["wesen"][0].update(felder)
        return aendern

    def oben(d):
        d["wesen"] = [{"id": "licht", "wesen": "gluehwuermchen", "ort": [6.2, 2.2, 40], "von": "oben",
                       "spur": [{"schritt": "auftritt", "ab": 24}, {"schritt": "gruen", "ab": 81},
                                {"schritt": "abgang", "ab": 162}]}]
        d["einblendungen"] = []
        d["kamera"][0]["motive"] = ["a", "tafel", "licht"]
    sz = szene(oben, wes)
    if pruefe(sz)[0]:
        falsch.append(f"Glühwürmchen von oben: {pruefe(sz)[0]}")

    def unterkante(sz, wid, i):
        """Unterkante des Wesens in Bild i in Bildpunkten, wie _welt es setzt."""
        z, c, _, _ = sz.ansicht(i)
        ox, oy = ANKER[0] - z * c[0], ANKER[1] - z * c[1]
        svg = sz._wesen_zeichnen(wid, i, S0 * z, z, ox, oy)[1]
        y = float(re.search(r'translate\([-\d.]+ ([-\d.]+)\)', svg).group(1))
        x = sz.wesen[wid]
        return oy + y + _wesen(x["_key"], KF * z * x.get("groesse", 1), spiegel=x["_blick"] == "links", tier=x.get("_tier", ()))[1][3]
    z, c, _, _ = sz.ansicht(24)
    if sz.wesen_lage("licht", 24) != ("auftritt", 0.0, 0.0, 1.0) or sz.wesen_im_bild("licht", 200, z, c) \
            or unterkante(sz, "licht", 24) > 0 or unterkante(sz, "licht", 176) > 0 \
            or not 0 < unterkante(sz, "licht", 30) < unterkante(sz, "licht", 39):
        falsch.append("Glühwürmchen: Auftritt beginnt nicht über dem oberen Bildrand, kommt nicht senkrecht "
                      "herunter oder ist nach dem Abgang noch da")
    if pruefe(szene(ws(von="oben"), wes))[0]:
        falsch.append(f"Vogel von oben: {pruefe(szene(ws(von='oben'), wes))[0]}")
    sz = szene(lambda d: d["wesen"][0].update(wesen="yeti", spur=[{"schritt": "auftritt", "ab": 24}]), wes)
    if sz.wesen_lage("vogel", 23) is not None or sz.wesen_lage("vogel", 24) != (None, 1.0, 0.0, 1.0):
        falsch.append("Yeti: harter Auftritt steht nicht mit einem Schnitt da")
    # Wechsel des Gesichts: davor ruhig, 15 Bilder auf der Hauskurve, danach wie die Vorlage; auch
    # beim Yeti, der hart auftritt, ist er eine Bewegung von 15 Bildern
    sz = szene(lambda d: None, wes)
    z, c, _, _ = sz.ansicht(48)
    zeichne = lambda i: sz._wesen_zeichnen("vogel", i, S0 * z, z, 0, 0)[1]
    if [sz.wesen_lage("vogel", i)[3] for i in (40, 48, 63, 100)] != [0.0, 0.0, 1.0, 1.0] \
            or zeichne(40) != zeichne(48) or zeichne(48) == zeichne(55) or zeichne(63) != zeichne(70) \
            or zeichne(63) != sz._wesen_zeichnen("vogel", 63, S0 * z, z, 0, 0)[1]:
        falsch.append("Vogel: Wechsel des Gesichts beginnt nicht ruhig oder steht danach nicht")
    sz = szene(lambda d: d["wesen"][0].update(wesen="yeti", spur=[{"schritt": "auftritt", "ab": 24},
                                                                 {"schritt": "gesicht", "ab": 48}]), wes)
    if sz.wesen_lage("vogel", 55)[3] != 7 / 15 or pruefe(sz)[0]:
        falsch.append(f"Yeti: Wechsel des Gesichts ist keine Bewegung von 15 Bildern {pruefe(sz)[0]}")
    erwarte("Wesen unbekannt", ws(wesen="einhorn"), "unbekanntes Fabelwesen", wes)
    erwarte("Wesen Feld unbekannt", ws(farbe="gruen"), "unbekanntes Feld „farbe“", wes)
    # Auftritt aus dem Boden, nur wo freie Fläche ist; von oben nur, wer fliegt oder hängt (entschieden
    # am 18. 12. 2026)
    erwarte("Wesen von der Seite", ws(von="links"), "kommen nicht von der Seite", wes)
    erwarte("Wesen von hinten", ws(von="hinten"), "„von“ ist unten", wes)
    erwarte("Hamster von oben", ws(wesen="datenhamster", von="oben"), "von oben kommt nur, wer fliegt", wes)
    erwarte("Yeti von oben", ws(wesen="yeti", von="oben"), "steht mit einem Schnitt da, ohne „von“", wes)
    erwarte("Boden am Rand der Platte", ws(ort=[5.9, 0.7]), "von der Kante der Platte", wes)
    erwarte("Boden auf einem Ding", ws(ort=[5.8, 2.4, 20]), "steht aber auf einem Ding", wes)
    erwarte("Boden neben einem Ding", ws(ort=[2.1, 3.6]), "0.85 vom Ding tafel", wes)
    erwarte("Boden unter den Füßen", ws(ort=[3.4, 2.2]), "von den Füßen von Figur a", wes)
    erwarte("Von oben neben der Platte", ws(von="oben", ort=[8.5, 2.4]), "landet neben der Platte", wes)
    erwarte("Von oben durch die Figur", ws(von="oben", ort=[3.9, 2.9]), "sein Weg führt in Bild 24 durch Figur a", wes)
    # Auf ein Ding landen: Das Ding darunter ist der Boden, ein anderes steht weiter im Weg
    hoch = pruefe(szene(ws(von="oben", ort=[1.2, 2.4, 60]), wes))[0]
    if any("durch Ding tafel" in f for f in hoch):
        falsch.append(f"Vogel landet auf der Tafel: {hoch}")
    erwarte("Von oben neben dem Ding", ws(von="oben", ort=[1.6, 3.8, 20]), "durch Ding tafel", wes)
    erwarte("Yeti grün", lambda d: d["wesen"][0].update(wesen="yeti"), "hat keine grüne Stelle", wes)
    erwarte("Schritt doppelt", lambda d: d["wesen"][0]["spur"].append({"schritt": "gruen", "ab": 120}),
            "jeder Schritt höchstens einmal", wes)
    erwarte("Zwei Wesen im Bild", lambda d: d["wesen"].append(
        {"id": "schnecke", "wesen": "schnecke", "ort": [6.5, 4.5]}), "höchstens eines je Bild", wes)
    erwarte("Drei Figuren und ein Wesen", lambda d: d["figuren"].extend(
        [{"id": "b", "ort": [2.5, 3.5], "theta": 0}, {"id": "c", "ort": [4.5, 4.0], "theta": 0}]), "höchstens drei", wes)
    erwarte("Wesen und Figur zugleich", lambda d: d["figuren"][0]["spur"][0].update(ab=30),
            "bewegen sich zugleich", wes)
    erwarte("Grün, bevor das Wesen steht", lambda d: d["wesen"][0]["spur"].pop(1) and d["wesen"][0]["spur"][1].update(ab=30),
            "gruen beginnt in Bild 30, bevor auftritt steht", wes)
    erwarte("Abgang ohne Stand", lambda d: d["wesen"][0]["spur"][3].update(ab=110),
            "vorher steht das Bild 33 Bilder", wes)
    erwarte("Gesicht, bevor das Wesen steht", lambda d: d["wesen"][0]["spur"][1].update(ab=30),
            "gesicht beginnt in Bild 30, bevor auftritt steht", wes)
    erwarte("Grün im Wechsel des Gesichts", lambda d: d["wesen"][0]["spur"][2].update(ab=55),
            "gruen beginnt in Bild 55, bevor gesicht steht", wes)
    erwarte("Strauß wechselt das Gesicht", lambda d: d["wesen"][0].update(
        wesen="strauss", spur=[{"schritt": "auftritt", "ab": 24}, {"schritt": "gesicht", "ab": 48}]),
            "Strauß hat keinen Wechsel des Gesichts", wes)
    erwarte("Gesicht und Figur zugleich", lambda d: d["figuren"][0]["spur"][0].update(ab=52),
            "bewegen sich zugleich", wes)
    erwarte("Einblendung verdeckt Wesen", lambda d: d["einblendungen"][0].update(ort=[1240, 460], an=None)
            or d["einblendungen"][0].pop("an"), "verdeckt Fabelwesen vogel", wes)
    erwarte("Wesen im Detail", lambda d: d["kamera"].__setitem__(0, {"bild": 0, "stufe": "detail", "motive": ["vogel"]}),
            "Detail zeigt nur Dinge", wes)

    # Tiere auf der Bühne (TIERE.md) und Zeichen als Einblendung: Probe tiere.json und Abwandlungen
    tie = json.load(open(os.path.join(QUELLE, "tiere.json"), encoding="utf-8"))
    if pruefe(szene(lambda d: None, tie))[0]:
        falsch.append(f"tiere.json: {pruefe(szene(lambda d: None, tie))[0]}")

    def tr(**felder):
        def aendern(d):
            d["tiere"][0].update(felder)
        return aendern

    def zc(i, **felder):
        def aendern(d):
            d["einblendungen"][i].update(felder)
        return aendern

    sz = szene(lambda d: None, tie)
    if sz.wesen_lage("igel", 48) != ("auftritt", 0.0, 0.0, 1.0) or sz.wesen_lage("igel", 300) is not None:
        falsch.append("Igel: Auftritt beginnt nicht am Rand oder ist nach dem Abgang noch da")
    erwarte("Tier wechselt das Gesicht ohne Miene",
            lambda d: d["tiere"][0]["spur"].insert(1, {"schritt": "gesicht", "ab": 72}), "führt ein Tier in seine Miene", tie)
    erwarte("Tier Miene unbekannt", tr(miene="böse"), "miene ist offen, zu", tie)
    erwarte("Igel trägt ein Blatt", tr(traegt="blatt"), "traegt gibt es nur beim Hund", tie)
    if len({szene(tr(miene=m), tie).bild(120) for m in TI.MIENEN}) != len(TI.MIENEN):
        falsch.append("Igel: zwei Mienen sehen gleich aus")
    links = szene(tr(blick="links"), tie)
    if links.wesen["igel"]["_blick"] != "links" or 'scale(-1 1)' not in links.bild(150) or pruefe(links)[0]:
        falsch.append(f"Igel blickt nach links: nicht gespiegelt oder geprüft mit Fehlern {pruefe(links)[0]}")
    aus = _einblendung_aus(sz, "konsole", sz.einblendungen["konsole"])
    if B.SIG in aus["svg"] or "currentColor" in aus["svg"] or 'width="96"' not in aus["svg"]:
        falsch.append("Zeichen: nicht ganz in Tinte oder Größe falsch")
    pixel = zeichen_svg("icon-pixel-skull", 128)
    if B.SIG in pixel or 'stroke-width="2"' not in pixel:
        falsch.append("Pixelzeichen: Grün wird nicht Tinte oder Strich ist in 128 px nicht 4 px")
    erwarte("Tier unbekannt", tr(tier="einhorn"), "unbekanntes Tier", tie)
    erwarte("Tier Feld unbekannt", tr(wesen="igel"), "unbekanntes Feld „wesen“", tie)
    erwarte("Tier von der Seite", tr(von="rechts"), "kommen nicht von der Seite", tie)
    erwarte("Igel von oben", tr(von="oben"), "von oben kommt nur, wer fliegt", tie)
    erwarte("Tier am Rand der Platte", tr(ort=[5.9, 0.7]), "Tier igel steigt bei [5.9, 0.7] aus dem Boden", tie)
    erwarte("Tier und Figur zugleich", lambda d: d["figuren"][0]["spur"][0].update(ab=60),
            "bewegen sich zugleich", tie)
    erwarte("Tier ohne Stand", lambda d: d["tiere"][0]["spur"][2].update(ab=180),
            "Tier igel: der Abgang beginnt", tie)
    erwarte("Drei Figuren und ein Tier", lambda d: d["figuren"].extend(
        [{"id": "b", "ort": [2.5, 3.5], "theta": 0}, {"id": "c", "ort": [4.5, 4.0], "theta": 0}]), "höchstens drei", tie)
    mit = szene(lambda d: d.__setitem__("wesen", [{"id": "eule", "wesen": "eule", "ort": [2.0, 5.0]}]), tie)
    if any("höchstens eines je Bild" in x for x in pruefe(mit)[0]):
        falsch.append("Tier und Fabelwesen: ein Tier zählt nicht als zweites Fabelwesen")
    erwarte("Kennung doppelt", lambda d: d["tiere"].append({"id": "igel", "tier": "hund", "ort": [6.5, 4.5]}),
            "Kennung doppelt", tie)
    erwarte("Zeichen unbekannt", zc(0, zeichen="nz-gibtesnicht"), "unbekanntes Zeichen", tie)
    erwarte("Zeichen fremde Farbe", zc(0, zeichen="icon-cucumber"), "gibt es im Film nicht", tie)
    erwarte("Zeichen Größe", zc(0, groesse=100), "„groesse“ ist", tie)
    erwarte("Zeichen mit Text", zc(0, text="root"), "zeichen hat kein Feld „text“", tie)
    erwarte("Zeichen mit Grün", zc(0, gruen=True), "gruen", tie)
    erwarte("Zeichen verdeckt Tier", lambda d: (d["einblendungen"][1].update(ort=[1180, 600]),
                                                d["einblendungen"][1].pop("an")), "verdeckt Tier igel", tie)
    erwarte("Zeichen außerhalb", zc(0, ort=[1900, 140]), "außerhalb der freien Fläche", tie)

    # Fassungen auf dem Gerüst mit Loop, Handlung und Gang (WESEN.md, TIERE.md, Abschnitt Bewegung in
    # Szenen): Probe fassung.json und Abwandlungen
    fas = json.load(open(os.path.join(QUELLE, "fassung.json"), encoding="utf-8"))
    if pruefe(szene(lambda d: None, fas))[0]:
        falsch.append(f"fassung.json: {pruefe(szene(lambda d: None, fas))[0]}")

    def fw(**felder):
        def aendern(d):
            d["wesen"][0].update(felder)
        return aendern

    def fs(n, **felder):
        def aendern(d):
            d["wesen"][0]["spur"][n].update(felder)
        return aendern

    sz = szene(lambda d: None, fas)
    abl = sz.fassung_ablauf("hamster")
    sp = {e["schritt"] + str(n): e for n, e in enumerate(sz.wesen["hamster"]["spur"])}
    hb, gb = sp["handlung1"]["_bilder"], sp["gehen3"]["_bilder"]
    if abl[35] is not None or abl[36][0] != "auftritt" or abl[84][0] != "handlung" or abl[84 + hb - 1][0] != "handlung" \
            or abl[84 + hb][0] is not None or abl[180][0] != "drehen" or abl[195][2] != 90 \
            or abl[204 + gb - 1][0] != "gehen" or abl[204 + gb][0] is not None \
            or max(abs(abl[204 + gb - 1][3] - 3.5), abs(abl[204 + gb - 1][4] - 2.7)) > 1e-6 or abl[305][2] != 0:
        falsch.append("Datenhamster: Auftritt, Handlung, Drehen oder Weg liegen nicht auf ihren Bildern oder der Weg "
                      "endet nicht am Ziel")
    if not (abl[210][3] < abl[240][3] and abl[210][4] > abl[240][4]
            and abs(abl[240][3] + abl[240][4] - 6.2) < 1e-6):
        falsch.append("Datenhamster: geht nicht seitlich nach rechts (r wächst, l fällt gleich viel)")
    stand = [i for i in range(66, 84) if abl[i][0] is None]
    bilder_stand = {sz.bild(i) for i in stand}
    sz.regung_an = False
    ruhig = {sz.bild(i) for i in stand}
    sz.regung_an = True
    if len(bilder_stand) < 2 or len(ruhig) != 1:
        falsch.append("Datenhamster: lebt im Stand nicht (Atem, Blinzeln) oder steht ohne Leben nicht still")
    if not any(x["art"] == "leben" and x["wer"] == "hamster" and x["von"] <= 70 < x["bis"]
               for x in sz.regung_kaesten()):
        falsch.append("Datenhamster: kein Kasten für das Leben im Stand (pruefe-video.py --regung)")
    ereig = [e for e in bilder_json(sz)["ereignisse"] if e.get("wesen") == "hamster"]
    if [e["name"] for e in ereig] != ["auftritt", "handlung", "drehen", "gehen", "drehen"] \
            or ereig[1].get("bilder") != hb or ereig[3].get("nach") != [3.5, 2.7] or ereig[0].get("fassung") != "verfeinert":
        falsch.append(f"Datenhamster: Ereignisse im bilder.json falsch ({ereig})")
    erwarte("Fassung mit Grün", lambda d: d["wesen"][0]["spur"].insert(1, {"schritt": "gruen", "ab": 60}),
            "Eine Fassung hat keinen Schritt gruen", fas)
    erwarte("Fassung mit Gesicht", lambda d: d["wesen"][0]["spur"].insert(1, {"schritt": "gesicht", "ab": 60}),
            "Eine Fassung hat keinen Schritt gesicht", fas)
    erwarte("Fassung unbekannt", fw(fassung="umriss"), "hat keine Fassung „umriss“", fas)
    erwarte("Wesen ohne Fassung", fw(wesen="gluehwuermchen", fassung="bestand"), "hat keine Fassung", fas)
    erwarte("Ansicht ohne Fassung", lambda d: d["tiere"][0].pop("fassung"), "„ansicht“ nur mit „fassung“", fas)
    erwarte("Blick mit Fassung", lambda d: d["tiere"][0].update(blick="links"), "nicht mit „blick“", fas)
    erwarte("Ansicht von hinten", fw(ansicht=180), "es gibt keine Rückansicht", fas)
    erwarte("Drehen in dieselbe Ansicht", fs(2, ansicht=0), "in der es schon steht", fas)
    erwarte("Gehen gegen die Blickrichtung", lambda d: d["wesen"][0]["spur"].pop(2), "vorher drehen", fas)
    erwarte("Gehen auf den Betrachter zu", fs(3, nach=[4.0, 4.7]), "nie auf den Betrachter zu", fas)
    erwarte("Gehen ohne Ziel", lambda d: d["wesen"][0]["spur"][3].pop("nach"), "gehen braucht „nach“", fas)
    erwarte("Gehen über die Kante", fs(3, nach=[6.4, -0.2]), "geht über die Kante der Platte", fas)
    erwarte("Gehen durch ein Ding", lambda d: d.__setitem__("dinge", [{"id": "kiste", "ding": "laptop",
                                                                      "ort": [2.8, 3.4, 0]}]),
            "geht durch das Ding kiste", fas)
    erwarte("Goldfisch geht", fw(wesen="goldfisch", fassung="verfeinert", ansicht=90,
                                 spur=[{"schritt": "gehen", "nach": [3.5, 2.7], "ab": 30}]),
            "geht nur mit dem, woran es hängt", fas)
    erwarte("Strauß von vorn", fw(wesen="strauss", fassung="verfeinert", ansicht=0, spur=[]),
            "hat keine Vorderansicht", fas)
    erwarte("Strauß dreht durch die Vorderansicht",
            fw(wesen="strauss", fassung="verfeinert", ansicht=90, spur=[{"schritt": "drehen", "ansicht": -90, "ab": 30}]),
            "dreht sich nicht durch sie hindurch", fas)
    erwarte("Schritte außer der Reihe", fs(4, ab=100), "vor Schritt 3", fas)
    erwarte("Abgang nicht zuletzt", lambda d: d["wesen"][0]["spur"].insert(1, {"schritt": "abgang", "ab": 60}),
            "der Abgang ist der letzte Schritt", fas)
    erwarte("Zeichen an einer Fassung, die danach geht", zc(0, ab=150), "das danach geht; sie geht nicht mit", fas)
    erwarte("Fassung und Tier zugleich", lambda d: d["tiere"][0]["spur"][1].update(ab=220), "zugleich", fas)

    # Orte (ORTE.md): Proben ort-buero.json und ort-bach.json und Abwandlungen
    buero = json.load(open(os.path.join(QUELLE, "ort-buero.json"), encoding="utf-8"))
    bach = json.load(open(os.path.join(QUELLE, "ort-bach.json"), encoding="utf-8"))
    vorplatz = json.load(open(os.path.join(QUELLE, "..", "motive", "ankunft.json"), encoding="utf-8"))
    for name, d0 in (("ort-buero.json", buero), ("ort-bach.json", bach)):
        if pruefe(szene(lambda d: None, d0))[0]:
            falsch.append(f"{name}: {pruefe(szene(lambda d: None, d0))[0]}")
    sz = szene(lambda d: None, buero)
    bs = sz.dinge.get("bildschirm", {})
    if "pflanze" in sz.dinge or bs.get("ding") != "bildschirm" or bs.get("zustand") != "an" \
            or [e["zustand"] for e in bs.get("spur", [])] != ["erledigt"] or sz.d["buehne"]["platte"] != [8, 7]:
        falsch.append("Ort buero: Dinge des Orts, „ohne“ oder Zustand und Spur aus der Szene falsch übernommen")
    if sz.bild(0).count(B.SIG) or sz.bild(sz.n - 1).count(B.SIG) != 1:
        falsch.append("Ort buero: Grün nicht nur am Motiv (der Ort trägt kein Grün)")

    def fig(**felder):
        def aendern(d):
            d["figuren"][0].update(felder)
        return aendern

    def neu_ding(x):
        return lambda d: d.setdefault("dinge", []).append(x)
    erwarte("Ort unbekannt", lambda d: d.update(ort="keller-nass"), "unbekannter Ort", buero)
    erwarte("Stimmung unbekannt", lambda d: d.update(stimmung="gewitter"), "unbekannte Stimmung", buero)
    erwarte("Stimmung ohne Ort", lambda d: d.update(stimmung="regen"), "nur mit „ort“")
    erwarte("Dunkel draußen", lambda d: d.update(stimmung="dunkel"), "nur in Räumen", bach)
    erwarte("Bühne passt nicht zum Ort", lambda d: d.update(buehne={"platte": [9, 7], "hoehe": 12}),
            "„buehne“ entfällt oder nennt sie", buero)
    erwarte("Ding des Orts neu gesetzt", lambda d: d["dinge"][0].update(ort=[3.1, 2.65, 24]),
            "ohne „ding“ und „ort“", buero)
    erwarte("Ding des Orts mit fremdem Feld", lambda d: d["dinge"][0].update(von="oben"), "unbekanntes Feld", buero)
    erwarte("Ohne unbekanntes Ding", lambda d: d.update(ohne=["sofa"]), "kein Ding des Orts", buero)
    erwarte("Ohne und Spur", lambda d: d.update(ohne=["bildschirm"]), "steht unter „ohne“", buero)
    erwarte("Figur in der Wand", fig(ort=[0.1, 3.1]), "in eine Wand, einen Bau oder ins Wasser", buero)
    erwarte("Figur geht ins Wasser", lambda d: d["figuren"][0].update(ort=[2.6, 3.0]),
            "in eine Wand, einen Bau oder ins Wasser", bach)
    erwarte("Ding in der Wand", neu_ding({"id": "kiste", "ding": "akten", "ort": [0.05, 4.0, 0]}),
            "steht nicht auf dem Boden des Orts buero", buero)
    erwarte("Figur im Bau", fig(ort=[1.6, 4.0]), "in eine Wand, einen Bau oder ins Wasser", vorplatz)
    erwarte("Ding im Bau", neu_ding({"id": "kiste", "ding": "akten", "ort": [1.4, 4.0, 0]}),
            "steht nicht auf dem Boden des Orts vorplatz", vorplatz)
    erwarte("Ding im Wasser", neu_ding({"id": "kiste", "ding": "akten", "ort": [4.8, 1.0, 0]}),
            "steht nicht auf dem Boden des Orts bach", bach)
    erwarte("Ding unter dem Ufer", neu_ding({"id": "latte", "ding": "pegel", "ort": [2.0, 1.0, -8]}),
            "nur in der Rinne", bach)
    # Schlucht, Brücke und Boot (27. 12. 2026): Nur über die Brücke geht es auf die andere Seite
    schlucht = json.load(open(os.path.join(CI, "project", "motive", "an-der-schlucht.json"), encoding="utf-8"))
    schlucht.pop("dinge")
    schlucht.update(bilder=150, figuren=[{"id": "a", "ort": [2.4, 3.2], "theta": 45, "spur": [
        {"bewegung": "gehen", "ab": 5, "schleifen": 3}, {"bewegung": "anhalten", "ab": 77}]}])
    schlucht["kamera"][0]["motive"] = ["a"]
    faelle.append("Gang über die Brücke")
    if pruefe(szene(lambda d: None, schlucht))[0]:
        falsch.append(f"Gang über die Brücke: {pruefe(szene(lambda d: None, schlucht))[0]}")
    erwarte("Gang in die Schlucht", lambda d: d.update(ohne=["bruecke"]), "verlässt die Bühne", schlucht)
    ufer = json.load(open(os.path.join(CI, "project", "motive", "am-ufer.json"), encoding="utf-8"))
    erwarte("Boot in falscher Tiefe", neu_ding({"id": "kahn", "ding": "ruderboot", "ort": [9.0, 4.0, -4]}),
            "nur in der Rinne", ufer)
    # Zwei Blickrichtungen (DINGE.md): ein Ding nach links vorn ist ein Spiegelbild mit Grundfläche (b, a)
    blick = json.load(open(os.path.join(QUELLE, "ort-blick.json"), encoding="utf-8"))
    sz = szene(lambda d: None, blick)
    if pruefe(sz)[0]:
        falsch.append(f"ort-blick.json: {pruefe(sz)[0]}")
    if sz.ding_flaeche("schrank") != (3.3, 0.3, 4.5, 1.0) or sz.ding_flaeche("tisch2") != (3.0, 2.6, 5.0, 3.7):
        falsch.append("ort-blick: Grundfläche eines Dings nach links vorn nicht (b, a)")
    if sz.bild(sz.n - 1).count(B.SIG) != 1:
        falsch.append("ort-blick: Grün nicht genau einmal am gespiegelten Bildschirm")
    erwarte("Blick eines Dings unbekannt", neu_ding({"id": "kiste", "ding": "akten", "ort": [5.0, 5.0, 0],
                                                    "blick": "hinten"}), "Blick „hinten“", buero)
    erwarte("Gespiegeltes Ding über dem Rand", neu_ding({"id": "kiste", "ding": "schrank", "ort": [7.0, 3.0, 0],
                                                      "blick": "links"}), "steht nicht auf dem Boden", buero)
    erwarte("Wesen steigt am Ufer auf", lambda d: d.__setitem__("wesen", [
        {"id": "w", "wesen": "gorilla", "ort": [6.2, 1.2], "spur": [{"schritt": "auftritt", "ab": 200}]}]),
        "die Öffnung an seinen Füßen liegt", bach)
    # Licht an und aus (ORTE.md): Probe licht.json, hart mit dem Satzende, Klang in der Pause, Schalter
    licht = json.load(open(os.path.join(QUELLE, "licht.json"), encoding="utf-8"))
    sz = szene(lambda d: None, licht)
    fehler, mess = pruefe(sz)
    if fehler or mess.get("hinweise"):
        falsch.append(f"licht.json: {fehler} {mess.get('hinweise')}")
    aus, an = (e["ab"] for e in sz.d["licht"])
    if (aus, an) != (sz.saetze[1]["bis"], sz.saetze[3]["bis"]) or sz.saetze[1]["gedehnt"] != 9 \
            or [sz.stimmung(i) for i in (aus - 1, aus, an - 1, an)] != ["tag", "dunkel", "dunkel", "tag"]:
        falsch.append(f"licht.json: Licht wechselt nicht hart mit dem Satzende ({aus}, {an}, {sz.saetze})")
    if "lichtfleck" not in sz.bild(aus) or "lichtfleck" in sz.bild(aus - 1) or sz.bild(an) != sz.bild(aus - 1):
        falsch.append("licht.json: Bild nach dem Wechsel nicht dunkel oder nach dem Einschalten nicht wie vorher")
    ereig = [x for x in bilder_json(sz)["ereignisse"] if x["name"] == "licht"]
    if ereig != [{"bild": aus, "licht": "aus", "name": "licht", "klang": 9},
                 {"bild": an, "licht": "an", "name": "licht", "klang": 9}]:
        falsch.append(f"licht.json: Ereignisse des Lichts {ereig}")
    ohne_stimme = lambda d: (d.pop("stimme"), d["figuren"][0].update(spur=[]), d.update(bilder=200))
    def licht_ab(*ab):
        return lambda d: (ohne_stimme(d), d.update(licht=[{"licht": "aus" if n % 2 == 0 else "an", "ab": a}
                                                          for n, a in enumerate(ab)]))
    if pruefe(szene(licht_ab(40, 120), licht))[1].get("hinweise"):
        falsch.append("Licht mit genug Stand davor: Hinweis gemeldet")
    knapp = pruefe(szene(licht_ab(40, 60), licht))[1].get("hinweise", [])
    if not any("nach 20 Bildern Stand" in h for h in knapp):
        falsch.append(f"Licht nach 20 Bildern Stand ohne Hinweis: {knapp}")
    erwarte("Licht draußen", lambda d: d.update(licht=[{"licht": "aus", "ab": 10}]), "nur in Räumen", bach)
    erwarte("Schalter draußen", lambda d: d.update(schalter=True), "nur in Räumen", bach)
    erwarte("Licht ohne Ort", lambda d: d.update(licht=[{"licht": "aus", "ab": 10}]), "nur in einem Raum")
    erwarte("Licht in der Stimmung dunkel", lambda d: d.update(stimmung="dunkel"), "aus ist „dunkel“", licht)
    erwarte("Licht beginnt mit an", lambda d: d["licht"][0].update(licht="an"), "der erste schaltet aus", licht)
    erwarte("Licht mit fremdem Feld", lambda d: d["licht"][0].update(dauer=15), "unbekanntes Feld „dauer“", licht)
    erwarte("Licht außer der Reihe", licht_ab(120, 40), "nicht nach Wechsel 0", licht)
    erwarte("Licht nach dem Ende", licht_ab(40, 250), "Bild 0 bis 199", licht)
    erwarte("Licht während einer Fahrt", lambda d: (licht_ab(40, 120)(d), d["kamera"].append(
        {"bild": 110, "stufe": "totale", "motive": ["buehne"], "fahrt": 30})), "wechselt während einer Fahrt", licht)
    erwarte("Licht zugleich mit einer Bewegung", lambda d: (licht_ab(40, 120)(d), d["figuren"][0].update(
        spur=[{"bewegung": "zeigen", "ab": 30}])), "bewegen sich zugleich", licht)
    erwarte("Klang des Lichts im Satz", lambda d: d["licht"].__setitem__(1, {"licht": "an", "ab": 280, "klang": 9}),
            "Klang des Lichts ab Bild 280 liegt über dem Wort", licht)
    erwarte("Schalter nicht true", lambda d: d.update(schalter="links"), "schalter: true", licht)

    # Leben im Hintergrund (DINGE.md und ORTE.md, entschieden am 21. 12. 2026)
    lbn = json.load(open(os.path.join(QUELLE, "leben.json"), encoding="utf-8"))
    wnd = json.load(open(os.path.join(QUELLE, "wind.json"), encoding="utf-8"))
    sz = szene(lambda d: None, lbn)
    plan = sz.leben_plan()
    for did, (lauf, schlaege) in plan["dinge"].items():
        L = D.LAEUFE[lauf]["bilder"]
        if not schlaege or any(j in plan["belegt"] for t in schlaege for j in range(t, t + L)):
            falsch.append(f"leben.json: {did} ohne Schlag oder mit einem Schlag in einer Bewegung, "
                          f"Einblendung oder Kernaussage")
    a, b = sz.kern_bilder()[0]
    if (a, b) != (sz.saetze[2]["ab"], sz.saetze[2]["bis"]) or not set(range(a, b)) <= plan["belegt"]:
        falsch.append("leben.json: Die Kernaussage (Satz 2) hält das Leben nicht an")
    t = plan["dinge"]["bildschirm"][1][0]
    if sz.leben_werte("bildschirm", t + 3, None) != {"zeilen": 2.0} or sz.leben_werte("bildschirm", t - 1, None) != {}:
        falsch.append("leben.json: Der Bildschirm schreibt seine letzte Zeile nicht im Schlag neu")
    sek = [sz.leben_werte("uhr", i, None)["sekunde"] for i in (0, 30, 60)]
    if sek != [D.SEKUNDE_AB, D.SEKUNDE_AB + 1, D.SEKUNDE_AB + 2]:
        falsch.append(f"leben.json: Sekundenzeiger {sek}")
    ohne = szene(lambda d: d.pop("leben"), lbn)
    sz.regung_an = ohne.regung_an = False        # auch ohne Lidschlag der Figuren
    still = all(sz.bild(i) == ohne.bild(i) for i in range(0, sz.n, 9))
    sz.regung_an = ohne.regung_an = True
    if not still or sz.bild(t + 3) == ohne.bild(t + 3):
        falsch.append("leben.json: ohne Leben nicht dieselben Bilder wie ohne das Feld, oder mit Leben keine anderen")
    kaesten = sz.leben_kaesten()
    if len(kaesten) != sum(len(x) for _, x in plan["dinge"].values()) or \
            not all(0 <= k[0] < k[2] <= W and 0 <= k[1] < k[3] <= ZONE for k in (x["kasten"] for x in kaesten)):
        falsch.append(f"leben.json: Kästen für die Prüfung fertiger Videos {kaesten[:2]}")
    sw = szene(lambda d: None, wnd)
    boeen = sw.leben_plan()["boeen"]
    if boeen != szene(lambda d: None, wnd).leben_plan()["boeen"] or \
            boeen == szene(lambda d: d.update(id="kamera.szene.anders"), wnd).leben_plan()["boeen"]:
        falsch.append("wind.json: Die Böen sind nicht fest je Szene")
    g = boeen[0][0]
    voll = g + BOE[0] + BOE[1] // 2
    if not (sw.wind(0.0, voll) > 0.3 > sw.wind(1.0, voll) and sw.wind(0.5, g - 1) == 0.0):
        falsch.append("wind.json: Die Böe zieht nicht von links nach rechts")
    if len({round(st, 3) for _, st in boeen}) < 3:
        falsch.append(f"wind.json: Die Böen sind gleich stark {boeen}")
    leer = pruefe(szene(lambda d: d.update(kern=[[0, 540]]), wnd))[1].get("hinweise", [])
    if not any("wind kommt nicht zum Zug" in h for h in leer):
        falsch.append(f"wind.json: Wind ohne Böe ohne Hinweis: {leer}")
    k = szene(lambda d: d.update(kern=[[100, 300]]), wnd)
    if any(x["von"] < 300 + LEBEN_RAND and x["bis"] > 100 - LEBEN_RAND for x in k.leben_kaesten()):
        falsch.append("wind.json: Eine Böe weht in der Kernaussage")
    erwarte("Leben zu viel", lambda d: d["leben"].append({"id": "akten", "lauf": "zeile"}),
            f"höchstens {LEBEN_HOECHSTENS} Dinge", lbn)
    erwarte("Leben doppelt", lambda d: d["leben"].__setitem__(1, {"id": "bildschirm", "lauf": "cursor"}),
            "bildschirm lebt schon", lbn)
    erwarte("Lauf passt nicht zum Ding", lambda d: d["leben"][1].update(lauf="trommel"),
            "uhr ist uhr, der Lauf „trommel“ gehört zu waschmaschine", lbn)
    erwarte("Lauf unbekannt", lambda d: d["leben"][1].update(lauf="blinken"), "unbekannter Lauf „blinken“", lbn)
    erwarte("Leben an unbekanntem Ding", lambda d: d["leben"][1].update(id="drucker"),
            "unbekanntes Ding „drucker“", lbn)
    erwarte("Leben mit Spur", lambda d: d["dinge"].append({"id": "bildschirm", "spur": [{"zustand": "aus", "ab": 300}]}),
            "bildschirm hat eine Spur", lbn)
    erwarte("Leben mit fremdem Feld", lambda d: d["leben"][0].update(takt=60), "unbekanntes Feld „takt“", lbn)
    erwarte("Wind drinnen", lambda d: d["leben"].__setitem__(1, {"wind": "boeen"}), "Wind gibt es nur draußen", lbn)
    erwarte("Wind bei Nacht", lambda d: d.update(stimmung="nacht"), "Bei nacht weht kein Wind", wnd)
    erwarte("Wind stetig", lambda d: d["leben"][0].update(wind="stetig"), "kommt in Böen", wnd)
    erwarte("Kern ohne Stimme", lambda d: d.update(kern=[1]), "Satz 1 braucht eine Stimme", wnd)
    erwarte("Kern nach dem Ende", lambda d: d.update(kern=[[500, 600]]), "0 ≤ ab < bis ≤ 540", wnd)
    erwarte("Kern Satz fehlt", lambda d: d.update(kern=[7]), "Satz 7 gibt es nicht", lbn)

    # Aussehen der Figuren (FIGUR.md, entschieden am 23. 12. 2026)
    aus = json.load(open(os.path.join(QUELLE, "aussehen.json"), encoding="utf-8"))
    sz = szene(lambda d: None, aus)
    if not sz.figur_mass("kind") < sz.figur_mass("b"):
        falsch.append("aussehen.json: Das Kind ist nicht kleiner")
    if "-au-" in sz.bild(0):
        falsch.append("aussehen.json: Raster der Kleidung im Bild, obwohl niemand Kleidung trägt")
    gekleidet = szene(lambda d: d["figuren"][0].update(aussehen=["rock"]), aus)
    if "-au-" not in gekleidet.bild(0):
        falsch.append("aussehen.json: Das Raster eines Kleidungsstücks fehlt")
    if pruefe(sz)[1].get("hinweise"):
        falsch.append(f"aussehen.json: Hinweis, obwohl jede Person genau ein Merkmal trägt: {pruefe(sz)[1].get('hinweise')}")
    bunt = pruefe(szene(lambda d: d["figuren"][0].update(aussehen=["grau-gewellt", "strickjacke"]), aus))[1].get("hinweise", [])
    if not any("trägt Kleidung (strickjacke)" in h for h in bunt) or not any("trägt 2 Teile" in h for h in bunt):
        falsch.append(f"Aussehen mit Kleidung und zwei Teilen ohne Hinweis: {bunt}")
    # Ein Ding auf dem Tisch ragt nicht über seine Kante
    if any("über die Kante" in h for h in pruefe(szene(lambda d: None, lbn))[1].get("hinweise", [])):
        falsch.append("leben.json: Hinweis auf ein Ding über der Tischkante, obwohl alles auf der Platte liegt")
    rand = pruefe(szene(lambda d: d.setdefault("dinge", []).append(
        {"id": "rand", "ding": "laptop-hinten", "ort": [3.3, 3.1, 24]}), lbn))[1].get("hinweise", [])
    if not any("Ding rand ragt 0,30 Rasterfelder über die Kante von tisch" in h for h in rand):
        falsch.append(f"Laptop über der Tischkante ohne Hinweis: {rand}")
    nackt = szene(lambda d: [f.pop("aussehen") for f in d["figuren"]], aus)
    if nackt.bild(0) == sz.bild(0) or nackt.figur_mass("kind") != nackt.figur_mass("b"):
        falsch.append("aussehen.json: Ohne das Feld „aussehen“ steht nicht die neutrale Figur")
    erwarte("Aussehen unbekannt", lambda d: d["figuren"][0].update(aussehen=["krone"]),
            "unbekanntes Aussehen „krone“", aus)
    erwarte("Aussehen zweimal aus einer Gruppe", lambda d: d["figuren"][0].update(aussehen=["dutt", "afro"]),
            "je Gruppe höchstens ein Teil", aus)

    # Haltung in einer Szene: Ausdruck, Geste, Mimik, Sitzen (FIGUR.md, entschieden am 23. 12. 2026)
    hal = json.load(open(os.path.join(QUELLE, "haltung.json"), encoding="utf-8"))
    sz = szene(lambda d: None, hal)
    if pruefe(sz)[0]:
        falsch.append(f"haltung.json: {pruefe(sz)[0]}")
    sp = sz.figuren["a"]["spur"]
    g = sp[1]["ab"]
    if sz.sitz("b", 0) != "gegenueber" or sz.sitz("a", 0) is not None or sz.sitz("a", g) != "stuhl":
        falsch.append("haltung.json: b sitzt nicht von Anfang an, oder a sitzt nicht erst nach dem Hinsetzen")
    # auf dem Stuhl von hinten endet das Bein auf dem Sitz am Knie, die Füße stehen am Boden, kein Arm hängt durch
    t = sz._im_sitz(sz.teile("b", 0), "gegenueber")
    fuss = BW.beine_dict(t["beine"], t["theta"])["links"][-1][2] + t["ort"][2]
    oben = BW.beine_dict(SITZBEINE_OBEN, t["theta"])
    if abs(fuss - 2) > 0.01 or not BW.A.KO.ohne_fuss(oben["links"]) or "haengend" in (t["arm_l"], t["arm_r"]):
        falsch.append(f"haltung.json: b auf dem Stuhl von hinten: Fuß bei {fuss}, Arme {t['arm_l']}, {t['arm_r']}")
    if sz.bild(sz.n - 1).count(B.SIG) != 1 or B.SIG in sz.bild(g):
        falsch.append("haltung.json: Das Häkchen der Geste daumen-hoch ist nicht der eine grüne Fleck am Ende")
    if sz.bild(g - 1) == sz.bild(g + 15) or sz.bild(g + 15) != sz.bild(g + 20):
        falsch.append("haltung.json: Die Geste wechselt nicht in 15 Bildern und steht danach")
    # Eine Bezeichnung steht an einer Figur, die an ihrem Platz bleibt (Rolle über der sitzenden Person)
    x, y, anker = sz.einblendung_ort("rolle")
    z, c, _, _ = sz.ansicht(sz.einblendungen["rolle"]["ab"])
    x0, y0, x1, _ = im_bild(sz.figur_rahmen("b", sz.einblendungen["rolle"]["ab"]), z, c)
    if anker != "unten-mitte" or not x0 < x < x1 or y != round(y0 - EINBLENDUNG_ABSTAND):
        falsch.append(f"haltung.json: Bezeichnung an der Figur b steht bei ({x}, {y}, {anker}), Figur ({x0:.0f}, {y0:.0f}, {x1:.0f})")
    erwarte("Bezeichnung an einer Figur, die sich danach setzt",
            lambda d: d["einblendungen"].__setitem__(1, {"id": "rolle", "art": "bezeichnung", "text": "Rat", "an": "a", "ab": 20}),
            "steht an Figur a, die danach geht, sich setzt oder aufsteht", hal)
    erwarte("Zeichen an einer Figur", lambda d: d["einblendungen"].__setitem__(
        1, {"id": "rolle", "art": "zeichen", "zeichen": "nz-file-lines", "an": "b", "wort": [1, 0]}),
            "an einer Figur steht nur eine Bezeichnung", hal)
    erwarte("Bezeichnung an etwas, das es nicht gibt", lambda d: d["einblendungen"][1].update(an="c"),
            "kein Ding der Szene, keine Figur", hal)
    # Etwas in der Hand: Es liegt in jedem Bild an der Figur, die Hände bleiben daran, der freie Arm darf mitspielen
    ha = json.load(open(os.path.join(QUELLE, "halten.json"), encoding="utf-8"))
    sz = szene(lambda d: None, ha)
    if pruefe(sz)[0]:
        falsch.append(f"halten.json: {pruefe(sz)[0]}")
    leer = szene(lambda d: d["figuren"][0].pop("haelt"), ha)
    if any(sz.bild(i) == leer.bild(i) for i in (0, 30, sz.n - 1)):
        falsch.append("halten.json: Der Karton fehlt in einem Bild")
    erwarte("Figur hält etwas, das es nicht gibt", lambda d: d["figuren"][0].update(haelt="amboss"),
            "„haelt“ kennt", ha)
    erwarte("Geste mit einem Karton in beiden Händen", lambda d: d["figuren"][0]["spur"].append({"geste": "winken", "ab": 100}),
            "braucht einen freien Arm", ha)
    erwarte("Geste mit beiden Armen und einer Tasse", lambda d: d["figuren"][2]["spur"][0].update(geste="begruessen"),
            "braucht beide Arme", ha)
    erwarte("Feld an der Figur unbekannt", lambda d: d["figuren"][0].update(pose="winken"),
            "unbekanntes Feld „pose“", hal)
    erwarte("Feld in der Spur unbekannt", lambda d: d["figuren"][0]["spur"][1].update(dauer=5),
            "unbekanntes Feld „dauer“", hal)
    erwarte("Ausdruck unbekannt", lambda d: d["figuren"][1].update(ausdruck="wut"), "„wut“", hal)
    erwarte("Mimik unbekannt", lambda d: d["figuren"][1].update(mimik="traurig"), "„traurig“", hal)
    erwarte("Ausdruck und Geste zugleich", lambda d: d["figuren"][1].update(ausdruck="skepsis", geste="winken"),
            "eines von beiden", hal)
    erwarte("Sitzen auf etwas, das kein Sitz ist", lambda d: d["figuren"][1].update(sitzt="tisch"),
            "kein Sitz der Szene", hal)
    erwarte("Sitzen mit eigenem Ort", lambda d: d["figuren"][1].update(ort=[1, 1]), "sitzt", hal)
    erwarte("Hinsetzen neben den Stuhl", lambda d: d["figuren"][0].update(ort=[1.2, 2.55]),
            "hinsetzen auf stuhl", hal)
    erwarte("Hinsetzen in falscher Richtung", lambda d: d["figuren"][0].update(theta=315),
            "hinsetzen auf stuhl", hal)
    erwarte("Gehen aus dem Sitzen", lambda d: d["figuren"][1].update(spur=[{"bewegung": "gehen", "ab": 250}]),
            "aufstehen", hal)
    erwarte("Einblendung ohne Kennung",
            lambda d: d.update(einblendungen=[{"art": "zeile", "text": "Rat", "ort": [1300, 150], "ab": 200}]), "„id“", hal)

    # Bildregeln vom 24. 12. 2026: Karten gehen zusammen, versatz der Kamera, Regung im Stand, Größe der Tiere
    br = json.load(open(os.path.join(QUELLE, "bildregeln.json"), encoding="utf-8"))
    sz = szene(lambda d: None, br)
    if pruefe(sz)[0]:
        falsch.append(f"bildregeln.json: {pruefe(sz)[0]}")
    geht = [sz.einblendungen[k]["_geht"]["ab"] for k in ("pegel", "plan")]
    aus_ = {x["id"]: x for x in bilder_json(sz)["einblendungen"]}
    if geht[0] != geht[1] or aus_["pegel"].get("geht_ab") != geht[0] or "geht_ab" in aus_["bruecke"]:
        falsch.append(f"bildregeln.json: Karten gehen nicht zusammen ({geht})")
    ohne = szene(lambda d: [k.pop("versatz") for k in d["kamera"]], br)
    x0 = lambda s_: im_bild(s_.figur_rahmen("a", 0), *s_.ansicht(0)[:2])
    if [round(p - q) for p, q in zip(x0(sz)[:2], x0(ohne)[:2])] != [260, 80]:
        falsch.append("bildregeln.json: versatz rückt die Motive nicht um [260, 80] Bildpunkte")
    zu = [i for i in range(sz.n) if sz.lebendig("b", i)["augen"] != sz.teile("b", i)["augen"]]
    nickt = [i for i in range(sz.n) if sz.lebendig("b", i)["neigung"] != sz.teile("b", i)["neigung"]]
    if not zu or not nickt or not any(k["wer"] == "b" for k in sz.figur_regung_kaesten()):
        falsch.append("bildregeln.json: Die Person, die zuhört, blinzelt oder nickt nicht")
    h = lambda s_: s_.wesen_rahmen("katze")[3] - s_.wesen_rahmen("katze")[1] - 8
    if abs(h(sz) / h(szene(lambda d: d["tiere"][0].pop("groesse"), br)) - 0.6) > 0.01:
        falsch.append("bildregeln.json: groesse 0.6 zeichnet die Katze nicht auf 60 %")
    if szene(lambda d: d["figuren"][0].update(ausdruck="erleichterung", spur=[]), br).teile("a", 0)["zeichen_"]:
        falsch.append("An einem Ort steht ein Strichzeichen an der Figur")
    # Blasen: wachsen, lösen sich ab, gehen; Platz und Prüfung
    bl = json.load(open(os.path.join(QUELLE, "blasen.json"), encoding="utf-8"))
    sz = szene(lambda d: None, bl)
    if pruefe(sz)[0]:
        falsch.append(f"blasen.json: {pruefe(sz)[0]}")
    plan = sz.blasen_plan()
    a_, (b1, b2) = plan["a"][0], plan["b"]
    if a_["steht"] - a_["ab"] != WECHSEL_BILDER or a_["weg"] - a_["geht"] != WECHSEL_BILDER or b1["weg"] != b2["ab"]:
        falsch.append(f"blasen.json: Wachsen, Ablösen oder Gehen der Blasen falsch ({plan})")
    if sz.blasen_ebene(a_["ab"]) or not sz.blasen_ebene(a_["steht"]) or sz.blasen_ebene(a_["weg"]):
        falsch.append("blasen.json: Die Blase steht nicht genau in ihrer Zeit im Bild")
    st = szene(lambda d: d["figuren"].__setitem__(0, {"id": "a", "ort": [4.0, 3.4], "theta": 0, "spur": [
        {"bewegung": "staunen", "ab": 125}]})).blasen_plan()["a"][0]
    if st["steht"] - st["ab"] != WECHSEL_BILDER // 2 or st["steht"] >= 125 + 29:
        falsch.append(f"Staunen: Die Blase wächst nicht in der halben Zeit vor dem Ende der Bewegung ({st})")
    ohne_versatz = lambda d: d["kamera"][0].pop("versatz")
    erwarte("Blase außerhalb", ohne_versatz, "liegt außerhalb der freien Fläche", bl)
    erwarte("Blase mit Satz", lambda d: d["figuren"][0]["spur"][0].update(sagt="Los geht es ab Montag"), "mehr als 3 Wörter", bl)
    erwarte("Blase doppelt", lambda d: d["figuren"][0]["spur"][0].update(denkt="?"), "„sagt“ und „denkt“ zugleich", bl)
    erwarte("Blase mit unbekanntem Zeichen", lambda d: d["figuren"][1]["spur"][1].update(denkt="icon-gibtsnicht"),
            "unbekanntes Zeichen", bl)
    erwarte("Stichwort zu klein", lambda d: d["kamera"][0].update(stufe="totale"), "nicht zu lesen", bl)
    neu = szene(lambda d: d.update(einblendungen=[
        {"id": "x", "art": "zeile", "text": "Termine", "ort": [900, 180], "ab": 40}]), bl)
    if pruefe(neu)[0] or neu.blasen_plan()["a"][0]["platz"] == a_["platz"]:
        falsch.append("blasen.json: Die Blase weicht einer Einblendung nicht auf einen anderen Platz aus")

    erwarte("Geht, bevor sie steht", lambda d: d["einblendungen"][0].update(geht=5), "bevor sie steht", br)
    erwarte("Geht falsch", lambda d: d["einblendungen"][0].update(geht="bald"), "„geht“ ist ein Bild oder ein Stichwort", br)
    erwarte("Versatz falsch", lambda d: d["kamera"][0].update(versatz=260), "versatz ist [x, y]", br)
    erwarte("Regung unbekannt", lambda d: d["figuren"][0].update(regung="nickt"), "„regung“ ist hoert oder spricht", br)
    erwarte("Größe des Tiers", lambda d: d["tiere"][0].update(groesse=3), "groesse ist eine Zahl von 0.5 bis 1", br)

    # Geteiltes Bild (regeln.json „geteilt“, entschieden am 24. 12. 2026)
    gt = json.load(open(os.path.join(QUELLE, "geteilt.json"), encoding="utf-8"))
    zweite = os.path.join(QUELLE, "geteilt-zuhause.json")
    gt["geteilt"]["mit"] = zweite       # die Abwandlungen liegen im Temp-Ordner
    zw = json.load(open(zweite, encoding="utf-8"))

    def andere(aendern):
        """Die Probe mit einer abgewandelten zweiten Szene."""
        def setze(d):
            x = copy.deepcopy(zw)
            aendern(x)
            fh = tempfile.NamedTemporaryFile("w", suffix=".json", delete=False, encoding="utf-8")
            json.dump(x, fh, ensure_ascii=False)
            fh.close()
            d["geteilt"]["mit"] = fh.name
        return setze

    sz = szene(lambda d: None, gt)
    if pruefe(sz)[0]:
        falsch.append(f"geteilt.json: {pruefe(sz)[0]}")
    ab = sz.teil["ab"]
    aus_ = bilder_json(sz)
    if ab != 91 or aus_["geteilt"] != {"mit": "kamera.szene.geteilt-zuhause", "seite": "rechts", "ab": 91, "offen": 130}:
        falsch.append(f"geteilt.json: Das Bild teilt sich nicht 4 Bilder vor seinem Stichwort ({aus_['geteilt']})")
    linie = f'<rect x="{TEILUNG_LINIE[0]}" width="3" height="1080" fill="{B.INK}"/>'
    if "-teil" in sz.bild(ab) or linie in sz.bild(ab + 14) or linie not in sz.bild(ab + 15) \
            or "-teil" in sz.bild(ab + TEILUNG_OEFFNET) or "-teil" not in sz.bild(ab + TEILUNG_OEFFNET + 1):
        falsch.append("geteilt.json: Erst wird die Linie gezogen (15 Bilder), nach 9 Bildern öffnet sich die zweite Hälfte")
    if sz.einstellungen[0]["blick"][0] - szene(lambda d: d.pop("geteilt"), gt).einstellungen[0]["blick"][0] != 480 / sz.einstellungen[0]["zoom"]:
        falsch.append("geteilt.json: Die Motive rücken nicht um 480 Bildpunkte in ihre Hälfte")
    if not any(k["wer"] == "geteilt-zuhause.a" and k["von"] >= ab + TEILUNG_OEFFNET for k in aus_.get("regung", [])):
        falsch.append("geteilt.json: Die zweite Hälfte lebt nicht im Stand (Kästen unter regung)")
    # Die Prüfung des Standbilds rechnet ohne Regung: Dann ruht auch der Lidschlag der zweiten Hälfte
    lid = [k for k in aus_.get("regung", []) if k["wer"] == "geteilt-zuhause.a"
           and sz._bild(k["von"] - 1) == sz._bild(k["von"] + 1)]
    if not lid or any(sz.bild(k["von"] - 1) == sz.bild(k["von"] + 1) for k in lid):
        falsch.append("geteilt.json: Der Lidschlag der zweiten Hälfte ist im Bild nicht zu sehen")
    sz.regung_an = False
    if any(sz.bild(k["von"] - 1) != sz.bild(k["von"] + 1) for k in lid):
        falsch.append("geteilt.json: Ohne Regung gerechnet bewegt sich die zweite Hälfte noch")
    sz.regung_an = True
    erwarte("Geteilt: Datei fehlt", lambda d: d["geteilt"].update(mit="fehlt.json"), "gibt es nicht", gt)
    erwarte("Geteilt: Feld unbekannt", lambda d: d["geteilt"].update(rechts="x.json"), "geteilt: {mit, seite?, ab | wort}", gt)
    erwarte("Geteilt: Seite", lambda d: d["geteilt"].update(seite="oben"), "seite ist „links“ oder „rechts“", gt)
    erwarte("Geteilt: Bild und Stichwort", lambda d: d["geteilt"].update(ab=30), "entweder ab/bild oder wort", gt)
    erwarte("Geteilt: zu spät", lambda d: (d["geteilt"].pop("wort"), d["geteilt"].update(ab=300), d.update(bilder=320)),
            "die Szene endet nach", gt)
    erwarte("Geteilt: zugleich", lambda d: (d["einblendungen"][0].pop("wort"), d["einblendungen"][0].update(ab=100)),
            "Einblendung amt und das geteilte Bild bewegen sich zugleich", gt)
    erwarte("Geteilt: über der Linie", lambda d: d["einblendungen"][1].update(ort=[900, 120]), "liegt über der Trennlinie", gt)
    erwarte("Geteilt: vor dem Öffnen", lambda d: (d["einblendungen"][0].update(ort=[1082, 120]), d["einblendungen"].pop()),
            "die sich erst ab Bild", gt)
    erwarte("Geteilt: verdeckt drüben", lambda d: d["einblendungen"][1].update(ort=[1400, 420]),
            "verdeckt Figur a der zweiten Hälfte", gt)
    erwarte("Geteilt: Motive zu breit", lambda d: d["kamera"][0].update(motive=["buehne", "a"], stufe="halbtotale"),
            "Motive passen nicht in die freie Fläche ihrer Hälfte", gt)
    erwarte("Geteilt: zweite mit Stimme", andere(lambda x: x.update(stimme={"ab": 18, "saetze": []})),
            "ist eine Bühne, die steht: ohne stimme", gt)
    erwarte("Geteilt: zweite bewegt sich", andere(lambda x: x["figuren"][0].update(spur=[{"geste": "winken", "ab": 20}])),
            "steht: keine Spur, keine Fahrt", gt)
    erwarte("Geteilt: zweite ohne Bühne", andere(lambda x: (x.pop("ort"), x.pop("figuren"), x.pop("kamera"))),
            "braucht in beiden Hälften eine Bühne", gt)
    erwarte("Geteilt: zu viele Figuren", andere(lambda x: (x["figuren"].extend([{"id": "b", "sitzt": "sessel"}, {"id": "c", "ort": [3, 3], "theta": 270}]))),
            "höchstens drei", gt)
    erwarte("Geteilt: zwei grüne Stellen", andere(lambda x: x["figuren"][0].update(ausdruck="empfehlen")), "2 grüne Stellen", gt)

    # Spezialeffekte (EFFEKTE.md): auf der Szene, als Wechsel, mit eigener Bühne, als Schleife
    liest = lambda name: json.load(open(os.path.join(QUELLE, name + ".json"), encoding="utf-8"))
    e1, e2, e3, e4 = (liest("effekt" + n) for n in ("", "-wechsel", "-eigen", "-schleife"))
    e2["effekt"]["zu"] = os.path.join(QUELLE, e2["effekt"]["zu"])
    plan = {}
    for name, d0 in (("", e1), ("-wechsel", e2), ("-eigen", e3), ("-schleife", e4)):
        sz = szene(lambda d: None, d0)
        aus = bilder_json(sz)
        x = aus["effekt"]
        plan[name] = (x["ab"], x["ende"], x["bis"], sz.n, len(x["folge"]), x["folge"][0], x["folge"][-1], sorted(x["szenen"]))
        if pruefe(sz)[0]:
            falsch.append(f"effekt{name}.json: {pruefe(sz)[0]}")
        if "data-id" in sz.bild(0) or any("data-id" not in s for s in x["szenen"].values()):
            falsch.append(f"effekt{name}.json: Kennungen gehören nur in die Vorlage des Effekts")
        if not any(k["art"] == "effekt" and k["von"] <= x["ab"] and k["bis"] == x["bis"] for k in aus["regung"]):
            falsch.append(f"effekt{name}.json: Der Kasten für die Prüfung des Videos fehlt")
    # Beginn, Ende der Bewegung, erstes Bild der Szene danach, Bilder, erstes und letztes Bild des Effekts, Vorlagen
    soll = {"": (62, 212, 212, 299, 150, [62, 0, 1], [211, 149, 1], ["film"]),
            "-wechsel": (84, 158, 191, 191, 107, [84, 0, 1], [190, 73, 1], ["danach", "film"]),
            "-eigen": (53, 225, 258, 258, 258, [0, 0, 1], [257, 171, 1], []),
            "-schleife": (110, 240, 240, 240, 130, [110, 0, 0], [239, 57, 1.0], ["film"])}
    if plan != soll:
        falsch.append(f"Zeitplan der Effekte: {plan}")
    # Auf dem Raster der Hintergrundmusik fällt der Höhepunkt auf ein Viertel, und er zeigt noch dasselbe Bild des Effekts
    for name, d0 in (("", e1), ("-eigen", e3), ("-schleife", e4)):
        for takt in (None, 40):
            sz = szene(lambda d: (d["stimme"].update(raster=True), takt and d["effekt"].update(takt=takt)), dict(d0, bilder="auto") if name != "-schleife" else d0)
            x, da = bilder_json(sz)["effekt"], EF.treffer()[d0["effekt"]["art"]]["treffer"]
            hoch = takt or max(da, key=lambda t: t[1])[0]
            liegt = [b for b, _ in x["schlaege"]]
            zeigt = {i: b for i, b, _ in x["folge"]}
            if any(auf_schlag(b) != b for b in liegt) or hoch not in [zeigt[b] for b in liegt] or abs(x["ab"] - plan[name][0]) > 60:
                falsch.append(f"effekt{name}.json auf dem Takt: Höhepunkt {hoch}, auf dem Schlag {[(b, zeigt[b]) for b in liegt]}")
            # Der Akzent im Schlagzeug sitzt auf dem Höhepunkt; ein genannter gilt immer als Schlag, eine Schleife hat keinen
            akzent = x.get("akzent")
            if (akzent and (zeigt[akzent[0]] != hoch or not 0.5 <= akzent[1] <= 1)) or (name == "-schleife") > (akzent is None) \
                    or (takt and name != "-schleife" and not akzent):
                falsch.append(f"effekt{name}.json: Akzent {akzent} zum Höhepunkt {hoch}")
    if "schlaege" in bilder_json(szene(lambda d: (d["stimme"].update(raster=True), d["effekt"].update(takt=False)), e1))["effekt"]:
        falsch.append("takt: false legt den Effekt trotzdem auf den Takt")
    # Klang und Geräusch (EFFEKTE.md, Klang): nie über einem Wort, der nächste Satz wartet; was klingt, sitzt auf dem Höhepunkt
    # und ersetzt den Akzent; der Klang folgt nur einem Geräusch, auf dem nächsten Viertel
    frei = lambda sz, von, bis_: not any(w["ab"] < bis_ and w["bis"] > von for w in sz.stimme)
    for name, d0 in (("", e1), ("-eigen", e3), ("-schleife", e4)):
        for raster in (False, True):
            for felder in ({"klang": 30}, {"geraeusch": [4, 20]}, {"klang": "ein_name", "geraeusch": True},
                           {"klang": 30, "geraeusch": [0, 20, -20]}, {"klang": 30, "geraeusch": [4, 20, 15]}):
                g = felder.get("geraeusch")
                if isinstance(g, list) and len(g) == 3:         # eigenes Bild, vor und nach dem Höhepunkt
                    if name == "-schleife":
                        continue
                    felder = dict(felder, geraeusch=[*g[:2], max(0, g[2] + max(EF.treffer()[d0["effekt"]["art"]]["treffer"], key=lambda t: t[1])[0])])
                wo = f"effekt{name}.json mit {felder}{' auf dem Raster' if raster else ''}"
                sz = szene(lambda d: (d["stimme"].update(raster=raster), d["effekt"].update(felder)), dict(d0, bilder="auto"))
                x, toene, hoch = sz.effekt, dict((t[0], t[1:]) for t in EF.toene(sz.effekt)), EF.hoehepunkt(sz.effekt)
                if pruefe(sz)[0] or len(toene) != len(felder) or not all(frei(sz, *t) for t in toene.values()):
                    falsch.append(f"{wo}: {toene}, {pruefe(sz)[0]}")
                    continue
                laut = EF.geraeusch_auf(x) if "Geräusch" in toene else None
                folgt = laut is not None and abs(laut - hoch) < 10
                if "Geräusch" in toene and (toene["Geräusch"][0] + x["_geraeusch"][0] != laut or "_akzent" in x
                                            or len(x["_geraeusch"]) == 2 and laut != hoch):
                    falsch.append(f"{wo}: Geräusch ab {toene['Geräusch'][0]}, Höhepunkt {hoch}, Akzent {x.get('_akzent')}")
                if "Klang" in toene and (toene["Klang"][0] - (laut if folgt else hoch) not in ((10, 11) if folgt else (0,)) or "_akzent" in x):
                    falsch.append(f"{wo}: Klang ab {toene['Klang'][0]}, Höhepunkt {hoch}, Geräusch {toene.get('Geräusch')}")
                if sz.n - max(t[1] for t in toene.values()) < STANDBILD or \
                        [(e["bild"], e["name"]) for e in bilder_json(sz)["ereignisse"] if e["name"].startswith("effekt-")] != \
                        sorted((t[0], "effekt-geraeusch" if k == "Geräusch" else "effekt-klang") for k, t in toene.items()):
                    falsch.append(f"{wo}: Szenenende {sz.n} oder Ereignisse")
    ef = lambda **f: lambda d: d["effekt"].update(f)
    erwarte("Effekt: Klang", ef(klang=0), "klang ist true, ein Name", e1)
    erwarte("Effekt: Geräusch", ef(geraeusch=5), "geraeusch ist true, ein Name", e1)
    erwarte("Effekt: Bild des Geräuschs", ef(geraeusch=[4, 20, 9999]), "Das Geräusch liegt auf Bild 9999", e1)
    erwarte("Effekt: Geräusch über einem Wort", lambda d: (d["effekt"].pop("wort", None), d["effekt"].update(ab=0, takt=60, geraeusch=[4, 20]),
                                                         d.pop("einblendungen", None)), "liegt über dem Wort", e1)
    erwarte("Effekt: Klang zu spät", lambda d: (d["effekt"].pop("wort", None), d["effekt"].update(ab=0, takt=60, klang=30),
                                                d.pop("einblendungen", None)), "zu spät", e1)
    erwarte("Effekt unbekannt", ef(art="feuerwerk"), "„feuerwerk“ gibt es nicht", e1)
    erwarte("Effekt: Feld unbekannt", ef(laut=True), "effekt: {art, ab | wort", e1)
    erwarte("Effekt: Bild und Stichwort", ef(ab=40), "entweder ab oder wort", e1)
    erwarte("Effekt: Collage ohne Figur", ef(collage=True), "gibt es nur gezeichnet", e1)
    erwarte("Effekt: Collagefigur fehlt", ef(art="fahrschule", collage={"schnauzer": "bobb"}), "„bobb“ gibt es nicht", e3)
    erwarte("Effekt: Figur des Motivs fehlt", ef(art="fahrschule", collage={"krone": True}), "Die Figur „krone“ gibt es nicht", e3)
    erwarte("Effekt: Collage bei mehreren Figuren", ef(art="fahrschule", collage="riese"), "hat mehrere Figuren", e3)
    if bilder_json(szene(ef(art="fahrschule", collage={"ohne": "riese"}), e3))["effekt"].get("collage") != {"": "riese"} or "collage" in bilder_json(szene(lambda d: None, e3))["effekt"]:
        falsch.append("Effekt: collage kommt nicht wie angegeben in den Bilderplan")
    echt, auftrag = EF.zeichne, []
    try:            # ohne Browser: Was bekommt effekt-bilder.mjs?
        EF.zeichne = lambda auftraege: auftrag.extend(auftraege) or [["<g/>" for _ in a["bilder"]] for a in auftraege]
        EF.einsetzen(bilder_json(szene(ef(art="fahrschule", collage={"ohne": "riese"}), e3)))
    finally:
        EF.zeichne = echt
    if not auftrag or auftrag[0].get("collage") != {"": "riese"}:
        falsch.append("Effekt: collage kommt nicht beim Zeichnen an")
    # Kurzfassung (EFFEKTE.md, Kurz): die Strecken aus kurz.json oder höchstens so viele Bilder; der Höhepunkt bleibt auf dem Viertel
    art, voll = "niesen", EF.register()["niesen"]["ende"]
    (a, b), = EF.kurzfassungen()["motive"][art][0]
    lang = b - a + 1
    for kurz, soll in ((True, (a, b, lang)), (math.ceil(voll / 1.2), (0, voll - 1, math.ceil(voll / 1.2))), (lang, (a, b, lang)), (lang - 20, (a, b, lang - 20)), ([a - 10, b - 4], (a - 10, b - 4, lang + 6))):
        for raster in (False, True):
            sz = szene(lambda d: (d["stimme"].update(raster=raster), d["effekt"].update(art=art, kurz=kurz)), e3)
            aus, x = bilder_json(sz), sz.effekt
            folge = [f for i, f, _ in aus["effekt"]["folge"] if x["ab"] <= i < x["ab"] + x["_ende"]]
            hoch = max((t for t in EF.treffer()[art]["treffer"] if soll[0] <= t[0] <= soll[1]), key=lambda t: t[1])[0]
            zeigt = {i: f for i, f, _ in aus["effekt"]["folge"]}
            if (folge[0], folge[-1]) != soll[:2] or folge != sorted(folge) or abs(len(folge) - soll[2]) > (8 if raster else 0) or pruefe(sz)[0] \
                    or raster and not any(0 <= zeigt[t] - hoch < 2 and auf_schlag(t) == t for t, _ in aus["effekt"]["schlaege"]):
                falsch.append(f"Kurzfassung {kurz}{' auf dem Raster' if raster else ''}: Bild {folge[0]} bis {folge[-1]} in {len(folge)} Bildern, erwartet {soll}, {pruefe(sz)[0]}")
    if any(f != int(f) for f in EF.kuerze("huetchen", EF.register()["huetchen"]["ende"], EF.register()["huetchen"]["ende"] - 10)):
        falsch.append("Kurzfassung: Ein Motiv aus ganze_bilder bekommt halbe Bilder")
    erwarte("Effekt: Kurzfassung zu kurz", ef(art=art, kurz=40), "braucht mindestens", e3)
    erwarte("Effekt: Kurzfassung fehlt", ef(kurz=True), "rueckgaengig hat keine Kurzfassung", e3)
    erwarte("Effekt: Kurzfassung einer Schleife", ef(kurz=True), "ist eine Schleife", e4)
    erwarte("Effekt: Kurzfassung ohne Zahl", ef(kurz="halb"), "kurz ist true, die Zahl der Bilder", e3)
    erwarte("Effekt: Strecke rückwärts", ef(art=art, kurz=[60, 20]), "liegt nicht der Reihe nach", e3)
    erwarte("Effekt: Strecke über den Schluss hinaus", ef(art=art, kurz=[0, voll]), "liegt nicht der Reihe nach", e3)
    erwarte("Effekt: Höhepunkt fehlt in der Kurzfassung", ef(art=art, kurz=True, takt=a - 5), "fehlt in der Kurzfassung", e3)
    if szene(ef(art=art, kurz=True, geraeusch=[0, 20, a - 5]), e3).effekt["_geraeusch"] != (0, 20, a):
        falsch.append("Kurzfassung: Ein laufendes Geräusch beginnt nicht mit ihrem ersten Bild")
    erwarte("Effekt: Geräusch fehlt in der Kurzfassung", ef(art=art, kurz=True, geraeusch=[4, 20, a - 5]), "das die Kurzfassung von niesen auslässt", e3)
    erwarte("Effekt: Höhepunkt", ef(takt=9999), "takt ist false oder das Bild", e1)
    erwarte("Effekt: Fassung", ef(variante="blau"), "hat keine Fassung „blau“", e1)
    erwarte("Effekt: Schluss", ef(ende="weg"), "hat keinen Schluss „weg“", e1)
    erwarte("Effekt: Motiv überflüssig", ef(motiv="tisch"), "kennt kein „motiv“", e1)
    erwarte("Effekt: Motiv fehlt", lambda d: d["effekt"].pop("motiv"), "braucht „motiv“", e4)
    erwarte("Effekt: Motiv nicht da", ef(motiv="kiste"), "kiste steht nicht auf der Bühne", e4)
    erwarte("Effekt: Figur statt Ding", ef(motiv="a"), "setzt an einem Ding an, a ist eine Figur", e4)
    erwarte("Effekt: Ziel fehlt", lambda d: d["effekt"].pop("zu"), "die Datei der nächsten Szene", e2)
    erwarte("Effekt: zweites Bild fehlt", ef(art="flicken"), "die Datei einer zweiten Szene", e1)
    erwarte("Effekt: weg unbekannt", ef(weg=["tisch"]), "stoerung kennt es nicht", e1)
    erwarte("Effekt: weg neben zu", lambda d: d["effekt"].update(art="zeitlinie", weg=["tisch"]), "zeitlinie kennt beides", e2)
    erwarte("Effekt: weg nicht da", ef(art="zeitlinie", weg=["kiste"]), "kiste ist kein Ding auf der Bühne", e1)
    if szene(ef(art="zeitlinie", weg=["tisch"]), e1).effekt["_danach"] != "szene":
        falsch.append("Die Zeitlinie gibt die Szene nicht zurück")
    erwarte("Effekt: Ziel gibt es nicht", ef(zu="fehlt.json"), "Die nächste Szene fehlt.json gibt es nicht", e2)
    # Ein Film trägt so viele Motive, wie passen: Auch die nächste Szene darf eines haben, solange ihr erstes Bild gezeichnet ist
    erwarte("Effekt: Ziel beginnt mit Effekt", ef(zu=os.path.join(QUELLE, "effekt-eigen.json")), "beginnt mit ihrem eigenen Effekt", e2)
    if (s := szene(ef(zu=os.path.join(QUELLE, "effekt.json")), e2)).zu.effekt is None or not EF.aus(s, HAUS)["szenen"].get("danach"):
        falsch.append("Der Effekt führt nicht in eine Szene, die später selbst einen trägt")
    erwarte("Effekt: eigene Bühne am Ort", lambda d: d.update(ort="buero"), "bringt seine Bühne mit", e3)
    erwarte("Effekt: ohne Bühne", lambda d: [d.pop(k) for k in ("ort", "dinge", "figuren", "kamera")], "liegt auf der Szene", e1)
    erwarte("Effekt: im geteilten Bild", lambda d: d.update(geteilt={"mit": "x.json"}), "kein geteiltes Bild", e1)
    erwarte("Effekt: Einblendung steht", lambda d: d.update(einblendungen=[
        {"id": "t", "art": "bezeichnung", "text": "Im Amt", "ort": [120, 120], "ab": 20}]),
        "Einblendung t steht, während der Effekt stoerung läuft", e1)
    erwarte("Effekt: Ding bewegt sich", lambda d: d["dinge"][0].update(spur=[{"zustand": "erledigt", "ab": 100}]),
            "Ding bildschirm und der Effekt bewegen sich zugleich", e1)
    erwarte("Effekt: Bühne nach dem Schluss", lambda d: d["figuren"][0].update(spur=[{"geste": "winken", "ab": 170}]),
            "bleibt das Bild stehen", e2)
    erwarte("Effekt: kein Standbild", lambda d: d.update(bilder=170), "danach fehlt das Standbild", e2)
    erwarte("Effekt: Schleife zu kurz", lambda d: d.update(bilder=160), "eine Schleife braucht mindestens 60", e4)
    erwarte("Effekt: zweimal Grün", lambda d: d["dinge"][0].update(zustand="gehoben"), "trägt Grün, die Szene auch", e4)

    # Handlungen (HANDLUNG.md): Zeiten aus den Stichworten, Klang, Meldungen aus dem Plan
    h1, h2 = liest("handlung-seite"), liest("handlung-nah")
    tu = lambda i, **k: (lambda d: d["effekt"]["stueck"]["tut"][i].update(k))
    s = szene(lambda d: None, h1)
    for t, a in zip(s.effekt["_tut"], h1["effekt"]["stueck"]["tut"]):
        wort = next((w["ab"] for w in s.stimme if [w["satz"], w["wort"]] == a.get("wort")), None)
        if wort is not None and not wort - VORLAUF <= t["ab"] <= wort + EF.VERSPAETET:
            falsch.append(f"Handlung {t['i'] + 1} beginnt in Bild {t['ab']}, ihr Wort in Bild {wort}")
    if (t := szene(lambda d: None, h2).effekt["_tut"][0]["treffer"]) != auf_schlag(t):
        falsch.append(f"Die Handlung der großen Hand trifft in Bild {t}, neben dem Viertel")
    s = szene(tu(2, tut="klopft", auf="tresen", klang=True), h1)
    if [e["klang"] for e in bilder_json(s)["ereignisse"] if e["name"] == "handlung"] != ["klopfen"]:
        falsch.append("Das Klopfen klingt nicht")
    erwarte("Handlung: ohne stueck", lambda d: d["effekt"].pop("stueck"), "handlung braucht „stueck“", h1)
    erwarte("Handlung: stueck an anderem Motiv", lambda d: d["effekt"].update(art="rueckgaengig"), "nur handlung kennt es", h1)
    erwarte("Handlung: Bühne der Szene", lambda d: d.update(buehne={"platte": [6, 4], "hoehe": 20}), "bringt ihre Bühne mit", h1)
    erwarte("Handlung: Stichwort fehlt", tu(0, wort=[7, 0]), "Das Stichwort [7, 0] gibt es nicht", h1)
    erwarte("Handlung: Tun fehlt", tu(1, tut="kaut"), "„kaut“ gibt es hier nicht", h1)
    erwarte("Handlung: Ding fehlt", tu(1, was="akte"), "„akte“", h1)
    erwarte("Handlung: Requisit fehlt", lambda d: d["effekt"]["stueck"]["dinge"][1].update(art="kaugummi"), "gibt es nicht als Requisit", h1)
    erwarte("Handlung: Feld fehlt", tu(1, wohin="tresen"), "Das Feld „wohin“ gibt es nicht", h1)
    erwarte("Handlung: Aussehen fehlt", lambda d: d["effekt"]["stueck"]["figuren"][1].update(aussehen=["krone_aus_papier"]), "krone_aus_papier", h1)
    sammel = lambda wer, **k: (lambda d: d["effekt"]["stueck"]["figuren"][0].update(collage=wer, **k))
    if len(szene(sammel({"wie": "kugel", "hut": "hut-helm"}), h1).effekt["_tut"]) != 3:
        falsch.append("Handlung: Die Collagefigur lässt sich nicht planen")
    erwarte("Handlung: Collagefigur fehlt", sammel("bobb"), "„bobb“ gibt es nicht", h1)
    erwarte("Handlung: Teil der Collagefigur fehlt", sammel({"wie": "bob", "hut": "krone"}), "„krone“ gibt es nicht", h1)
    erwarte("Handlung: Collage mit Aussehen", sammel("bob", aussehen=["dutt"]), "schließen sich aus", h1)
    fotoding = lambda art: (lambda d: d["effekt"]["stueck"]["dinge"][1].update(art=art, text=None))
    if len(szene(fotoding("collage:telefon"), h1).effekt["_tut"]) != 3:
        falsch.append("Handlung: Das Ding aus Fotos lässt sich nicht planen")
    erwarte("Handlung: Ding aus Fotos fehlt", fotoding("collage:gibtesnicht"), "„collage:gibtesnicht“ gibt es nicht als Requisit", h1)
    erwarte("Handlung: Schrift zu klein", lambda d: d["effekt"]["stueck"]["dinge"][1].update(text="ANTRAG AUF VERLÄNGERUNG"), "statt mindestens 28", h1)
    erwarte("Handlung: zu spät", tu(1, wort=[0, 3]), "nach ihrem Stichwort", h1)
    erwarte("Handlung: Klang im Wort", tu(0, klang=True), "über einem Wort", h1)
    erwarte("Handlung: Grün nirgends", lambda d: d["effekt"]["stueck"].update(gruen="tresen"), "zeigt nirgends Grün", h1)
    erwarte("Handlung: kein Standbild", lambda d: d.update(bilder=219), "danach fehlt das Standbild", h1)

    if falsch:
        print("✗ Selbsttest Kamera:\n  " + "\n  ".join(falsch))
        sys.exit(1)
    print("✓ Selbsttest Kamera: Takt, Grün in der Fahrt, Pausen aus der Aufnahme, Stille zwischen Szenen, "
          f"Einblendungen, Tabelle, Balken, gestapelter Balken, Liniendiagramm, Blatt mit Formen, Karten für Begriff, Zitat und Zahl, Rahmenkarten, Fabelwesen, Tiere, Zeichen, "
          f"Fassungen mit Loop, Handlung und Gang, Orte, Dinge nach links vorn, Licht an und aus, Leben im "
          f"Hintergrund, Aussehen der Figuren, Haltung und Sitzen, Bildregeln, Blasen, geteiltes Bild, Spezialeffekte, Handlungen und {len(faelle)} "
          f"Fehlerfälle wie erwartet")


def main():
    if "--selbsttest" in sys.argv:
        selbsttest()
        return
    if "--bilder" in sys.argv:
        ziel = sys.argv[sys.argv.index("--bilder") + 1]
        os.makedirs(ziel, exist_ok=True)
        for sz in szenen():
            with open(os.path.join(ziel, f"{sz.name}.bilder.json"), "w", encoding="utf-8") as fh:
                json.dump(bilder_json(sz), fh, ensure_ascii=False)
        print(f"Bilder geschrieben nach {ziel}")
        return
    pruefen = "--check" in sys.argv
    fehler_alle = []
    for sz in szenen():
        fehler, mess = pruefe(sz)
        print(f"{'✗' if fehler else '✓'} {sz.name}: " + ", ".join(f"{k}={v}" for k, v in mess.items() if k != "hinweise"))
        for x in fehler:
            print(f"    {x}")
        for x in mess.get("hinweise", []):
            print(f"    Hinweis: {x}")
        fehler_alle += [f"{sz.name}: {x}" for x in fehler]
    dateien = alle()
    if pruefen:
        for name, inhalt in dateien.items():
            pfad = os.path.join(OUT, name)
            if not os.path.exists(pfad):
                fehler_alle.append(f"fehlt: {name}")
            elif open(pfad, encoding="utf-8").read() != inhalt:
                fehler_alle.append(f"nicht aktuell: {name}")
        vorhanden = set(os.listdir(OUT)) if os.path.isdir(OUT) else set()
        fehler_alle += [f"gehört zu keiner Szene: {n}" for n in sorted(vorhanden - set(dateien))]
        if fehler_alle:
            print("✗ Kamera:")
            for x in fehler_alle:
                print("  " + x)
            print("  'python3 scripts/build-kamera.py' ausführen und committen.")
            sys.exit(1)
        print(f"✓ {len(dateien)} Vorlagen Kamera aktuell")
        return
    os.makedirs(OUT, exist_ok=True)
    for name, inhalt in dateien.items():
        with open(os.path.join(OUT, name), "w", encoding="utf-8") as fh:
            fh.write(inhalt)
    print(f"{len(dateien)} Vorlagen geschrieben nach project/assets/kamera/")
    if fehler_alle:
        sys.exit(1)


if __name__ == "__main__":
    main()
