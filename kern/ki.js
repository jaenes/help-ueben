/* KI-Import: Die Lehrkraft kopiert einen Prompt in eine KI ihrer Wahl und fügt das Ergebnis hier ein.
   Kein KI-Schlüssel in der App, keine Schülerdaten an die KI. Jede Aufgabe wird vor dem Speichern geprüft und nachgerechnet. */
import { BAUSTEINE, NIVEAUS } from './themen.js';
import { VORLAGEN, ausVorlage, pruefeAufgabe, ausKN, istKN } from './aufgabe.js';
const FELDER = ['baustein', 'niveau', 'art', 'text', 'loesung', 'gekuerzt', 'rechnung', 'einheit', 'optionen', 'paare', 'werte', 'schritte', 'tipps', 'loesungsweg', 'typische_fehler', 'textaufgabe'];
const schlank = a => Object.fromEntries(FELDER.filter(f => a[f] !== undefined && a[f] !== '').map(f => [f, a[f]]));
export function promptBauen({ baustein, niveau, anzahl, vorlage = '', kontext = '' }) {
  const b = BAUSTEINE[baustein], nv = VORLAGEN[baustein]?.[niveau] ? niveau : Object.keys(VORLAGEN[baustein] || {})[0], bsp = nv ? schlank(ausVorlage(baustein, nv, 0, 42)) : null;
  return `Du erstellst Übungsaufgaben für eine Berufsfachschule I (BF1), Mathematik. Viele Lernende haben Deutsch als Zweitsprache: kurze Sätze, bekannte Wörter, eine Information pro Satz.

AUFTRAG
Erstelle ${anzahl} verschiedene Aufgaben.
Thema: ${b.thema.name}, Baustein „${b.name}“ (baustein: "${baustein}")
Niveau: ${niveau} (${NIVEAUS[niveau]})${niveau === 'A' ? '. Eine Rechnung, einfache Zahlen. Mindestens die Hälfte der Aufgaben angeleitet mit art "luecken".' : niveau === 'B' ? '. Kurze Alltagssituation oder schwierigere Zahlen, ein bis zwei Rechenschritte.' : '. Mehrere Schritte, Aussagen beurteilen oder Fehler finden.'}
${kontext ? `Situation: ${kontext}` : 'Situation: gern der Schulkiosk „Pausenglück“ mit Herrn Reis und Lena, aber nicht nur.'}
Merksatz aus dem Unterricht: ${b.merke.replace(/\n/g, ' ')}
${vorlage ? `\nVORLAGE (übernimm Inhalte und Art der Aufgaben, ändere nur, was für das Format nötig ist)\n"""\n${vorlage}\n"""\n` : ''}
AUSGABE
Gib nur JSON aus, ohne Text davor oder danach:
{"schema":"help-ueben/1","aufgaben":[ … ]}

FELDER JE AUFGABE
- baustein: "${baustein}", niveau: "${niveau}"
- art: "zahl", "bruch", "auswahl", "zuordnen", "ordnen" oder "luecken" (Rechenweg zum Ausfüllen)
- text: Aufgabentext. Brüche als 3/4 ohne Leerzeichen, Dezimalkomma, mal als ·, geteilt als :
- loesung: bei zahl "12,5", bei bruch "7/12", bei auswahl die Nummer der richtigen Antwort (ab 1)
- gekuerzt: true, wenn nur der vollständig gekürzte Bruch gilt
- rechnung: Rechenausdruck, der genau die Lösung ergibt, z. B. "50 + 24 · 1,50 - 18". Bei Einheit % der Anteil, z. B. "27 : 36". Pflicht bei zahl und bruch: Die Plattform rechnet damit nach.
- einheit: z. B. "€", "km", "%" oder leer
- optionen: nur bei auswahl, 3 bis 5 Antworten. Falsche Antworten entstehen aus typischen Fehlern.
- paare: nur bei zuordnen, [{"links":"…","rechts":"…"}]
- werte: nur bei ordnen, Liste der Zahlen vom kleinsten zum größten Wert
- schritte: nur bei luecken, 3 bis 5 Zeilen: [{"text":"Zähler: 3 · 2 = [6]","hilfe":"Hinweis, ohne die Lösung zu verraten"}]. In eckigen Klammern steht die Zahl zum Eintragen, bei [mal|plus] wird ausgewählt und die erste Möglichkeit ist richtig, Brüche als [6]/[20]. Keine Zeile verrät eine Lücke davor oder in derselben Zeile. loesung, rechnung, tipps und loesungsweg entfallen.
- tipps: 2 Tipps. Der erste gibt einen Denkanstoß, der zweite den Ansatz. Kein Tipp nennt die Lösung.
- loesungsweg: Zeilen des Rechenwegs
- typische_fehler: [{"wert":"falsches Ergebnis","name":"kurzer Fehlername","hinweis":"Hilfe, ohne die Lösung zu verraten"}]
- textaufgabe: nur bei Aufgaben mit Situation. Damit zerlegen die Lernenden den Text Schritt für Schritt:
  gegeben: wichtige Zahlen, genau so geschrieben wie im Text
  unwichtig: Zahlen im Text, die man nicht braucht
  frage: der Fragesatz, wörtlich aus dem Text
  gesucht: 3 Möglichkeiten, was gesucht ist. Die erste ist richtig.
  uebersetzen: [{"textstelle":"wörtlich aus dem Text","bedeutet":"+ - · : oder G W p","warum":"ein kurzer Satz"}]. G, W, p stehen für Grundwert, Prozentwert, Prozentsatz.
  antwortsatz: ganzer Satz mit Ergebnis
  probe: woran man merkt, dass das Ergebnis stimmen kann
${bsp ? `\nBEISPIEL\n${JSON.stringify(bsp, null, 1)}\n` : ''}
Prüfe vor der Ausgabe jede Rechnung noch einmal.`;
}
// Findet das JSON auch dann, wenn die KI Text oder ``` drumherum geschrieben hat
export function importLesen(text) {
  let t = String(text || '').trim(); if (!t) throw new Error('Füge zuerst die Antwort der KI ein.');
  const block = t.match(/```(?:json)?\s*([\s\S]*?)```/i); if (block) t = block[1].trim();
  const i = t.search(/[[{]/); if (i < 0) throw new Error('Darin steht kein JSON. Bitte die KI, nur das JSON auszugeben.');
  t = t.slice(i, Math.max(t.lastIndexOf('}'), t.lastIndexOf(']')) + 1);
  let d; try { d = JSON.parse(t); } catch { try { d = JSON.parse(t.replace(/,\s*([\]}])/g, '$1')); } catch { throw new Error('Das JSON ist unvollständig oder beschädigt. Oft wurde die Antwort abgeschnitten: Bitte die KI um weniger Aufgaben auf einmal.'); } }
  const l = Array.isArray(d) ? d : d.aufgaben || (d.text ? [d] : null); if (!Array.isArray(l) || !l.length) throw new Error('Im JSON sind keine Aufgaben.');
  return l.filter(x => !(istKN(x) && x.aktiv === false)).map(x => { const kn = istKN(x), p = pruefeAufgabe(kn ? ausKN(x) : x); return { ...p, kn, titel: kn && x.id ? String(x.id) : '' }; });
}
