/* Themen, Lernaufgaben und Bausteine (Übungen). Ein neues Thema (auch für BF2, HBF oder BGY) ist ein weiterer Eintrag hier;
   Aufgaben kommen dann aus Vorlagen (vorlagen-*.js) oder als eigene Aufgaben aus dem Lehrerbereich.
   merke: Merksatz wie im HeLP-Plan · beispiel: vorgerechnet, Zeile für Zeile */
export const NIVEAUS = { A: 'Basis', B: 'Anwendung', C: 'Transfer' };
export const THEMEN = [
  { id: 'gr', name: 'Grundrechenarten', kurs: 'BF1', farbe: '#3274B5', lernaufgaben: [
    { id: 'gr-la1', nr: 1, name: "Zahlenmengen", frage: "Zu welcher Zahlenmenge gehören Herrn Reis’ Schulden von 7 €?", videos: [["Zahlenmengen einfach erklärt", "https://youtu.be/c3Tvoew31aU"], ["Zahlenmengen (Daniel Jung)", "https://youtu.be/mYf8ECLaPt8"], ["Zahlenbereiche kurz erklärt", "https://youtu.be/Gg3Q79uqrJw"]], bausteine: [
      { id: 'gr-mengen', name: 'Zahlenmengen', merke: 'ℕ sind die Zahlen zum Zählen: 1, 2, 3 …\nℤ nimmt die Null und die negativen ganzen Zahlen dazu.\nℚ enthält zusätzlich alle Zahlen, die man als Bruch schreiben kann.\nℝ enthält alle Zahlen auf dem Zahlenstrahl, auch π und √2.', beispiel: ['−7 ist negativ, also nicht in ℕ.', '−7 ist eine ganze Zahl, also in ℤ.', 'Die kleinste passende Menge ist ℤ.'] },
      { id: 'gr-alltag', name: 'Zahlen im Alltag', merke: 'Schreibe zuerst die Zahl mit Vorzeichen auf. Schulden, Verlust und Minusgrade sind negativ.\nSuche dann die kleinste Menge, in der die Zahl liegt.', beispiel: ['Herr Reis hat 7 € Schulden.', 'Kontostand: −7', '−7 ist ganz und negativ, also in ℤ.'] },
    ] },
    { id: 'gr-la2', nr: 2, name: "Zahlenstrahl und Kontostände", frage: "Hat Herr Peters mit −11 € am meisten Geld auf dem Konto?", videos: [["Negative Zahlen am Zahlenstrahl", "https://youtu.be/zRWwa7XZJLo"], ["Natürliche und negative Zahlen", "https://youtu.be/44ANi3KvL7I"], ["Zahlen am Zahlenstrahl ablesen", "https://youtu.be/7gGcqmELhDU"]], bausteine: [
      { id: 'gr-strahl', name: 'Zahlenstrahl', merke: 'Je weiter rechts eine Zahl liegt, desto größer ist sie.\nBei negativen Zahlen gilt: Je näher an der Null, desto größer.', beispiel: ['Vergleiche −8 und −3.', '−3 liegt weiter rechts als −8.', 'Also ist −3 größer als −8.'] },
      { id: 'gr-negativ', name: 'Negative Zahlen', merke: 'Addieren: auf dem Zahlenstrahl nach rechts gehen.\nSubtrahieren: nach links gehen.\nMinus eine negative Zahl wird zu plus. Bei · und : gilt: gleiche Vorzeichen ergeben plus, verschiedene minus.', beispiel: ['3 − 7', 'Starte bei 3 und gehe 7 Schritte nach links.', '3 − 7 = −4'] },
      { id: 'gr-konto', name: 'Schulden, Raten, Guthaben', text: true, merke: 'Schulden sind ein negativer Kontostand.\nEine Einzahlung geht auf dem Zahlenstrahl nach rechts, ein Einkauf nach links.', beispiel: ['Frau Fisterer hat 3 € Schulden und zahlt 10 €.', '−3 + 10 = 7', 'Sie hat danach 7 € gut.'] },
    ] },
    { id: 'gr-la3', nr: 3, name: "Fachbegriffe", frage: "Lena nennt 25 − 10 = 15 eine „Summe“. Welcher Fachbegriff stimmt?", videos: [["Summand, Minuend, Faktor, Dividend", "https://youtu.be/nMm7WQDopLI"]], bausteine: [
      { id: 'gr-begriffe', name: 'Fachbegriffe', merke: 'Addition: Summand + Summand = Wert der Summe\nSubtraktion: Minuend − Subtrahend = Wert der Differenz\nMultiplikation: Faktor · Faktor = Wert des Produkts\nDivision: Dividend : Divisor = Wert des Quotienten', beispiel: ['Bei 25 − 10 = 15 ist 25 der Minuend.', '10 ist der Subtrahend.', '25 − 10 heißt Differenz, 15 ist ihr Wert.'] },
    ] },
    { id: 'gr-la4', nr: 4, name: "Addieren", frage: "Wie viel kostet die Bestellung, wenn die Kasse defekt ist?", videos: [["Schriftlich addieren", "https://youtu.be/tEBKFoD9LeI"], ["Schriftlich addieren mit Übertrag", "https://youtu.be/R1zmiQJqOJ4"], ["Addieren mit Komma", "https://youtu.be/WWsMd1qX7zg"]], bausteine: [
      { id: 'gr-add', name: 'Schriftlich addieren', merke: 'Schreibe die Zahlen stellengerecht untereinander: Einer unter Einer, Zehntel unter Zehntel, Komma unter Komma.\nFehlende Nachkommastellen füllst du mit Nullen auf.', beispiel: ['12,5 + 3,45', '= 12,50 + 3,45', '= 15,95'] },
      { id: 'gr-addtext', name: 'Textaufgaben zum Addieren', text: true, merke: '„Zusammen“, „insgesamt“ und „dazu“ passen oft zu plus.\nStell dir die Situation vor: Wird es mehr?\nSchreibe die Zahlen mit Komma unter Komma.', beispiel: ['Wasser 0,80 €, Saft 1,50 €, Brezel 1,30 €', '0,80 + 1,50 + 1,30', '= 3,60 €'] },
      { id: 'gr-woerter', name: 'Mathewörterbuch', merke: 'Viele Wörter geben einen Hinweis auf die Rechenart.\nDer Hinweis reicht nicht immer: Überlege auch, ob es mehr oder weniger wird.', beispiel: ['„gleichmäßig verteilen“', 'Eine Menge wird in gleiche Teile zerlegt.', 'Das passt zur Division.'] },
    ] },
    { id: 'gr-la5', nr: 5, name: "Subtrahieren", frage: "Wie viel Rückgeld muss Lena herausgeben?", videos: [["Subtrahieren mit Komma", "https://youtu.be/wBJhS-fuB74"]], bausteine: [
      { id: 'gr-sub', name: 'Schriftlich subtrahieren', merke: 'Schreibe Komma unter Komma und fülle mit Nullen auf.\nProbe: Ergebnis plus Subtrahend ergibt wieder den Minuenden.', beispiel: ['20 − 7,55', '= 20,00 − 7,55 = 12,45', 'Probe: 12,45 + 7,55 = 20'] },
      { id: 'gr-subtext', name: 'Rückgeld und Rest', text: true, merke: 'Beim Rückgeld ziehst du den Preis vom bezahlten Geld ab.\nProbe: Preis plus Rückgeld ergibt den Schein.', beispiel: ['Die Bestellung kostet 7,55 €. Der Kunde zahlt mit 20 €.', '20,00 − 7,55 = 12,45 €', 'Probe: 7,55 + 12,45 = 20,00'] },
    ] },
    { id: 'gr-la6', nr: 6, name: "Multiplizieren", frage: "Was kosten 24 Müsliriegel zu je 1,20 €?", videos: [["Schriftlich multiplizieren", "https://youtu.be/MZQSGKKCioU"], ["Multiplizieren mit Komma", "https://youtu.be/3rjD1HkbZKg"], ["Kommazahlen multiplizieren", "https://youtu.be/b2MYpB_ZdRg"]], bausteine: [
      { id: 'gr-mal', name: 'Schriftlich multiplizieren', merke: 'Rechne zuerst ohne Komma.\nDas Ergebnis hat so viele Nachkommastellen wie beide Faktoren zusammen.', beispiel: ['24 · 1,2', 'Ohne Komma: 24 · 12 = 288', 'Eine Nachkommastelle: 28,8'] },
      { id: 'gr-maltext', name: 'Textaufgaben zum Multiplizieren', text: true, merke: 'Mehrmals derselbe Preis oder dieselbe Menge heißt mal.\n„je“, „pro“ und „täglich“ sind oft ein Hinweis.', beispiel: ['24 Müsliriegel zu je 1,20 €', '24 · 1,20', '= 28,80 €'] },
    ] },
    { id: 'gr-la7', nr: 7, name: "Dividieren", frage: "Lohnt es sich, wenn wir eine Flasche für 0,80 € verkaufen?", videos: [["Division mit zweistelligem Divisor", "https://youtu.be/x0M3WFmBwi4"], ["Dezimalzahlen dividieren", "https://youtu.be/PVHoyFOYtBs"], ["Dividieren mit zwei Kommazahlen", "https://youtu.be/T0U9ZvVQgSw"], ["Schriftliche Division (Mathe-Song)", "https://youtu.be/dp6ip15vBp4"]], bausteine: [
      { id: 'gr-div', name: 'Schriftlich dividieren', merke: 'Hat der Divisor ein Komma, verschiebst du es bei beiden Zahlen gleich weit nach rechts, bis der Divisor eine ganze Zahl ist.\nProbe: Ergebnis mal Divisor ergibt den Dividenden.', beispiel: ['7,2 : 0,6', '= 72 : 6', '= 12'] },
      { id: 'gr-rest', name: 'Rest und Runden', merke: 'Passt der Divisor nicht genau hinein, bleibt ein Rest.\nBeim Runden entscheidet die nächste Stelle: 0 bis 4 abrunden, 5 bis 9 aufrunden.', beispiel: ['73 : 5', '5 passt 14-mal in 73, denn 14 · 5 = 70.', '73 − 70 = 3, also 14 Rest 3'] },
      { id: 'gr-divtext', name: 'Textaufgaben zum Dividieren', text: true, merke: 'Gleichmäßig verteilen heißt geteilt.\nÜberlege beim Rest: Brauchst du noch einen Karton mehr?', beispiel: ['24 Flaschen kosten im Einkauf 19,20 €.', '19,20 : 24 = 0,80 €', 'Bei 0,80 € Verkaufspreis bleibt kein Gewinn.'] },
    ] },
    { id: 'gr-lax', nr: 0, name: "Alles gemischt", frage: "Findest du selbst heraus, was du zuerst rechnen musst?", videos: [], bausteine: [
      { id: 'gr-punktstrich', name: 'Punkt vor Strich', merke: 'Reihenfolge: zuerst Klammern, dann · und :, zuletzt + und −.', beispiel: ['5 + 3 · 8', 'Zuerst mal: 3 · 8 = 24', 'Dann plus: 5 + 24 = 29'] },
      { id: 'gr-text', name: 'Gemischte Textaufgaben', text: true, merke: 'Knacke den Text in 6 Schritten: Lesen, Markieren, Ordnen, Rechenart wählen, Rechnen, Antwort und Probe.\nÜbersetze jede Handlung einzeln in ein Rechenzeichen.', beispiel: ['„3 Kisten mit je 8 Büchern und 5 einzelne Bücher“', '„mit je“ heißt mal, „und“ heißt plus.', '3 · 8 + 5 = 29'] },
    ] },
  ] },
  { id: 'br', name: 'Bruchrechnung', kurs: 'BF1', farbe: '#98FAEA', lernaufgaben: [
    { id: 'br-la1', nr: 1, name: "Anteile und Größen", frage: "Ein Kunde will 1/8 Tafel statt 1/4 Tafel, weil 8 größer als 4 ist. Hat er recht?", videos: [["Einführung Bruchrechnung", "https://www.youtube.com/watch?v=2MvyITxrU-g"]], bausteine: [
      { id: 'br-begriffe', name: 'Zähler und Nenner', merke: 'Der Zähler steht über dem Bruchstrich. Er zählt die Teile, die du betrachtest.\nDer Nenner steht unter dem Bruchstrich. Er nennt, in wie viele gleiche Teile das Ganze zerlegt ist.', beispiel: ['Eine Tafel hat 8 gleiche Stücke. Du nimmst 3 davon.', 'Nenner: 8 Teile im Ganzen', 'Zähler: 3 Teile genommen, also 3/8'] },
      { id: 'br-anteil', name: 'Anteile sehen', merke: 'Der Nenner gibt an, in wie viele gleich große Teile das Ganze zerlegt ist.\nDer Zähler gibt an, wie viele Teile du betrachtest.', beispiel: ['Ein Ganzes hat 8 gleiche Teile, 3 sind gefärbt.', 'Nenner 8, Zähler 3', 'Der Anteil ist 3/8.'] },
      { id: 'br-groesse', name: 'Welcher Anteil ist größer?', merke: 'Je größer der Nenner, desto kleiner ist jedes Stück.\nSind die Nenner gleich, entscheidet der Zähler.', beispiel: ['Eine Tafel hat 24 Stückchen.', '1/4 der Tafel sind 24 : 4 = 6 Stückchen.', '1/8 der Tafel sind 24 : 8 = 3 Stückchen.', 'Also ist 1/4 größer als 1/8.'] },
    ] },
    { id: 'br-la2', nr: 2, name: "Kürzen und Erweitern", frage: "Lena schreibt 6 von 24 Stückchen als 1/4 Tafel. Ein Kunde meint, 1/4 sei weniger. Stimmt das?", videos: [["Erweitern und Kürzen", "https://youtu.be/tn99bH4UeeY"], ["Brüche kürzen und erweitern", "https://youtu.be/j0nGj6N2bxk"]], bausteine: [
      { id: 'br-kuerzen', name: 'Kürzen', merke: 'Teile Zähler und Nenner durch dieselbe Zahl. Der Wert bleibt gleich.\nMit dem größten gemeinsamen Teiler (ggT) kürzt du in einem Schritt vollständig.', beispiel: ['Kürze 6/24.', 'Der ggT von 6 und 24 ist 6.', '6 : 6 = 1 und 24 : 6 = 4, also 1/4'] },
      { id: 'br-erweitern', name: 'Erweitern', merke: 'Multipliziere Zähler und Nenner mit derselben Zahl. Der Wert bleibt gleich.', beispiel: ['Erweitere 2/3 auf den Nenner 6.', '3 · 2 = 6, also mit 2 erweitern.', '2/3 = 4/6'] },
      { id: 'br-gleich', name: 'Gleich viel, anders geschrieben', merke: 'Beim Kürzen und Erweitern ändert sich nur die Schreibweise. Der Wert bleibt gleich.\nZwei Brüche sind gleich groß, wenn sie vollständig gekürzt gleich sind.', beispiel: ['6 von 24 Stückchen sind 6/24 der Tafel.', '6 : 6 = 1 und 24 : 6 = 4', '6/24 = 1/4, also gleich viel Schokolade.'] },
      { id: 'br-ordnen', name: 'Brüche ordnen', merke: 'Mache die Brüche gleichnamig. Dann entscheidet der Zähler, welcher Bruch größer ist.', beispiel: ['Vergleiche 2/3 und 3/5.', 'Hauptnenner 15: 10/15 und 9/15', 'Also ist 2/3 größer.'] },
    ] },
    { id: 'br-la3', nr: 3, name: "Multiplizieren", frage: "Drei Kunden wollen je 2/5 Tafel. Reicht eine ganze Tafel dafür aus?", videos: [["Multiplikation von Brüchen", "https://youtu.be/WGm9mo0viUs"]], bausteine: [
      { id: 'br-mal', name: 'Multiplizieren', merke: 'Zähler mal Zähler, Nenner mal Nenner.\nEine ganze Zahl multiplizierst du nur mit dem Zähler.', beispiel: ['3/4 · 2/5', 'Zähler 3 · 2 = 6, Nenner 4 · 5 = 20', '6/20 = 3/10'] },
      { id: 'br-maltext', name: 'Textaufgaben zum Multiplizieren', text: true, merke: 'Mehrmals dieselbe Menge heißt mal.\nEin Teil „von“ etwas heißt auch mal.', beispiel: ['Drei Kunden wollen je 2/5 Tafel.', '„je“ heißt mal: 3 · 2/5 = 6/5', '6/5 ist mehr als ein Ganzes. Eine Tafel reicht nicht.'] },
    ] },
    { id: 'br-la4', nr: 4, name: "Addieren und Subtrahieren", frage: "Ein Mix aus 1/2, 1/4 und 1/8 Tafel: Ist das genau eine ganze Tafel?", videos: [["Addition und Subtraktion", "https://youtu.be/Ujh86MFnJNo"], ["Brüche addieren, langsam erklärt", "https://youtu.be/ZJapyjjAW8Q"], ["Ungleiche Nenner", "https://youtu.be/xD1Cqf6OhM0"], ["Rechentricks", "https://youtu.be/7FZasJWWmuk"]], bausteine: [
      { id: 'br-addsub', name: 'Addieren und Subtrahieren', merke: 'Mache die Brüche zuerst gleichnamig.\nAddiere oder subtrahiere dann nur die Zähler. Der Nenner bleibt.', beispiel: ['3/4 + 1/6', 'Hauptnenner 12: 9/12 + 2/12', '= 11/12'] },
      { id: 'br-addtext', name: 'Textaufgaben zu Plus und Minus', text: true, merke: 'Kommt etwas dazu, rechnest du plus. Geht etwas weg oder fehlt etwas, rechnest du minus.\nEin Ganzes ist 1, zum Beispiel 8/8.', beispiel: ['Ein Mix besteht aus 1/2 und 1/4 Tafel.', '1/2 + 1/4 = 2/4 + 1/4 = 3/4', 'Zur ganzen Tafel fehlt 1 − 3/4 = 1/4.'] },
    ] },
    { id: 'br-la5', nr: 5, name: "Dividieren", frage: "Wie viele 3/4-Tafel-Portionen kann Lena aus 6 Tafeln abpacken?", videos: [["Brüche dividieren", "https://youtu.be/Z_voa7rnihA"], ["Dividieren und kürzen", "https://youtu.be/JXynITTghVU"]], bausteine: [
      { id: 'br-div', name: 'Dividieren', merke: 'Multipliziere den ersten Bruch mit dem Kehrwert des zweiten.\nDen Kehrwert erhältst du, indem du Zähler und Nenner vertauschst.', beispiel: ['2/3 : 4/5', 'Kehrwert von 4/5 ist 5/4: 2/3 · 5/4', '= 10/12 = 5/6'] },
      { id: 'br-klammer', name: 'Erst die Klammer, dann teilen', merke: 'Rechne zuerst aus, was in der Klammer steht.\nTeile danach: Multipliziere mit dem Kehrwert.', beispiel: ['(1/2 + 1/4) : 1/8', 'Klammer: 2/4 + 1/4 = 3/4', '3/4 : 1/8 = 3/4 · 8/1 = 24/4 = 6'] },
      { id: 'br-divtext', name: 'Textaufgaben zum Dividieren', text: true, merke: 'Gerecht aufteilen heißt geteilt.\n„Wie oft passt das hinein?“ heißt auch geteilt.\nTeilst du durch einen Bruch kleiner als 1, wird das Ergebnis größer.', beispiel: ['Aus 6 Tafeln werden Portionen zu 3/4 Tafel.', '6 : 3/4 = 6 · 4/3', '= 24/3 = 8 Portionen'] },
    ] },
    { id: 'br-lax', nr: 0, name: "Textaufgaben knacken", frage: "Wie gehst du vor, um eine Textaufgabe mit Brüchen sicher zu lösen?", videos: [], bausteine: [
      { id: 'br-rechenart', name: 'Welche Rechenart passt?', merke: 'kommt dazu: plus · geht weg: minus\nein Teil „von“ etwas: mal · mehrmals dieselbe Menge: mal\ngerecht aufteilen: geteilt · „Wie oft passt …?“: geteilt', beispiel: ['Wie viele 1/4-Liter-Becher füllt man aus 3 Litern?', '„Wie oft passt 1/4 in 3?“', 'Das heißt geteilt: 3 : 1/4'] },
      { id: 'br-text', name: 'Gemischte Textaufgaben', text: true, merke: 'kommt dazu: plus · geht weg: minus\nein Teil „von“ etwas: mal · mehrmals dieselbe Menge: mal\ngerecht aufteilen: geteilt · „Wie oft passt …?“: geteilt', beispiel: ['Lena hat 3/4 Tafel und gibt Max 2/3 davon.', '„davon“ heißt mal: 2/3 · 3/4', '= 6/12 = 1/2 Tafel'] },
    ] },
  ] },
  { id: 'pr', name: 'Prozentrechnung', kurs: 'BF1', farbe: '#A4F76A', lernaufgaben: [
    { id: 'pr-la1', nr: 1, name: "Anteile vergleichen", frage: "Lief die Schokolade heute wirklich besser als gestern (heute 13 von 50, gestern 7 von 25)?", videos: [["Woher kommt die Prozentrechnung?", "https://youtu.be/l1du2xmrpPs"]], bausteine: [
      { id: 'pr-umwandeln', name: 'Prozent, Bruch, Dezimalzahl', merke: 'Prozent heißt Hundertstel: 7 % = 7/100 = 0,07.\nVom Bruch zu Prozent: auf den Nenner 100 bringen oder Zähler durch Nenner teilen.', beispiel: ['Schreibe 7/25 in Prozent.', 'Mit 4 erweitern: 28/100', '= 28 %'] },
      { id: 'pr-anteil', name: 'Anteile in Prozent', merke: 'Teile den Teil durch das Ganze: „5 von 20“ heißt 5 : 20.\nOder bringe den Bruch auf den Nenner 100.\nMit Prozent kannst du Anteile vergleichen, auch wenn die Gesamtzahlen verschieden sind.', beispiel: ['5 von 20 Riegeln sind Proteinriegel.', '5/20 = 25/100', '= 25 %'] },
      { id: 'pr-streifen', name: 'Prozentstreifen', merke: 'Der Streifen hat 100 Kästchen. Jedes Kästchen steht für 1 %.', beispiel: ['42 von 100 Kästchen sind gefärbt.', '42/100 = 42 %'] },
    ] },
    { id: 'pr-la2', nr: 2, name: "Grundbegriffe", frage: "Welche Größe sucht Herr Reis, wenn er den Aufschlag in Euro berechnen will: Grundwert, Prozentwert oder Prozentsatz?", videos: [["Grundwert, Prozentwert, Prozentsatz", "https://youtu.be/NZ5BoTnVg9U"]], bausteine: [
      { id: 'pr-begriffe', name: 'G, W und p % erkennen', merke: 'Grundwert G: das Ganze, 100 %. Er steht oft nach „von“.\nProzentwert W: der Anteil als Zahl.\nProzentsatz p %: der Anteil in Prozent.', beispiel: ['„30 von 120 Kunden zahlen bar. Wie viel Prozent sind das?“', 'G = 120, W = 30', 'Gesucht ist p %.'] },
      { id: 'pr-satz', name: 'Prozentsatz berechnen', merke: 'p % = W : G\nTeile den Anteil durch das Ganze und schreibe das Ergebnis in Prozent.', beispiel: ['27 € von 36 €', '27 : 36 = 0,75', '= 75 %'] },
      { id: 'pr-wert', name: 'Prozentwert berechnen', merke: 'W = G · p %\nMit Dreisatz: 100 % ist G, dann auf 1 % teilen, dann mal p.', beispiel: ['12 % von 250', '1 % sind 250 : 100 = 2,5', '12 % sind 2,5 · 12 = 30'] },
      { id: 'pr-grund', name: 'Grundwert berechnen', merke: 'G = W : p %\nMit Dreisatz: durch p teilen ergibt 1 %, mal 100 ergibt das Ganze.', beispiel: ['16 % sind 124', '1 % sind 124 : 16 = 7,75', '100 % sind 7,75 · 100 = 775'] },
      { id: 'pr-gwptext', name: 'Textaufgaben zu G, W und p %', text: true, merke: 'Ordne zuerst jede Zahl zu: Ist sie G, W oder p %?\nDanach weißt du, welche Größe gesucht ist und welche Formel passt.', beispiel: ['Herr Reis bestellt Ware für 2500 €. Der Preis steigt um 2 %.', 'G = 2500 €, p % = 2 %, gesucht ist W.', '2500 · 0,02 = 50 €'] },
    ] },
    { id: 'pr-la3', nr: 3, name: "Dreisatz (proportional)", frage: "Lena rechnet mit dem Dreisatz: Was kosten 7 Riegel, wenn 3 Riegel 1,20 € kosten?", videos: [["Proportionaler Dreisatz", "https://youtu.be/vafPd6H_rms"], ["Lehrer Schmidt: Dreisatz", "https://www.youtube.com/watch?v=xooEyNT3OQc"]], bausteine: [
      { id: 'pr-dreisatz', name: 'Preis und Menge hochrechnen', merke: 'Je mehr, desto mehr: Beide Größen wachsen im gleichen Verhältnis.\nRechne zuerst auf 1 herunter (teilen), dann auf die gesuchte Menge hinauf (mal).', beispiel: ['5 Flaschen kosten 4,50 €. Was kosten 8?', '1 Flasche: 4,50 : 5 = 0,90 €', '8 Flaschen: 0,90 · 8 = 7,20 €'] },
      { id: 'pr-menge', name: 'Wie viel bekomme ich dafür?', merke: 'Der Preis ist bekannt, die Menge ist gesucht.\nBerechne zuerst den Preis für 1 Stück. Teile dann das Geld durch den Stückpreis.', beispiel: ['5 Riegel kosten 4,00 €. Wie viele gibt es für 6,40 €?', '1 Riegel: 4,00 : 5 = 0,80 €', '6,40 : 0,80 = 8 Riegel'] },
      { id: 'pr-tabelle', name: 'Preistabelle', merke: 'In jeder Spalte gilt derselbe Stückpreis.\nPreis = Anzahl mal Stückpreis. Anzahl = Preis geteilt durch Stückpreis.', beispiel: ['1 Riegel kostet 0,80 €.', '5 Riegel: 5 · 0,80 = 4,00 €', '6,40 €: 6,40 : 0,80 = 8 Riegel'] },
    ] },
    { id: 'pr-la4', nr: 4, name: "Dreisatz (antiproportional)", frage: "Lena fragt: Was bedeutet „umgekehrt proportional“?", videos: [["Antiproportionaler Dreisatz", "https://youtu.be/JiecDqctQHU"]], bausteine: [
      { id: 'pr-art', name: 'Proportional oder nicht?', merke: 'Frage dich: Wird die zweite Größe größer oder kleiner, wenn die erste wächst?\nGrößer: proportional. Kleiner: antiproportional.', beispiel: ['Mehr Aushilfen räumen den Kiosk ein.', 'Sie brauchen weniger Zeit.', 'Das ist antiproportional.'] },
      { id: 'pr-anti', name: 'Antiproportional rechnen', merke: 'Je mehr, desto weniger.\nAuf dem Weg über die 1 sind · und : vertauscht: erst mal, dann geteilt.', beispiel: ['2 Aushilfen brauchen 6 Stunden. Wie lange brauchen 3?', '1 Aushilfe: 6 · 2 = 12 Stunden', '3 Aushilfen: 12 : 3 = 4 Stunden'] },
      { id: 'pr-dreimix', name: 'Erst entscheiden, dann rechnen', text: true, merke: 'Entscheide zuerst: proportional oder antiproportional?\nProportional: erst teilen, dann mal.\nAntiproportional: erst mal, dann teilen.', beispiel: ['2 Aushilfen brauchen 6 Stunden. Wie lange brauchen 4?', 'Mehr Aushilfen, weniger Zeit: antiproportional', '6 · 2 = 12, dann 12 : 4 = 3 Stunden'] },
    ] },
    { id: 'pr-la5', nr: 5, name: "Balken und Stapelbalken", frage: "Wie zeigt Lena die Umsatzanteile des Kiosks als Balken?", videos: [], bausteine: [
      { id: 'pr-diagramm', name: 'Prozentbalken', merke: 'Der volle Balken sind 100 %. Der gefärbte Teil zeigt den Anteil.', beispiel: ['Der Balken ist bis 60 gefärbt.', 'Er zeigt 60 %.'] },
      { id: 'pr-stapel', name: 'Stapelbalken', merke: 'Im Stapelbalken liegen alle Anteile hintereinander. Zusammen ergeben sie 100 %.\nDie Größe eines Abschnitts ist Ende minus Anfang.', beispiel: ['Getränke gehen von 45 bis 75.', '75 − 45 = 30', 'Getränke haben 30 % Anteil.'] },
      { id: 'pr-notiz', name: 'Von der Zählung zum Diagramm', merke: 'Rechne jede Anzahl zuerst in Prozent um: Anzahl geteilt durch Gesamtzahl.\nKontrolle: Alle Anteile ergeben zusammen 100 %.', beispiel: ['12 von 40 Artikeln sind Snacks.', '12 : 40 = 0,3 = 30 %', 'Der Balken geht bis 30.'] },
    ] },
    { id: 'pr-la6', nr: 6, name: "Rabatt und Erhöhung", frage: "Nach 25 % Rabatt kostet ein Artikel 1,80 €. Was kostete er vorher?", videos: [["Lehrer Schmidt: Vermehrter Grundwert", "https://www.youtube.com/watch?v=fDW-Oa7WkqU"], ["Lehrer Schmidt: Verminderter Grundwert", "https://www.youtube.com/watch?v=D56bgocG_qU"]], bausteine: [
      { id: 'pr-teurer', name: 'Der Preis steigt', merke: 'Der alte Preis sind 100 %. Die Erhöhung kommt dazu.\nBei 20 % Erhöhung rechnest du mal 1,20.', beispiel: ['1,50 € werden um 20 % teurer.', '100 % + 20 % = 120 %', '1,50 · 1,20 = 1,80 €'] },
      { id: 'pr-billiger', name: 'Es gibt Rabatt', merke: 'Der alte Preis sind 100 %. Der Rabatt geht weg.\nBei 25 % Rabatt bezahlst du noch 75 %, also mal 0,75.', beispiel: ['1,20 € mit 25 % Rabatt', '100 % − 25 % = 75 %', '1,20 · 0,75 = 0,90 €'] },
      { id: 'pr-vorher', name: 'Was kostete es vorher?', merke: 'Der reduzierte Preis ist nur ein Teil vom alten Preis.\nTeile durch den Prozentsatz, der übrig ist. Rechne den Rabatt nicht einfach wieder drauf.', beispiel: ['Nach 25 % Rabatt kostet ein Artikel 1,80 €.', '1,80 € sind 75 % vom alten Preis.', '1,80 : 0,75 = 2,40 €'] },
      { id: 'pr-rabatt', name: 'Gemischt: erst erkennen, dann rechnen', merke: 'Erhöhung um 20 %: mal 1,20 (120 %)\nRabatt von 25 %: mal 0,75 (75 %)\nRückwärts zum alten Preis: durch den neuen Prozentsatz teilen.', beispiel: ['Nach 25 % Rabatt kostet ein Artikel 1,80 €.', '1,80 € sind noch 75 % vom alten Preis.', '1,80 : 0,75 = 2,40 €'] },
    ] },
    { id: 'pr-la7', nr: 7, name: "Kreisdiagramm", frage: "Wie stellt Lena die Kiosk-Umsätze im Kreisdiagramm dar?", videos: [["Lehrer Schmidt: Kreisdiagramm", "https://www.youtube.com/watch?v=uhIhG8uHS00"]], bausteine: [
      { id: 'pr-winkel', name: 'Prozent und Winkel', merke: 'Der volle Kreis hat 360° und steht für 100 %.\n1 % entspricht 3,6°. Winkel = Prozentsatz · 3,6°', beispiel: ['Welcher Winkel gehört zu 25 %?', '25 · 3,6° = 90°'] },
      { id: 'pr-kreis', name: 'Kreisdiagramm lesen und planen', merke: 'Alle Anteile ergeben zusammen 100 %, alle Winkel zusammen 360°.\nRechne eine Anzahl zuerst in Prozent um, dann in den Winkel.', beispiel: ['12 von 40 Artikeln sind Snacks.', '12 : 40 = 30 %', '30 · 3,6° = 108°'] },
    ] },
    { id: 'pr-lax', nr: 0, name: "Alles gemischt", frage: "Alles gemischt: Findest du selbst heraus, was gesucht ist?", videos: [], bausteine: [
      { id: 'pr-text', name: 'Gemischte Textaufgaben', text: true, merke: 'Ordne zuerst jede Zahl zu: Ist sie G, W oder p %?\nDanach weißt du, welche Größe gesucht ist und welche Formel passt.', beispiel: ['„15 % der 80 Artikel sind Obst.“', 'p % = 15 %, G = 80, gesucht ist W.', '80 · 15 % = 12 Artikel'] },
    ] },
  ] },
];
// Themen mit HeLP-Plan sind nach Lernaufgaben gegliedert (nr 0: Abschluss). bausteine ist dann die flache Liste in Planreihenfolge.
export const LERNAUFGABEN = {};
for (const t of THEMEN) if (t.lernaufgaben) { t.bausteine = t.lernaufgaben.flatMap(l => l.bausteine.map(b => ({ ...b, la: l }))); for (const l of t.lernaufgaben) LERNAUFGABEN[l.id] = { ...l, thema: t, bausteine: t.bausteine.filter(b => b.la === l) }; }
export const BAUSTEINE = Object.fromEntries(THEMEN.flatMap(t => t.bausteine.map(b => [b.id, { ...b, thema: t }])));
export const laName = l => l.nr ? `Lernaufgabe ${l.nr}` : 'Abschluss';
export const laKurz = l => l.nr ? `LA ${l.nr}` : 'Abschluss';
// Ein Auftrag gilt für einen Baustein oder für eine ganze Lernaufgabe → { id, name, thema, ids, weg }
export function bereich(id) {
  const b = BAUSTEINE[id], l = LERNAUFGABEN[id];
  return b ? { id, name: b.name, thema: b.thema, ids: [id] } : l ? { id, name: `${laName(l)}: ${l.name}`, thema: l.thema, ids: l.bausteine.map(x => x.id), la: l } : null;
}

// Voller Name, weil „Dividieren“ oder „Textaufgaben“ in mehreren Themen vorkommen
export const vollname = id => { const b = BAUSTEINE[id], r = bereich(id); return b ? `${b.thema.name}${b.la ? ', ' + laKurz(b.la) : ''}: ${b.name}` : r ? `${r.thema.name}, ${r.name}` : String(id || 'Baustein fehlt'); };
