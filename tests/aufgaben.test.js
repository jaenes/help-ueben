import test from 'node:test';
import assert from 'node:assert/strict';
import { VORLAGEN, ausVorlage, pruefeAufgabe, pruefeAntwort, rundeZiehen, stelle, ausKN, zahlVon } from '../kern/aufgabe.js';
import { BAUSTEINE } from '../kern/themen.js';
import { lesen, berechnen, gleich, bruch, de } from '../kern/rechnen.js';

test('Rechnen und Lesen', () => {
  const g = (s, z, n = 1) => assert.ok(gleich(berechnen(s), bruch(z, n)), `${s} → ${JSON.stringify(berechnen(s))}`);
  g('3/5 : 2/7', 21, 10); g('5 + 3 · 8', 29); g('(1 - 3/4) · 1/2', 1, 8); g('-7 + 10 - 4', -1); g('80 · 15%', 12); g('4 - (-3)', 7); g('1.250,50 · 2', 2501); g('−4 · (−3)', 12);
  assert.deepEqual(lesen('2 1/2'), { z: 5, n: 2 }); assert.deepEqual(lesen('12,50 €'), { z: 25, n: 2 }); assert.equal(lesen('abc'), null); assert.equal(lesen('3/0'), null); assert.equal(lesen(''), null);
  for (const s of ['3 +', '3 4', '(3', '3 : 0', '+ · 2']) assert.throws(() => berechnen(s));
});
for (const [id, nv] of Object.entries(VORLAGEN)) test('Vorlagen ' + id, () => {
  assert.ok(BAUSTEINE[id]);
  for (const [niveau, l] of Object.entries(nv)) l.forEach((_, nr) => { for (let s = 1; s <= 400; s++) {
    const a = ausVorlage(id, niveau, nr, s * 7919), wo = `${id} ${niveau}${nr} #${s}: ${a.text} | ${a.loesung}`;
    assert.ok(!/undefined|NaN|\[object|:null|Infinity/.test(JSON.stringify(a)), wo + JSON.stringify(a));
    const p = pruefeAufgabe(a); assert.deepEqual(p.fehler, [], wo);
    assert.deepEqual(p.hinweise.filter(h => !/^Ohne Rechnung/.test(h)), [], wo);
    if (a.textaufgabe) { assert.ok(p.aufgabe.textaufgabe, wo); assert.equal(p.aufgabe.textaufgabe.uebersetzen.length, a.textaufgabe.uebersetzen.length, wo); }
    const x = a.art === 'zuordnen' ? a.paare.map(p => p.rechts) : a.art === 'ordnen' ? a.werte : a.art === 'bild' ? Math.round(lesen(a.loesung).z / lesen(a.loesung).n * a.zeilen * a.spalten) : a.loesung;
    assert.equal(pruefeAntwort(a, x).ok, true, wo);
    for (const t of a.typische_fehler || []) if (!gleich(zahlVon(a, t.wert), zahlVon(a, a.loesung))) { const r = pruefeAntwort(a, t.wert); assert.equal(r.ok, false, wo); assert.ok(r.hinweis, wo); }
    if (a.art === 'auswahl') assert.equal(new Set(a.optionen).size, a.optionen.length, wo);
    // Geldbeträge und Zahlen bleiben überschaubar
    if (a.art === 'zahl') assert.ok((a.loesung.split(',')[1] || '').length <= 3, wo);
    assert.ok(!/[−-]{2}|\+ −/.test(a.text), wo);
  } });
});
test('Antworten werden mit passendem Hinweis geprüft', () => {
  const a = { art: 'bruch', loesung: '5/6', gekuerzt: true, typische_fehler: [{ wert: '2/5', name: 'N', hinweis: 'gleichnamig' }] };
  assert.equal(pruefeAntwort(a, '10/12').fast, true); assert.equal(pruefeAntwort({ ...a, gekuerzt: false }, '10/12').ok, true); assert.equal(pruefeAntwort(a, '2/5').hinweis, 'gleichnamig'); assert.equal(pruefeAntwort(a, '4/').ungueltig, true);
  assert.equal(pruefeAntwort({ art: 'zahl', loesung: '-4' }, '4').name, 'Vorzeichen'); assert.equal(pruefeAntwort({ art: 'zahl', loesung: '28,8' }, '2,88').name, 'Komma falsch gesetzt');
  for (const s of ['25', '25 %', '25%', '25,0']) assert.equal(pruefeAntwort({ art: 'zahl', loesung: '25', einheit: '%' }, s).ok, true, s);
  assert.equal(pruefeAntwort({ art: 'zahl', loesung: '12,50', einheit: '€' }, '12.5').ok, true);
});
test('Prüfung findet falsche KI-Aufgaben', () => {
  const gut = { baustein: 'br-addsub', niveau: 'A', art: 'bruch', text: 'Berechne: 3/4 − 1/6', loesung: '7/12', rechnung: '3/4 - 1/6', tipps: ['Hauptnenner'], loesungsweg: ['x'] };
  assert.deepEqual(pruefeAufgabe(gut).fehler, []); assert.match(pruefeAufgabe({ ...gut, loesung: '2/2' }).fehler[0], /Nachgerechnet/);
  assert.equal(pruefeAufgabe({}).fehler.length, 4); assert.equal(pruefeAufgabe(null).fehler.length, 4);
  assert.deepEqual(pruefeAufgabe({ baustein: 'pr-satz', niveau: 'A', art: 'zahl', text: 'x', loesung: '21,7', einheit: '%', rechnung: '50 : 230' }).fehler, []);
  const t = pruefeAufgabe({ ...gut, textaufgabe: { gegeben: ['3/4', '9/9'], uebersetzen: [{ textstelle: '−', bedeutet: '−', warum: '' }] } }); assert.deepEqual(t.aufgabe.textaufgabe.gegeben, ['3/4']); assert.equal(t.aufgabe.textaufgabe.uebersetzen[0].bedeutet, '-');
});
test('Textstellen treffen keine Zahl mittendrin', () => { assert.equal(stelle('14 Riegel kosten 4,50 €. Was kosten 4?', '4'), 36); assert.equal(stelle('3/4 und 4', '4'), 8); });
test('Runde: volle Länge, keine Doppelten, eigene Aufgaben dabei', () => {
  const eigen = { id: 'e1', baustein: 'br-kuerzen', niveau: 'A', art: 'zahl', text: 'e', loesung: '1' }, r = rundeZiehen('br-kuerzen', 'A', 8, [eigen], [], 5);
  assert.equal(r.length, 8); assert.ok(r.some(a => a.id === 'e1')); assert.equal(new Set(r.map(a => a.text)).size, 8);
});
test('KN-Aufgaben lassen sich übernehmen', () => {
  const k = ausKN({ id: 'BR-A-01-3', plan: 'Bruchrechnung', niveau: 'A', gruppe: 'Gleichnamig', frage: 'Berechne', optionen: ['1', '2'], richtig: [1, 2], loesung: 'Nur Zähler.\n1 = 1' });
  assert.equal(k.baustein, 'br-addsub'); assert.deepEqual(pruefeAufgabe(k).fehler, []); assert.equal(pruefeAntwort(pruefeAufgabe(k).aufgabe, 2).ok, true); assert.equal(de(1250.5), '1.250,5');
});

test('Zwischenschritte führen immer zur Lösung', async () => {
  const { schritte, lesen, gleich, berechnen, bruch } = await import('../kern/rechnen.js');
  assert.deepEqual(schritte('40 + 13 · 2,25 - 21', '€'), ['40 + 13 · 2,25 − 21', '= 40 + 29,25 − 21', '= 48,25 €']);
  assert.deepEqual(schritte('(2 + 3) · 4 - 1'), ['(2 + 3) · 4 − 1', '= 5 · 4 − 1', '= 20 − 1', '= 19']); assert.deepEqual(schritte('-4 + 6 - 8', '€'), ['−4 + 6 − 8', '= −6,00 €']);
  assert.deepEqual(schritte('3/4 · 24'), ['24 : 4 = 6', '6 · 3 = 18']); assert.equal(schritte('10 : 3 + 1'), null); assert.equal(schritte('5 + 2'), null);
  for (const [b, nv] of Object.entries(VORLAGEN)) for (const [n, l] of Object.entries(nv)) for (let q = 0; q < l.length; q++) for (let s = 1; s < 60; s++) { const a = ausVorlage(b, n, q, s * 313), w = a.rechnung && schritte(a.rechnung, a.einheit); if (w) { const e = lesen(w.at(-1).split('=').pop().trim().replace(/\s+[^\d\s]+$/, '')); assert.ok(gleich(e, berechnen(a.rechnung)), `${b}${n}${q}: ${w.join(' / ')}`); } }
});
