# HeLP Yourself in Betrieb nehmen

Stand 24.12.2026: Schritte 1 bis 4 sind auf der HeLP-Seite erledigt und mit einem Lehrerkonto getestet. Der Test mit einem Schülerkonto (Schritt 5) steht noch aus.

1. **Webseite bereitstellen.** Den Ordner auf GitHub Pages veröffentlichen, zum Beispiel unter `…github.io/help-ueben/`.
2. **Anmeldung erlauben.** In Entra bei der App-Registrierung der HeLP-Schüler-App die Umleitungs-URI `…/help-ueben/anmelden.html` ergänzen (Typ: Single-Page-Anwendung).
3. **Listen anlegen.** `einrichten.html` öffnen, als Besitzer der HeLP-Seite anmelden, „Fehlende Listen anlegen“. Dafür braucht die App das Recht Sites.Manage.All. Am 24.12.2026 wurden die Listen ohne dieses Recht direkt in SharePoint angelegt.
4. **Rechte einstellen**, bevor Lernende Zugang bekommen. Bei jeder Liste zuerst die Vererbung beenden, Lehrkräfte erhalten „Bearbeiten“:

| Liste | Lernende |
|---|---|
| UE_Klassen, UE_Auftraege, UE_Aufgaben | Lesen |
| UE_Lernende | Einreichen (nur ansehen und hinzufügen), dazu Elementebene „nur eigene“ |
| UE_Runden | Mitwirken, dazu Elementebene „nur eigene“ |
| UE_Lehrkraefte | kein Zugriff |

   „Nur eigene“ steht in den Listeneinstellungen unter „Erweitert“: nur eigene Elemente lesen, nur eigene erstellen und bearbeiten.
   Lehrkräfte (Gruppe „HeLP Lehrkräfte“) brauchen für UE_Lernende und UE_Runden die Stufe „Entwerfen“. Mit „Bearbeiten“ sehen sie nur ihre eigenen Einträge.
   Zusätzlich braucht die App in Entra die delegierte Berechtigung `Sites.Manage.All` mit Administratorzustimmung (seit 25.12.2026 erteilt). Ohne sie sehen auch Lehrkräfte nur ihre eigenen Einträge. Nur Lehrkräfte fordern sie an.
5. **Prüfen.** Mit einem Test-Schülerkonto anmelden: Der Lehrerbereich darf nicht erscheinen, und in UE_Runden darf nur Eigenes sichtbar sein.
6. **Klassen anlegen** im Lehrerbereich. Die Lernenden öffnen `index.html?live` und wählen einmal ihre Klasse.

Hinweise
- Der Name kommt aus dem Schulkonto und lässt sich nicht verändern. Die Übungsergebnisse berechnet aber der Browser der Lernenden. Sie eignen sich zur Förderung, nicht als Note.
- Gespeichert werden Name, Klasse, Zeiten, Antworten und genutzte Hilfen. Vor dem Start mit der Schulleitung und der oder dem Datenschutzbeauftragten klären.
- Beim KI-Import gehen keine Schülerdaten an eine KI.
