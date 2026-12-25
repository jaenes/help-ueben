/* Erfundene Klasse mit erfundenen Übungsdaten, damit sich die Auswertung ausprobieren lässt. */
import { zufall } from './rechnen.js';
import { VORLAGEN, ausVorlage } from './aufgabe.js';
import { nachweisZiehen } from './nachweis.js';
import { TAG, montag } from './auswertung.js';
// Name, Klasse, Können am Anfang, Können jetzt, Runden, Tage seit dem letzten Üben
const WER = [['Aylin K.', 'BF1 Demo 1', .45, .86, 15, 0], ['Ben R.', 'BF1 Demo 1', .72, .76, 9, 2], ['Chiara L.', 'BF1 Demo 1', .3, .3, 7, 1], ['Dmytro S.', 'BF1 Demo 1', .4, .82, 17, 1], ['Elif T.', 'BF1 Demo 1', .85, .93, 12, 3], ['Finn W.', 'BF1 Demo 1', .6, .55, 3, 19], ['Hana O.', 'BF1 Demo 1', .5, .7, 11, 0], ['Ivo M.', 'BF1 Demo 1', 0, 0, 0, 0], ['Jana P.', 'BF1 Demo 1', .65, .45, 8, 4], ['Kofi A.', 'BF1 Demo 1', .55, .8, 13, 2],
  ['Leon B.', 'BF1 Demo 2', .5, .62, 8, 1], ['Mira D.', 'BF1 Demo 2', .4, .75, 12, 2], ['Noah F.', 'BF1 Demo 2', .7, .85, 10, 5], ['Olha H.', 'BF1 Demo 2', .35, .6, 14, 0]];
const PFAD = [['gr-begriffe', 'A'], ['gr-negativ', 'A'], ['gr-punktstrich', 'A'], ['gr-text', 'B'], ['br-kuerzen', 'A'], ['br-addsub', 'A'], ['br-mal', 'A'], ['br-div', 'A'], ['br-text', 'B'], ['pr-umwandeln', 'A'], ['pr-wert', 'A'], ['pr-satz', 'A']];
export const demoIch = { id: 'demo-0', name: 'Aylin K.' };
export async function demoFuellen(sp, jetzt = Date.now()) {
  sp.leeren(); const z = zufall(2026);
  for (const k of ['BF1 Demo 1', 'BF1 Demo 2']) await sp.neu('UE_Klassen', { Title: k, Aktiv: true });
  for (const [i, [name, Klasse, k0, k1, anzahl, her]] of WER.entries()) {
    const von = 'demo-' + i, id = { von, vonName: name }; await sp.neu('UE_Lernende', { Title: name, Klasse, ...id });
    const start = z.von(0, 3);
    for (let r = 0; r < anzahl; r++) {
      const [Baustein, Niveau] = PFAD[Math.min(PFAD.length - 1, start + Math.floor(r / 2))], teil = anzahl > 1 ? r / (anzahl - 1) : 1, koennen = k0 + (k1 - k0) * teil + (r % 2 ? .08 : -.08);
      const Beginn = new Date(jetzt - (her + (1 - teil) * 34) * TAG - (r === anzahl - 1 && !her ? 2 * 36e5 : z.von(1, 7) * 36e5));
      const D = Array.from({ length: 8 }, () => { const l = VORLAGEN[Baustein][Niveau], q = z.von(0, l.length - 1), s = z.von(1, 2 ** 31 - 1), a = ausVorlage(Baustein, Niveau, q, s), gut = z.r() < koennen, f = a.typische_fehler?.length && z.r() < .8 ? a.typische_fehler[z.r() < .7 ? 0 : a.typische_fehler.length - 1] : null;
        return gut ? { q, s, ok: 1, v: 1, h: 0, t: z.von(18, 70) } : { q, s, ok: z.r() < .8 ? 1 : 0, v: z.von(2, 3), h: z.r() < .6 ? (Baustein.endsWith('text') ? 2 : 1) : 0, t: z.von(50, 160), ...(f ? { f: f.name, x: f.wert } : {}) }; });
      await sp.neu('UE_Runden', { Title: name, Klasse, Baustein, Niveau, Beginn: Beginn.toISOString(), Gesamt: 8, Richtig: D.filter(d => d.ok && d.v === 1 && !d.h).length, Sekunden: D.reduce((s, d) => s + d.t, 0), Details: JSON.stringify(D), ...id });
    }
  }
  // Übungsdurchläufe für den Könnensnachweis: Person, Thema, Niveau, richtige Aufgaben, vor wie vielen Tagen
  for (const [i, th, Niveau, r, tage] of [[0, 'gr', 'A', 3, 16], [0, 'gr', 'A', 7, 9], [0, 'gr', 'B', 4, 3], [3, 'gr', 'A', 6, 6], [3, 'br', 'A', 5, 2], [4, 'gr', 'C', 5, 5], [6, 'gr', 'A', 2, 4]]) {
    const D = nachweisZiehen(th, Niveau, [], 100 + i * 10 + tage).map((a, j) => ({ q: +a.quelle, s: a.saat, b: a.baustein, n: a.niveau, ok: j < r ? 1 : 0, v: 1, h: 0, t: 60 + j * 5 }));
    await sp.neu('UE_Runden', { Title: WER[i][0], Klasse: WER[i][1], Baustein: 'kn-' + th, Niveau, Beginn: new Date(jetzt - tage * TAG).toISOString(), Gesamt: D.length, Richtig: r, Sekunden: D.reduce((s, d) => s + d.t, 0), Details: JSON.stringify(D), von: 'demo-' + i, vonName: WER[i][0] });
  }
  const bis = new Date(montag(jetzt) + 13 * TAG); bis.setHours(23, 59, 0, 0);
  await sp.neu('UE_Auftraege', { Title: 'Textaufgaben zu Brüchen', Klasse: 'BF1 Demo 1', Baustein: 'br-text', Niveau: 'B', Anzahl: 16, Von: new Date(jetzt - 20 * TAG).toISOString(), Bis: bis.toISOString(), Aktiv: true });
  await sp.neu('UE_Aufgaben', { Title: 'Demo: Kinokarten', Baustein: 'gr-text', Niveau: 'B', Quelle: 'Demo', Aktiv: true, Daten: JSON.stringify({ baustein: 'gr-text', niveau: 'B', art: 'zahl', text: 'Drei Freunde gehen ins Kino. Eine Karte kostet 9,50 €. Zusammen kaufen sie noch Popcorn für 7,50 €. Wie viel bezahlen sie insgesamt?', loesung: '36,00', rechnung: '3 · 9,50 + 7,50', einheit: '€', tipps: ['Wie oft wird eine Karte bezahlt? Und wie oft das Popcorn?', 'Berechne zuerst den Preis für alle Karten.'], loesungsweg: ['3 · 9,50 = 28,50 €', '28,50 + 7,50 = 36,00 €'], typische_fehler: [{ wert: '51', name: 'Popcorn mehrfach gerechnet', hinweis: 'Das Popcorn wird nur einmal bezahlt.' }], textaufgabe: { gegeben: ['Drei', '9,50 €', '7,50 €'], unwichtig: [], frage: 'Wie viel bezahlen sie insgesamt?', gesucht: ['Gesamtpreis für alle', 'Preis pro Person', 'Preis der Karten ohne Popcorn'], uebersetzen: [{ textstelle: 'Eine Karte kostet', bedeutet: '·', warum: 'Drei Personen brauchen je eine Karte: mehrmals derselbe Preis.' }, { textstelle: 'noch Popcorn', bedeutet: '+', warum: 'Das Popcorn kommt dazu.' }], antwortsatz: 'Sie bezahlen insgesamt 36,00 €.', probe: 'Überschlag: 3 · 10 + 7 = 37. Das passt.' } }) });
}
