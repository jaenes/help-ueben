/* Klasse einer Person: lesen und durch die Lehrkraft ändern. Die Auswertung sucht Runden nach Klasse, deshalb ziehen sie mit um. */
export async function aktuelleKlasse(sp, ich) {
  // Hat die Lehrkraft die Klasse geändert, während die Seite offen ist, gilt sofort die neue
  try { const da = (await sp.alle('UE_Lernende')).find(x => x.von === ich.id); if (da) ich.klasse = da.Klasse; } catch { }
  return ich.klasse;
}
export async function klasseWechseln(sp, von, neu, melden = () => {}) {
  const wer = (await sp.alle('UE_Lernende')).filter(x => x.von === von), alt = [...new Set(wer.map(x => x.Klasse))].filter(k => k !== neu); if (!wer.length || !neu) throw new Error('Person oder Klasse fehlt.');
  let n = 0;
  const umziehen = async () => {
    const l = (await Promise.all(alt.map(k => sp.alle('UE_Runden', { Klasse: k })))).flat().filter(r => r.von === von);
    for (let i = 0; i < l.length; i += 4) { await Promise.all(l.slice(i, i + 4).map(r => sp.setzen('UE_Runden', r.id, { Klasse: neu }))); melden(n += Math.min(4, l.length - i)); }
  };
  // Die Person zuletzt: bricht der Umzug ab, steht sie noch in der alten Klasse und man kann ihn wiederholen
  await umziehen();
  for (const x of wer) if (x.Klasse !== neu) await sp.setzen('UE_Lernende', x.id, { Klasse: neu });
  // Runden, die währenddessen dazukamen
  await umziehen().catch(() => {});
  return n;
}
