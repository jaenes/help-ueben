import test from 'node:test';
import assert from 'node:assert/strict';
import { demoSpeicher } from '../kern/speicher-demo.js';
import { klasseWechseln, aktuelleKlasse } from '../kern/klasse.js';
const ablage = () => { const m = new Map(); return { get length() { return m.size; }, key: i => [...m.keys()][i] ?? null, getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
async function aufbau() {
  const sp = demoSpeicher(ablage());
  for (const von of ['max', 'lea']) { await sp.neu('UE_Lernende', { von, Klasse: 'alt' }); for (let i = 0; i < 6; i++) await sp.neu('UE_Runden', { von, Klasse: 'alt', Gesamt: i }); }
  return sp;
}
const zahl = async (sp, von, Klasse) => (await sp.alle('UE_Runden', { Klasse })).filter(r => r.von === von).length;
test('Klasse ändern nimmt die Runden mit und lässt andere in Ruhe', async () => {
  const sp = await aufbau(), ich = { id: 'max', klasse: 'alt' };
  assert.equal(await klasseWechseln(sp, 'max', 'neu'), 6);
  assert.equal(await zahl(sp, 'max', 'neu'), 6); assert.equal(await zahl(sp, 'max', 'alt'), 0); assert.equal(await zahl(sp, 'lea', 'alt'), 6);
  assert.deepEqual((await sp.alle('UE_Lernende')).map(x => [x.von, x.Klasse]), [['max', 'neu'], ['lea', 'alt']]);
  assert.equal(await aktuelleKlasse(sp, ich), 'neu'); assert.deepEqual((await sp.alle('UE_Runden', { Klasse: 'neu' })).map(r => r.Gesamt), [0, 1, 2, 3, 4, 5]);
});
test('Abgebrochener Umzug lässt sich wiederholen', async () => {
  const sp = await aufbau(), echt = sp.setzen; let n = 0;
  sp.setzen = (...a) => ++n > 4 ? Promise.reject(new Error('weg')) : echt(...a);
  await assert.rejects(klasseWechseln(sp, 'max', 'neu')); assert.equal((await sp.alle('UE_Lernende'))[0].Klasse, 'alt');
  sp.setzen = echt; await klasseWechseln(sp, 'max', 'neu'); assert.equal(await zahl(sp, 'max', 'neu'), 6);
});
