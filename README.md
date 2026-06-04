# Passantenfrequenz-Schätzspiel

Interaktive Medien 2 Projekt: Ein datengetriebenes Schätzspiel zur Passantenfrequenz an der Vadianstrasse in St. Gallen.

## Projektidee

Mehrere Spieler schätzen, wie viele Passanten in einem bestimmten Zeitraum durch die Vadianstrasse gelaufen sind. Nachdem alle Spieler ihre Schätzung abgegeben haben, ruft die Webseite aktuelle Daten aus einer öffentlichen API ab. Danach werden die Schätzungen mit dem echten Wert verglichen und als Rangliste dargestellt.

Das Ziel der Seite ist eine möglichst nutzerfreundliche Durchführung des Spiels. Die Spieler sollen ohne Erklärung verstehen, was als Nächstes passiert. Deshalb ist die Seite als Onepage aufgebaut: Man bleibt immer im gleichen Interface und wechselt nur zwischen Start, Player-Auswahl, Schätzung und Ergebnis. So gibt es keine zusätzlichen Unterseiten oder Navigation, die vom Spiel ablenken könnten.

## Gestaltung

Das Design ist minimalistisch gehalten und orientiert sich an den Farben von St. Gallen. Die grüne Hauptfarbe bildet den Hintergrund und die gelben Elemente markieren wichtige Resultate oder Gewinner. Die Icons in den Kreisen sollen die einzelnen Schritte einfach erkennbar machen:

- Börsenkurve für die Passantenfrequenz
- Player-Icon für die Spielerauswahl
- Fragezeichen für die Schätzung
- Pokal für das Ergebnis

Die Animationen sind bewusst ruhig und wiederholen sich smooth, damit sie Feedback geben, aber nicht vom eigentlichen Spiel ablenken.

## API

Die Anwendung nutzt die öffentliche Open-Data-API der Stadt St. Gallen:

```text
https://daten.stadt.sg.ch/api/explore/v2.1/catalog/datasets/fussganger-stgaller-innenstadt-vadianstrasse/records
```

Verwendet wird der aktuellste Datensatz. Aus dem JSON-Resultat wird der Wert `summe` gelesen, gerundet und als echte Passantenfrequenz dargestellt.

Falls die API nicht erreichbar ist, nutzt die Seite einen Fallback-Wert, damit das Spiel trotzdem abgeschlossen werden kann.

## Interaktion und Datenverarbeitung

- Die Spieleranzahl wird über die Player-Auswahl festgelegt.
- Jeder Spieler gibt seine Schätzung über einen Slider ab.
- Die API-Daten werden mit `fetch()` geladen.
- Die Schätzungen werden mit dem API-Wert verglichen.
- Die Rangliste wird dynamisch mit JavaScript erzeugt.
- Der Spieler mit der kleinsten Abweichung wird in der Rangliste oben angezeigt.

## Animationen

Das Interface nutzt eigene Animationen für die wichtigsten Zustände. Die Lottie-Dateien liegen lokal im Projekt:

```text
VORLAGE_IntMed_II/assets/lottie/TREND.json
VORLAGE_IntMed_II/assets/lottie/PLAYER.json
VORLAGE_IntMed_II/assets/lottie/TROPHY.json
```

Die Lottie-Library ist ebenfalls lokal eingebunden:

```text
VORLAGE_IntMed_II/js/lottie.min.js
```

Das Fragezeichen wird direkt mit CSS animiert, weil es so genauer im Kreis zentriert werden konnte.

## Was gut funktioniert hat

- Die Grundlogik des Spiels war gut in einzelne Schritte aufteilbar: Spieler hinzufügen, Schätzungen speichern, API-Wert laden, Rangliste berechnen.
- Die API konnte mit `fetch()` einfach abgefragt und als JSON verarbeitet werden.
- Die Onepage-Struktur macht den Ablauf klar und schnell verständlich.
- Die Icons und Animationen helfen dabei, die einzelnen Spielphasen visuell voneinander zu unterscheiden.

## Was schwieriger war

- Die Lottie-Animationen genau zu zentrieren war schwieriger als erwartet, weil die Icons unterschiedliche interne Grössen hatten.
- Beim Fragezeichen war eine Lottie-Lösung optisch nicht sauber genug, deshalb wurde es am Ende mit CSS umgesetzt.
- Die Strichstärken der Icons mussten nachträglich angepasst werden, damit das Design einheitlicher wirkt.
- Das responsive Layout musste mehrmals angepasst werden, damit die Kreise und Texte auf kleinen Screens nicht verrutschen.

## Lokale Nutzung

Die Seite sollte über einen lokalen Server geöffnet werden, damit die Lottie-JSON-Dateien korrekt geladen werden:

```bash
cd VORLAGE_IntMed_II
python3 -m http.server 8000
```

Danach im Browser öffnen:

```text
http://127.0.0.1:8000/
```

## Projektstruktur

```text
VORLAGE_IntMed_II/
  index.html
  css/style.css
  js/script.js
  js/lottie.min.js
  assets/lottie/TREND.json
  assets/lottie/PLAYER.json
  assets/lottie/TROPHY.json
```

## Bezug zu den IM2-Anforderungen

- Öffentliche API wird dynamisch abgerufen.
- JSON-Daten werden verarbeitet und als Ergebnis dargestellt.
- DOM-Strukturen werden dynamisch manipuliert.
- Das Interface ist responsive aufgebaut.
- Die User Experience wird durch Animationen unterstützt.
- Das Projekt ist als One-Pager umgesetzt.
