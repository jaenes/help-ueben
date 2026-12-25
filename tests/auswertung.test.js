import test from 'node:test';
import assert from 'node:assert/strict';
import { versuche, entwicklung, stand, hinweis, empfehlung, wochen, kennzahlen, auftragStand } from '../kern/auswertung.js';
import { niveausVon } from '../kern/aufgabe.js';
import { importLesen, promptBauen } from '../kern/ki.js';
import { demoSpeicher } from '../kern/speicher-demo.js';
import { demoFuellen } from '../kern/demo-daten.js';
import { spSpeicher } from '../kern/speicher-sp.js';
import { LISTEN, listenAnlegen } from '../kern/listen.js';
const R = (b, n, tage, muster) => ({ Baustein: b, Niveau: n, von: 'x', Beginn: new Date(Date.now() - tage * 864e5).toISOString(), Details: JSON.stringify([...muster].map(c => c === '1' ? { ok: 1, v: 1, h: 0, t: 30 } : { ok: 1, v: 2, h: 1, t: 60, f: 'F' })) });
test('Entwicklung vergleicht Gleiches mit Gleichem', () => {
  assert.equal(entwicklung(versuche([R('br-mal', 'A', 5, '00000000'), R('br-mal', 'A', 1, '11111111')])).punkte, 100);
  // Wechsel zu schwereren Aufgaben ist kein Rückschritt
  assert.equal(entwicklung(versuche([R('br-mal', 'A', 5, '11111111'), R('br-mal', 'B', 1, '00000000')])).punkte, 0);
  assert.equal(entwicklung(versuche([R('br-mal', 'A', 1, '00001111')])), null);
});
test('Stand, Hinweise, Wochen', () => {
  const v = versuche([R('br-mal', 'A', 1, '00000000'), R('br-mal', 'A', 0, '11111101')]); assert.equal(stand(v, 'br-mal', 'A').art, 'sitzt'); assert.equal(hinweis(v), null);
  assert.equal(hinweis([]).art, 'still'); assert.equal(hinweis(versuche([R('br-mal', 'A', 20, '1111')])).art, 'still'); assert.equal(hinweis(versuche([R('br-mal', 'A', 0, '00000010')])).art, 'hilfe');
  assert.equal(wochen(v, 8).reduce((s, w) => s + w.n, 0), 16); assert.equal(kennzahlen(v).n, 16); assert.equal(empfehlung(v, niveausVon).baustein, 'br-mal'); assert.equal(empfehlung(v, niveausVon).niveau, 'B'); assert.equal(empfehlung([], niveausVon).baustein, 'gr-mengen');
  assert.equal(auftragStand(v, { Baustein: 'br-mal', Niveau: 'A', Anzahl: 16, Von: 0 }).fertig, true); assert.deepEqual(versuche([{ Details: 'kaputt', Beginn: 0 }]), []);
});
test('KI-Import: Beispiel aus dem Prompt lässt sich wieder einlesen', () => {
  for (const b of ['gr-text', 'br-text', 'pr-text', 'br-addsub', 'gr-mengen']) { const p = promptBauen({ baustein: b, niveau: 'B', anzahl: 5 }), j = p.slice(p.indexOf('BEISPIEL') + 9, p.lastIndexOf('Prüfe vor')); const l = importLesen('Gerne!\n```json\n{"aufgaben":[' + j + ',]}\n```\nViel Erfolg'); assert.equal(l.length, 1); assert.deepEqual(l[0].fehler, [], b); }
  assert.throws(() => importLesen('hallo'), /kein JSON/); assert.throws(() => importLesen('{"aufgaben":[{"text":"x"'), /abgeschnitten/); assert.equal(importLesen('[{"text":"x"}]')[0].fehler.length > 0, true);
});
function ls() { const m = new Map(); return { get length() { return m.size; }, key: i => [...m.keys()][i], getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k) }; }
test('Demo-Daten passen zu den SharePoint-Spalten', async () => {
  const sp = demoSpeicher(ls()); await demoFuellen(sp); assert.equal((await sp.alle('UE_Lernende')).length, 14);
  const typ = { text: 'string', mehrzeilig: 'string', auswahl: 'string', zeit: 'string', zahl: 'number', janein: 'boolean' };
  for (const [n, d] of Object.entries(LISTEN)) for (const x of await sp.alle(n)) for (const [k, w] of Object.entries(x)) { if (['id', 'geaendert', 'von', 'vonName', 'Title'].includes(k)) continue; const s = d.spalten.find(s => s[0] === k); assert.ok(s, `${n}.${k}`); assert.equal(typeof w, typ[s[1]], `${n}.${k}`); }
});
test('SharePoint: Person kommt aus dem Konto, nicht aus einem Feld', async () => {
  const log = [], graph = async (p, o) => { log.push([p, o]); if (p.startsWith('/sites/bbs')) return { id: 'S' }; if (p.includes('/lists?')) return { value: [{ id: 'L', displayName: 'UE_Runden' }] }; return { value: [{ id: 7, fields: { Title: 'gefälscht', Klasse: 'K' }, createdBy: { user: { id: 'oid', displayName: 'Echt' } } }] }; };
  const sp = await spSpeicher(graph), [r] = await sp.alle('UE_Runden', { Klasse: 'K' }); assert.equal(r.von, 'oid'); assert.equal(r.vonName, 'Echt'); assert.equal(sp.sieht('UE_Lehrkraefte'), false); assert.match(decodeURIComponent(log[2][0]), /fields\/Klasse eq 'K'/);
});
test('SharePoint: nur Lehrkräfte fordern das Recht an, alle Einträge zu sehen', async () => {
  for (const [listen, soll] of [[['UE_Runden'], undefined], [['UE_Runden', 'UE_Lehrkraefte'], 'Sites.Manage.All']]) {
    const log = [], sp = await spSpeicher(async (p, o) => { log.push(o?.scopes?.[0]); return p.startsWith('/sites/bbs') ? { id: 'S' } : { value: p.includes('/lists?') ? listen.map(n => ({ id: n, displayName: n })) : [] }; });
    await sp.alle('UE_Runden'); await sp.setzen('UE_Runden', '1', { Klasse: 'K' }); assert.deepEqual(log, [undefined, undefined, soll, soll]);
  }
});
test('Listen anlegen: nur Fehlendes, mit dem richtigen Recht', async () => {
  const lists = [{ id: 'k', displayName: 'UE_Klassen' }], sp = { k: [{ name: 'Title' }] }, post = [];
  const graph = async (p, o) => { if (o?.json) { post.push([p, o]); if (p.endsWith('/lists')) { const id = o.json.displayName; lists.push({ id, displayName: id }); sp[id] = o.json.columns; } else sp[p.split('/lists/')[1].split('/')[0]].push(o.json); return {}; } return { value: p.includes('/columns') ? sp[p.split('/lists/')[1].split('/')[0]] : lists }; };
  const e = await listenAnlegen(graph, { id: 'S' }); assert.ok(e.every(l => l.id && !l.fehlt.length)); assert.equal(post.length, Object.keys(LISTEN).length); assert.ok(post.every(([, o]) => o.scopes[0] === 'Sites.Manage.All'));
  post.length = 0; await listenAnlegen(graph, { id: 'S' }); assert.equal(post.length, 0);
});

test('Lernaufgaben gliedern jeden Plan vollständig', async () => {
  const { THEMEN, LERNAUFGABEN, BAUSTEINE, bereich, vollname } = await import('../kern/themen.js'), { VORLAGEN } = await import('../kern/aufgabe.js');
  const ids = THEMEN.flatMap(t => t.bausteine.map(b => b.id)); assert.equal(new Set(ids).size, ids.length); assert.deepEqual(Object.keys(VORLAGEN).sort(), [...ids].sort());
  for (const l of Object.values(LERNAUFGABEN)) { assert.ok(l.frage && l.bausteine.length, l.id); assert.ok(l.videos.every(([t, u]) => t && u.startsWith('https://')), l.id); assert.ok(!BAUSTEINE[l.id]); }
  assert.deepEqual(bereich('br-la3').ids, ['br-mal', 'br-maltext']); assert.equal(bereich('gibt-es-nicht'), null); assert.match(vollname('br-kuerzen'), /LA 2/);
});
test('Auftrag für eine ganze Lernaufgabe zählt alle ihre Übungen', () => {
  const v = versuche([R('br-mal', 'B', 1, 'gggggggg'), R('br-maltext', 'B', 1, 'gggggggg'), R('br-div', 'B', 1, 'gggggggg'), R('br-mal', 'A', 1, 'gggggggg')]), s = auftragStand(v, { Baustein: 'br-la3', Niveau: 'B', Anzahl: 16, Von: 0 });
  assert.equal(s.n, 16); assert.equal(s.fertig, true);
});
