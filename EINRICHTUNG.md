# HeLP Üben in Betrieb nehmen

Der Betrieb mit echten Konten ist vorbereitet, aber noch nicht am echten SharePoint getestet.

1. **Webseite bereitstellen.** Den Ordner auf GitHub Pages veröffentlichen, zum Beispiel unter `…github.io/help-ueben/`.
2. **Anmeldung erlauben.** In Entra bei der App-Registrierung der HeLP-Schüler-App die Umleitungs-URI `…/help-ueben/anmelden.html` ergänzen (Typ: Single-Page-Anwendung).
3. **Listen anlegen.** `einrichten.html` öffnen, als Besitzer der HeLP-Seite anmelden, „Fehlende Listen anlegen“.
4. **Rechte einstellen**, bevor Lernende Zugang bekommen. Bei jeder Liste zuerst die Vererbung beenden, Lehrkräfte erhalten „Bearbeiten“:

| Liste | Lernende |
|---|---|
| UE_Klassen, UE_Auftraege, UE_Aufgaben | Lesen |
| UE_Lernende, UE_Runden | Mitwirken, dazu unter „Erweitert“ bei den Berechtigungen auf Elementebene: nur eigene Elemente lesen und nur eigene erstellen und bearbeiten |
| UE_Lehrkraefte | kein Zugriff |

   Lehrkräfte brauchen für UE_Lernende und UE_Runden das Recht „Listen verwalten“ (in „Bearbeiten“ enthalten), sonst sehen sie nur ihre eigenen Einträge.
5. **Prüfen.** Mit einem Test-Schülerkonto anmelden: Der Lehrerbereich darf nicht erscheinen, und in UE_Runden darf nur Eigenes sichtbar sein.
6. **Klassen anlegen** im Lehrerbereich. Die Lernenden öffnen `index.html?live` und wählen einmal ihre Klasse.

Hinweise
- Der Name kommt aus dem Schulkonto und lässt sich nicht verändern. Die Übungsergebnisse berechnet aber der Browser der Lernenden. Sie eignen sich zur Förderung, nicht als Note.
- Gespeichert werden Name, Klasse, Zeiten, Antworten und genutzte Hilfen. Vor dem Start mit der Schulleitung und der oder dem Datenschutzbeauftragten klären.
- Beim KI-Import gehen keine Schülerdaten an eine KI.
