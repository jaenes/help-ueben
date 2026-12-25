# HeLP Yourself

Lern- und Übungsplattform für die BF1 (Mathematik): Grundrechenarten, Bruchrechnung, Prozentrechnung.
Reine Webseite ohne Build-Schritt; gespeichert wird in SharePoint-Listen der Schule.

- `index.html`: Probebetrieb mit erfundenen Daten. `index.html?live`: Betrieb mit Schulkonto.
- `kern/themen.js`: Thema (HeLP-Plan) → Lernaufgabe → Übung (Baustein). Neue Pläne (auch BF2, BGY, HBF) kommen hier dazu; ein Thema ohne `lernaufgaben` zeigt seine Übungen direkt.
- `kern/vorlagen-*.js` und `kern/plan-*.js`: Aufgabenvorlagen; die plan-Dateien ergänzen die Übungen zu den Lernaufgaben. Neue Vorlagen hinten anhängen, weil gespeicherte Runden auf die Nummer verweisen. Jede erzeugt aus einem Startwert immer dieselbe Aufgabe.
- `kern/aufgabe.js`: Aufgabenformat, Antwortprüfung, Prüfung importierter Aufgaben.
- `kern/nachweis.js`: Übungsmodus für den Könnensnachweis (Aufbau, Zeit, Grenze wie in HeLP KN). Ergebnisse stehen in `UE_Runden` mit Baustein `kn-<Thema>`.
- `kern/auswertung.js`: alle Kennzahlen. `kern/ki.js`: Prompt und Import.
- `ansicht/`: Oberfläche. `ansicht/knacker.js` ist die Texthilfe in sechs Schritten.

Tests: `npm test`. Probeversion als einzelne Datei: `npm run einzeldatei`.

Echte Aufgaben der Könnensnachweise, Namen und Schlüssel gehören nicht in diesen Ordner.
