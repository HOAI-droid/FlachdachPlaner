/** Inhalt der Anleitung (Menü Hilfe → Anleitung). Bilder: Dateiname ohne .png aus src/ui/hilfe-bilder/. */

export type HilfeBlock =
  | { readonly t: "p"; readonly text: string }
  | { readonly t: "schritte"; readonly punkte: readonly string[] }
  | { readonly t: "liste"; readonly punkte: readonly string[] }
  | { readonly t: "tipp"; readonly text: string }
  | { readonly t: "beispiel"; readonly text: string }
  | { readonly t: "bild"; readonly name: string; readonly unterschrift: string }
  | { readonly t: "beispielKnopf" };

export interface HilfeKapitel { readonly id: string; readonly titel: string; readonly bloecke: readonly HilfeBlock[] }

const p = (text: string): HilfeBlock => ({ t: "p", text });
const schritte = (...punkte: string[]): HilfeBlock => ({ t: "schritte", punkte });
const liste = (...punkte: string[]): HilfeBlock => ({ t: "liste", punkte });
const tipp = (text: string): HilfeBlock => ({ t: "tipp", text });
const beispiel = (text: string): HilfeBlock => ({ t: "beispiel", text });
const bild = (name: string, unterschrift: string): HilfeBlock => ({ t: "bild", name, unterschrift });

export const HILFE: readonly HilfeKapitel[] = [
  { id: "start", titel: "Willkommen", bloecke: [
    p("Der Flachdachplaner berechnet aus der Dachform und den Abläufen (Gullys) das Gefälle und die Dämmstärke einer Gefälledämmung und erzeugt daraus einen maßstäblichen Plan als PDF oder DXF. Sie brauchen dafür keine Vorkenntnisse."),
    p("Diese Anleitung erklärt jede Funktion Schritt für Schritt mit Bildern. Das Bild zeigt das Beispielprojekt: ein L-förmiges Dach mit zwei Gullys. Sie können es jederzeit selbst laden und ausprobieren."),
    { t: "beispielKnopf" },
    bild("uebersicht", "Das Programmfenster mit dem Beispielprojekt (Gefälleplan in 2D)."),
    tipp("Mit der Taste F1 oder über Hilfe → Anleitung öffnen Sie diese Seite jederzeit. Mit Esc schließen Sie sie wieder."),
  ] },
  { id: "fenster", titel: "Das Fenster im Überblick", bloecke: [
    p("Das Fenster hat fünf Bereiche:"),
    liste(
      "Oben: die Menüleiste (Datei, Bearbeiten, Projekt, Ansicht, Hilfe), die Umschalter 2D/3D und Gefälle/Dämmplan, die Pfeile für Rückgängig und Wiederholen sowie der Knopf Hell/Dunkel.",
      "Links: die Werkzeuge zum Zeichnen. Die Taste in der Kurzinfo (zum Beispiel G für Gully) wählt das Werkzeug direkt.",
      "Mitte: die Zeichenfläche mit dem Plan. Mausrad = zoomen, mittlere Maustaste oder Leertaste + ziehen = verschieben.",
      "Rechts: die Bereiche Ebenen (Elemente ein- und ausblenden), Eigenschaften (Werte des gewählten Objekts) und Ergebnis (Dämmstärken und Einzugsflächen).",
      "Unten: die Prüfliste mit Fehlern, Warnungen und Hinweisen sowie die Statuszeile mit Koordinaten, Maßstab und Fang.",
    ),
    bild("werkzeuge", "Die Werkzeugleiste: Auswählen, Dachkontur, Attika, Aufbau, Terrasse, Türschwelle, Wandanschluss, Dachfläche trennen, Entwässerung, Messen."),
    tipp("Fahren Sie mit der Maus über ein Werkzeug: Name und Taste erscheinen als Kurzinfo. Unter der Zeichenfläche meldet das Programm, was als Nächstes zu tun ist."),
  ] },
  { id: "schnellstart", titel: "Schnellstart in 6 Schritten", bloecke: [
    p("So kommen Sie von einem leeren Projekt zum fertigen Plan:"),
    schritte(
      "Datei → Neu wählen.",
      "Werkzeug Dachkontur (Taste K) wählen und die Ecken des Daches nacheinander anklicken. Mit Doppelklick oder Enter schließen Sie die Kontur.",
      "Werkzeug Gully setzen (Taste G) wählen und in die Dachfläche klicken, wo das Wasser abfließen soll. Setzen Sie mindestens einen Ablauf.",
      "Rechts unter Eigenschaften das Standard-Gefälle prüfen (üblich sind 2 %). Das Programm berechnet Gefälle, Einzugsflächen und Dämmstärken sofort.",
      "Oben auf Dämmplan umschalten und das Ergebnis prüfen. Die Prüfliste unten zeigt, was noch fehlt.",
      "Datei → Plan als PDF …: Varianten wählen und exportieren.",
    ),
    beispiel("Beispiel: Ein Dach von 10 × 8 m mit einem Gully an der tiefsten Ecke. Bei 2 % Gefälle ist der Weg des Wassers höchstens ca. 12,8 m lang, die Gefälledämmung wird also am Hochpunkt etwa 25 cm dicker als am Gully."),
  ] },
  { id: "datei", titel: "Projekt speichern und öffnen", bloecke: [
    p("Im Menü Datei finden Sie Neu, Öffnen, Speichern sowie Planunterlage laden und den Export als PDF oder DXF."),
    bild("menue-datei", "Das Menü Datei mit den Tastenkürzeln."),
    liste(
      "Speichern … legt das ganze Projekt in einer Datei ab (Endung .fdp). Strg+S bzw. ⌘S speichert direkt.",
      "Im Speichern-Dialog können Sie den Haken „Planunterlage einbetten“ setzen: Dann steckt die geladene PDF- oder DXF-Planunterlage in der Projektdatei, und Sie können das Projekt auf einem anderen Rechner ohne die Originaldatei öffnen.",
      "Öffnen … lädt ein gespeichertes Projekt. Hat das aktuelle Projekt ungespeicherte Änderungen, fragt das Programm vorher nach.",
      "Rückgängig (Strg+Z) und Wiederholen (Strg+Umschalt+Z) arbeiten beliebig weit zurück.",
    ),
    tipp("Speichern Sie nach jedem größeren Schritt. Beim Beenden fragt das Programm bei ungespeicherten Änderungen nach."),
  ] },
  { id: "unterlage", titel: "Planunterlage laden und maßstäblich machen", bloecke: [
    p("Sie können einen vorhandenen Grundriss (PDF oder DXF) als Planunterlage unter Ihre Zeichnung legen und darüber die Dachkontur nachzeichnen."),
    schritte(
      "Datei → Planunterlage laden … (oder rechts unter Ebenen der Knopf) und die Datei wählen.",
      "Bei einer PDF-Datei muss der Maßstab stimmen: Werkzeug Messen / Kalibrieren (Taste M) wählen, zwei Punkte anklicken, deren Abstand Sie kennen, und die tatsächliche Länge eingeben.",
      "Mit dem Regler neben Planunterlage rechts unter Ebenen stellen Sie ein, wie kräftig die Unterlage erscheint.",
      "Zeichnen Sie die Dachkontur wie gewohnt darüber. Der Fang rastet an Ecken und Linien der Unterlage ein.",
    ),
    p("Bei DXF-Dateien schalten Sie unter Planunterlage einzelne Layer mit Häkchen ein und aus. Bei PDF-Dateien steht dort das Feld Maßstab 1 : n. Tragen Sie zum Beispiel 100 ein, wenn der Plan im Maßstab 1:100 vorliegt."),
    p("Planunterlage austauschen … lädt eine neuere Fassung des Plans. Das Programm legt sie über die alte, richtet sie über zwei Passpunkte (Neu 1/Alt 1, Neu 2/Alt 2, dann Ausrichten) aus und listet die Abweichungen:"),
    liste(
      "Jede Zeile zeigt alte und vorgeschlagene Koordinate und den Abstand in cm. Übernehmen setzt den Punkt auf den Vorschlag, Belassen lässt ihn.",
      "Setzen schreibt die zwei eingegebenen Koordinaten (x, y) von Hand.",
      "Alle übernehmen / Alle belassen erledigt alles auf einmal. Die Toleranz in cm legt fest, ab welchem Abstand eine Abweichung gemeldet wird.",
    ),
    p("Planunterlage entfernen nimmt die Unterlage wieder weg. Ihre Zeichnung bleibt erhalten."),
    tipp("Bei DXF-Dateien ist der Maßstab meist schon richtig. Prüfen Sie ihn trotzdem mit einer bekannten Strecke."),
  ] },
  { id: "kontur", titel: "Dach zeichnen", bloecke: [
    p("Das Werkzeug Dachkontur (Taste K) umrandet die Dachfläche."),
    schritte(
      "Werkzeug wählen und die erste Ecke anklicken.",
      "Weitere Ecken nacheinander anklicken. Der Fang hilft bei rechten Winkeln, Endpunkten, Mittelpunkten und Schnittpunkten (Anzeige „Fang“ unten links).",
      "Schließen: Enter, Doppelklick oder Klick auf den Startpunkt. Esc bricht ab, die Rücktaste nimmt den letzten Punkt zurück.",
    ),
    p("Danach können Sie Ecken mit dem Auswahlwerkzeug (V) verschieben: Punkt anklicken und ziehen. Mit Entf löschen Sie das gewählte Objekt."),
    p("Weitere Werkzeuge für den Dachaufbau:"),
    liste(
      "Attika (A): Randaufkantung. Breite eingeben und Kanten anklicken oder „Umlaufend“ wählen.",
      "Aufbau (U): eine Zone innerhalb der Dachfläche mit anderem Aufbau, zum Beispiel ein Kiesstreifen oder Gründach.",
      "Terrasse (T): Fläche, die bei der Dämmung gesondert behandelt wird.",
      "Türschwelle (S) und Wandanschluss (W): Anschlüsse an die Wand. Die Oberkante der Anschlüsse geben Sie später unter Eigenschaften ein.",
      "Dachfläche trennen (X): teilt ein Dach in zwei Flächen wie eine durchlaufende Attika.",
    ),
  ] },
  { id: "entwaesserung", titel: "Abläufe setzen (Entwässerung)", bloecke: [
    p("Abläufe sind die tiefsten Punkte. Von dort aus berechnet das Programm das Gefälle. Jeder Ablauf bekommt eine Einzugsfläche (E1, E2, …) und eine eigene Farbe."),
    liste(
      "Gully setzen (G): normaler Ablauf.",
      "Notablauf setzen (N): Sicherheitsablauf für Starkregen, sitzt höher.",
      "Dachreiter setzen (R): Ablauf auf einer Kante der Dachkontur.",
      "Linienentwässerung (L): Rinne; Anfang (tiefer Punkt) und Ende anklicken.",
    ),
    bild("werkzeug-gully", "Gully-Werkzeug aktiv: unten steht die nächste Aktion, rechts die Eigenschaften des gewählten Ablaufs."),
    p("Wählen Sie einen Ablauf mit dem Auswahlwerkzeug an, dann ändern Sie rechts unter Eigenschaften seine Tiefenlage z (in cm, mit den Knöpfen − und + in 0,5-cm-Schritten) und das Produkt (Typ). Bei einem Gully können Sie außerdem die Ausrichtung der Gefälleflächen drehen, siehe Kapitel „Kehlen ausrichten“."),
    bild("eigenschaften-gully", "Eigenschaften eines Gullys: Tiefenlage z, Typ, Verbunden mit, Löschen. Darunter die Ergebnisse."),
    beispiel("Beispiel: Der Gully A1 liegt auf +0,100 m, A2 auf 0,000 m. Das Programm rechnet daraus für jede Ecke die Höhe und die nötige Dämmstärke."),
    tipp("Die Tiefenlage z ist die Höhe der Ablaufunterkante. Ein tieferer Ablauf bedeutet ein tieferes Gefälle zu ihm hin und damit mehr Dämmung an den hohen Stellen."),
  ] },
  { id: "gefaelle", titel: "Gefälle und Dämmung einstellen", bloecke: [
    p("Alles Wichtige stellen Sie rechts im Bereich Eigenschaften ein. Es zeigt immer die Werte des angeklickten Objekts, ohne Auswahl das Standard-Gefälle des Projekts."),
    liste(
      "Standard-Gefälle: Gefälle in Prozent, das für alle Dachflächen gilt (üblich 2 %). Einzelne Flächen können abweichen.",
      "Dämmstärke im Mittel (cm): die gewünschte durchschnittliche Dicke der Gefälledämmung.",
      "Min. Tiefpunkt z und Max. Hochpunkt z (cm): Vorgaben für die dünnste Stelle (Tiefpunkt) und die höchste Oberkante. Liegt eine Kote außerhalb, wird sie rot markiert.",
      "Belagdicke (cm): Dicke des Belags (Kies, Platten, Gründach) über der Abdichtung. Sie hebt die Bezugshöhe der Anschlüsse.",
      "OK Attika, OK Schwelle, OK Anschluss: Oberkanten der Anschlüsse, in cm.",
    ),
    p("Alle Höhen geben Sie in cm ein. Die Knöpfe − und + ändern den Wert um 0,5 cm, auch die Pfeiltasten funktionieren im Feld."),
    tipp("Setzen Sie nur die Werte, die Sie wirklich vorgeben wollen. Das Programm leitet den Rest ab. Ein gesetzter Min. Tiefpunkt wirkt auch ohne Dämmstärke im Mittel."),
  ] },
  { id: "aufbau", titel: "Dachaufbau, Zonen und Anschlüsse", bloecke: [
    p("Klicken Sie mit dem Auswahlwerkzeug (V) auf ein Objekt, dann zeigt Eigenschaften genau dessen Werte. Alle Höhen geben Sie in cm ein."),
    p("Dachfläche gewählt:"),
    liste(
      "Fläche, Fläche netto, Umfang, Attika Länge und Attika Fläche werden angezeigt.",
      "Belagdicke: gilt für die ganze Dachfläche. Leer heißt 0.",
      "Dachaufbau: Dämmstärke im Mittel, Min. Tiefpunkt z und Max. Hochpunkt z. Darunter zeigt das Programm Tiefpunkt z, Hochpunkt z und Dämmung T / Ø / max (dünnste, mittlere und dickste Stelle in cm).",
      "Abläufe vorschlagen: platziert Gullys automatisch (ein Rückgängig-Schritt). Das Ergebnis erscheint als Hinweis im Werkzeug-Bereich, die Vorschläge können Sie danach einzeln verschieben oder löschen.",
    ),
    p("Zone (Aufbau mit anderem Belag): Eigene Belagdicke. Ist das Feld leer, gilt die Belagdicke der Dachfläche."),
    p("Aufbau (zum Beispiel Lichtkuppel): Das Feld OK Aufsetzkranz nimmt die Oberkante des Aufbaus auf."),
    p("Anschlüsse: Attika (OK Attika), Türschwelle (OK Schwelle, Häkchen Rinne vor Tür) und Wandanschluss (OK Anschluss) haben Breite beziehungsweise Länge. Das Programm rechnet je Anschluss live:"),
    liste(
      "OK fertig max: höchste Oberkante der fertigen Oberfläche an dieser Stelle.",
      "Anschlusshöhe vorhanden: eingegebene Oberkante minus OK fertig max.",
      "Anschlusshöhe soll: Mindesthöhe laut Regelwerk, wie im Regelwerk-Paket hinterlegt.",
      "Erforderliche OK: Oberkante, die Sie mindestens brauchen, damit die Sollhöhe erreicht wird.",
    ),
    beispiel("Beispiel: OK fertig max 0,120 m, Sollhöhe 0,150 m: Die Erforderliche OK ist 0,270 m. Tragen Sie bei OK Attika zum Beispiel 0,250 ein, meldet das Programm „Zu niedrig“."),
    tipp("Fehlt die Sollhöhe, erscheint „Regel anschlusshoehe fehlt im Pack“. Die Werte stammen aus dem Regelwerk-Paket und sind als ungeprüft gekennzeichnet, prüfen Sie sie vor dem Einsatz."),
  ] },
  { id: "notablauf", titel: "Notablauf, Dachreiter und Linienentwässerung", bloecke: [
    p("Beim Notablauf und beim Dachreiter prüft das Programm, bei welchem Wasserstand das Wasser ablaufen würde:"),
    liste(
      "Überlaufkante über z [m]: Höhe der Überlaufkante über der Tiefenlage. Leer heißt: Wert des Produkts aus dem Regelwerk-Paket.",
      "Kante (Pack) und Kante wirksam: der Wert aus dem Paket und der tatsächlich verwendete Wert (Nutzer, wenn Sie einen eingetragen haben).",
      "Überfallhöhe (Schätzung) und Notwasserstand (Schätzung): grobe Werte, die Sie nicht als Nachweis verwenden dürfen.",
    ),
    p("Liegt die Kante unter der Hauptentwässerung, meldet die Prüfliste einen Befund. Das Feld Produkt (Typ) bietet die Hersteller-Typen aus dem Regelwerk-Paket an. Ohne Paket steht dort „Kein Produkt im Pack verfügbar“."),
    p("Bei einem Gully können Sie mit Verbunden mit einen zweiten Gully koppeln. Beide sollten gleich tief liegen. Dann verläuft zwischen ihnen eine waagerechte Kehle, und sie wirken wie eine Rinne. Bei unterschiedlicher Tiefe oder unklarer Partnerschaft wirkt jeder Gully einzeln, und die Prüfliste meldet es."),
    p("Verschieben: Ablauf anklicken und mit der Maus ziehen. Der Fang arbeitet wie beim Zeichnen, das Ziehen ist ein einziger Rückgängig-Schritt, Esc bricht ab."),
    tipp("Beim Werkzeug Gully, Notablauf, Dachreiter oder Linienentwässerung steht im Werkzeug-Bereich die Tiefenlage z und das Produkt, das neue Abläufe bekommen."),
  ] },
  { id: "kehlen", titel: "Kehlen ausrichten (Gefälleverlauf drehen)", bloecke: [
    p("Um jeden Ablauf bildet das Programm vier Gefälleflächen. Wo zwei Flächen aufeinandertreffen, entstehen die Kehlen (Linien, in denen das Wasser zusammenläuft) und die Grate. Standardmäßig richtet das Programm sie an der längsten Kante der Dachkontur aus. Für schiefe oder verwinkelte Dächer können Sie die Richtung selbst bestimmen."),
    p("Klicken Sie mit dem Auswahlwerkzeug (V) in die Dachfläche. Rechts unter Eigenschaften steht das Feld Kehlen-Ausrichtung:"),
    liste(
      "Automatisch (längste Kante): Voreinstellung, wie bisher.",
      "Winkel: Sie geben den Winkel in Grad ein, gemessen zur waagerechten x-Achse des Plans. 30 und 120 ergeben dasselbe, weil sich die Fläche alle 90° wiederholt.",
      "An Kante ausrichten: Die Achse läuft parallel zu einer Konturkante. Kanten mit Attika stehen in der Liste oben. Verschieben Sie später einen Eckpunkt, dreht die Achse mit.",
    ),
    p("Die Zeile Kehlenachse zeigt die verwendete Richtung in Grad. Im Plan erscheint bei gewählter Dachfläche eine Strich-Punkt-Linie durch die Dachmitte. Sie zeigt die Achse, die Kehlen verlaufen im 45°-Winkel dazu. Die Gefälleflächen und alle Ergebnisse werden sofort neu berechnet."),
    p("Einzelne Abläufe können abweichen: Wählen Sie einen Gully an und tragen Sie unter Achse (überschreibt Dachfläche) einen eigenen Winkel ein. Leer lassen heißt: wie die Dachfläche."),
    beispiel("Beispiel: Ein Dach liegt im Plan um 30° gedreht, aber die längste Kante ist die falsche Bezugskante. Wählen Sie Winkel und tragen Sie 30 ein, dann verlaufen die Kehlen parallel zu den Wänden. Oder wählen Sie An Kante ausrichten und die Attika-Kante, an der Sie sich orientieren wollen."),
    tipp("Mit Rückgängig (Strg+Z) kommen Sie jederzeit zur vorherigen Ausrichtung zurück. Wenn benachbarte Abläufe verschiedene Winkel haben, weist das Programm im Ergebnis darauf hin, weil dort schräge Grate entstehen."),
  ] },
  { id: "ebenen", titel: "Ebenen ein- und ausblenden", bloecke: [
    p("Rechts im Bereich Ebenen steht je Zeichenebene eine Zeile. Von oben nach unten: Koten & Anschlüsse, Abläufe, Gefälle & Beschriftung, Konturen, Dämmplan, Einzugsflächen und ganz unten die Planunterlage."),
    liste(
      "Auge: Ebene ein- oder ausblenden.",
      "Schloss: Ebene sperren. Gesperrte Objekte lassen sich nicht anklicken oder verschieben. Die Planunterlage hat kein Schloss.",
      "Regler: Deckkraft von 5 bis 100 %.",
    ),
    tipp("Blenden Sie Einzugsflächen oder Koten aus, wenn der Plan zu voll wirkt. Die Einstellung wird mit dem Projekt gespeichert."),
  ] },
  { id: "ansichten", titel: "Ansichten: 2D, 3D, Gefälle, Dämmplan", bloecke: [
    p("Oben in der Kopfzeile schalten Sie um zwischen:"),
    liste(
      "2D / 3D: flache Planansicht oder räumliche Ansicht (3D mit der Maus drehen, mit dem Mausrad zoomen; 1×, 5×, 10× überhöht die Neigung).",
      "Gefälle / Dämmplan: Gefälleplan (Höhen, Gefällepfeile, Einzugsflächen) oder Gefälledämmplan (Dämmplatten mit Dicke und Verlegerichtung).",
    ),
    bild("daemmplan-2d", "Der Dämmplan in 2D: Platten mit ihrer Dicke in cm, gelbe Felder sind Zusatzlagen."),
    bild("ansicht-3d", "3D-Ansicht Gefälle: Farben je Ablauf, Pfeile zeigen die Fließrichtung."),
    bild("ansicht-3d-daemm", "3D-Ansicht Dämmplan: zusätzlich die Plattenfugen und die Dämmdicke in cm an den Ecken."),
    tipp("Der Knopf Hell/Dunkel rechts oben wechselt das Farbschema, zum Beispiel für helle Büros oder abends."),
  ] },
  { id: "ergebnis", titel: "Ergebnis und Prüfliste lesen", bloecke: [
    p("Rechts im Bereich Ergebnis stehen die mittlere, kleinste und größte Dämmstärke je Dachfläche sowie die Größe der Einzugsflächen (Dach, Attika, gesamt)."),
    p("Die Prüfliste unten fasst zusammen, was zu beachten ist:"),
    liste(
      "Fehler (rot): Vorgaben sind verletzt, der Plan ist so nicht brauchbar.",
      "Warnungen (gelb): etwas fehlt oder ist unplausibel, zum Beispiel fehlende Notentwässerung.",
      "Hinweise: Informationen, etwa dass Regelwerksdaten noch ungeprüft sind.",
    ),
    p("Ein Klick auf eine Zeile springt zum betroffenen Objekt."),
  ] },
  { id: "standort", titel: "Standort und Regenspende", bloecke: [
    p("Für die Bemessung der Notentwässerung braucht das Programm die Regenspende Ihres Standorts. Öffnen Sie dafür Projekt → Standort & Regenspende …"),
    bild("standort", "Der Standort-Dialog: Adresse suchen, Koordinaten oder Rasterfeld nach KOSTRA."),
    schritte(
      "Adresse eingeben und auf „Adresse online suchen“ klicken, oder Koordinaten direkt eintragen.",
      "Das Programm bestimmt daraus die Regenspende r(5,100) und r(5,5) und merkt sie sich im Projekt.",
      "Kein Internet? Tragen Sie die Werte von Hand ein.",
    ),
    tipp("Ohne Standort bleibt die Warnung „Regenspende unbekannt“ in der Prüfliste stehen. Das Gefälle selbst wird davon nicht beeinflusst."),
  ] },
  { id: "projekt", titel: "Plankopf und Varianten", bloecke: [
    p("Das Menü Projekt enthält die Angaben für den Plan und die Varianten."),
    bild("menue-projekt", "Das Menü Projekt."),
    bild("dlg-plankopf", "Plankopfdaten: Projekt, Bauherr, Bearbeiter und Planinhalt. Leere Felder erscheinen im PDF als Strich."),
    p("Mit Varianten … halten Sie mehrere Entwürfe desselben Daches fest, zum Beispiel mit anderen Gullys oder anderem Gefälle, und vergleichen sie."),
    bild("dlg-varianten", "Varianten: neue Variante, duplizieren, löschen und umbenennen."),
    tipp("Duplizieren Sie eine fertige Variante, bevor Sie größere Änderungen ausprobieren. So bleibt die Ausgangslage erhalten."),
  ] },
  { id: "export", titel: "Plan als PDF oder DXF ausgeben", bloecke: [
    p("Datei → Plan als PDF … öffnet die Export-Vorschau. Links stellen Sie ein, rechts sehen Sie die Seite."),
    bild("dlg-export", "Export-Vorschau mit Optionen links und Seitenvorschau rechts."),
    liste(
      "Varianten: welche Varianten in das PDF kommen (jede bekommt eigene Seiten).",
      "Planunterlage und Deckkraft: ob und wie kräftig die Unterlage gedruckt wird.",
      "Übersicht 3D: Gefälle, Dämmplan oder aus. Die Übersicht wird immer in den Kasten im Plan eingepasst.",
      "Blatt: Gefälleplan, Gefälledämmplan oder beide.",
    ),
    p("Der Plan ist maßstäblich (Vorschlag: der kleinste genormte Maßstab, in dem alles passt) und enthält Plankopf, Legende, Nordpfeil, Maßstabsbalken und Tabellen."),
    p("Datei → Plan als DXF … schreibt dieselben Linien für CAD-Programme, getrennt nach Layern."),
  ] },
  { id: "tipps", titel: "Tastatur und Tipps", bloecke: [
    liste(
      "V Auswählen · K Dachkontur · A Attika · U Aufbau · T Terrasse · S Türschwelle · W Wandanschluss · X Dachfläche trennen",
      "G Gully · N Notablauf · R Dachreiter · L Linienentwässerung · M Messen",
      "Strg+N Neu · Strg+O Öffnen · Strg+S Speichern · Strg+Z Rückgängig · Strg+Umschalt+Z Wiederholen · Entf Löschen · F1 Anleitung (auf dem Mac ⌘ statt Strg)",
      "Mausrad zoomen · Leertaste + ziehen oder mittlere Maustaste verschieben · Esc bricht ein Werkzeug ab",
    ),
    p("Softwareupdate: Hilfe → Softwareupdate … öffnet das Update-Fenster. Unter Quelle tragen Sie die Adresse (https://) oder über Ordner wählen … einen Ordner mit neuen Regelwerk-Paketen ein. Nach Updates suchen fragt nur eine Liste ab, Laden übernimmt ein bestätigtes Paket, Beim Start prüfen wiederholt die Suche bei jedem Programmstart. Es werden nie Projektdaten übertragen."),
    p("Unter Pack-Versionen (Rollback) wählen Sie, welche Version eines Pakets gelten soll. Neu berechnen wendet die Auswahl auf das Projekt an. Das Projekt merkt sich die verwendeten Versionen."),
    p("Häufige Fragen:"),
    liste(
      "Warum ist „Dämmplan“ leer? Es fehlt mindestens ein Ablauf. Setzen Sie einen Gully.",
      "Warum sind Koten rot? Sie liegen außerhalb Ihrer Vorgaben (Min. Tiefpunkt oder Max. Hochpunkt). Ändern Sie die Vorgabe oder die Tiefenlage des Ablaufs.",
      "Das Fenster wirkt abgeschnitten? Das Programm braucht mindestens 1280 px Breite. Vergrößern Sie das Fenster.",
      "Ich habe mich verklickt. Strg+Z macht den letzten Schritt rückgängig.",
    ),
  ] },
];
