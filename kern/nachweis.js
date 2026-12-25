/* Übungsmodus für den Könnensnachweis. Aufbau, Zeit und Grenze wie beim echten Könnensnachweis (HeLP KN):
   A nur Rechnungen · B halb Rechnungen, halb Textaufgaben · C nur Textaufgaben. Ändert sich dort etwas, hier nachziehen.
   teile: [Anzahl, Plätze]; jeder Platz nennt gleichwertige Vorlagen als „Baustein.Nummer“, je Platz kommt höchstens eine dran. */
import { zufall } from './rechnen.js';
import { ausVorlage, pruefeAntwort, loesungText } from './aufgabe.js';
import { THEMEN } from './themen.js';
const RECHNEN = {
  gr: ['gr-mengen.0 gr-mengen.1', 'gr-strahl.0 gr-strahl.1', 'gr-begriffe.0 gr-begriffe.1', 'gr-negativ.0 gr-negativ.1', 'gr-add.0 gr-add.1', 'gr-sub.0 gr-sub.1', 'gr-mal.0 gr-mal.1', 'gr-div.0 gr-div.1'],
  br: ['br-kuerzen.0', 'br-erweitern.0 br-erweitern.2', 'br-addsub.0', 'br-addsub.1', 'br-mal.0', 'br-mal.1', 'br-div.0', 'br-div.1'],
  pr: ['pr-umwandeln.0', 'pr-umwandeln.1', 'pr-satz.0', 'pr-wert.0 pr-wert.1', 'pr-grund.0', 'pr-teurer.0', 'pr-billiger.0', 'pr-teurer.1 pr-billiger.1'],
};
export const NACHWEIS = {
  gr: { A: { grenze: 50, teile: [[8, 'A', RECHNEN.gr]] },
    B: { grenze: 75, teile: [[3, 'A', RECHNEN.gr], [3, 'B', ['gr-addtext.0 gr-text.4', 'gr-subtext.0 gr-text.5 gr-text.1', 'gr-maltext.0 gr-text.0', 'gr-divtext.0 gr-divtext.1 gr-text.3', 'gr-konto.0 gr-konto.1 gr-text.2']]] },
    C: { grenze: 75, teile: [[6, 'C', ['gr-text.0', 'gr-text.1', 'gr-text.2', 'gr-text.3', 'gr-subtext.0', 'gr-konto.0', 'gr-divtext.0']]] } },
  br: { A: { grenze: 50, teile: [[8, 'A', RECHNEN.br]] },
    B: { grenze: 75, teile: [[4, 'B', ['br-addsub.0', 'br-addsub.1', 'br-mal.0 br-mal.2', 'br-div.0 br-div.1']], [4, 'B', ['br-addtext.0', 'br-addtext.1', 'br-maltext.0 br-maltext.3', 'br-maltext.1 br-maltext.2', 'br-divtext.0', 'br-divtext.1 br-divtext.2']]] },
    C: { grenze: 75, teile: [[6, 'C', ['br-text.0', 'br-text.1', 'br-text.2', 'br-text.3', 'br-maltext.2', 'br-addtext.0', 'br-divtext.1', 'br-divtext.2']]] } },
  pr: { A: { grenze: 50, teile: [[8, 'A', RECHNEN.pr]] },
    B: { grenze: 75, teile: [[3, 'A', RECHNEN.pr], [3, 'B', ['pr-gwptext.0', 'pr-gwptext.1', 'pr-gwptext.2', 'pr-gwptext.3', 'pr-dreimix.0 pr-dreimix.2', 'pr-dreimix.1', 'pr-rabatt.0 pr-rabatt.1 pr-rabatt.2']]] },
    C: { grenze: 75, teile: [[6, 'C', ['pr-text.0', 'pr-text.1', 'pr-text.2', 'pr-text.3', 'pr-gwptext.0', 'pr-gwptext.1', 'pr-dreisatz.0', 'pr-dreimix.0']]] } },
};
// Das Zeitlimit sinkt beim echten Könnensnachweis im Lauf des Halbjahres
export const ZEITEN = [20, 15, 12];
export const anzahlVon = k => k.teile.reduce((s, [n]) => s + n, 0);

/* Zieht einen Durchlauf. Freigegebene eigene Aufgaben springen ab und zu für eine Vorlage derselben Übung und desselben Niveaus ein. */
export function nachweisZiehen(thema, niveau, eigene = [], saat = Math.floor(Math.random() * 2 ** 31)) {
  const z = zufall(saat), weg = new Set();
  return z.mischen(NACHWEIS[thema][niveau].teile.flatMap(([n, stufe, plaetze]) => z.mischen(plaetze).slice(0, n).map(p => {
    const v = p.split(' '), [b, nr] = v[z.von(0, v.length - 1)].split('.'), frei = eigene.filter(a => a.baustein === b && a.niveau === stufe && !weg.has(a.id));
    if (frei.length && z.r() < .5) { const { eintrag, ...a } = frei[z.von(0, frei.length - 1)]; weg.add(a.id); return a; }
    return ausVorlage(b, stufe, +nr, z.von(1, 2 ** 31 - 1));
  })));
}
export function antwortText(a, x) {
  if (x == null) return ''; if (a.art === 'auswahl') return a.optionen[x - 1]; if (a.art === 'zuordnen') return a.paare.map((p, i) => `${p.links}: ${x[i]}`).join('\n');
  if (a.art === 'ordnen') return x.join(' < '); if (a.art === 'bild') return `${x} von ${a.zeilen * a.spalten} Teilen`; return loesungText({ ...a, loesung: x });
}
/* Wertet einen Durchlauf aus. Zeilen haben das Format der Übungsrunden, dazu b Übung und n Niveau der Aufgabe, leer = nicht bearbeitet.
   Ein ungekürzter Bruch zählt nur dann als falsch, wenn die Aufgabe das Kürzen verlangt. */
export function nachweisAuswerten(liste, antworten, sekunden = []) {
  return liste.map((a, i) => {
    const w = antworten[i], x = { q: a.saat ? +a.quelle : a.id, ...(a.saat ? { s: a.saat } : {}), b: a.baustein, n: a.niveau, ok: 0, v: 1, h: 0, t: Math.min(600, Math.round(sekunden[i] || 0)) };
    if (w == null) return { ...x, v: 0, leer: 1 };
    const r = pruefeAntwort(a, w); if (r.ok || r.fast && !/kürz/i.test(a.text)) return { ...x, ok: 1 };
    return { ...x, ...(r.name ? { f: r.name } : {}), x: antwortText(a, w).slice(0, 80) };
  });
}
export const bestanden = (richtig, gesamt, grenze) => gesamt > 0 && richtig / gesamt >= grenze / 100 - 1e-9;
// Gespeicherte Durchläufe, neuester zuletzt. In UE_Runden steht als Baustein „kn-“ und das Thema.
export function durchlaeufe(runden) {
  return runden.filter(r => String(r.Baustein).startsWith('kn-') && NACHWEIS[r.Baustein.slice(3)]?.[r.Niveau]).map(r => { const t = r.Baustein.slice(3); return { von: r.von, thema: THEMEN.find(x => x.id === t), niveau: r.Niveau, zeit: new Date(r.Beginn).getTime(), richtig: r.Richtig, gesamt: r.Gesamt, sekunden: r.Sekunden, bestanden: bestanden(r.Richtig, r.Gesamt, NACHWEIS[t][r.Niveau].grenze) }; }).sort((a, b) => a.zeit - b.zeit);
}
