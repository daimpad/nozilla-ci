# Sprache

**Gute digitale Dienste.**

Diese Datei regelt den Sprechertext der Erklärvideos: wie er erzählt, wie er
fachlich geprüft wird und auf welchem Weg er zur Vertonung kommt. Wer einen
Sprechertext schreibt oder prüft, lädt diese Datei. Form und Typografie stehen
kurz in [`VIDEO.md`](VIDEO.md) Abschnitt 8; was dort steht, gilt weiter. Die
Wortlisten stehen als Daten in [`sprache.json`](sprache.json).

Ziel ist eine gemeinsame Hausstimme für alle Serien: fachlich richtig, gern
gehört, durchgehend trocken, nie platt. Entschieden am 18. 12. 2026 (Konzept
„Sprachregeln für Erklärvideos“), Erzählstil neu entschieden am 28. und
29. 12. 2026. Eine Serie weicht nur mit einer
eingetragenen Entscheidung ab (E-Nummer, Begründung, verworfene Alternative).

## 1 Erzählung

* **Haltung: jemand, der dabei war** (entschieden am 28. 12. 2026, vorher
  dritte Person). Eine Person erzählt in der ersten Person, was ihr passiert
  ist. Was fachlich gilt, ordnet sie knapp in derselben Erzählung ein.
* **Wer „ich“ sagt** (entschieden am 29. 12. 2026). Je Serie eine eigene
  Person. Sie gehört zur erzählten Organisation, etwa zum Verein oder zur
  Verwaltung, und bleibt eine Serie lang gleich.
* **Anrede.** „Sie“ steht nur dort, wo die Stimme die Zuhörenden anspricht:
  Leitfrage, Einordnung, Zusammenfassung, Abspann.
* **Bogen: Alltag, der entgleist** (entschieden am 28. 12. 2026). Ein kleiner,
  glaubwürdiger Fall wird Schritt für Schritt absurd und findet dann seine
  Lösung. Er beginnt mit einem konkreten Problem, die Fachschritte lösen es,
  die Zusammenfassung schließt den Bogen zum Anfang.
* **Inhalt bleibt vollständig** (entschieden am 28. 12. 2026). Jeder Fachpunkt
  bleibt im Text, eher wird der Film länger. Vor und nach dem Neuerzählen
  werden die Fachpunkte abgeglichen.
* **Leitfrage.** Sie bekommt eine klare Antwort. Stellt sie sich in der
  Geschichte von selbst, entfällt ihre eigene Karte (Beispiel Daten-Serie,
  Folge „Inventur“).
* **Setzungen von Claude aus der ersten Folge,** rücknehmbar: Ein Rätsel läuft
  durch die ganze Folge und löst sich kurz vor dem Schluss. Ein
  wiederkehrender Gag kommt höchstens dreimal und jedes Mal verändert. Zahlen
  in der Geschichte bleiben wenige und nachrechenbar.
* **Hörbarkeit und Lesefluss.** Der Text fließt wie erzählte Prosa: Kurze,
  mittlere und einzelne längere Sätze wechseln, im Mittel etwa 10 bis 16
  Wörter. Was zusammengehört, steht in einem Satz, verbunden durch Nebensatz
  oder Bindewort (weil, damit, obwohl, sodass, denn, doch). Eine Reihe kurzer
  Hauptsätze ist die Ausnahme und trägt dann eine Pointe oder einen Schluss.
  Ein längerer Satz hat einen klaren Bau ohne Schachtelung, das Wichtige steht
  am Satzende. Ganze Sätze statt Satzfetzen, Kommas an Atemstellen.
  `scripts/pruefe-serie.py` meldet als Hinweis Sätze ab 25 Wörtern (`satz`)
  und abgehackte Reihen in einem Absatz (`stakkato`): drei Sätze in Folge mit
  höchstens 7 Wörtern oder vier mit höchstens 10 (entschieden am
  24. 12. 2026, ersetzt „meist 8 bis 15 Wörter“ und den Hinweis ab 20).

## 2 Witz

* **Formen.** Trocken aus der Sache: Untertreibung, genaue Beobachtung,
  Kontrast von Wort und Bild. Keine Wortspiele, keine Kalauer.
* **Nie anmerken lassen** (entschieden am 25. 12. 2026). Der Sprecher weiß
  nicht, dass eine Stelle witzig ist. Er sagt sie wie jeden anderen Satz.
  Kein Ansagen („Raten Sie mal“), kein Kommentar danach („Kein Scherz“,
  „kurios, nicht wahr?“), kein Ausrufezeichen, keine drei Punkte und kein
  Gedankenstrich als Trommelwirbel. Der nächste Satz geht in der Sache
  weiter. Für die Stimme gilt dasselbe (Abschnitt 4).
* **Durchgehend trocken** (entschieden am 28. 12. 2026, vorher zwei bis vier
  Stellen je Clip). Der Witz steckt in der ganzen Erzählweise und nicht in
  einzelnen Stellen. Eine Obergrenze gibt es nicht. Die Kernaussage selbst
  steht ernst und unverändert da, komisch ist, was ringsum geschieht.
  Metaphern im Bild folgen der Regie in VIDEO.md §7.
* **Grenzen.** Witz nur über Dinge, Abläufe und Situationen. Nie über
  Menschen, die Zielgruppe, Verwaltung oder Politik. Über sich selbst darf
  die erzählende Person trocken berichten.
* **Streichtest.** Eine Stelle bleibt nur, wenn sie ohne Erklärung trägt und
  die Sache genauer macht. Sonst wird sie gestrichen.

Beispiel (erfunden): „Die Tabelle hatte vierzehn Spalten für das Datum. Eine
davon war leer. Das war die richtige.“ Kein Beispiel: „Daten, die man nicht
teilt, werden auch nicht mehr.“ (Wortspiel) Auch keines: „Und jetzt halten
Sie sich fest: Die Tabelle hatte vierzehn Spalten für das Datum!“ (angesagt)

## 3 Fachliche Richtigkeit

* **Quellen.** Zuerst Primärquellen (Gesetz, Norm, amtliche Statistik,
  Studie), dann Fachliteratur. Seiten von Anbietern oder Verbänden belegen nur
  Aussagen über sie selbst. Jede Quelle steht mit Datum im
  Quellenverzeichnis der Serie.
* **Faktentabelle.** Je Clip eine Datei `faktenpruefung-<clip>.md` mit einer
  Zeile je `[Fakt Q-…]`: Aussage, Beleg mit Fundstelle, Abrufdatum,
  Ergebnis (zutreffend, nach Korrektur, gestrichen, Eigenmaterial plausibel
  oder offen). Eine Sitzung, die den Text nicht geschrieben hat, ruft jede
  Quelle auf und füllt die Tabelle. Offen heißt: Quelle nicht erreichbar, mit
  Grund.
* **Eigenmaterial.** Beruht eine Aussage auf eigenem, nicht öffentlichem
  Material (Workshop, Anleitung), gilt ein Auszug im Repo der Serie als Beleg
  (Datei und Abschnitt als Fundstelle). Die Prüfsitzung gleicht die Aussage
  mit dem Auszug ab und prüft gegen Fachliteratur oder Primärquellen, ob sie
  stimmt; Ergebnis „Eigenmaterial, plausibel“ oder „nach Korrektur“. Ohne
  Auszug bleibt die Zeile offen (entschieden 18. 12. 2026).
  `scripts/pruefe-serie.py` meldet jede Quellennummer des Sprechertextes, die
  in keiner Faktentabelle der Serie steht.
* **Fachbegriffe.** Der Film ist kein Lexikon: Ein Begriff erklärt sich
  aus der Szene, in der er vorkommt, nicht aus einer Definition. Ein kurzer
  erklärender Halbsatz steht nur dort, wo ein Kaltleser sonst nicht folgt,
  und bleibt selten. Ein Ding heißt in der ganzen Serie gleich. Höchstens
  drei neue Fachbegriffe je Teil. Vereinfachen darf weglassen, nie Falsches
  sagen (entschieden 18. 12. 2026). Jede Serie führt dafür eine
  `begriffsliste.md` im Repo (Tabelle, erste Spalte der Begriff); sie hält
  die Benennung fest und erscheint nicht im Film.
* **Aktualität.** Vor dem Veröffentlichen wird neu geprüft, wenn das
  Abrufdatum älter als sechs Monate ist. Kein „derzeit“, „zurzeit“ oder
  „neu“ ohne Jahr. „Aktuell“ als Eigenschaft von Daten bleibt erlaubt (Probe
  Daten-Serie, 18. 12. 2026). Stehen Zahlen im
  Film, die sich ändern, nennt eine der drei Zeilen des Abspanns ihren Stand.

## 4 Form

* Es gilt VIDEO.md Abschnitt 8: Zahlen ausgeschrieben, neutral gendern ohne
  Sonderzeichen, Typografie, ausgeschlossene Wörter, Kennzeichnung,
  Stimme mit Eleven v4 (etwa 160 Wörter pro Minute).
* **Vortrag: ruhig und trocken** (entschieden am 27. 12. 2026, vorher locker
  und zügig). Die Stimme zeigt etwas her, sie erklärt es nicht geduldig.
  Gelassen, leger, mit klaren Betonungen, in tieferer, sonorer Lage. Nicht
  balsamisch, nicht einfühlsam, die Stimme senkt sich nicht in einen Vorlese-
  oder Tröstton. Sie bleibt dabei natürlich und schleppt nicht.
* **Zwei Färbungen, wo die Szene sie trägt** (entschieden am 25. 12. 2026):
  verdutzt bei Fragen, plakativ bei Zitaten. Danach geht es im Grundton
  weiter. Eine Färbung folgt dem Inhalt und markiert nie eine Witzstelle.
  Fragen und Zitate von Betroffenen und zu ihrem Schutz bleiben im Grundton.
  Welche Marken einen Modus ergeben, steht in VIDEO.md Abschnitt 8.
* **Die Stimme lacht nicht** (entschieden am 25. 12. 2026). Witzstellen
  klingen wie die Sätze davor und danach: gleiches Tempo, gleicher Ton, keine
  längere Pause davor oder danach. Kein Lachen, kein hörbares Schmunzeln,
  kein Augenzwinkern. Im Text für die Vertonung stehen nur die Marken des
  Modus; Marken wie `[laughs]`, `[chuckles]`, `[amused]` oder
  `[sarcastic]` sind ausgeschlossen.
* **Englisch ist erlaubt, Denglisch nicht** (entschieden am 24. 12. 2026).
  Eingeführte englische Wörter und Fachbegriffe stehen im Text, wie die
  Zielgruppe sie benutzt: „Open Data“, „Workflow“, „Feedback“, „online“,
  „Dashboard“. Kein Text ersetzt sie durch eine gesuchte Übersetzung. Ob
  das deutsche oder das englische Wort steht, entscheidet, was die
  Zielgruppe schneller versteht; innerhalb einer Serie bleibt es bei einem.
  Denglisch sind Mischformen: englische Verben mit deutscher Beugung
  („geupdatet“, „downloaden“, „committen“), Zwitter wie „Prozess-Owner“,
  Scheinenglisch wie „Learnings“. Zusammensetzungen mit einem eingeführten
  Wort sind kein Denglisch („Online-Formular“, „Open-Data-Portal“).
  Werbesprache bleibt ausgeschlossen, gleich in welcher Sprache.
* `sprache.json` führt Denglisch mit deutscher Entsprechung, Abkürzungen,
  Floskeln, Ansagen eines Witzes und Wörter ohne Zeitbezug.
  `scripts/pruefe-serie.py` meldet Treffer als Hinweis. Eine Serie gibt einen Begriff frei, indem sie ihn in
  ihre `begriffsliste.md` aufnimmt.
* **Englische Wörter werden englisch ausgesprochen** (entschieden am
  24. 12. 2026): „Hackathon“ [ˈhækəθɒn], nicht „Hakaton“, „Open Data“
  [ˈdeɪtə], nicht „Dahta“. Im Sprechertext und in den Untertiteln bleibt die
  richtige Schreibung. Wie ein Modell ein Wort spricht, zeigt die Hörprobe
  (Abschnitt 5, Schritt 6): Sie enthält jedes englische Wort des Clips
  mindestens einmal. Gemessen am 24. 12. 2026 mit der Stimme der Serien und
  Sprache de: Eleven v4 spricht „Hackathon“, „Team“, „Workshop“, „Software“,
  „online“, „App“, „E-Government“ und „Open Data“ von sich aus englisch.
  eleven_multilingual_v2 spricht „Hackathon“ und „Data“ deutsch, und eine
  Umschrift („Häckeßonn“) trifft das englische „th“ nicht. Spricht Eleven v4
  ein Wort falsch, steht nur im Text für die Vertonung die Lautschrift
  zwischen Schrägstrichen: `/ˈhækəθɒn/`. Für Namen gilt weiter NAMEN.md
  Abschnitt 6.

## 5 Prüfweg

1. Text schreiben (REZEPT.md Schritt 3).
2. `scripts/pruefe-serie.py <serie>`: Form, Satzlänge, Listen, Kennzeichen,
   Faktentabelle.
3. Faktenprüfung in einer getrennten Sitzung (Auftrag unten).
4. Kaltleser und Bewertungsbogen (Auftrag unten).
5. Freigabe je Serie durch Damian, nach dem Lesen im Google-Dokument.
6. Eine Szene mit Witzstelle vertonen und anhören, dazu jedes englische Wort
   des Clips (Abschnitt 4). Verrät die Stimme die Stelle, wird die Szene neu
   gesprochen, nicht der Ton bearbeitet.
7. Den ganzen Clip vertonen.

### Bewertungsbogen

Je Kriterium: erfüllt, teilweise, nicht erfüllt, mit einem Satz Begründung.

| Kriterium | erfüllt, wenn |
|---|---|
| Problem früh | Das Problem der Fallgeschichte steht in der ersten gesprochenen Szene. |
| Bogen geschlossen | Die Zusammenfassung greift das Problem vom Anfang auf und beantwortet die Leitfrage. |
| Begriffe verständlich | Jeder Fachbegriff erschließt sich aus der Szene, ein erklärender Halbsatz nur, wo der Kaltleser sonst nicht folgt; keine Definitionen; ein Ding heißt immer gleich; höchstens drei neue je Teil. |
| Rhythmus | Der Text fließt: kurze, mittlere und einzelne längere Sätze wechseln, Zusammengehöriges ist verbunden, keine abgehackten Reihen kurzer Hauptsätze, kein Satz ohne Grund über 25 Wörtern, das Wichtige am Satzende. |
| Erzählung | Eine Person, die dabei war, erzählt in der ersten Person, und es ist die Person der Serie. Ein kleiner Fall entgleist Schritt für Schritt und findet seine Lösung. Kein Fachpunkt fehlt. |
| Witz | Der Ton ist durchgehend trocken, jede Stelle besteht den Streichtest und die Grenzen, keine wird angesagt oder kommentiert. |
| Lesung | Laut gelesen ohne Stolpern: keine Abkürzungen, keine Klammern, keine Zahlenketten. |

### Auftrag für den Kaltleser

Eine neue Sitzung ohne Vorwissen bekommt nur den Sprechertext, ohne Regie,
Kennzeichen und Quellen:

> Lies den folgenden Sprechertext eines Erklärvideos. Du kennst das Thema
> nicht. Fasse in höchstens fünf Sätzen zusammen, was man nach dem Zuhören
> weiß. Nenne danach die Stellen, an denen du nicht folgen konntest, und die
> Stellen, die du witzig fandest, je mit einem Satz.

Die schreibende Sitzung vergleicht die Zusammenfassung mit den Kernaussagen
aus `inhalt.md`. Fehlt eine Kernaussage oder wird eine Witzstelle nicht
erkannt, wird nachgebessert. Eine Witzstelle wird dabei genauer beobachtet
oder gestrichen, nie deutlicher angekündigt.

### Auftrag für die Faktenprüfung

> Prüfe jede mit `[Fakt Q-…]` gekennzeichnete Aussage dieses Sprechertextes.
> Rufe die Quelle aus dem Quellenverzeichnis auf, suche die Fundstelle und
> trage eine Zeile in `faktenpruefung-<clip>.md` ein: Aussage, Beleg mit
> Fundstelle, Abrufdatum, Ergebnis. Halte die Rangfolge der Quellen ein
> (SPRACHE.md Abschnitt 3). Schlage für jede Aussage, die nicht zutrifft oder
> zu stark vereinfacht, einen Wortlaut vor. Ändere den Sprechertext nicht.

## 6 Bestehende Texte

Alle vorhandenen Sprechertexte werden einmal nach Bewertungsbogen und
Kaltleser geprüft, mit einem Bericht je Serie (entschieden am 18. 12. 2026).
Alle Folgen werden neu vertont, auch die schon vertonten (entschieden am
26. 12. 2026, vorher nur nach Entscheidung).

Der Erzählstil aus Abschnitt 1 und 2 (Ich-Erzählung, durchgehend trocken) gilt
für neue Texte und für jede Folge, die neu erzählt wird. Jede neu
erzählte Folge wird freigegeben, bevor sie vertont wird; Maßstab ist die Folge „Inventur“ der Daten-Serie
(freigegeben am 29. 12. 2026). Bis dahin bleiben die übrigen Texte, wie sie
sind, und werden nicht wegen der dritten Person beanstandet.
