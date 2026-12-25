import test from 'node:test';
import assert from 'node:assert/strict';
import { NACHWEIS, anzahlVon, nachweisZiehen, nachweisAuswerten, bestanden, durchlaeufe } from '../kern/nachweis.js';
import { versuche, stand } from '../kern/auswertung.js';
import { BAUSTEINE } from '../kern/themen.js';
import { pruefeAufgabe, ausVorlage } from '../kern/aufgabe.js';
const antwort = a => a.art === 'zuordnen' ? a.paare.map(p => p.rechts) : a.art === 'ordnen' ? a.werte : a.art === 'auswahl' ? [].concat(a.loesung)[0] : a.loesung;
test('Durchläufe haben die Länge und Mischung des echten Könnensnachweises', () => {
  const laenge = { gr: [8, 6, 6], br: [8, 8, 6], pr: [8, 6, 6] };
  for (const [t, K] of Object.entries(NACHWEIS)) ['A', 'B', 'C'].forEach((n, j) => { assert.equal(anzahlVon(K[n]), laenge[t][j]);
    for (let s = 1; s < 300; s++) { const l = nachweisZiehen(t, n, [], s * 7919), wo = `${t}${n} #${s}`; assert.equal(l.length, laenge[t][j], wo); assert.ok(l.every(a => a && BAUSTEINE[a.baustein].thema.id === t && !pruefeAufgabe(a).fehler.length), wo); assert.equal(new Set(l.map(a => a.text + JSON.stringify(a.optionen || a.werte || a.paare || ''))).size, l.length, wo);
      const text = l.filter(a => a.textaufgabe).length; if (n === 'A') assert.equal(text, 0, wo); if (n === 'B') assert.ok(text <= l.length / 2, wo);
      const D = nachweisAuswerten(l, l.map(antwort)); assert.ok(D.every(d => d.ok), wo + JSON.stringify(D.find(d => !d.ok)));
      D.forEach((d, i) => assert.equal(ausVorlage(d.b, d.n, d.q, d.s).text, l[i].text, wo)); } });
});
test('Auswertung: Grenze, offene Aufgaben, Kürzen', () => {
  assert.ok(bestanden(4, 8, 50)); assert.ok(!bestanden(3, 8, 50)); assert.ok(bestanden(6, 8, 75)); assert.ok(!bestanden(4, 6, 75)); assert.ok(bestanden(5, 6, 75));
  const a = { id: 'e1', baustein: 'br-addsub', niveau: 'A', art: 'bruch', text: 'Berechne', loesung: '1/2', gekuerzt: true };
  const D = nachweisAuswerten([a, { ...a, text: 'Kürze vollständig' }, a, a, a], ['2/4', '2/4', null, '1/3', 'x']); assert.deepEqual(D.map(d => d.ok), [1, 0, 0, 0, 0]); assert.equal(D[2].leer, 1); assert.equal(D[3].x, '1/3'); assert.equal(D[0].q, 'e1');
});
test('Durchläufe zählen bei der richtigen Übung mit, offene Aufgaben nicht', () => {
  const l = nachweisZiehen('gr', 'B', [], 5), D = nachweisAuswerten(l, l.map((a, i) => i ? antwort(a) : null)), r = { Baustein: 'kn-gr', Niveau: 'B', von: 'x', Beginn: new Date().toISOString(), Gesamt: 6, Richtig: 5, Details: JSON.stringify(D) }, v = versuche([r]);
  assert.equal(v.length, 5); assert.equal(stand(v, l[1].baustein, l[1].niveau).n >= 1, true); assert.ok(v.every(x => BAUSTEINE[x.baustein]));
  const [d] = durchlaeufe([r, { ...r, Baustein: 'gr-add' }]); assert.equal(d.bestanden, true); assert.equal(d.thema.id, 'gr');
});
test('Eigene Aufgaben springen für dieselbe Übung ein, höchstens einmal', () => {
  const e = { id: 'e9', baustein: 'br-addsub', niveau: 'A', art: 'bruch', text: 'eigen', loesung: '1/2', eintrag: {} }; let n = 0;
  for (let s = 1; s < 60; s++) { const l = nachweisZiehen('br', 'A', [e], s * 31).filter(a => a.id === 'e9'); assert.ok(l.length < 2); n += l.length; assert.ok(!nachweisZiehen('br', 'B', [e], s).some(a => a.id)); } assert.ok(n > 5);
});
