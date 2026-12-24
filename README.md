# HeLP Üben

Lern- und Übungsplattform für die BF1 (Mathematik): Grundrechenarten, Bruchrechnung, Prozentrechnung.
Reine Webseite ohne Build-Schritt; gespeichert wird in SharePoint-Listen der Schule.

- `index.html`: Probebetrieb mit erfundenen Daten. `index.html?live`: Betrieb mit Schulkonto.
- `kern/themen.js`: Themen und Bausteine. Neue Themen (auch BF2, BGY, HBF) kommen hier dazu.
- `kern/vorlagen-*.js`: Aufgabenvorlagen. Jede erzeugt aus einem Startwert immer dieselbe Aufgabe.
- `kern/aufgabe.js`: Aufgabenformat, Antwortprüfung, Prüfung importierter Aufgaben.
- `kern/auswertung.js`: alle Kennzahlen. `kern/ki.js`: Prompt und Import.
- `ansicht/`: Oberfläche. `ansicht/knacker.js` ist die Texthilfe in sechs Schritten.

Tests: `npm test`. Probeversion als einzelne Datei: `npm run einzeldatei`.

Echte Aufgaben der Könnensnachweise, Namen und Schlüssel gehören nicht in diesen Ordner.
